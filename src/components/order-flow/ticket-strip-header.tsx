import { STEPS, type Step } from "./types";

export function TicketStripHeader({ currentStep }: { currentStep: Step }) {
  const currentIndex = STEPS.indexOf(currentStep);

  return (
    <div className="border-b-2 border-dashed border-line bg-paper-2">
      <ol className="mx-auto flex max-w-2xl items-stretch">
        {STEPS.map((step, index) => {
          const isDone = index < currentIndex;
          const isCurrent = index === currentIndex;

          return (
            <li
              key={step}
              className="relative flex flex-1 flex-col items-center gap-1 border-r border-dashed border-line py-3 last:border-r-0"
            >
              <span
                className={
                  isCurrent
                    ? "font-data text-xs font-semibold text-stamp"
                    : isDone
                      ? "font-data text-xs font-semibold text-ok"
                      : "font-data text-xs text-ink-soft"
                }
              >
                {isDone ? "✓ " : ""}
                {step}
              </span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
