"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import styles from "./Details.module.scss";

// One slide of the carousel.
// "admin": one setting or form, captured at 400 × 225 (2x), shown the same on every screen.
// "live": a page of the live site, captured at 960 × 540 (2x) for laptops and
// 390 × 600 (3x) for phones; the phone file is shown below 768 px.
// A slide without `src` is shown as a placeholder that says what to capture.
export type DetailsSlide = {
  kind: "admin" | "live";
  caption: string;
  src?: string;
  phoneSrc?: string;
  alt?: string;
  // What the screenshot should show, for the placeholder.
  shot?: string;
  // The page on the live site, opened from the caption.
  href?: string;
};

type DetailsModalProps = {
  label: string;
  title: string;
  slides: DetailsSlide[];
};

const SIZE = {
  admin: "400 × 225 at 2x",
  live: "Laptop 960 × 540 at 2x",
  livePhone: "Phone 390 × 600 at 3x",
};

function ImageIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={styles.pillIcon}>
      <rect x="3.5" y="5" width="17" height="14" rx="2" />
      <circle cx="9" cy="10" r="1.6" />
      <path d="M4 17l5-5 4 4 3-3 4 4" />
    </svg>
  );
}

function SlideFrame({ slide }: { slide: DetailsSlide }) {
  const frameClass = `${styles.frame} ${slide.kind === "live" ? styles.frameLive : styles.frameAdmin}`;

  if (slide.src) {
    return (
      <div className={frameClass}>
        <picture>
          {slide.kind === "live" && slide.phoneSrc && (
            <source media="(max-width: 768px)" srcSet={slide.phoneSrc} />
          )}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className={styles.img} src={slide.src} alt={slide.alt ?? slide.caption} loading="lazy" />
        </picture>
      </div>
    );
  }

  return (
    <div className={`${frameClass} ${styles.placeholder}`} role="img" aria-label={`Placeholder: ${slide.caption}`}>
      <span className={styles.phTag}>Screenshot to capture</span>
      <span className={styles.phShot}>{slide.shot ?? slide.caption}</span>
      {slide.kind === "live" ? (
        <>
          <span className={`${styles.phSize} ${styles.onLaptop}`}>{SIZE.live}</span>
          <span className={`${styles.phSize} ${styles.onPhone}`}>{SIZE.livePhone}</span>
        </>
      ) : (
        <span className={styles.phSize}>{SIZE.admin}</span>
      )}
    </div>
  );
}

export function DetailsModal({ label, title, slides }: DetailsModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [index, setIndex] = useState(0);
  const count = slides.length;
  const kind = slides[0]?.kind ?? "admin";

  const open = () => {
    setIndex(0);
    setIsOpen(true);
  };
  const close = () => dialogRef.current?.close();

  // Open the native dialog (focus trap, Esc and backdrop come with it) and lock the page scroll.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || !isOpen) return;
    if (!dialog.open) dialog.showModal();
    if (trackRef.current) trackRef.current.scrollLeft = 0;
    const root = document.documentElement;
    const before = root.style.overflow;
    root.style.overflow = "hidden";
    return () => {
      root.style.overflow = before;
    };
  }, [isOpen]);

  const goTo = useCallback(
    (next: number) => {
      const track = trackRef.current;
      if (!track || count === 0) return;
      const target = (next + count) % count;
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      track.scrollTo({ left: target * track.clientWidth, behavior: reduce ? "auto" : "smooth" });
      setIndex(target);
    },
    [count],
  );

  // Keep the dots and caption in step when the slides are swiped.
  const onScroll = () => {
    const track = trackRef.current;
    if (!track || track.clientWidth === 0) return;
    const current = Math.round(track.scrollLeft / track.clientWidth);
    if (current !== index) setIndex(Math.min(Math.max(current, 0), count - 1));
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLDialogElement>) => {
    if (count < 2) return;
    if (event.key === "ArrowRight") {
      event.preventDefault();
      goTo(index + 1);
    }
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      goTo(index - 1);
    }
  };

  // A click on the dark backdrop (outside the panel) closes the modal.
  const onDialogClick = (event: React.MouseEvent<HTMLDialogElement>) => {
    if (event.target === dialogRef.current) close();
  };

  if (count === 0) return null;

  return (
    <>
      <button type="button" className={styles.pill} onClick={open} aria-haspopup="dialog">
        <ImageIcon />
        {label}
        <span className={styles.pillCount}>{count}</span>
      </button>

      {isOpen && (
        <dialog
          ref={dialogRef}
          className={`${styles.dialog} ${kind === "live" ? styles.dialogLive : styles.dialogAdmin}`}
          aria-labelledby="details-modal-title"
          onClose={() => setIsOpen(false)}
          onClick={onDialogClick}
          onKeyDown={onKeyDown}
        >
          <div className={styles.panel}>
            <div className={styles.head}>
              <div>
                <h3 id="details-modal-title" className={styles.title}>
                  {title}
                </h3>
                {count > 1 && (
                  <span className={styles.counter}>
                    {index + 1} / {count}
                  </span>
                )}
              </div>
              <button type="button" className={styles.x} onClick={close} aria-label="Close">
                ×
              </button>
            </div>

            <div
              ref={trackRef}
              className={styles.track}
              onScroll={onScroll}
              aria-roledescription="carousel"
              aria-label={title}
            >
              {slides.map((slide, i) => (
                <div
                  key={`${slide.caption}-${i}`}
                  className={styles.slide}
                  aria-roledescription="slide"
                  aria-label={`${i + 1} of ${count}`}
                  aria-hidden={i !== index}
                >
                  <SlideFrame slide={slide} />
                </div>
              ))}
            </div>

            <div className={styles.captionRow} aria-live="polite">
              <p className={styles.caption}>{slides[index]?.caption}</p>
              {slides[index]?.href && (
                <a className={styles.pageLink} href={slides[index].href} target="_blank" rel="noopener noreferrer">
                  Open this page ↗
                </a>
              )}
            </div>

            {count > 1 && (
              <div className={styles.nav}>
                <button type="button" className={styles.arrow} onClick={() => goTo(index - 1)} aria-label="Previous screenshot">
                  ‹
                </button>
                <div className={styles.dots}>
                  {slides.map((slide, i) => (
                    <button
                      key={`dot-${i}`}
                      type="button"
                      className={styles.dot}
                      onClick={() => goTo(i)}
                      aria-label={`Screenshot ${i + 1}`}
                      aria-current={i === index}
                    />
                  ))}
                </div>
                <button type="button" className={styles.arrow} onClick={() => goTo(index + 1)} aria-label="Next screenshot">
                  ›
                </button>
              </div>
            )}

            <div className={styles.closeRow}>
              <button type="button" className={styles.pill} onClick={close}>
                Close
              </button>
            </div>
          </div>
        </dialog>
      )}
    </>
  );
}
