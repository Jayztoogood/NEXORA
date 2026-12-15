import sqlite3
import re
from pathlib import Path
from datetime import datetime


# ==========================================
# DATABASE CONFIGURATION
# ==========================================

PROJECT_ROOT = Path(__file__).resolve().parents[2]
DATABASE_PATH = PROJECT_ROOT / "nexora_knowledge.db"

STOP_WORDS = {
    "what", "does", "your", "the", "a", "an",
    "is", "are", "was", "were", "do", "did",
    "how", "why", "when", "where", "who",
    "which", "about", "for", "to", "of",
    "in", "on", "and", "or", "me", "my",
    "can", "could", "would", "should",
    "tell", "show", "explain", "say",
    "knowledge", "database", "know"
}


# ==========================================
# DATABASE CONNECTION
# ==========================================

def get_connection():
    connection = sqlite3.connect(DATABASE_PATH)
    connection.row_factory = sqlite3.Row
    return connection


# ==========================================
# TEXT PROCESSING
# ==========================================

def normalize_query(query):
    words = re.findall(r"[a-zA-Z0-9]+", query.lower())

    keywords = [
        word for word in words
        if word not in STOP_WORDS
    ]

    return keywords


# ==========================================
# INITIALIZE DATABASE
# ==========================================

def initialize_knowledge_base():

    with get_connection() as connection:

        connection.execute("""
            CREATE TABLE IF NOT EXISTS knowledge (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                title TEXT NOT NULL,
                content TEXT NOT NULL,
                source TEXT DEFAULT 'Manual Entry',
                category TEXT DEFAULT 'General',
                created_at TEXT NOT NULL
            )
        """)

        connection.execute("""
            CREATE INDEX IF NOT EXISTS idx_knowledge_title
            ON knowledge(title)
        """)

        connection.execute("""
            CREATE INDEX IF NOT EXISTS idx_knowledge_category
            ON knowledge(category)
        """)

    print("NEXORA Knowledge Base: INITIALIZED")


# ==========================================
# ADD KNOWLEDGE
# ==========================================

def add_knowledge(
    title,
    content,
    source="Manual Entry",
    category="General"
):

    title = title.strip()
    content = content.strip()

    if not title or not content:
        raise ValueError("Title and content cannot be empty.")

    with get_connection() as connection:

        cursor = connection.execute("""
            INSERT INTO knowledge
            (title, content, source, category, created_at)
            VALUES (?, ?, ?, ?, ?)
        """, (
            title,
            content,
            source,
            category,
            datetime.now().isoformat(timespec="seconds")
        ))

        return cursor.lastrowid


# ==========================================
# SEARCH KNOWLEDGE
# ==========================================

def search_knowledge(query, limit=10):

    keywords = normalize_query(query)

    if not keywords:
        return []

    conditions = []
    where_parameters = []
    relevance_parameters = []

    for word in keywords:

        conditions.append(
            "(title LIKE ? OR content LIKE ?)"
        )

        search_term = f"%{word}%"

        where_parameters.extend([
            search_term,
            search_term
        ])

        relevance_parameters.append(search_term)

    relevance_sql = " + ".join(
        [
            "CASE WHEN title LIKE ? THEN 3 ELSE 0 END"
            for _ in keywords
        ]
    )

    sql = f"""
        SELECT *,
        ({relevance_sql}) AS relevance
        FROM knowledge
        WHERE {" OR ".join(conditions)}
        ORDER BY relevance DESC, created_at DESC
        LIMIT ?
    """

    parameters = (
        relevance_parameters
        + where_parameters
        + [limit]
    )

    with get_connection() as connection:

        results = connection.execute(
            sql,
            parameters
        ).fetchall()

    return [dict(row) for row in results]


# ==========================================
# GET ALL KNOWLEDGE
# ==========================================

def get_all_knowledge():

    with get_connection() as connection:

        results = connection.execute("""
            SELECT *
            FROM knowledge
            ORDER BY created_at DESC
        """).fetchall()

    return [dict(row) for row in results]


# ==========================================
# GET ONE KNOWLEDGE ENTRY
# ==========================================

def get_knowledge(knowledge_id):

    with get_connection() as connection:

        result = connection.execute("""
            SELECT *
            FROM knowledge
            WHERE id = ?
        """, (knowledge_id,)).fetchone()

    return dict(result) if result else None


# ==========================================
# DELETE KNOWLEDGE
# ==========================================

def delete_knowledge(knowledge_id):

    with get_connection() as connection:

        cursor = connection.execute("""
            DELETE FROM knowledge
            WHERE id = ?
        """, (knowledge_id,))

        return cursor.rowcount > 0


# ==========================================
# BUILD AI KNOWLEDGE CONTEXT
# ==========================================

def build_knowledge_context(query, limit=5):

    results = search_knowledge(query, limit)

    if not results:
        return ""

    context = []

    for item in results:

        context.append(
            f"""
Title: {item['title']}
Category: {item['category']}
Source: {item['source']}
Information: {item['content']}
"""
        )

    return "\n".join(context)


# ==========================================
# DATABASE TEST
# ==========================================

if __name__ == "__main__":

    initialize_knowledge_base()

    print("\nKnowledge Base is ready.")
    print(f"Database location: {DATABASE_PATH}")

    print("\nCurrent knowledge entries:")

    for entry in get_all_knowledge():
        print(f"[{entry['id']}] {entry['title']}")