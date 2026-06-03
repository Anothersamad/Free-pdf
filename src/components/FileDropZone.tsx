"use client";

import { useCallback, useState, useRef } from "react";
import type { FileCategory } from "@/lib/types";
import { ACCEPTED_TYPES } from "@/lib/types";

interface Props {
  category: FileCategory;
  onFiles: (files: File[]) => void;
}

export default function FileDropZone({ category, onFiles }: Props) {
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragging(false);
      const files = Array.from(e.dataTransfer.files);
      if (files.length > 0) onFiles(files);
    },
    [onFiles]
  );

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const files = Array.from(e.target.files ?? []);
      if (files.length > 0) onFiles(files);
      if (inputRef.current) inputRef.current.value = "";
    },
    [onFiles]
  );

  const label: Record<FileCategory, string> = {
    image: "images",
    audio: "audio files",
    video: "videos",
    document: "documents",
  };

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={handleDrop}
      onClick={() => inputRef.current?.click()}
      className={`group relative cursor-pointer rounded-2xl border-2 border-dashed p-12 text-center transition-all ${
        dragging
          ? "border-violet-500 bg-violet-50/50 dark:bg-violet-950/20"
          : "border-zinc-200 bg-zinc-50/50 hover:border-violet-300 hover:bg-violet-50/30 dark:border-zinc-700 dark:bg-zinc-900/30 dark:hover:border-violet-700 dark:hover:bg-violet-950/10"
      }`}
    >
      <input
        ref={inputRef}
        type="file"
        multiple
        accept={ACCEPTED_TYPES[category]}
        onChange={handleChange}
        className="hidden"
      />

      <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-100 text-violet-600 transition-transform group-hover:scale-110 dark:bg-violet-900/30 dark:text-violet-400">
        <svg className="h-7 w-7" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5m-13.5-9L12 3m0 0 4.5 4.5M12 3v13.5" />
        </svg>
      </div>

      <p className="text-base font-medium text-zinc-700 dark:text-zinc-300">
        Drop {label[category]} here or{" "}
        <span className="text-violet-600 dark:text-violet-400">browse</span>
      </p>
      <p className="mt-1.5 text-sm text-zinc-400 dark:text-zinc-500">
        All processing happens in your browser — files never leave your device
      </p>
    </div>
  );
}
