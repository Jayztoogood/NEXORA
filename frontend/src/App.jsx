import { useState, useRef, useEffect } from "react";
import {
  Plus,
  MessageSquare,
  Settings,
  PanelLeftClose,
  PanelLeftOpen,
  Sparkles,
  User,
  ArrowUp,
  Paperclip,
  ChevronDown,
  Menu,
  Search,
  Brain,
  BookOpen,
  FileText,
  Globe,
  Copy,
  Check,
  Command,
} from "lucide-react";
import "./App.css";

const API_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

function App() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [conversations, setConversations] = useState([]);
  const [activeConversation, setActiveConversation] = useState(null);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [copiedMessage, setCopiedMessage] = useState(null);

  const textareaRef = useRef(null);
  const bottomRef = useRef(null);

  const loadConversations = async () => {
    try {
      const response = await fetch(`${API_URL}/api/conversations`);

      if (!response.ok) throw new Error("Could not load conversations.");

      const data = await response.json();
      setConversations(data.conversations || []);
    } catch (error) {
      console.error("Conversation loading error:", error);
    }
  };

  useEffect(() => {
    loadConversations();
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const newChat = () => {
    setMessages([]);
    setInput("");
    setActiveConversation(null);

    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.focus();
    }
  };

  const selectConversation = async (conversation) => {
    if (loading || loadingHistory) return;

    setLoadingHistory(true);

    try {
      const response = await fetch(
        `${API_URL}/api/conversations/${encodeURIComponent(conversation.id)}`
      );

      if (!response.ok) throw new Error("Could not load conversation.");

      const data = await response.json();

      setActiveConversation(conversation.id);
      setMessages(data.messages || []);
      setInput("");
    } catch (error) {
      console.error("Conversation error:", error);
      alert("Unable to open this conversation. Please try again.");
    } finally {
      setLoadingHistory(false);
    }
  };

  const sendMessage = async (text = input) => {
    const messageText = text.trim();

    if (!messageText || loading || loadingHistory) return;

    const userMessage = {
      role: "user",
      content: messageText,
    };

    const updatedMessages = [...messages, userMessage];

    setMessages(updatedMessages);
    setInput("");
    setLoading(true);

    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }

    try {
      const response = await fetch(`${API_URL}/api/chat`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: messageText,
          conversation_id: activeConversation,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "The AI server returned an error.");
      }

      const conversationId = data.conversation_id;
      setActiveConversation(conversationId);

      const assistantMessage = {
        role: "assistant",
        content:
          data.response ||
          data.reply ||
          data.message ||
          "I received your message, but couldn't generate a response.",
      };

      setMessages([...updatedMessages, assistantMessage]);
      await loadConversations();
    } catch (error) {
      console.error("NEXORA chat error:", error);

      setMessages([
        ...updatedMessages,
        {
          role: "assistant",
          content:
            "I couldn't complete your request. Check that Ollama and the NEXORA backend are running, then try again.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (event) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      sendMessage();
    }
  };

  const handleInput = (event) => {
    setInput(event.target.value);
    event.target.style.height = "auto";
    event.target.style.height =
      Math.min(event.target.scrollHeight, 180) + "px";
  };

  const copyMessage = async (content, index) => {
    try {
      await navigator.clipboard.writeText(content);
      setCopiedMessage(index);
      setTimeout(() => setCopiedMessage(null), 1800);
    } catch (error) {
      console.error("Could not copy message:", error);
    }
  };

  const suggestions = [
    {
      icon: <Sparkles size={19} />,
      label: "Understand",
      title: "Explain something",
      description: "Explore complicated ideas in simple terms.",
      prompt: "Explain how artificial intelligence works.",
      color: "purple",
    },
    {
      icon: <Command size={19} />,
      label: "Create",
      title: "Build something",
      description: "Turn an idea into a real project.",
      prompt: "Help me come up with an interesting software project.",
      color: "blue",
    },
    {
      icon: <FileText size={19} />,
      label: "Develop",
      title: "Write some code",
      description: "Build, debug, and understand programming.",
      prompt: "Show me a simple Python project I can build.",
      color: "cyan",
    },
    {
      icon: <Globe size={19} />,
      label: "Discover",
      title: "Explore an idea",
      description: "Learn something new and interesting.",
      prompt: "Teach me something interesting that most people don't know.",
      color: "pink",
    },
  ];

  const workspaceItems = [
    { icon: MessageSquare, label: "Chat", active: true },
    { icon: BookOpen, label: "Knowledge", soon: true },
    { icon: Brain, label: "Memory", soon: true },
    { icon: FileText, label: "Documents", soon: true },
    { icon: Globe, label: "Research", soon: true },
  ];

  return (
    <div className="nexora-app">
      {sidebarOpen && (
        <div
          className="mobile-backdrop"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside className={`sidebar ${sidebarOpen ? "sidebar-open" : "sidebar-closed"}`}>
        <div className="sidebar-top">
          <button className="brand" onClick={newChat}>
            <div className="brand-icon">
              <Sparkles size={20} />
            </div>
            {sidebarOpen && (
              <div className="brand-wordmark">
                <span>NEXORA</span>
                <small>INTELLIGENCE</small>
              </div>
            )}
          </button>

          <button
            className="icon-button sidebar-toggle"
            onClick={() => setSidebarOpen(!sidebarOpen)}
            title="Toggle sidebar"
          >
            {sidebarOpen ? <PanelLeftClose size={18} /> : <PanelLeftOpen size={18} />}
          </button>
        </div>

        {sidebarOpen && (
          <>
            <button className="new-chat-button" onClick={newChat}>
              <Plus size={18} />
              <span>New conversation</span>
              <span className="shortcut">⌘ K</span>
            </button>

            <button className="sidebar-search" disabled title="Search coming soon">
              <Search size={17} />
              <span>Search conversations</span>
            </button>

            <div className="sidebar-section">
              <div className="section-label">WORKSPACE</div>

              {workspaceItems.map((item) => {
                const Icon = item.icon;

                return (
                  <button
                    key={item.label}
                    className={`sidebar-item ${item.active ? "active" : ""}`}
                    disabled={item.soon}
                    title={item.soon ? `${item.label} coming soon` : item.label}
                  >
                    <Icon size={18} />
                    <span>{item.label}</span>
                    {item.soon && <span className="coming-soon">Soon</span>}
                  </button>
                );
              })}
            </div>

            <div className="conversation-section">
              <div className="section-heading">
                <span className="section-label">RECENT CONVERSATIONS</span>
              </div>

              {conversations.length === 0 ? (
                <div className="empty-history">
                  <MessageSquare size={19} />
                  <span>Your conversations will appear here.</span>
                </div>
              ) : (
                conversations.map((conversation) => (
                  <button
                    key={conversation.id}
                    className={`history-item ${
                      activeConversation === conversation.id ? "history-active" : ""
                    }`}
                    onClick={() => selectConversation(conversation)}
                    disabled={loading || loadingHistory}
                  >
                    <MessageSquare size={15} />
                    <span>{conversation.title}</span>
                  </button>
                ))
              )}
            </div>

            <div className="sidebar-bottom">
              <button className="sidebar-item" title="Settings coming soon" disabled>
                <Settings size={18} />
                <span>Settings</span>
                <span className="coming-soon">Soon</span>
              </button>

              <div className="profile-card">
                <div className="profile-avatar">
                  <Sparkles size={17} />
                </div>

                <div className="profile-info">
                  <span className="profile-name">NEXORA</span>
                  <span className="profile-plan">Personal workspace</span>
                </div>

                <span className="profile-status" title="Local AI" />
              </div>
            </div>
          </>
        )}
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            {!sidebarOpen && (
              <button
                className="icon-button"
                onClick={() => setSidebarOpen(true)}
                title="Open sidebar"
              >
                <Menu size={20} />
              </button>
            )}

            <div className="model-selector">
              <div className="mini-brand">
                <Sparkles size={15} />
              </div>
              <span>NEXORA</span>
              <span className="model-version">3B</span>
              <ChevronDown size={15} />
            </div>
          </div>

          <div className="topbar-right">
            <div className="engine-status">
              <span className="status-dot" />
              <span>Local engine online</span>
            </div>

            <button className="icon-button top-settings" title="Settings coming soon" disabled>
              <Settings size={18} />
            </button>
          </div>
        </header>

        <section className={`chat-area ${messages.length ? "chat-active" : ""}`}>
          {messages.length === 0 ? (
            <div className="welcome-container">
              <div className="welcome-orb">
                <div className="welcome-orb-inner">
                  <Sparkles size={31} />
                </div>
              </div>

              <div className="welcome-eyebrow">
                <span className="eyebrow-line" />
                YOUR PERSONAL AI WORKSPACE
                <span className="eyebrow-line" />
              </div>

              <div className="welcome-heading">
                <h1>
                  Ideas start here.
                  <br />
                  <span>Let's explore what's possible.</span>
                </h1>

                <p>
                  Ask questions, develop ideas, and discover something new
                  with NEXORA.
                </p>
              </div>

              <div className="suggestion-heading">
                <span>GET STARTED</span>
                <span>CHOOSE A DIRECTION</span>
              </div>

              <div className="suggestion-grid">
                {suggestions.map((suggestion) => (
                  <button
                    className="suggestion-card"
                    key={suggestion.title}
                    onClick={() => sendMessage(suggestion.prompt)}
                  >
                    <div className={`suggestion-icon ${suggestion.color}`}>
                      {suggestion.icon}
                    </div>

                    <div className="suggestion-text">
                      <span className="suggestion-label">{suggestion.label}</span>
                      <strong>{suggestion.title}</strong>
                      <span className="suggestion-description">
                        {suggestion.description}
                      </span>
                    </div>
                    <span className="suggestion-arrow">↗</span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="messages-container">
              {messages.map((message, index) => (
                <div
                  className={`message-row ${
                    message.role === "user" ? "user-row" : "assistant-row"
                  }`}
                  key={index}
                >
                  {message.role === "assistant" && (
                    <div className="message-avatar assistant-avatar">
                      <Sparkles size={16} />
                    </div>
                  )}

                  <div className="message-content">
                    <div className="message-author">
                      {message.role === "user" ? "You" : "NEXORA"}
                    </div>

                    <div className="message-text">{message.content}</div>

                    {message.role === "assistant" && (
                      <div className="message-actions">
                        <button
                          onClick={() => copyMessage(message.content, index)}
                          title="Copy response"
                        >
                          {copiedMessage === index ? (
                            <Check size={14} />
                          ) : (
                            <Copy size={14} />
                          )}
                          {copiedMessage === index ? "Copied" : "Copy"}
                        </button>
                      </div>
                    )}
                  </div>

                  {message.role === "user" && (
                    <div className="message-avatar user-avatar">
                      <User size={16} />
                    </div>
                  )}
                </div>
              ))}

              {loading && (
                <div className="message-row assistant-row">
                  <div className="message-avatar assistant-avatar">
                    <Sparkles size={16} />
                  </div>

                  <div className="message-content">
                    <div className="message-author">NEXORA</div>
                    <div className="thinking-label">
                      <span className="thinking-indicator">
                        <span />
                        <span />
                        <span />
                      </span>
                      Thinking
                    </div>
                  </div>
                </div>
              )}

              <div ref={bottomRef} />
            </div>
          )}
        </section>

        <footer className="input-area">
          <div className="input-wrapper">
            <textarea
              ref={textareaRef}
              value={input}
              onChange={handleInput}
              onKeyDown={handleKeyDown}
              placeholder="Message NEXORA..."
              rows={1}
              disabled={loading || loadingHistory}
            />

            <div className="input-toolbar">
              <div className="input-tools">
                <button
                  className="input-tool"
                  title="File attachments coming soon"
                  disabled
                >
                  <Paperclip size={18} />
                </button>

                <span className="input-hint">
                  <span className="input-hint-dot" />
                  Local AI · Your conversations stay on this device
                </span>
              </div>

              <button
                className={`send-button ${
                  input.trim() && !loading ? "send-ready" : ""
                }`}
                onClick={() => sendMessage()}
                disabled={!input.trim() || loading || loadingHistory}
                title="Send message"
              >
                <ArrowUp size={19} />
              </button>
            </div>
          </div>

          <div className="footer-caption">
            NEXORA <span>✦</span> Intelligence without limits.
          </div>
        </footer>
      </main>
    </div>
  );
}

export default App;