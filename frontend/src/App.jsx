
import { useEffect, useRef, useState } from "react";
import { Menu, Sparkles } from "lucide-react";

import Sidebar from "./components/Sidebar";
import ChatWindow from "./components/ChatWindow";
import ChatInput from "./components/ChatInput";

import {
  sendChatMessage,
  analyzeJobDescription,
} from "./services/api";

function App() {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const [history, setHistory] = useState([]);
  const [conversations, setConversations] = useState({});
  const [currentChatId, setCurrentChatId] = useState(null);

  const chatIdRef = useRef(null);

  useEffect(() => {
    if (!currentChatId || messages.length === 0) return;

    setConversations((previous) => ({
      ...previous,
      [currentChatId]: messages,
    }));

    const firstMessage = messages.find(
      (message) => message.role === "user"
    );

    const title =
      firstMessage?.content?.slice(0, 32) || "New conversation";

    setHistory((previous) => {
      const exists = previous.some(
        (chat) => chat.id === currentChatId
      );

      if (exists) {
        return previous.map((chat) =>
          chat.id === currentChatId ? { ...chat, title } : chat
        );
      }

      return [{ id: currentChatId, title }, ...previous];
    });
  }, [messages, currentChatId]);

  const ensureChatId = () => {
    if (!chatIdRef.current) {
      const id = crypto.randomUUID();
      chatIdRef.current = id;
      setCurrentChatId(id);
    }

    return chatIdRef.current;
  };

  const addMessage = (message) => {
    setMessages((previous) => [
      ...previous,
      {
        id: crypto.randomUUID(),
        ...message,
      },
    ]);
  };

  const handleNewChat = () => {
    chatIdRef.current = null;
    setCurrentChatId(null);
    setMessages([]);
    setMobileOpen(false);
  };

  const handleSelectChat = (id) => {
    chatIdRef.current = id;
    setCurrentChatId(id);
    setMessages(conversations[id] || []);
    setMobileOpen(false);
  };

  
const handleSendMessage = async (question) => {
  ensureChatId();

  // Capture previous messages BEFORE adding the new question.
  const conversationHistory = messages
    .filter(
      (message) =>
        ["user", "assistant"].includes(message.role) &&
        message.type === "text" &&
        typeof message.content === "string"
    )
    .slice(-20)
    .map((message) => ({
      role: message.role,
      content: message.content,
    }));

  // Add the current question to the UI.
  addMessage({
    role: "user",
    type: "text",
    content: question,
  });

  setLoading(true);

  try {
    const response = await sendChatMessage(
      question,
      conversationHistory
    );

    addMessage({
      role: "assistant",
      type: "text",
      content: response.answer || "No response received.",
    });

  } catch (error) {
    addMessage({
      role: "assistant",
      type: "text",
      content: `Sorry, something went wrong: ${error.message}`,
    });

  } finally {
    setLoading(false);
  }
};


  const handleAnalyzeJD = async (file) => {
    ensureChatId();

    addMessage({
      role: "user",
      type: "text",
      content: `Analyze this job description: ${file.name}`,
      fileName: file.name,
    });

    setLoading(true);

    try {
      const response = await analyzeJobDescription(file);

      addMessage({
        role: "assistant",
        type: "analysis",
        data: response,
      });
    } catch (error) {
      addMessage({
        role: "assistant",
        type: "text",
        content: `Unable to analyze this document: ${error.message}`,
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSuggestionClick = (prompt) => {
    if (prompt.toLowerCase().includes("analyze a job description")) {
      document.getElementById("jd-file-input")?.click();
    } else {
      handleSendMessage(prompt);
    }
  };

  return (
    <div className="app-layout">
      <Sidebar
        onNewChat={handleNewChat}
        onAnalyzeClick={() =>
          document.getElementById("jd-file-input")?.click()
        }
        collapsed={collapsed}
        onToggle={() => setCollapsed((previous) => !previous)}
        mobileOpen={mobileOpen}
        onClose={() => setMobileOpen(false)}
        history={history}
        onSelectChat={handleSelectChat}
      />

      <main className="main-area">
        <header className="topbar">
  <button
    className="icon-button desktop-menu-button"
    onClick={() => setCollapsed((previous) => !previous)}
    title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
  >
    {collapsed ? (
      <Menu size={21} />
    ) : (
      <Menu size={21} />
    )}
  </button>

  <button
    className="icon-button mobile-menu-button"
    onClick={() => setMobileOpen(true)}
    title="Open sidebar"
  >
    <Menu size={21} />
  </button>

  <div className="topbar-title">
    <Sparkles size={17} />
    <span>AI Workspace</span>
  </div>

  <div className="topbar-status">
    <span className="status-dot" />
    Ready
  </div>
</header>

        <ChatWindow
          messages={messages}
          loading={loading}
          onSuggestionClick={handleSuggestionClick}
        />

        <div className="composer-area">
          <ChatInput
            onSendMessage={handleSendMessage}
            onAnalyzeJD={handleAnalyzeJD}
            loading={loading}
          />
        </div>
      </main>

      <input
        id="jd-file-input"
        type="file"
        accept=".pdf,.docx,.txt"
        hidden
        onChange={(event) => {
          const file = event.target.files?.[0];

          if (file) handleAnalyzeJD(file);

          event.target.value = "";
        }}
      />
    </div>
  );
}

export default App;
