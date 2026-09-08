export const STEPS = ["FOTO", "GAYA", "BAYAR", "CEK", "KIRIM"] as const;

export type Step = (typeof STEPS)[number];
