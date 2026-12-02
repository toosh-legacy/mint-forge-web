"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { animate, motion, useMotionValue, useReducedMotion, useTransform, type PanInfo } from "motion/react";
import { BookNav, PAGES, TOC } from "./pages";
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

function Arrow({ dir }: { dir: 1 | -1 }) {
  return (
    <svg viewBox="0 0 40 28" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" style={dir === -1 ? { scale: "-1 1" } : undefined}>
      <path d="M5 22c2-9 9-14 22-14" />
      <path d="M21 2l7 6-7 6" />
    </svg>
  );
}

/** Curled arrow drawn like an ink stroke — a nod to the book-and-quill page arrows. */
function TurnButton({ dir, disabled, onClick, className }: { dir: 1 | -1; disabled: boolean; onClick: () => void; className?: string }) {
  return (
    <button type="button" onClick={onClick} disabled={disabled} aria-label={dir === 1 ? "Next page" : "Previous page"} className={className}>
      <Arrow dir={dir} />
    </button>
  );
}

/** The chapter a page belongs to (-1 for the frontispiece and contents). */
function chapterOf(page: number) {
  let c = -1;
  TOC.forEach(([p], i) => {
    if (p <= page) c = i;
  });
  return c;
}

type Flip = { dir: 1 | -1; target: number };

export function LoreBook() {
  const spread = useSpread();
  const reduce = useReducedMotion();
  const step = spread ? 2 : 1;
  const norm = useCallback((p: number) => Math.max(0, Math.min(N - 1, spread ? p - (p % 2) : p)), [spread]);

  // In spread mode `page` is the left-hand page and is always even.
  const [rawPage, setPage] = useState(0);
  const page = norm(rawPage);
  const [flip, setFlip] = useState<Flip | null>(null);
  const busy = useRef(false);
  const rot = useMotionValue(0);
  const shade = useTransform(rot, (r) => Math.sin((Math.abs(r) * Math.PI) / 180) * 0.4);
  const backShade = useTransform(shade, (s) => s * 0.8);

  const canNext = page + step < N;
  const canPrev = page > 0;

  /** Turn to any page. Neighbouring or far away, it is one leaf turning: that keeps a jump readable. */
  const flipTo = useCallback(
    (to: number) => {
      const target = norm(to);
      if (busy.current || target === page) return;
      const dir = target > page ? 1 : -1;
      if (reduce) {
        setPage(target);
        return;
      }
      busy.current = true;
      // Spread: forward leaf hinges on the spine and swings left (0 → -180); backward swings right.
      // Single: the page lifts off to the left going forward, and drops back in going back.
      const [from, end] = spread ? (dir === 1 ? [0, -180] : [0, 180]) : dir === 1 ? [0, -180] : [-180, 0];
      rot.set(from);
      setFlip({ dir, target });
      animate(rot, end, { duration: 0.85, ease: [0.65, 0.05, 0.36, 1] }).then(() => {
        setPage(target);
        setFlip(null);
        rot.set(0);
        busy.current = false;
      });
    },
    [norm, page, reduce, rot, spread],
  );

  const turn = useCallback(
    (dir: 1 | -1) => {
      if (dir === 1 ? canNext : canPrev) flipTo(page + dir * step);
    },
    [canNext, canPrev, flipTo, page, step],
  );

  const onPanEnd = (_: PointerEvent, info: PanInfo) => {
    if (Math.abs(info.offset.x) < 50 || Math.abs(info.offset.x) < Math.abs(info.offset.y)) return;
    turn(info.offset.x < 0 ? 1 : -1);
  };

  // ← → turn the page whenever the book is on screen, not only when it has focus.
  const sectionRef = useRef<HTMLElement>(null);
  const inView = useRef(false);
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => (inView.current = e.intersectionRatio > 0.3), { threshold: [0, 0.3, 0.6] });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!inView.current || e.altKey || e.ctrlKey || e.metaKey) return;
      const t = e.target as HTMLElement | null;
      if (t?.closest("input, textarea, select, [contenteditable], [role=dialog]")) return;
      if (e.key === "ArrowRight") turn(1);
      else if (e.key === "ArrowLeft") turn(-1);
      else return;
      e.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [turn]);

  // Chapter tabs: highlight the chapter being read and keep it in view on narrow screens.
  const active = chapterOf(spread ? page + 1 : page);
  const tabsRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const bar = tabsRef.current;
    const tab = bar?.querySelector<HTMLElement>("[aria-current=true]");
    if (!bar || !tab) return;
    bar.scrollTo({ left: tab.offsetLeft - bar.clientWidth / 2 + tab.offsetWidth / 2, behavior: reduce ? "auto" : "smooth" });
  }, [active, reduce]);

  let pagesView: ReactNode;
  if (spread) {
    const t = flip?.target ?? page;
    const left = flip?.dir === -1 ? t : page;
    const right = flip?.dir === 1 ? t + 1 : page + 1;
    const [front, back] = flip?.dir === 1 ? [page + 1, t] : [page, t + 1];
    pagesView = (
      <>
        <Page index={left} side="left" />
        <Page index={right} side="right" />
        {flip && (
          <motion.div aria-hidden className={`lb-leaf ${flip.dir === 1 ? "lb-leaf--right" : "lb-leaf--left"}`} style={{ rotateY: rot }}>
            <div className="lb-face">
              <Page index={front} side={flip.dir === 1 ? "right" : "left"} />
              <motion.div className="lb-leaf-shade" style={{ opacity: shade }} />
            </div>
            <div className="lb-face lb-face--back">
              <Page index={back} side={flip.dir === 1 ? "left" : "right"} />
              <motion.div className="lb-leaf-shade" style={{ opacity: backShade }} />
            </div>
          </motion.div>
        )}
        <div aria-hidden className="lb-gutter" />
      </>
    );
  } else {
    const under = flip?.dir === 1 ? flip.target : page;
    const leafPage = flip?.dir === 1 ? page : (flip?.target ?? page);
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
  const chapterName = active >= 0 ? TOC[active][1] : "Contents";
  const turning = flip !== null;

  return (
    <section ref={sectionRef} id="lore" aria-labelledby="lore-title" className="relative px-4 pt-24 pb-16 sm:px-8 md:pt-36 lg:pl-28">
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
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-10%" }}
          transition={{ duration: 1.1, ease }}
          className="relative mx-auto mt-14 max-w-[560px] lg:max-w-[1100px]"
        >
          {/* Chapter tabs: index dividers along the top edge. */}
          <nav aria-label="Lore chapters" className="lb-tabs-wrap">
            <div ref={tabsRef} className="lb-tabs" data-lenis-prevent>
              <button
                type="button"
                className="lb-tab lb-tab--contents"
                aria-current={active < 0}
                onClick={() => flipTo(1)}
                title="Contents"
              >
                <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                  <path d="M4 6h16M4 12h16M4 18h10" />
                </svg>
                <span className="sr-only">Contents</span>
              </button>
              {TOC.map(([p, label, short], i) => (
                <button key={p} type="button" className="lb-tab" aria-current={active === i} onClick={() => flipTo(p)} title={label}>
                  {short}
                </button>
              ))}
            </div>
          </nav>

          <div className="relative">
            {/* Big side arrows that ride along (sticky) while you scroll past the book. */}
            <div className="lb-side lb-side--prev">
              <TurnButton dir={-1} disabled={!canPrev || turning} onClick={() => turn(-1)} className="lb-side-btn" />
            </div>
            <div className="lb-side lb-side--next">
              <TurnButton dir={1} disabled={!canNext || turning} onClick={() => turn(1)} className="lb-side-btn" />
            </div>

            <BookNav.Provider value={flipTo}>
              <div className="lb-shadow">
                <motion.div
                  role="region"
                  aria-roledescription="book"
                  aria-label="The Chronicles of Forgevale. Use the left and right arrow keys to turn pages."
                  tabIndex={0}
                  onPanEnd={onPanEnd}
                  className="lb-book"
                  style={{ touchAction: "pan-y" }}
                >
                  <span aria-hidden className="lb-corner lb-corner--tl" />
                  <span aria-hidden className="lb-corner lb-corner--tr" />
                  <span aria-hidden className="lb-corner lb-corner--bl" />
                  <span aria-hidden className="lb-corner lb-corner--br" />
                  <div className={`lb-spread ${spread ? "lb-spread--two" : "lb-spread--one"}`}>
                    {pagesView}
                    {/* Click the outer edge of a page to turn it, like grabbing the paper. */}
                    <button type="button" tabIndex={-1} aria-hidden className="lb-edge lb-edge--prev" disabled={!canPrev || turning} onClick={() => turn(-1)} />
                    <button type="button" tabIndex={-1} aria-hidden className="lb-edge lb-edge--next" disabled={!canNext || turning} onClick={() => turn(1)} />
                  </div>
                  <TurnButton dir={-1} disabled={!canPrev || turning} onClick={() => turn(-1)} className="lb-turn lb-turn--prev" />
                  <TurnButton dir={1} disabled={!canNext || turning} onClick={() => turn(1)} className="lb-turn lb-turn--next" />
                </motion.div>
              </div>
            </BookNav.Provider>

            {/* Mint ribbon bookmark with the crystal at its tail. */}
            <div aria-hidden className="lb-ribbon" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img aria-hidden src="/hero/gem.webp" alt="" className="lb-ribbon-gem" />
            <Quill />
          </div>

          {/* Phones and tablets: a control bar that sticks to the bottom of the screen while the book is in view. */}
          <div className="lb-bar">
            <button type="button" onClick={() => turn(-1)} disabled={!canPrev || turning} aria-label="Previous page" className="lb-bar-btn">
              <Arrow dir={-1} />
            </button>
            <div className="lb-bar-label" aria-hidden>
              <span>{chapterName}</span>
              <span>
                {page + 1} / {N}
              </span>
            </div>
            <button type="button" onClick={() => turn(1)} disabled={!canNext || turning} aria-label="Next page" className="lb-bar-btn">
              <Arrow dir={1} />
            </button>
          </div>

          <p aria-live="polite" className="sr-only">
            {shown}, {chapterName}
          </p>
        </motion.div>

        <p className="mt-10 text-center text-sm text-text-dim">
          <span className="hidden lg:inline">Use the arrows beside the book, click a page’s edge, or press ← → to turn the page.</span>
          <span className="lg:hidden">Swipe the page or use the arrows below to turn it.</span>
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
