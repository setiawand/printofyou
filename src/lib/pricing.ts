import type { FigureStyle, FulfillmentType } from "@/types/database";

export const STYLES: { value: FigureStyle; label: string }[] = [
  { value: "chibi", label: "Chibi" },
  { value: "simpsons", label: "Simpsons" },
  { value: "minecraft", label: "Minecraft" },
  { value: "8bit", label: "8-Bit" },
];

// Placeholder pricing — PRD.md leaves final consumer pricing as an open
// question (see Open Questions: Tripo cost, filament/electricity cost).
// Replace with real published prices before launch.
export const FULFILLMENT_OPTIONS: {
  value: FulfillmentType;
  label: string;
  priceIdr: number;
  shippingIdr: number;
}[] = [
  { value: "print_9cm", label: "Cetak 9cm", priceIdr: 249_000, shippingIdr: 20_000 },
  { value: "print_12cm", label: "Cetak 12cm", priceIdr: 349_000, shippingIdr: 25_000 },
  { value: "digital", label: "File Digital", priceIdr: 99_000, shippingIdr: 0 },
];

export const MAX_REVISIONS = 3;

export function getFulfillmentOption(type: FulfillmentType) {
  const option = FULFILLMENT_OPTIONS.find((o) => o.value === type);
  if (!option) {
    throw new Error(`Unknown fulfillment type: ${type}`);
  }
  return option;
}

export function formatIdr(amount: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
}
