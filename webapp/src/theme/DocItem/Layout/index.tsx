import React, { useEffect, useState, type ReactNode } from 'react';
import OriginalDocItemLayout from '@theme-original/DocItem/Layout';
import type DocItemLayoutType from '@theme/DocItem/Layout';
import type { WrapperProps } from '@docusaurus/types';
import { useLocation } from '@docusaurus/router';

type Props = WrapperProps<typeof DocItemLayoutType>;

const FOCUS_STORAGE_KEY = 'sdl-focus-mode';

export default function DocItemLayoutWrapper(props: Props): ReactNode {
  const { pathname } = useLocation();
  const [focusMode, setFocusMode] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [readingStats, setReadingStats] = useState<{ minutes: number; words: number } | null>(null);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(FOCUS_STORAGE_KEY);
      if (saved === 'true') {
        setFocusMode(true);
        document.documentElement.setAttribute('data-focus-mode', 'true');
      }
    } catch {
      // Ignore storage errors in restricted contexts
    }

    return () => {
      document.documentElement.removeAttribute('data-focus-mode');
    };
  }, []);

  useEffect(() => {
    if (focusMode) {
      document.documentElement.setAttribute('data-focus-mode', 'true');
    } else {
      document.documentElement.removeAttribute('data-focus-mode');
    }
    try {
      window.localStorage.setItem(FOCUS_STORAGE_KEY, String(focusMode));
    } catch {
      // Ignore storage errors
    }
  }, [focusMode]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && focusMode) {
        setFocusMode(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [focusMode]);

  useEffect(() => {
    const updateProgress = () => {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight <= 0) {
        setScrollProgress(0);
        return;
      }
      const progress = Math.min(100, Math.max(0, (window.scrollY / docHeight) * 100));
      setScrollProgress(progress);
    };

    updateProgress();
    window.addEventListener('scroll', updateProgress, { passive: true });
    window.addEventListener('resize', updateProgress, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateProgress);
      window.removeEventListener('resize', updateProgress);
    };
  }, [pathname]);

  useEffect(() => {
    const raf = window.requestAnimationFrame(() => {
      const articleEl = document.querySelector('article .markdown');
      if (!articleEl) {
        setReadingStats(null);
        return;
      }
      const text = (articleEl.textContent || '').trim();
      const words = text ? text.split(/\s+/).length : 0;
      const minutes = Math.max(1, Math.ceil(words / 220));
      setReadingStats({ minutes, words });
    });
    return () => window.cancelAnimationFrame(raf);
  }, [pathname]);

  return (
    <>
      <div
        className="sdl-reading-progress"
        style={{ width: `${scrollProgress}%` }}
        aria-hidden="true"
      />
      <div className="sdl-reader-toolbar">
        <div className="sdl-reader-meta">
          {readingStats ? (
            <>
              <span>{readingStats.minutes} min read</span>
              <span aria-hidden="true">·</span>
              <span>{readingStats.words.toLocaleString()} words</span>
            </>
          ) : (
            <span>Study Note</span>
          )}
        </div>
        <button
          type="button"
          className="sdl-focus-toggle"
          aria-pressed={focusMode}
          onClick={() => setFocusMode((prev) => !prev)}
          title={focusMode ? 'Show sidebars (Esc)' : 'Hide sidebars for distraction-free reading'}
        >
          {focusMode ? 'Exit focus' : 'Focus mode'}
        </button>
      </div>
      <OriginalDocItemLayout {...props} />
    </>
  );
}
