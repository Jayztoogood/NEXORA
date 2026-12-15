from pathlib import Path
from datetime import datetime

from ai.research.knowledge_base import (
    initialize_knowledge_base,
    add_knowledge
)


SUPPORTED_EXTENSIONS = {".txt", ".md"}
MAX_FILE_SIZE = 1_000_000  # 1 MB


def import_document(file_path, category="Imported Documents"):
    """
    Reads a text or Markdown document and saves its contents
    into NEXORA's knowledge database.
    """

    path = Path(file_path)

    # Check whether the file exists.
    if not path.exists():
        return {
            "success": False,
            "message": "The document could not be found."
        }

    # Make sure it is a file.
    if not path.is_file():
        return {
            "success": False,
            "message": "The provided path is not a file."
        }

    # Check the file extension.
    if path.suffix.lower() not in SUPPORTED_EXTENSIONS:
        return {
            "success": False,
            "message": "Unsupported file type. Use .txt or .md files."
        }

    # Check file size.
    if path.stat().st_size > MAX_FILE_SIZE:
        return {
            "success": False,
            "message": "The document is too large. Maximum size is 1 MB."
        }

    # Read document contents.
    try:
        content = path.read_text(encoding="utf-8-sig")

    except UnicodeDecodeError:
        return {
            "success": False,
            "message": "Could not read the document. Please use UTF-8 encoding."
        }

    except OSError as error:
        return {
            "success": False,
            "message": f"Could not read document: {error}"
        }

    content = content.strip()

    if not content:
        return {
            "success": False,
            "message": "The document is empty."
        }

    # Prepare information for the knowledge database.
    title = path.stem.replace("_", " ").replace("-", " ").title()
    source = f"Document: {path.name}"

    # Initialize and save.
    initialize_knowledge_base()

    try:
        knowledge_id = add_knowledge(
            title=title,
            content=content,
            source=source,
            category=category
        )

        return {
            "success": True,
            "message": "NEXORA successfully imported the document.",
            "document": path.name,
            "knowledge_id": knowledge_id,
            "characters_imported": len(content),
            "imported_at": datetime.now().isoformat()
        }

    except Exception as error:
        return {
            "success": False,
            "message": f"Could not save document: {error}"
        }


if __name__ == "__main__":
    print("NEXORA DOCUMENT ACQUISITION SYSTEM")
    print("----------------------------------")
    print("Supported formats: TXT, MD")
    print("Maximum size: 1 MB")
    print("----------------------------------")
    print("Module initialized successfully.")