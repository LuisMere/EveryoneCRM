import { useId, type ReactNode, type Ref } from "react";
import { Icon, type IconName } from "./icon";
import { stagger } from "./stagger";

type Props = {
  icon: IconName;
  title: string;
  headingRef?: Ref<HTMLHeadingElement>;
  className?: string;
  /** Place in the entrance of the page. */
  order?: number;
  children: ReactNode;
};

/** Same shape as a board column: a badge on top of a soft background. */
export function Section({ icon, title, headingRef, className = "", order = 0, children }: Props) {
  const headingId = useId();

  return (
    <section
      aria-labelledby={headingId}
      style={stagger(order)}
      className={`animate-rise relative rounded-[22px] bg-well p-2 pt-9 ${className}`}
    >
      <span className="bg-panel absolute -top-6 left-1/2 grid size-13 -translate-x-1/2 place-items-center rounded-[18px] text-white shadow-card">
        <Icon name={icon} className="size-6" />
      </span>
      <h2
        id={headingId}
        ref={headingRef}
        tabIndex={-1}
        className="pb-3 text-center text-lg font-semibold focus-visible:outline-none"
      >
        {title}
      </h2>
      {children}
    </section>
  );
}

export function EmptySection({ children }: { children: ReactNode }) {
  return (
    <div className="rounded-card border border-dashed border-field-line px-4 py-6 text-center text-ink-muted">
      {children}
    </div>
  );
}
