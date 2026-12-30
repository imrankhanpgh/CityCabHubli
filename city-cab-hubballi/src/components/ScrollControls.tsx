import { useEffect, useState } from 'react';
import { ArrowDown, ArrowUp } from 'lucide-react';

interface ScrollState {
  isScrollable: boolean;
  atTop: boolean;
  atBottom: boolean;
}

const THRESHOLD_PX = 24;
const MIN_SCROLLABLE_PX = 120;

/**
 * Refined floating vertical pill with Scroll-to-Top and Scroll-to-Bottom arrows.
 * Positioned neatly above the bottom-right WhatsApp button so the left side
 * (including the footer Admin Panel link) stays completely unobstructed.
 */
export function ScrollControls() {
  const [scrollState, setScrollState] = useState<ScrollState>({
    isScrollable: false,
    atTop: true,
    atBottom: false,
  });

  useEffect(() => {
    const updateScrollState = () => {
      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      const docHeight = document.documentElement.scrollHeight;
      const viewportHeight = window.innerHeight;
      const maxScroll = Math.max(0, docHeight - viewportHeight);

      setScrollState({
        isScrollable: maxScroll > MIN_SCROLLABLE_PX,
        atTop: scrollTop <= THRESHOLD_PX,
        atBottom: scrollTop >= maxScroll - THRESHOLD_PX,
      });
    };

    updateScrollState();

    window.addEventListener('scroll', updateScrollState, { passive: true });
    window.addEventListener('resize', updateScrollState, { passive: true });

    let observer: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(updateScrollState);
      observer.observe(document.body);
    }

    return () => {
      window.removeEventListener('scroll', updateScrollState);
      window.removeEventListener('resize', updateScrollState);
      observer?.disconnect();
    };
  }, []);

  if (!scrollState.isScrollable) {
    return null;
  }

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const scrollToBottom = () => {
    window.scrollTo({
      top: document.documentElement.scrollHeight,
      behavior: 'smooth',
    });
  };

  return (
    <div
      role="group"
      aria-label="Page scroll controls"
      className="fixed bottom-[4.5rem] right-4 z-40 flex flex-col items-center p-1 rounded-full border border-[var(--brand-border)] bg-[var(--brand-surface)]/92 backdrop-blur-md shadow-[0_8px_24px_-6px_rgba(31,27,24,0.22),0_2px_6px_-1px_rgba(31,27,24,0.08)]"
    >
      <button
        type="button"
        onClick={scrollToTop}
        disabled={scrollState.atTop}
        aria-label="Scroll to top"
        title="Scroll to top"
        className={`group w-9 h-9 rounded-full inline-flex items-center justify-center transition-all duration-200 ${
          scrollState.atTop
            ? 'opacity-30 text-[var(--brand-muted)] cursor-default'
            : 'text-[var(--brand-text)] cursor-pointer hover:bg-[var(--brand-primary)] hover:text-white hover:shadow-sm active:scale-95'
        }`}
      >
        <ArrowUp
          className={`w-4 h-4 stroke-[2.25] transition-transform duration-200 ${
            scrollState.atTop ? '' : 'group-hover:-translate-y-0.5'
          }`}
        />
      </button>

      <span
        aria-hidden="true"
        className="w-5 h-px my-0.5 bg-[var(--brand-border)]"
      />

      <button
        type="button"
        onClick={scrollToBottom}
        disabled={scrollState.atBottom}
        aria-label="Scroll to bottom"
        title="Scroll to bottom"
        className={`group w-9 h-9 rounded-full inline-flex items-center justify-center transition-all duration-200 ${
          scrollState.atBottom
            ? 'opacity-30 text-[var(--brand-muted)] cursor-default'
            : 'text-[var(--brand-text)] cursor-pointer hover:bg-[var(--brand-primary)] hover:text-white hover:shadow-sm active:scale-95'
        }`}
      >
        <ArrowDown
          className={`w-4 h-4 stroke-[2.25] transition-transform duration-200 ${
            scrollState.atBottom ? '' : 'group-hover:translate-y-0.5'
          }`}
        />
      </button>
    </div>
  );
}
