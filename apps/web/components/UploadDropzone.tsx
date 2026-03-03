"use client";

import { DragEvent, useRef } from "react";

interface UploadDropzoneProps {
  file: File | null;
  progress: number;
  onSelect: (file: File | null) => void;
}

export function UploadDropzone({ file, progress, onSelect }: UploadDropzoneProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);

  function onDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    const dropped = event.dataTransfer.files?.[0] ?? null;
    if (dropped && dropped.type === "video/mp4") {
      onSelect(dropped);
    }
  }

  return (
    <section
      className="dropzone"
      role="button"
      tabIndex={0}
      onDrop={onDrop}
      onDragOver={(event) => event.preventDefault()}
      onClick={() => inputRef.current?.click()}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          inputRef.current?.click();
        }
      }}
    >
      <input
        ref={inputRef}
        type="file"
        accept="video/mp4"
        hidden
        onChange={(event) => onSelect(event.target.files?.[0] ?? null)}
      />
      <p>{file ? file.name : "Drop MP4 file here or click to choose"}</p>
      <p className="dropzone__hint">Only MP4 is allowed for MVP.</p>
      <div className="dropzone__progress">
        <div style={{ width: `${progress}%` }} />
      </div>
      <p className="dropzone__hint">Upload progress: {progress}%</p>
    </section>
  );
}
