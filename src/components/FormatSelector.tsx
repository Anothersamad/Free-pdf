"use client";

import type { FileCategory, FormatOption } from "@/lib/types";
import {
  IMAGE_FORMATS,
  AUDIO_FORMATS,
  VIDEO_FORMATS,
  DOCUMENT_FORMATS,
} from "@/lib/types";

const formatMap: Record<FileCategory, FormatOption[]> = {
  image: IMAGE_FORMATS,
  audio: AUDIO_FORMATS,
  video: VIDEO_FORMATS,
  document: DOCUMENT_FORMATS,
};

interface Props {
  category: FileCategory;
  value: string;
  onChange: (fmt: string) => void;
}

export default function FormatSelector({ category, value, onChange }: Props) {
  const formats = formatMap[category];

  return (
    <div className="flex items-center gap-3">
      <label className="text-sm font-medium text-zinc-600 dark:text-zinc-400">
        Convert to:
      </label>
      <div className="flex flex-wrap gap-1.5">
        {formats.map((fmt) => (
          <button
            key={fmt.value}
            onClick={() => onChange(fmt.value)}
            className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-all ${
              value === fmt.value
                ? "bg-violet-600 text-white shadow-sm"
                : "bg-zinc-100 text-zinc-600 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-700"
            }`}
          >
            {fmt.label}
          </button>
        ))}
      </div>
    </div>
  );
}
