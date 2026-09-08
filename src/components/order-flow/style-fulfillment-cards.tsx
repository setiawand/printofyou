import type { FigureStyle, FulfillmentType } from "@/types/database";
import { FULFILLMENT_OPTIONS, STYLES, formatIdr } from "@/lib/pricing";

function cx(...classes: (string | false | undefined)[]) {
  return classes.filter(Boolean).join(" ");
}

export function StyleCards({
  selected,
  onSelect,
}: {
  selected: FigureStyle | null;
  onSelect: (style: FigureStyle) => void;
}) {
  return (
    <div className="grid grid-cols-2 gap-3">
      {STYLES.map((style) => (
        <button
          key={style.value}
          type="button"
          onClick={() => onSelect(style.value)}
          className={cx(
            "border p-4 text-left transition-colors",
            selected === style.value
              ? "border-2 border-ink bg-paper-2"
              : "border-line bg-paper-3 hover:border-ink-soft",
          )}
        >
          <span className="font-display text-base text-ink">{style.label}</span>
        </button>
      ))}
    </div>
  );
}

export function FulfillmentCards({
  selected,
  onSelect,
}: {
  selected: FulfillmentType | null;
  onSelect: (type: FulfillmentType) => void;
}) {
  return (
    <div className="flex flex-col gap-3">
      {FULFILLMENT_OPTIONS.map((option) => (
        <button
          key={option.value}
          type="button"
          onClick={() => onSelect(option.value)}
          className={cx(
            "flex items-center justify-between border p-4 text-left transition-colors",
            selected === option.value
              ? "border-2 border-ink bg-paper-2"
              : "border-line bg-paper-3 hover:border-ink-soft",
          )}
        >
          <div>
            <p className="font-display text-base text-ink">{option.label}</p>
            {option.shippingIdr > 0 && (
              <p className="font-data text-xs text-ink-soft">
                + {formatIdr(option.shippingIdr)} ongkir
              </p>
            )}
          </div>
          <span className="font-data text-sm font-semibold text-stamp">
            {formatIdr(option.priceIdr)}
          </span>
        </button>
      ))}
    </div>
  );
}
