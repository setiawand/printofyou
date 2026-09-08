"use client";

import { useMemo, useState } from "react";
import type { FigureStyle, FulfillmentType } from "@/types/database";
import { MAX_REVISIONS, getFulfillmentOption, formatIdr } from "@/lib/pricing";
import { TicketStripHeader } from "./ticket-strip-header";
import { UploadZone } from "./upload-zone";
import { StyleCards, FulfillmentCards } from "./style-fulfillment-cards";
import { PreviewStage } from "./preview-stage";
import { ApprovalStamp } from "./approval-stamp";
import { ButtonPrimary, ButtonStamp, ButtonGhost } from "./buttons";
import type { Step } from "./types";

function generateOrderCode() {
  const year = new Date().getFullYear();
  const suffix = Math.floor(1000 + Math.random() * 9000);
  return `FGK-${year}-${suffix}`;
}

export function OrderFlow() {
  const [step, setStep] = useState<Step>("FOTO");

  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreviewUrl, setPhotoPreviewUrl] = useState<string | null>(null);

  const [style, setStyle] = useState<FigureStyle | null>(null);
  const [fulfillmentType, setFulfillmentType] =
    useState<FulfillmentType | null>(null);
  const [digitalTermsAccepted, setDigitalTermsAccepted] = useState(false);

  const [isGenerating, setIsGenerating] = useState(false);
  const [revisionsUsed, setRevisionsUsed] = useState(0);
  const [approvedAt, setApprovedAt] = useState<string | null>(null);
  const [orderCode] = useState(generateOrderCode);

  const fulfillment = fulfillmentType ? getFulfillmentOption(fulfillmentType) : null;
  const total = fulfillment ? fulfillment.priceIdr + fulfillment.shippingIdr : 0;

  const canProceedFromGaya = useMemo(() => {
    if (!style || !fulfillmentType) return false;
    if (fulfillmentType === "digital" && !digitalTermsAccepted) return false;
    return true;
  }, [style, fulfillmentType, digitalTermsAccepted]);

  function handlePay() {
    // Placeholder: real flow posts to /api/orders then
    // /api/orders/[id]/checkout to get a Midtrans Snap token, and only
    // advances once the payment webhook confirms — never on this client
    // event alone. This local mock simulates that confirmation for the
    // no-backend UI shell.
    setStep("CEK");
    setIsGenerating(true);
    window.setTimeout(() => setIsGenerating(false), 1800);
  }

  function handleRequestRevision() {
    if (revisionsUsed >= MAX_REVISIONS) return;
    setRevisionsUsed((n) => n + 1);
    setIsGenerating(true);
    window.setTimeout(() => setIsGenerating(false), 1800);
  }

  function handleApproved() {
    setApprovedAt(new Date().toISOString());
    setStep("KIRIM");
  }

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-xl flex-col">
      <TicketStripHeader currentStep={step} />

      <div className="flex flex-1 flex-col gap-6 p-6">
        {step === "FOTO" && (
          <section className="flex flex-col gap-4">
            <h1 className="font-display text-xl text-ink">Unggah Fotomu</h1>
            <UploadZone
              onFileSelected={(file, url) => {
                setPhotoFile(file);
                setPhotoPreviewUrl(url);
              }}
            />
            <ButtonPrimary
              disabled={!photoFile}
              onClick={() => setStep("GAYA")}
            >
              Lanjut
            </ButtonPrimary>
          </section>
        )}

        {step === "GAYA" && (
          <section className="flex flex-col gap-6">
            <div className="flex flex-col gap-3">
              <h2 className="font-display text-lg text-ink">Pilih Gaya</h2>
              <StyleCards selected={style} onSelect={setStyle} />
            </div>

            <div className="flex flex-col gap-3">
              <h2 className="font-display text-lg text-ink">Pilih Ukuran</h2>
              <FulfillmentCards
                selected={fulfillmentType}
                onSelect={setFulfillmentType}
              />
            </div>

            {fulfillmentType === "digital" && (
              <label className="flex items-start gap-2 font-body text-sm text-ink-soft">
                <input
                  type="checkbox"
                  checked={digitalTermsAccepted}
                  onChange={(e) => setDigitalTermsAccepted(e.target.checked)}
                  className="mt-1"
                />
                Saya memahami file digital ini hanya untuk penggunaan pribadi,
                tidak untuk diperjualbelikan.
              </label>
            )}

            {fulfillment && (
              <div className="flex items-center justify-between border-t border-dashed border-line pt-4">
                <span className="font-body text-sm text-ink-soft">Total</span>
                <span className="font-data text-lg font-semibold text-stamp">
                  {formatIdr(total)}
                </span>
              </div>
            )}

            <div className="flex gap-3">
              <ButtonGhost onClick={() => setStep("FOTO")}>Kembali</ButtonGhost>
              <ButtonPrimary
                disabled={!canProceedFromGaya}
                onClick={() => setStep("BAYAR")}
                className="flex-1"
              >
                Lanjut ke Pembayaran
              </ButtonPrimary>
            </div>
          </section>
        )}

        {step === "BAYAR" && fulfillment && (
          <section className="flex flex-col gap-6">
            <h2 className="font-display text-lg text-ink">Pembayaran</h2>
            <div className="flex flex-col gap-2 border border-line bg-paper-3 p-4">
              <div className="flex justify-between font-body text-sm">
                <span className="text-ink-soft">Harga</span>
                <span className="font-data">{formatIdr(fulfillment.priceIdr)}</span>
              </div>
              {fulfillment.shippingIdr > 0 && (
                <div className="flex justify-between font-body text-sm">
                  <span className="text-ink-soft">Ongkir</span>
                  <span className="font-data">
                    {formatIdr(fulfillment.shippingIdr)}
                  </span>
                </div>
              )}
              <div className="flex justify-between border-t border-dashed border-line pt-2 font-body text-sm font-semibold">
                <span>Total</span>
                <span className="font-data text-stamp">{formatIdr(total)}</span>
              </div>
            </div>

            <p className="font-body text-sm text-ink-soft">
              QRIS · GoPay · Transfer Bank (via Midtrans)
            </p>

            <div className="flex gap-3">
              <ButtonGhost onClick={() => setStep("GAYA")}>Kembali</ButtonGhost>
              <ButtonStamp onClick={handlePay} className="flex-1">
                Bayar Sekarang
              </ButtonStamp>
            </div>
          </section>
        )}

        {step === "CEK" && fulfillmentType && (
          <section className="flex flex-col gap-6">
            <h2 className="font-display text-lg text-ink">
              {isGenerating ? "Membuat Model 3D..." : "Cek Desainmu"}
            </h2>

            <PreviewStage photoUrl={photoPreviewUrl} isGenerating={isGenerating} />

            {!isGenerating && (
              <>
                <p className="font-data text-xs text-ink-soft">
                  Revisi digunakan: {revisionsUsed}/{MAX_REVISIONS}
                </p>

                <div className="flex gap-3">
                  <ButtonGhost
                    disabled={revisionsUsed >= MAX_REVISIONS}
                    onClick={handleRequestRevision}
                    className="flex-1"
                  >
                    Minta Revisi
                  </ButtonGhost>
                </div>

                <div className="flex flex-col items-center gap-3 border-t border-dashed border-line pt-6">
                  <p className="font-body text-center text-sm text-ink-soft">
                    Dengan menyetujui, proses{" "}
                    {fulfillmentType === "digital" ? "pengiriman file" : "cetak"}{" "}
                    akan dimulai dan tidak dapat dibatalkan.
                  </p>
                  <ApprovalStamp
                    fulfillmentType={fulfillmentType}
                    onApproved={handleApproved}
                  />
                </div>
              </>
            )}
          </section>
        )}

        {step === "KIRIM" && (
          <section className="flex flex-col items-center gap-4 text-center">
            <h2 className="font-display text-xl text-ok">Desain Disetujui!</h2>
            <p className="font-data text-sm text-ink-soft">
              Pesanan #{orderCode}
            </p>
            {approvedAt && (
              <p className="font-data text-xs text-ink-soft">
                Disetujui: {new Date(approvedAt).toLocaleString("id-ID")}
              </p>
            )}
            <p className="font-body text-sm text-ink-soft">
              {fulfillmentType === "digital"
                ? "File digitalmu akan dikirim via WhatsApp segera."
                : "Estimasi selesai cetak & kirim: maks. 3 hari kerja sejak persetujuan."}
            </p>
          </section>
        )}
      </div>
    </div>
  );
}
