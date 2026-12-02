"use client";

import { useCallback, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { animate, motion, useMotionValue, useReducedMotion, useTransform, type PanInfo } from "motion/react";
import { BookNav, PAGES } from "./pages";
import "./lore.css";

const N = PAGES.length;
const ease = [0.16, 1, 0.3, 1] as const;

/** Two-page spread from lg up; one page at a time below. */
const SPREAD_QUERY = "(min-width: 1024px)";
function useSpread() {
  return useSyncExternalStore(
    (cb) => {
      const m = window.matchMedia(SPREAD_QUERY);
      m.addEventListener("change", cb);
      return () => m.removeEventListener("change", cb);
    },
    () => window.matchMedia(SPREAD_QUERY).matches,
    () => false,
  );
}

function Page({ index, side }: { index: number; side: "left" | "right" | "single" }) {
  if (index < 0 || index >= N) return <div className={`lb-page lb-page--${side}`} />;
  const page = PAGES[index];
  return (
    <article className={`lb-page lb-page--${side}`} aria-label={`Page ${index + 1} of ${N}`}>
      <div className="lb-inner">
        <div className="lb-head">
          <span className="lb-kicker">{page.kicker}</span>
          <span className="lb-pageno">
            Page {index + 1} of {N}
          </span>
        </div>
        {page.body}
      </div>
    </article>
  );
}

/** Curled arrow drawn like an ink stroke — a nod to the book-and-quill page arrows. */
function TurnButton({ dir, disabled, onClick, className }: { dir: 1 | -1; disabled: boolean; onClick: () => void; className?: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={dir === 1 ? "Next page" : "Previous page"}
      className={`lb-turn ${className ?? ""}`}
    >
      <svg viewBox="0 0 40 28" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" style={dir === -1 ? { scale: "-1 1" } : undefined}>
        <path d="M5 22c2-9 9-14 22-14" />
        <path d="M21 2l7 6-7 6" />
      </svg>
    </button>
  );
}

export function LoreBook() {
  const spread = useSpread();
  const reduce = useReducedMotion();
  const step = spread ? 2 : 1;

  // In spread mode `page` is the left-hand page and is always even.
  const [rawPage, setPage] = useState(0);
  const page = spread ? rawPage - (rawPage % 2) : rawPage;
  const [flip, setFlip] = useState<1 | -1 | null>(null);
  const busy = useRef(false);
  const rot = useMotionValue(0);
  const shade = useTransform(rot, (r) => Math.sin((Math.abs(r) * Math.PI) / 180) * 0.4);
  const backShade = useTransform(shade, (s) => s * 0.8);

  const canNext = page + step < N;
  const canPrev = page > 0;

  const turn = useCallback(
    (dir: 1 | -1) => {
      if (busy.current) return;
      if (dir === 1 ? !canNext : !canPrev) return;
      if (reduce) {
        setPage(page + dir * step);
        return;
      }
      busy.current = true;
      // Spread: forward leaf hinges on the spine and swings left (0 → -180); backward swings right.
      // Single: the page lifts off to the left going forward, and drops back in going back.
      const [from, to] = spread ? (dir === 1 ? [0, -180] : [0, 180]) : dir === 1 ? [0, -180] : [-180, 0];
      rot.set(from);
      setFlip(dir);
      animate(rot, to, { duration: 0.85, ease: [0.65, 0.05, 0.36, 1] }).then(() => {
        setPage(page + dir * step);
        setFlip(null);
        rot.set(0);
        busy.current = false;
      });
    },
    [canNext, canPrev, page, reduce, rot, spread, step],
  );

  const goTo = useCallback(
    (target: number) => {
      if (busy.current) return;
      setPage(Math.max(0, Math.min(N - 1, target)));
    },
    [],
  );

  const onPanEnd = (_: PointerEvent, info: PanInfo) => {
    if (Math.abs(info.offset.x) < 50 || Math.abs(info.offset.x) < Math.abs(info.offset.y)) return;
    turn(info.offset.x < 0 ? 1 : -1);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowRight") turn(1);
    else if (e.key === "ArrowLeft") turn(-1);
    else return;
    e.preventDefault();
  };

  let pagesView: ReactNode;
  if (spread) {
    const left = flip === -1 ? page - 2 : page;
    const right = flip === 1 ? page + 3 : page + 1;
    const [front, back] = flip === 1 ? [page + 1, page + 2] : [page, page - 1];
    pagesView = (
      <>
        <Page index={left} side="left" />
        <Page index={right} side="right" />
        {flip && (
          <motion.div
            aria-hidden
            className={`lb-leaf ${flip === 1 ? "lb-leaf--right" : "lb-leaf--left"}`}
            style={{ rotateY: rot }}
          >
            <div className="lb-face">
              <Page index={front} side={flip === 1 ? "right" : "left"} />
              <motion.div className="lb-leaf-shade" style={{ opacity: shade }} />
            </div>
            <div className="lb-face lb-face--back">
              <Page index={back} side={flip === 1 ? "left" : "right"} />
              <motion.div className="lb-leaf-shade" style={{ opacity: backShade }} />
            </div>
          </motion.div>
        )}
        <div aria-hidden className="lb-gutter" />
      </>
    );
  } else {
    const under = flip === 1 ? page + 1 : page;
    const leafPage = flip === 1 ? page : page - 1;
    pagesView = (
      <>
        <Page index={under} side="single" />
        {flip && (
          <motion.div aria-hidden className="lb-leaf lb-leaf--single" style={{ rotateY: rot }}>
            <div className="lb-face">
              <Page index={leafPage} side="single" />
              <motion.div className="lb-leaf-shade" style={{ opacity: shade }} />
            </div>
            <div className="lb-face lb-face--back">
              <div className="lb-page lb-page--single" />
            </div>
          </motion.div>
        )}
        <div aria-hidden className="lb-stitches lb-stitches--single" />
      </>
    );
  }

  const shown = spread ? `Pages ${page + 1} and ${Math.min(page + 2, N)} of ${N}` : `Page ${page + 1} of ${N}`;

  return (
    <section id="lore" aria-labelledby="lore-title" className="relative px-4 pt-24 pb-16 sm:px-8 md:pt-36 lg:pl-28">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-[70vh]"
        style={{ background: "radial-gradient(45% 55% at 50% 10%, rgba(63,230,212,0.08), transparent 70%)" }}
      />
      <div className="relative mx-auto max-w-6xl">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-15%" }}
          transition={{ duration: 0.9, ease }}
          className="flex flex-col items-center text-center"
        >
          <h2 id="lore-title" className="font-display text-mint-glow text-5xl font-black tracking-[-0.02em] sm:text-7xl">
            The lore of Forgevale
          </h2>
          <p className="mt-5 max-w-xl text-text-dim">
            A Forger’s scrapbook, kept between duels. Turn the pages to learn where the cards came from, and why the world keeps calling you back.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 40, rotateX: 8 }}
          whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
          viewport={{ once: true, margin: "-10%" }}
          transition={{ duration: 1.1, ease }}
          className="relative mx-auto mt-14 max-w-[560px] lg:max-w-[1100px]"
          style={{ transformPerspective: 1600 }}
        >
          <BookNav.Provider value={goTo}>
            <div className="lb-shadow">
            <motion.div
              role="region"
              aria-roledescription="book"
              aria-label="The Chronicles of Forgevale. Use the left and right arrow keys to turn pages."
              tabIndex={0}
              onKeyDown={onKeyDown}
              onPanEnd={onPanEnd}
              className="lb-book"
              style={{ touchAction: "pan-y" }}
            >
              <span aria-hidden className="lb-corner lb-corner--tl" />
              <span aria-hidden className="lb-corner lb-corner--tr" />
              <span aria-hidden className="lb-corner lb-corner--bl" />
              <span aria-hidden className="lb-corner lb-corner--br" />
              <div className={`lb-spread ${spread ? "lb-spread--two" : "lb-spread--one"}`}>{pagesView}</div>
              <TurnButton dir={-1} disabled={!canPrev || flip !== null} onClick={() => turn(-1)} className="lb-turn--prev" />
              <TurnButton dir={1} disabled={!canNext || flip !== null} onClick={() => turn(1)} className="lb-turn--next" />
            </motion.div>
            </div>
          </BookNav.Provider>

          {/* Mint ribbon bookmark with the crystal at its tail. */}
          <div aria-hidden className="lb-ribbon" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img aria-hidden src="/hero/gem.webp" alt="" className="lb-ribbon-gem" />
          <Quill />
          <p aria-live="polite" className="sr-only">
            {shown}
          </p>
        </motion.div>

        <p className="mt-10 text-center text-sm text-text-dim">
          <span className="hidden lg:inline">Click the curled arrows or use ← → to turn the page.</span>
          <span className="lg:hidden">Swipe or tap the arrows to turn the page.</span>
        </p>
      </div>
    </section>
  );
}

/** A quill laid beside the book. Purely decorative. */
function Quill() {
  return (
    <svg aria-hidden viewBox="0 0 200 60" className="lb-quill">
      <defs>
        <linearGradient id="quill-vane" x1="0" x2="1">
          <stop offset="0" stopColor="#f6efe0" />
          <stop offset="0.7" stopColor="#d9ccb2" />
          <stop offset="1" stopColor="#7ff7ea" />
        </linearGradient>
      </defs>
      <path d="M8 52 C60 40 120 14 194 6 C150 24 100 44 40 50 Z" fill="url(#quill-vane)" opacity="0.92" />
      <path d="M8 52 C70 38 130 16 194 6" stroke="#8a6a3c" strokeWidth="1.6" fill="none" />
      <path d="M60 44l10 -9M84 38l12 -10M110 31l12 -10M136 24l12 -9M160 17l11 -7" stroke="#b9a988" strokeWidth="0.8" />
      <path d="M2 55 L12 50" stroke="#e9b44c" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}
