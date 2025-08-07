import { useCallback } from "react";
import { CloudUpload, FileIcon, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface FileDropzoneProps {
  file: File | null;
  onFileSelect: (file: File | null) => void;
  testId?: string;
}

export default function FileDropzone({ file, onFileSelect, testId }: FileDropzoneProps) {
  const handleDrop = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      const droppedFile = e.dataTransfer.files[0];
      if (droppedFile) {
        onFileSelect(droppedFile);
      }
    },
    [onFileSelect]
  );

  const handleFileInput = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const selectedFile = e.target.files?.[0];
      if (selectedFile) {
        onFileSelect(selectedFile);
      }
    },
    [onFileSelect]
  );

  const handleClearFile = () => {
    onFileSelect(null);
  };

  return (
    <div className="space-y-4">
      {!file ? (
        <div
          className={cn(
            "border-2 border-dashed border-neutral-300 rounded-lg p-8 text-center hover:border-primary transition-colors cursor-pointer",
            "focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20"
          )}
          onDrop={handleDrop}
          onDragOver={(e) => e.preventDefault()}
          onDragEnter={(e) => e.preventDefault()}
          data-testid={testId}
        >
          <input
            type="file"
            className="sr-only"
            id="file-upload"
            accept=".pdf,.doc,.docx,.mp4,.avi,.mov,.txt,.md"
            onChange={handleFileInput}
            data-testid={`${testId}-input`}
          />
          <label htmlFor="file-upload" className="cursor-pointer">
            <div className="w-12 h-12 bg-primary bg-opacity-10 rounded-lg flex items-center justify-center mx-auto mb-4">
              <CloudUpload className="text-primary w-6 h-6" />
            </div>
            <p className="text-sm font-medium text-neutral-800 mb-2">
              Drop files here or click to browse
            </p>
            <p className="text-xs text-neutral-600">
              Support for PDF, DOC, MP4, TXT, and more (max 50MB)
            </p>
          </label>
        </div>
      ) : (
        <div className="flex items-center space-x-3 p-4 bg-neutral-100 rounded-lg" data-testid={`${testId}-selected`}>
          <div className="w-10 h-10 bg-primary bg-opacity-10 rounded-lg flex items-center justify-center">
            <FileIcon className="text-primary w-5 h-5" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-neutral-800 truncate" data-testid={`${testId}-filename`}>
              {file.name}
            </p>
            <p className="text-xs text-neutral-600">
              {Math.round(file.size / 1024)} KB
            </p>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={handleClearFile}
            className="text-neutral-500 hover:text-neutral-700"
            data-testid={`${testId}-remove`}
          >
            <X className="w-4 h-4" />
          </Button>
        </div>
      )}
    </div>
  );
}
