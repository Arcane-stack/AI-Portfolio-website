
import { Bot, UserRound } from "lucide-react";
import AnalysisResult from "./AnalysisResult";

function MessageBubble({ message }) {
  const isUser = message.role === "user";

  return (
    <div className={`message-row ${isUser ? "user-message" : "assistant-message"}`}>
      <div className={`message-avatar ${isUser ? "user-avatar" : "assistant-avatar"}`}>
        {isUser ? <UserRound size={18} /> : <Bot size={19} />}
      </div>

      <div className="message-content">
        <span className="message-author">
          {isUser ? "You" : "AI Portfolio Assistant"}
        </span>

        {message.type === "analysis" ? (
          <AnalysisResult result={message.data} />
        ) : (
          <div className="message-text">
            {message.content}
          </div>
        )}

        {message.fileName && (
          <div className="message-file-label">
            {message.fileName}
          </div>
        )}
      </div>
    </div>
  );
}

export default MessageBubble;
