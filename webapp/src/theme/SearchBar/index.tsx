import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { createPortal } from 'react-dom';
import { useHistory } from '@docusaurus/router';
import { usePluginData } from '@docusaurus/useGlobalData';
import type { SearchIndexItem } from '../../../plugins/global-search-index';
import styles from './styles.module.css';

const CATEGORIES = [
  'All',
  'High-Level Design',
  'Case Studies',
  'Low-Level Design',
  'Core Technologies',
  'AI & Vector Systems',
  'Readings',
];

const FEATURED_URLS = new Set([
  '/docs/A-intro',
  '/docs/Questions/steps-to-answer-sd',
  '/docs/High-Level-Design/Introduction/numbers',
  '/docs/High-Level-Design/Patterns/consistent-hashing',
  '/docs/Questions/TinyUrl',
  '/docs/AI-Inspired/vector-db-index',
  '/docs/lld-questions',
]);

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function buildSnippet(text: string, tokens: string[], fallback: string): string {
  if (!text) return fallback;
  const lower = text.toLowerCase();
  let firstIdx = -1;
  for (const token of tokens) {
    const idx = lower.indexOf(token);
    if (idx !== -1 && (firstIdx === -1 || idx < firstIdx)) {
      firstIdx = idx;
    }
  }
  if (firstIdx === -1) {
    return fallback || text.slice(0, 160);
  }
  const start = Math.max(0, firstIdx - 48);
  const end = Math.min(text.length, firstIdx + 128);
  const prefix = start > 0 ? '...' : '';
  const suffix = end < text.length ? '...' : '';
  return `${prefix}${text.slice(start, end).trim()}${suffix}`;
}

function HighlightText({ text, tokens }: { text: string; tokens: string[] }): ReactNode {
  if (!text || tokens.length === 0) return text;
  const valid = tokens.filter((t) => t.length >= 2);
  if (valid.length === 0) return text;
  const regex = new RegExp(`(${valid.map(escapeRegExp).join('|')})`, 'gi');
  const parts = text.split(regex);
  return (
    <>
      {parts.map((part, i) =>
        valid.some((t) => t.toLowerCase() === part.toLowerCase()) ? (
          <mark key={i} className={styles.highlight}>
            {part}
          </mark>
        ) : (
          <React.Fragment key={i}>{part}</React.Fragment>
        )
      )}
    </>
  );
}

function scoreItem(item: SearchIndexItem, queryLower: string, tokens: string[]): number {
  const titleLower = item.title.toLowerCase();
  const parentLower = (item.parentTitle || '').toLowerCase();
  const categoryLower = item.category.toLowerCase();
  const contentLower = item.content.toLowerCase();
  const combined = `${titleLower} ${parentLower} ${categoryLower} ${contentLower}`;

  // Require all tokens to appear somewhere in the item
  for (const token of tokens) {
    if (!combined.includes(token)) {
      return 0;
    }
  }

  let score = 0;

  if (titleLower === queryLower) score += 200;
  else if (titleLower.startsWith(queryLower)) score += 130;
  else if (titleLower.includes(queryLower)) score += 95;

  const allInTitle = tokens.every((t) => titleLower.includes(t));
  if (allInTitle) score += 65;

  for (const token of tokens) {
    if (titleLower.includes(token)) score += 35;
    if (parentLower.includes(token)) score += 18;
    if (categoryLower.includes(token)) score += 12;
    if (contentLower.includes(token)) score += 8;
  }

  if (contentLower.includes(queryLower)) score += 30;
  if (item.kind === 'page' || item.kind === 'reading') score += 20;

  return score;
}

export default function SearchBar(): ReactNode {
  const history = useHistory();
  const pluginData = usePluginData('global-search-index') as
    | { items?: SearchIndexItem[] }
    | undefined;
  const allItems = pluginData?.items ?? [];

  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [activeIndex, setActiveIndex] = useState(0);
  const [isMac, setIsMac] = useState(true);
  const [canPortal, setCanPortal] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  useEffect(() => {
    setCanPortal(true);
    if (typeof navigator !== 'undefined') {
      setIsMac(/Mac|iPhone|iPad|iPod/i.test(navigator.platform || navigator.userAgent));
    }
  }, []);

  const openModal = useCallback(() => {
    setIsOpen(true);
    setActiveIndex(0);
  }, []);

  const closeModal = useCallback(() => {
    setIsOpen(false);
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const isEditable =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable);

      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setIsOpen((prev) => !prev);
        return;
      }

      if (event.key === '/' && !isEditable && !isOpen) {
        event.preventDefault();
        openModal();
        return;
      }

      if (event.key === 'Escape' && isOpen) {
        event.preventDefault();
        closeModal();
      }
    };

    const onOpenEvent = () => openModal();
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('sdl-open-search', onOpenEvent);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('sdl-open-search', onOpenEvent);
    };
  }, [isOpen, openModal, closeModal]);

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const timer = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 10);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.clearTimeout(timer);
    };
  }, [isOpen]);

  const results = useMemo(() => {
    const filteredByCategory =
      selectedCategory === 'All'
        ? allItems
        : allItems.filter((item) => item.category === selectedCategory);

    const trimmed = query.trim().toLowerCase();
    if (!trimmed) {
      if (selectedCategory === 'All') {
        const featured = filteredByCategory.filter((item) => FEATURED_URLS.has(item.url));
        return featured.length > 0
          ? featured
          : filteredByCategory.filter((item) => item.kind !== 'section').slice(0, 8);
      }
      return filteredByCategory.filter((item) => item.kind !== 'section').slice(0, 12);
    }

    const tokens = trimmed.split(/\s+/).filter(Boolean);
    const scored: Array<{ item: SearchIndexItem; score: number }> = [];

    for (const item of filteredByCategory) {
      const s = scoreItem(item, trimmed, tokens);
      if (s > 0) {
        scored.push({ item, score: s });
      }
    }

    scored.sort((a, b) => b.score - a.score);
    return scored.slice(0, 20).map((entry) => entry.item);
  }, [allItems, query, selectedCategory]);

  const tokens = useMemo(
    () => query.trim().toLowerCase().split(/\s+/).filter(Boolean),
    [query]
  );

  useEffect(() => {
    setActiveIndex(0);
  }, [query, selectedCategory]);

  useEffect(() => {
    const activeEl = listRef.current?.children[activeIndex] as HTMLElement | undefined;
    activeEl?.scrollIntoView({ block: 'nearest' });
  }, [activeIndex]);

  const navigateTo = useCallback(
    (item: SearchIndexItem) => {
      closeModal();
      setQuery('');
      history.push(item.url);
    },
    [closeModal, history]
  );

  const handleInputKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (results.length === 0) return;
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActiveIndex((prev) => (prev + 1) % results.length);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActiveIndex((prev) => (prev - 1 + results.length) % results.length);
    } else if (event.key === 'Enter') {
      event.preventDefault();
      const target = results[activeIndex];
      if (target) {
        navigateTo(target);
      }
    }
  };

  const modal =
    isOpen && canPortal
      ? createPortal(
          <div
            className={styles.backdrop}
            onClick={(e) => {
              if (e.target === e.currentTarget) closeModal();
            }}
            role="presentation"
          >
            <div
              className={styles.dialog}
              role="dialog"
              aria-modal="true"
              aria-label="Search notes and readings"
            >
              <div className={styles.searchHeader}>
                <svg
                  className={styles.searchIcon}
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <circle cx="11" cy="11" r="8" />
                  <path d="m21 21-4.3-4.3" />
                </svg>
                <input
                  ref={inputRef}
                  type="search"
                  className={styles.input}
                  placeholder="Search notes, patterns, algorithms, or case studies..."
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={handleInputKeyDown}
                  aria-label="Search query"
                />
                {query && (
                  <button
                    type="button"
                    className={styles.clearBtn}
                    onClick={() => {
                      setQuery('');
                      inputRef.current?.focus();
                    }}
                  >
                    Clear
                  </button>
                )}
                <button
                  type="button"
                  className={styles.escBtn}
                  onClick={closeModal}
                  aria-label="Close search"
                >
                  Esc
                </button>
              </div>

              <div className={styles.filterBar} role="tablist" aria-label="Filter search by topic">
                {CATEGORIES.map((category) => (
                  <button
                    key={category}
                    type="button"
                    role="tab"
                    aria-selected={selectedCategory === category}
                    className={`${styles.filterTab} ${
                      selectedCategory === category ? styles.filterTabActive : ''
                    }`}
                    onClick={() => {
                      setSelectedCategory(category);
                      inputRef.current?.focus();
                    }}
                  >
                    {category}
                  </button>
                ))}
              </div>

              <div className={styles.resultsContainer}>
                <div className={styles.resultsLabel}>
                  {query.trim()
                    ? `${results.length} matching result${results.length === 1 ? '' : 's'}`
                    : selectedCategory === 'All'
                    ? 'Quick Jump'
                    : `${selectedCategory} Notes`}
                </div>

                {results.length === 0 ? (
                  <div className={styles.emptyState}>
                    <p className={styles.emptyTitle}>
                      No notes found for &ldquo;{query.trim()}&rdquo;
                    </p>
                    <p className={styles.emptyHint}>
                      Try searching for a concept like <code>consistent hashing</code>,{' '}
                      <code>bloom filter</code>, <code>rate limiter</code>, or switch to{' '}
                      <strong>All</strong> topics.
                    </p>
                  </div>
                ) : (
                  <ul ref={listRef} className={styles.resultList} role="listbox">
                    {results.map((item, idx) => {
                      const isActive = idx === activeIndex;
                      const snippet = query.trim()
                        ? buildSnippet(item.content, tokens, item.excerpt)
                        : item.excerpt;
                      return (
                        <li
                          key={item.id}
                          role="option"
                          aria-selected={isActive}
                          className={`${styles.resultItem} ${
                            isActive ? styles.resultItemActive : ''
                          }`}
                          onMouseEnter={() => setActiveIndex(idx)}
                          onClick={() => navigateTo(item)}
                        >
                          <div className={styles.resultTop}>
                            <span className={styles.resultTitle}>
                              <HighlightText text={item.title} tokens={tokens} />
                            </span>
                            <span className={styles.resultMeta}>
                              {item.parentTitle ? (
                                <>
                                  <span>{item.category}</span>
                                  <span aria-hidden="true">·</span>
                                  <span>{item.parentTitle}</span>
                                </>
                              ) : (
                                <span>{item.category}</span>
                              )}
                            </span>
                          </div>
                          {snippet && (
                            <p className={styles.resultSnippet}>
                              <HighlightText text={snippet} tokens={tokens} />
                            </p>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>

              <div className={styles.footer}>
                <div className={styles.footerHints}>
                  <span>
                    <kbd>↑</kbd> <kbd>↓</kbd> Navigate
                  </span>
                  <span>
                    <kbd>↵</kbd> Open
                  </span>
                  <span>
                    <kbd>Esc</kbd> Close
                  </span>
                </div>
                <span className={styles.footerCount}>
                  {allItems.length} indexed sections
                </span>
              </div>
            </div>
          </div>,
          document.body
        )
      : null;

  return (
    <>
      <button
        type="button"
        className={styles.triggerBtn}
        onClick={openModal}
        aria-label="Open global search"
      >
        <svg
          width="15"
          height="15"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle cx="11" cy="11" r="8" />
          <path d="m21 21-4.3-4.3" />
        </svg>
        <span className={styles.triggerText}>Search notes...</span>
        <kbd className={styles.triggerKbd}>{isMac ? '⌘K' : 'Ctrl K'}</kbd>
      </button>
      {modal}
    </>
  );
}
