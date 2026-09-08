"use client";

export function PreviewStage({
  photoUrl,
  isGenerating,
}: {
  photoUrl: string | null;
  isGenerating: boolean;
}) {
  return (
    <div
      className="relative flex aspect-square w-full items-center justify-center overflow-hidden border border-line"
      style={{
        backgroundColor: "var(--paper-3)",
        backgroundImage:
          "linear-gradient(var(--line) 1px, transparent 1px), linear-gradient(90deg, var(--line) 1px, transparent 1px)",
        backgroundSize: "16px 16px",
      }}
    >
      {photoUrl && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={photoUrl}
          alt="Pratinjau figur"
          className={
            isGenerating
              ? "h-48 w-48 rounded-full object-cover grayscale"
              : "h-48 w-48 rounded-full object-cover transition-all duration-700"
          }
        />
      )}

      {isGenerating && (
        <div
          className="absolute inset-x-0 h-1 animate-pulse bg-carbon/60"
          style={{ top: "50%" }}
        />
      )}
    </div>
  );
}
