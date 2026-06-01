import { useState } from "react";
import { Download, ImageIcon, FileText, Music, Video, Archive } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";

interface AttachmentPreviewProps {
  fileUrl?: string;
  fileName?: string;
  fileSize?: string;
  mimeType?: string;
  uploadProgress?: number;
  isUploading?: boolean;
}

const getFileIcon = (mimeType?: string, fileName?: string) => {
  const ext = fileName?.split(".").pop()?.toLowerCase() ?? "";
  if (mimeType?.startsWith("image/")) return <ImageIcon className="h-4 w-4 text-blue-400" />;
  if (mimeType?.startsWith("audio/")) return <Music className="h-4 w-4 text-purple-400" />;
  if (mimeType?.startsWith("video/")) return <Video className="h-4 w-4 text-pink-400" />;
  if (mimeType === "application/pdf" || ext === "pdf") return <FileText className="h-4 w-4 text-red-400" />;
  if (["zip", "rar", "7z", "tar", "gz"].includes(ext)) return <Archive className="h-4 w-4 text-amber-400" />;
  if (["doc", "docx"].includes(ext)) return <FileText className="h-4 w-4 text-blue-500" />;
  if (["xls", "xlsx"].includes(ext)) return <FileText className="h-4 w-4 text-green-500" />;
  return <FileText className="h-4 w-4 text-muted-foreground" />;
};

const AttachmentPreview = ({
  fileUrl,
  fileName,
  fileSize,
  mimeType,
  uploadProgress = 0,
  isUploading = false,
}: AttachmentPreviewProps) => {
  const [imgLoaded, setImgLoaded] = useState(false);
  const isImage = mimeType?.startsWith("image/") && !!fileUrl;

  if (isUploading) {
    return (
      <div className="flex flex-col gap-1.5 min-w-[160px]">
        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-secondary/70">
            {getFileIcon(mimeType, fileName)}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium truncate max-w-[130px] sm:max-w-[180px]">{fileName}</p>
            <p className="text-xs text-muted-foreground">{fileSize}</p>
          </div>
        </div>
        <Progress value={uploadProgress} className="h-1" />
        <p className="text-[10px] text-muted-foreground text-right">{uploadProgress}%</p>
      </div>
    );
  }

  if (isImage) {
    return (
      <div className="space-y-1.5">
        <div className="relative w-full max-w-[260px]">
          {!imgLoaded && <Skeleton className="w-full h-[160px] sm:h-[180px] rounded-lg" />}
          <img
            src={fileUrl}
            alt={fileName ?? ""}
            className={`w-full max-w-[260px] max-h-[220px] sm:max-h-[260px] rounded-lg object-cover cursor-pointer transition-opacity ${
              imgLoaded ? "opacity-100" : "opacity-0 absolute inset-0"
            }`}
            onLoad={() => setImgLoaded(true)}
            onClick={() => window.open(fileUrl, "_blank")}
          />
        </div>
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs text-muted-foreground truncate max-w-[130px] sm:max-w-[180px]">
            {fileName}
          </p>
          <a
            href={fileUrl}
            download={fileName}
            className="text-muted-foreground hover:text-foreground transition-colors"
            onClick={(e) => e.stopPropagation()}
          >
            <Download className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2.5">
      <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-secondary/70">
        {getFileIcon(mimeType, fileName)}
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium truncate max-w-[130px] sm:max-w-[180px]">{fileName}</p>
        <p className="text-xs text-muted-foreground">{fileSize}</p>
      </div>
      {fileUrl && (
        <a
          href={fileUrl}
          download={fileName}
          className="flex-shrink-0 text-muted-foreground hover:text-foreground transition-colors"
          onClick={(e) => e.stopPropagation()}
        >
          <Download className="h-4 w-4" />
        </a>
      )}
    </div>
  );
};

export default AttachmentPreview;
