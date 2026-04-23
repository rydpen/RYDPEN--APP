import { useEffect, useState } from "react";
import { X, FileText, Image as ImageIcon, Check, RotateCw } from "lucide-react";

export interface Attachment {
  id: string;
  file: File;
  preview?: string; // object URL for images
  progress: number; // 0-100
  status: "uploading" | "done" | "failed";
}

interface Props {
  att: Attachment;
  onRemove: (id: string) => void;
  onRetry?: (id: string) => void;
}

const formatSize = (b: number) => {
  if (b < 1024) return `${b} B`;
  if (b < 1024 * 1024) return `${(b / 1024).toFixed(0)} KB`;
  return `${(b / 1024 / 1024).toFixed(1)} MB`;
};

const truncate = (s: string, n = 18) =>
  s.length > n ? s.slice(0, n - 3) + "..." : s;

const AttachmentChip = ({ att, onRemove, onRetry }: Props) => {
  const [showCheck, setShowCheck] = useState(false);
  const isImage = att.file.type.startsWith("image/");

  useEffect(() => {
    if (att.status === "done") {
      setShowCheck(true);
      const t = setTimeout(() => setShowCheck(false), 1500);
      return () => clearTimeout(t);
    }
  }, [att.status]);

  return (
    <div
      className={`relative flex items-center gap-2 rounded-xl border bg-card pl-1.5 pr-2 py-1.5 flex-shrink-0 min-w-[160px] max-w-[200px] overflow-hidden transition-colors ${
        att.status === "failed" ? "border-destructive/60" : "border-border"
      }`}
      title={att.file.name}
    >
      {/* Thumbnail / icon */}
      <div className="w-9 h-9 rounded-lg bg-muted flex items-center justify-center overflow-hidden flex-shrink-0">
        {isImage && att.preview ? (
          <img src={att.preview} alt="" className="w-full h-full object-cover" />
        ) : isImage ? (
          <ImageIcon size={14} className="text-muted-foreground" />
        ) : (
          <FileText size={14} className="text-muted-foreground" />
        )}
      </div>

      {/* Name + size */}
      <div className="flex-1 min-w-0">
        <div className="text-[11px] font-medium text-foreground truncate leading-tight">
          {truncate(att.file.name)}
        </div>
        <div className="text-[10px] text-muted-foreground leading-tight">
          {att.status === "uploading"
            ? `${Math.floor(att.progress)}%`
            : att.status === "failed"
            ? "Failed"
            : formatSize(att.file.size)}
        </div>
      </div>

      {/* Action: remove / retry / check */}
      {att.status === "failed" && onRetry ? (
        <button
          type="button"
          onClick={() => onRetry(att.id)}
          aria-label="Retry upload"
          className="p-1 rounded-md text-destructive hover:bg-destructive/10"
        >
          <RotateCw size={11} />
        </button>
      ) : showCheck ? (
        <Check size={12} className="text-emerald-500" />
      ) : null}
      <button
        type="button"
        onClick={() => onRemove(att.id)}
        aria-label="Remove attachment"
        className="p-1 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted"
      >
        <X size={11} />
      </button>

      {/* Progress bar */}
      {att.status === "uploading" && (
        <div className="absolute left-0 right-0 bottom-0 h-0.5 bg-muted overflow-hidden">
          <div
            className="h-full bg-primary transition-[width] duration-150 ease-out"
            style={{ width: `${att.progress}%` }}
          />
        </div>
      )}
    </div>
  );
};

export default AttachmentChip;