import { useState, useCallback } from "react";
import { apiClient } from "@/api/client";
import { toast } from "sonner";

const MAX_FILE_SIZE = 100 * 1024 * 1024;

const ALLOWED_MIME: Set<string> = new Set([
  "image/jpeg", "image/png", "image/gif", "image/webp", "image/svg+xml",
  "video/mp4", "video/webm", "video/ogg",
  "audio/mpeg", "audio/ogg", "audio/wav", "audio/webm",
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.ms-excel",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "application/vnd.ms-powerpoint",
  "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  "text/plain", "text/csv",
  "application/zip",
  "application/x-zip-compressed",
  "application/x-7z-compressed",
]);

export interface UploadResult {
  fileUrl: string;
  fileName: string;
  fileSize: string;
  mimeType: string;
}

export interface UseFileUploadReturn {
  upload: (file: File, roomId: string) => Promise<UploadResult | null>;
  progress: number;
  isUploading: boolean;
  reset: () => void;
}

export const formatFileSize = (bytes: number): string => {
  if (bytes < 1024) return `${bytes} Б`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} КБ`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} МБ`;
};

export const useFileUpload = (): UseFileUploadReturn => {
  const [progress, setProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);

  const reset = useCallback(() => {
    setProgress(0);
    setIsUploading(false);
  }, []);

  const upload = useCallback(async (file: File, roomId: string): Promise<UploadResult | null> => {
    if (file.size > MAX_FILE_SIZE) {
      toast.error("Файл слишком большой", {
        description: `Максимум 100 МБ, файл: ${formatFileSize(file.size)}`,
      });
      return null;
    }
    if (!ALLOWED_MIME.has(file.type)) {
      toast.error("Тип файла не разрешён", { description: file.type || "неизвестный тип" });
      return null;
    }

    setIsUploading(true);
    setProgress(0);

    try {
      // Шаг 1: получаем presigned PUT URL от бекенда
      const { data } = await apiClient.post<{ uploadUrl: string; fileUrl: string }>(
        "/api/upload/presign",
        { fileName: file.name, mimeType: file.type, roomId }
      );

      // Шаг 2: PUT напрямую в MinIO через XHR (fetch не поддерживает onprogress)
      await new Promise<void>((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhr.upload.addEventListener("progress", (e) => {
          if (e.lengthComputable) setProgress(Math.round((e.loaded / e.total) * 100));
        });
        xhr.addEventListener("load", () => {
          xhr.status >= 200 && xhr.status < 300
            ? resolve()
            : reject(new Error(`HTTP ${xhr.status}`));
        });
        xhr.addEventListener("error", () => reject(new Error("Ошибка сети")));
        xhr.open("PUT", data.uploadUrl);
        xhr.setRequestHeader("Content-Type", file.type);
        xhr.send(file);
      });

      return {
        fileUrl: data.fileUrl,
        fileName: file.name,
        fileSize: formatFileSize(file.size),
        mimeType: file.type,
      };
    } catch (err) {
      toast.error("Не удалось загрузить файл", {
        description: err instanceof Error ? err.message : undefined,
      });
      return null;
    } finally {
      setIsUploading(false);
    }
  }, []);

  return { upload, progress, isUploading, reset };
};
