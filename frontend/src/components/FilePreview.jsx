
import { FileText, X } from "lucide-react";

function FilePreview({ file, onRemove }) {
  if (!file) return null;

  return (
    <div className="file-preview">
      <div className="file-icon">
        <FileText size={20} />
      </div>

      <div className="file-details">
        <strong>{file.name}</strong>
        <span>{(file.size / 1024).toFixed(1)} KB</span>
      </div>

      <button
        className="remove-file"
        onClick={onRemove}
        title="Remove file"
        type="button"
      >
        <X size={17} />
      </button>
    </div>
  );
}

export default FilePreview;
