"use client";

import { useState, useCallback } from "react";
import type { FileCategory, ConversionFile } from "@/lib/types";
import {
  detectCategory,
  getExtension,
  generateId,
  IMAGE_FORMATS,
  AUDIO_FORMATS,
  VIDEO_FORMATS,
  DOCUMENT_FORMATS,
} from "@/lib/types";
import { convertFile } from "@/lib/converters";
import CategoryTabs from "./CategoryTabs";
import FileDropZone from "./FileDropZone";
import FormatSelector from "./FormatSelector";
import ConversionList from "./ConversionList";

const defaultFormats: Record<FileCategory, string> = {
  image: "png",
  audio: "mp3",
  video: "mp4",
  document: "pdf",
};

const formatListMap: Record<FileCategory, { value: string }[]> = {
  image: IMAGE_FORMATS,
  audio: AUDIO_FORMATS,
  video: VIDEO_FORMATS,
  document: DOCUMENT_FORMATS,
};

export default function Converter() {
  const [category, setCategory] = useState<FileCategory>("image");
  const [outputFormat, setOutputFormat] = useState("png");
  const [files, setFiles] = useState<ConversionFile[]>([]);

  const handleCategoryChange = useCallback(
    (cat: FileCategory) => {
      setCategory(cat);
      setOutputFormat(defaultFormats[cat]);
    },
    []
  );

  const startConversion = useCallback(
    async (entry: ConversionFile) => {
      setFiles((prev) =>
        prev.map((f) =>
          f.id === entry.id ? { ...f, status: "converting" as const } : f
        )
      );

      try {
        const blob = await convertFile(
          entry.file,
          entry.category,
          entry.outputFormat,
          (progress) => {
            setFiles((prev) =>
              prev.map((f) => (f.id === entry.id ? { ...f, progress } : f))
            );
          }
        );

        const url = URL.createObjectURL(blob);
        setFiles((prev) =>
          prev.map((f) =>
            f.id === entry.id
              ? { ...f, status: "done" as const, progress: 100, outputBlob: blob, outputUrl: url }
              : f
          )
        );
      } catch (err) {
        const message = err instanceof Error ? err.message : "Conversion failed";
        setFiles((prev) =>
          prev.map((f) =>
            f.id === entry.id
              ? { ...f, status: "error" as const, error: message }
              : f
          )
        );
      }
    },
    []
  );

  const handleFiles = useCallback(
    (incoming: File[]) => {
      const newEntries: ConversionFile[] = incoming.map((file) => {
        const detected = detectCategory(file);
        const cat = detected ?? category;
        const ext = getExtension(file);

        let fmt = outputFormat;
        const available = formatListMap[cat];
        if (!available.some((f) => f.value === fmt)) {
          fmt = defaultFormats[cat];
        }

        return {
          id: generateId(),
          file,
          name: file.name,
          size: file.size,
          category: cat,
          inputFormat: ext,
          outputFormat: fmt,
          status: "pending" as const,
          progress: 0,
        };
      });

      setFiles((prev) => [...prev, ...newEntries]);

      for (const entry of newEntries) {
        startConversion(entry);
      }
    },
    [category, outputFormat, startConversion]
  );

  const handleRemove = useCallback((id: string) => {
    setFiles((prev) => {
      const file = prev.find((f) => f.id === id);
      if (file?.outputUrl) URL.revokeObjectURL(file.outputUrl);
      return prev.filter((f) => f.id !== id);
    });
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <CategoryTabs active={category} onChange={handleCategoryChange} />
        <FormatSelector
          category={category}
          value={outputFormat}
          onChange={setOutputFormat}
        />
      </div>

      <FileDropZone category={category} onFiles={handleFiles} />

      <ConversionList files={files} onRemove={handleRemove} />
    </div>
  );
}
