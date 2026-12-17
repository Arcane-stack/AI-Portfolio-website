
import { useEffect, useRef } from "react";
import {
  Bot,
  Code2,
  BriefcaseBusiness,
  Star,
} from "lucide-react";
import MessageBubble from "./MessageBubble";

function ChatWindow({ messages, onSuggestionClick, loading }) {
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const suggestions = [
    {
      icon: <Code2 size={18} />,
      title: "Tell me about your projects",
      prompt: "Can you tell me about your projects?",
    },
    {
      icon: <Star size={18} />,
      title: "What are your key skills?",
      prompt: "What are your key technical skills?",
    },
    {
      icon: <BriefcaseBusiness size={18} />,
      title: "Analyze a job description",
      prompt: "I want to analyze a job description.",
    },
  ];

  return (
    <div className="chat-window">
      {messages.length === 0 ? (
        <div className="welcome-screen">
          <div className="welcome-icon">
            <Bot size={42} />
          </div>

          <h1>
            Hello! I'm Alok's <span>AI Portfolio Assistant</span>
          </h1>

          <p>
            Ask me about my skills, projects, and experience.
            You can also upload a job description to see how well my
            resume matches the role.
          </p>

          <div className="suggestion-grid">
            {suggestions.map((item) => (
              <button
                className="suggestion-card"
                key={item.title}
                onClick={() => onSuggestionClick(item.prompt)}
              >
                <span className="suggestion-icon">{item.icon}</span>
                <span>{item.title}</span>
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="messages-container">
          {messages.map((message) => (
            <MessageBubble key={message.id} message={message} />
          ))}

          {loading && (
            <div className="typing-indicator">
              <div className="message-avatar assistant-avatar">
                <Bot size={19} />
              </div>
              <div className="typing-dots">
                <span />
                <span />
                <span />
              </div>
            </div>
          )}

          <div ref={bottomRef} />
        </div>
      )}
    </div>
  );
}

export default ChatWindow;
