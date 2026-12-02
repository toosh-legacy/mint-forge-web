/* eslint-disable @next/next/no-img-element */
import clsx from "clsx";
import type { CSSProperties, ReactNode } from "react";

/* Scrapbook pieces for the lore book. Every size is in cqw (relative to the page), so a page
   reads the same at any width. Styles live in globals.css under "Lore book". */

type Tape = "mint" | "gold" | "rust" | "none";

export function Photo({
  src,
  alt,
  caption,
  tilt = 0,
  ratio = "16 / 9",
  width = "100%",
  tape = ["mint", "gold"],
  className,
  style,
}: {
  src: string;
  alt: string;
  caption?: ReactNode;
  tilt?: number;
  ratio?: string;
  width?: string;
  tape?: [Tape, Tape];
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <figure className={clsx("lb-photo", className)} style={{ width, rotate: `${tilt}deg`, ...style }}>
      {tape[0] !== "none" && <span aria-hidden className="lb-tape lb-tape--l" data-c={tape[0]} />}
      {tape[1] !== "none" && <span aria-hidden className="lb-tape lb-tape--r" data-c={tape[1]} />}
      <img src={src} alt={alt} loading="lazy" decoding="async" draggable={false} style={{ aspectRatio: ratio }} />
      {caption && <figcaption className="lb-hand">{caption}</figcaption>}
    </figure>
  );
}

export function Title({ children, kicker }: { children: ReactNode; kicker?: string }) {
  return (
    <header className="lb-title">
      {kicker && <p className="lb-kicker">{kicker}</p>}
      <h3>{children}</h3>
      <svg aria-hidden viewBox="0 0 120 8" className="lb-flourish">
        <path d="M2 4h46M72 4h46" stroke="currentColor" strokeWidth="1" />
        <path d="M60 0l4 4-4 4-4-4z" fill="var(--mint)" />
        <circle cx="51" cy="4" r="1.3" fill="currentColor" />
        <circle cx="69" cy="4" r="1.3" fill="currentColor" />
      </svg>
    </header>
  );
}

export function P({ children, drop, className }: { children: ReactNode; drop?: boolean; className?: string }) {
  return <p className={clsx("lb-p", drop && "lb-drop", className)}>{children}</p>;
}

export function Quote({ children, by }: { children: ReactNode; by?: string }) {
  return (
    <blockquote className="lb-quote">
      <p>{children}</p>
      {by && <cite>— {by}</cite>}
    </blockquote>
  );
}

/** Handwritten marginalia in mint ink. */
export function Note({ children, tilt = -2, className, style }: { children: ReactNode; tilt?: number; className?: string; style?: CSSProperties }) {
  return (
    <p className={clsx("lb-hand lb-note", className)} style={{ rotate: `${tilt}deg`, ...style }}>
      {children}
    </p>
  );
}

/** Wax seal pressed with the MintForge crystal. */
export function Seal({ className, style }: { className?: string; style?: CSSProperties }) {
  return (
    <span aria-hidden className={clsx("lb-seal", className)} style={style}>
      <img src="/hero/gem.webp" alt="" />
    </span>
  );
}

export function Row({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={clsx("lb-row", className)}>{children}</div>;
}

export function Spacer() {
  return <div className="flex-1" />;
}
