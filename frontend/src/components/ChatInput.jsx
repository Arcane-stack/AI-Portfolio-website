
import { useRef, useState } from "react";
import { Paperclip, Send, BriefcaseBusiness } from "lucide-react";
import FilePreview from "./FilePreview";

function ChatInput({ onSendMessage, onAnalyzeJD, loading }) {
  const [message, setMessage] = useState("");
  const [file, setFile] = useState(null);
  const fileInputRef = useRef(null);

  const handleFileChange = (event) => {
    const selectedFile = event.target.files?.[0];

    if (!selectedFile) return;

    const allowedExtensions = ["pdf", "docx", "txt"];
    const extension = selectedFile.name.split(".").pop().toLowerCase();

    if (!allowedExtensions.includes(extension)) {
      alert("Please upload a PDF, DOCX, or TXT file.");
      event.target.value = "";
      return;
    }

    setFile(selectedFile);
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    if (loading) return;

    if (file) {
      onAnalyzeJD(file);
      setFile(null);
      setMessage("");
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }

    if (message.trim()) {
      onSendMessage(message.trim());
      setMessage("");
    }
  };

  return (
    <form className="chat-input-wrapper" onSubmit={handleSubmit}>
      <FilePreview file={file} onRemove={() => {
        setFile(null);
        if (fileInputRef.current) fileInputRef.current.value = "";
      }} />

      <div className="chat-input-box">
        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,.docx,.txt"
          hidden
          onChange={handleFileChange}
        />

        <button
          type="button"
          className="input-icon-button"
          onClick={() => fileInputRef.current?.click()}
          title="Attach job description"
          disabled={loading}
        >
          <Paperclip size={20} />
        </button>

        <textarea
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          placeholder={
            file
              ? "Click Analyze JD to analyze your document..."
              : "Ask me anything about my skills, projects, or experience..."
          }
          rows={1}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.shiftKey) {
              event.preventDefault();
              handleSubmit(event);
            }
          }}
        />

        {file && (
          <button
            type="button"
            className="analyze-button"
            onClick={() => {
              onAnalyzeJD(file);
              setFile(null);
              if (fileInputRef.current) fileInputRef.current.value = "";
            }}
            disabled={loading}
          >
            <BriefcaseBusiness size={16} />
            Analyze JD
          </button>
        )}

        <button
          type="submit"
          className="send-button"
          disabled={loading || (!message.trim() && !file)}
          title="Send message"
        >
          <Send size={17} />
        </button>
      </div>

      <p className="input-disclaimer">
        AI-generated responses may contain errors. Verify important information.
      </p> 
    </form>
  );
}

export default ChatInput;
