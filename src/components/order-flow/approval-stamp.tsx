"use client";

import { useState } from "react";
import type { FulfillmentType } from "@/types/database";

export function ApprovalStamp({
  fulfillmentType,
  onApproved,
}: {
  fulfillmentType: FulfillmentType;
  onApproved: () => void;
}) {
  const [pressed, setPressed] = useState(false);
  const label = fulfillmentType === "digital" ? "SIAP UNDUH" : "SIAP CETAK";

  function handlePress() {
    if (pressed) return;
    setPressed(true);
    window.setTimeout(onApproved, 550);
  }

  return (
    <button
      type="button"
      onClick={handlePress}
      disabled={pressed}
      className="mx-auto flex h-32 w-32 items-center justify-center rounded-full border-4 border-stamp text-center disabled:pointer-events-none"
      style={{ mixBlendMode: "multiply" }}
    >
      <span
        className={
          pressed
            ? "animate-stamp-press font-display text-sm font-bold uppercase leading-tight text-stamp"
            : "font-display text-sm font-bold uppercase leading-tight text-stamp opacity-70"
        }
      >
        {label}
      </span>
    </button>
  );
}
