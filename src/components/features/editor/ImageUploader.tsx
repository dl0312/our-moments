"use client";

import { useRef, useState, type ReactNode } from "react";
import { uploadStoryAsset } from "@/services/upload/actions";
import { Loader2 } from "lucide-react";

interface ImageUploaderProps {
  storyId: string;
  onUpload: (url: string) => void;
  className?: string;
  children?: ReactNode;
}

export function ImageUploader({
  storyId,
  onUpload,
  className,
  children,
}: ImageUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);

  const handleChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !storyId) return;

    setIsUploading(true);
    const formData = new FormData();
    formData.set("file", file);

    const result = await uploadStoryAsset(storyId, formData);
    if (result.url) {
      onUpload(result.url);
    }
    setIsUploading(false);

    // Reset input
    if (inputRef.current) inputRef.current.value = "";
  };

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        onChange={handleChange}
        className="hidden"
      />
      <div
        className={className}
        onClick={() => !isUploading && inputRef.current?.click()}
      >
        {isUploading ? (
          <Loader2 className="h-6 w-6 animate-spin text-base-content/40" />
        ) : (
          children
        )}
      </div>
    </>
  );
}
