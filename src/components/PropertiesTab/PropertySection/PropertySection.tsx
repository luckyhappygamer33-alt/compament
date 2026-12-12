import { type ReactNode, useId, useState } from "react";

import "./PropertySection.css";

type PropertySectionProps = {
  title: string;
  children: ReactNode;
  nested?: boolean;
};

function SectionIcon({ title }: { title: string }) {
  const name = title.toLowerCase();

  let symbol;

  if (name === "rotation") {
    symbol = (
      <>
        <path d="M20 11a8 8 0 1 0-2 6" />
        <path d="M20 4v7h-7" />
      </>
    );
  } else if (name === "cornerradius" || name === "borderradius") {
    symbol = <path d="M4 20V11a7 7 0 0 1 7-7h9M4 4v4M16 20h4v-4" />;
  } else if (name === "style" || name === "appearance") {
    symbol = (
      <>
        <circle cx="12" cy="12" r="9" />
        <circle cx="8" cy="10" r="1" />
        <circle cx="12" cy="7" r="1" />
        <circle cx="16" cy="10" r="1" />
        <path d="M12 21a3 3 0 0 1-3-3 3 3 0 0 1 3-3h2" />
      </>
    );
  } else if (name === "position" || name === "transform") {
    symbol = (
      <path d="M12 2v20M2 12h20m-14-6 4-4 4 4M8 18l4 4 4-4M6 8l-4 4 4 4m12-8 4 4-4 4" />
    );
  } else {
    symbol = (
      <>
        <rect x="4" y="4" width="16" height="16" rx="3" />
        <path d="M8 12h8M12 8v8" />
      </>
    );
  }

  return (
    <svg
      className="property-section__icon"
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {symbol}
    </svg>
  );
}

export default function PropertySection({
  title,
  children,
  nested = false,
}: PropertySectionProps) {
  const [isOpen, setiSOpen] = useState(true);
  const contentId = useId();

  return (
    <section
      className={`property-section ${nested ? "property-section--nested" : ""}`}
      data-open={isOpen}
    >
      <button
        type="button"
        className="property-section__trigger"
        aria-expanded={isOpen}
        aria-controls={contentId}
        onClick={() => setiSOpen((open) => !open)}
      >
        {!nested && <SectionIcon title={title} />}
        <svg
          className="property-section__chevron"
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
        <span className="property-section__title">{title}</span>
      </button>

      <div
        id={contentId}
        className="property-section__content"
        aria-hidden={!isOpen}
        inert={!isOpen}
      >
        <div className="property-section__inner">
          <div className="property-section__body property-fields">
            {children}
          </div>
        </div>
      </div>
    </section>
  );
}
