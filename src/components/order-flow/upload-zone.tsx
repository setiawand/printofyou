"use client";

import { useRef, useState } from "react";

const MAX_SIZE_BYTES = 10 * 1024 * 1024;
const ACCEPTED_TYPES = ["image/jpeg", "image/png"];

export function UploadZone({
  onFileSelected,
}: {
  onFileSelected: (file: File, previewUrl: string) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  function handleFile(file: File | undefined) {
    if (!file) return;

    if (!ACCEPTED_TYPES.includes(file.type)) {
      setError("Format tidak didukung. Gunakan JPG atau PNG.");
      return;
    }
    if (file.size > MAX_SIZE_BYTES) {
      setError("Ukuran file maksimal 10MB.");
      return;
    }

    setError(null);
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    onFileSelected(file, url);
  }

  return (
    <div className="flex flex-col gap-3">
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        className={
          previewUrl
            ? "flex flex-col items-center justify-center gap-3 border-2 border-solid border-ok bg-paper-3 p-6 text-center"
            : "flex flex-col items-center justify-center gap-3 border-2 border-dashed border-line bg-paper-3 p-10 text-center hover:border-ink"
        }
      >
        {previewUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={previewUrl}
            alt="Foto yang diunggah"
            className="h-40 w-40 rounded-full object-cover"
          />
        ) : (
          <>
            <span className="font-display text-lg text-ink">UNGGAH FOTO</span>
            <span className="font-body text-sm text-ink-soft">
              JPG atau PNG, maks 10MB
            </span>
          </>
        )}
      </button>

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png"
        className="hidden"
        onChange={(e) => handleFile(e.target.files?.[0])}
      />

      {error && <p className="font-data text-xs text-stamp">{error}</p>}
    </div>
  );
}
