import type { ButtonHTMLAttributes } from "react";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement>;

function cx(...classes: (string | false | undefined)[]) {
  return classes.filter(Boolean).join(" ");
}

const base =
  "inline-flex items-center justify-center gap-2 px-6 py-3 font-body font-semibold text-sm uppercase tracking-wide transition-transform disabled:opacity-40 disabled:pointer-events-none active:scale-[0.98]";

export function ButtonPrimary({ className, ...props }: ButtonProps) {
  return (
    <button
      className={cx(base, "bg-ink text-paper-3 hover:bg-ink/90", className)}
      {...props}
    />
  );
}

export function ButtonStamp({ className, ...props }: ButtonProps) {
  return (
    <button
      className={cx(base, "bg-stamp text-paper-3 hover:bg-stamp/90", className)}
      {...props}
    />
  );
}

export function ButtonGhost({ className, ...props }: ButtonProps) {
  return (
    <button
      className={cx(
        base,
        "bg-transparent text-ink border border-ink hover:bg-ink/5",
        className,
      )}
      {...props}
    />
  );
}
