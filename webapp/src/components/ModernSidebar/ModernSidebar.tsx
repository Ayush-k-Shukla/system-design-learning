import React, { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import Link from '@docusaurus/Link';
import isInternalUrl from '@docusaurus/isInternalUrl';
import clsx from 'clsx';
import styles from './ModernSidebar.module.css';

export interface SidebarLinkItem {
  type: 'link';
  label: string;
  href: string;
  docId?: string;
  unlisted?: boolean;
  className?: string;
  autoAddBaseUrl?: boolean;
}

export interface SidebarCategoryItem {
  type: 'category';
  label: string;
  items: SidebarItem[];
  collapsible?: boolean;
  collapsed?: boolean;
  href?: string;
  linkUnlisted?: boolean;
  className?: string;
}

export interface SidebarHtmlItem {
  type: 'html';
  value: string;
  className?: string;
}

export type SidebarItem = SidebarLinkItem | SidebarCategoryItem | SidebarHtmlItem;

interface ModernSidebarProps {
  sidebar: SidebarItem[];
  path: string;
  onCollapse?: () => void;
  onItemClick?: (item: SidebarItem) => void;
  showCollapseButton?: boolean;
}

function normalizePath(raw?: string): string {
  if (!raw) return '';
  const withoutHash = raw.split('#')[0].split('?')[0];
  try {
    return decodeURIComponent(withoutHash).replace(/\/+$/, '') || '/';
  } catch {
    return withoutHash.replace(/\/+$/, '') || '/';
  }
}

function isLinkActive(item: SidebarLinkItem, activePath: string): boolean {
  return normalizePath(item.href) === normalizePath(activePath);
}

function isItemOrDescendantActive(item: SidebarItem, activePath: string): boolean {
  if (item.type === 'link') {
    return isLinkActive(item, activePath);
  }
  if (item.type === 'category') {
    if (item.href && !item.linkUnlisted && normalizePath(item.href) === normalizePath(activePath)) {
      return true;
    }
    return item.items.some((child) => isItemOrDescendantActive(child, activePath));
  }
  return false;
}

function countLinksInItem(item: SidebarItem): number {
  if (item.type === 'link') {
    return item.unlisted ? 0 : 1;
  }
  if (item.type === 'category') {
    return item.items.reduce((sum, child) => sum + countLinksInItem(child), 0);
  }
  return 0;
}

function countLinksInList(items: SidebarItem[]): number {
  return items.reduce((sum, item) => sum + countLinksInItem(item), 0);
}

function getItemKey(item: SidebarItem, parentKey: string, index: number): string {
  const labelPart = item.type === 'html' ? `html-${index}` : `${item.type}-${item.label}`;
  return `${parentKey}/${labelPart}#${index}`;
}

function collectCategoryKeys(
  items: SidebarItem[],
  parentKey = 'root'
): string[] {
  const keys: string[] = [];
  items.forEach((item, index) => {
    if (item.type === 'category') {
      const key = getItemKey(item, parentKey, index);
      keys.push(key);
      keys.push(...collectCategoryKeys(item.items, key));
    }
  });
  return keys;
}

function collectActiveAncestorKeys(
  items: SidebarItem[],
  activePath: string,
  parentKey = 'root'
): string[] {
  const keys: string[] = [];
  items.forEach((item, index) => {
    if (item.type === 'category') {
      const key = getItemKey(item, parentKey, index);
      if (isItemOrDescendantActive(item, activePath)) {
        keys.push(key);
        keys.push(...collectActiveAncestorKeys(item.items, activePath, key));
      }
    }
  });
  return keys;
}

function filterSidebarItems(items: SidebarItem[], queryLower: string): SidebarItem[] {
  if (!queryLower) return items;
  const result: SidebarItem[] = [];
  for (const item of items) {
    if (item.type === 'html') continue;
    if (item.type === 'link') {
      if (item.unlisted) continue;
      if (item.label.toLowerCase().includes(queryLower)) {
        result.push(item);
      }
      continue;
    }
    if (item.type === 'category') {
      const labelMatches = item.label.toLowerCase().includes(queryLower);
      if (labelMatches) {
        result.push(item);
      } else {
        const filteredChildren = filterSidebarItems(item.items, queryLower);
        if (filteredChildren.length > 0) {
          result.push({ ...item, items: filteredChildren });
        }
      }
    }
  }
  return result;
}

function HighlightLabel({ label, query }: { label: string; query: string }): ReactNode {
  const trimmed = query.trim();
  if (!trimmed) return label;
  const idx = label.toLowerCase().indexOf(trimmed.toLowerCase());
  if (idx === -1) return label;
  const before = label.slice(0, idx);
  const match = label.slice(idx, idx + trimmed.length);
  const after = label.slice(idx + trimmed.length);
  return (
    <>
      {before}
      <mark className={styles.matchMark}>{match}</mark>
      {after}
    </>
  );
}

function TrackIcon({ label, isCategory }: { label: string; isCategory: boolean }): ReactNode {
  const lower = label.toLowerCase();

  if (lower.includes('roadmap') || lower.includes('intro')) {
    return (
      <svg className={styles.trackIcon} viewBox="0 0 16 16" fill="none" aria-hidden="true">
        <circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="1.4" />
        <polygon points="10.4,5.6 9,9.2 5.6,10.4 7,6.8" stroke="currentColor" strokeWidth="1.25" strokeLinejoin="round" />
      </svg>
    );
  }
  if (lower.includes('high-level') || lower.includes('high level')) {
    return (
      <svg className={styles.trackIcon} viewBox="0 0 16 16" fill="none" aria-hidden="true">
        <path d="M8 2.2 13.5 5 8 7.8 2.5 5 8 2.2Z" stroke="currentColor" strokeWidth="1.35" strokeLinejoin="round" />
        <path d="M2.5 8 8 10.8 13.5 8" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M2.5 11 8 13.8 13.5 11" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  if (lower.includes('case stud') || lower.includes('question')) {
    return (
      <svg className={styles.trackIcon} viewBox="0 0 16 16" fill="none" aria-hidden="true">
        <rect x="2.2" y="2.2" width="4.8" height="4.8" rx="1.1" stroke="currentColor" strokeWidth="1.35" />
        <rect x="9" y="2.2" width="4.8" height="4.8" rx="1.1" stroke="currentColor" strokeWidth="1.35" />
        <rect x="2.2" y="9" width="4.8" height="4.8" rx="1.1" stroke="currentColor" strokeWidth="1.35" />
        <path d="M9 11.4h4.8M11.4 9v4.8" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" />
      </svg>
    );
  }
  if (lower.includes('low-level') || lower.includes('low level')) {
    return (
      <svg className={styles.trackIcon} viewBox="0 0 16 16" fill="none" aria-hidden="true">
        <path d="M5.5 4.2 2.2 8l3.3 3.8M10.5 4.2 13.8 8l-3.3 3.8M8.8 3.5l-1.6 9" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  if (lower.includes('technolog')) {
    return (
      <svg className={styles.trackIcon} viewBox="0 0 16 16" fill="none" aria-hidden="true">
        <rect x="4" y="4" width="8" height="8" rx="1.4" stroke="currentColor" strokeWidth="1.35" />
        <path d="M6.2 2v2M9.8 2v2M6.2 12v2M9.8 12v2M2 6.2h2M2 9.8h2M12 6.2h2M12 9.8h2" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
      </svg>
    );
  }
  if (lower.includes('ai') || lower.includes('vector')) {
    return (
      <svg className={styles.trackIcon} viewBox="0 0 16 16" fill="none" aria-hidden="true">
        <circle cx="8" cy="3.2" r="1.4" stroke="currentColor" strokeWidth="1.3" />
        <circle cx="3.4" cy="11.6" r="1.4" stroke="currentColor" strokeWidth="1.3" />
        <circle cx="12.6" cy="11.6" r="1.4" stroke="currentColor" strokeWidth="1.3" />
        <path d="M7.2 4.4 4.1 10.3M8.8 4.4l3.1 5.9M4.9 11.6h6.2" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" />
      </svg>
    );
  }
  if (lower.includes('nest') || lower.includes('backend')) {
    return (
      <svg className={styles.trackIcon} viewBox="0 0 16 16" fill="none" aria-hidden="true">
        <rect x="2.2" y="2.8" width="11.6" height="10.4" rx="1.6" stroke="currentColor" strokeWidth="1.35" />
        <path d="M4.8 6.4 6.8 8 4.8 9.6M8.2 9.8h3" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  if (lower.includes('implementation') || lower.includes('lld')) {
    return (
      <svg className={styles.trackIcon} viewBox="0 0 16 16" fill="none" aria-hidden="true">
        <path d="M4 2.2h5.2L12.8 5.8V13a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V3.2a1 1 0 0 1 1-1Z" stroke="currentColor" strokeWidth="1.35" strokeLinejoin="round" />
        <path d="M9 2.4V6h3.6M5.5 9.2h5M5.5 11.4h3.5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
      </svg>
    );
  }
  if (lower.includes('backlog') || lower.includes('pending')) {
    return (
      <svg className={styles.trackIcon} viewBox="0 0 16 16" fill="none" aria-hidden="true">
        <rect x="2.4" y="2.4" width="11.2" height="11.2" rx="1.6" stroke="currentColor" strokeWidth="1.35" />
        <path d="M5.4 8.2 7.2 10l3.6-3.8" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }

  if (isCategory) {
    return (
      <svg className={styles.trackIcon} viewBox="0 0 16 16" fill="none" aria-hidden="true">
        <path d="M2.2 4.2a1.2 1.2 0 0 1 1.2-1.2h3l1.3 1.4h4.9a1.2 1.2 0 0 1 1.2 1.2v6.2a1.2 1.2 0 0 1-1.2 1.2H3.4a1.2 1.2 0 0 1-1.2-1.2V4.2Z" stroke="currentColor" strokeWidth="1.35" />
      </svg>
    );
  }

  return (
    <svg className={styles.trackIcon} viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M4 2.2h5.2L12.8 5.8V13a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V3.2a1 1 0 0 1 1-1Z" stroke="currentColor" strokeWidth="1.35" />
    </svg>
  );
}

export default function ModernSidebar({
  sidebar,
  path,
  onCollapse,
  onItemClick,
  showCollapseButton = true,
}: ModernSidebarProps): ReactNode {
  const [filterQuery, setFilterQuery] = useState('');
  const navRef = useRef<HTMLElement | null>(null);
  const filterInputRef = useRef<HTMLInputElement | null>(null);

  const allCategoryKeys = useMemo(() => collectCategoryKeys(sidebar), [sidebar]);

  const [expandedMap, setExpandedMap] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    const activeAncestors = collectActiveAncestorKeys(sidebar, path);
    for (const key of activeAncestors) {
      initial[key] = true;
    }
    return initial;
  });

  // Automatically expand ancestors of newly navigated doc
  useEffect(() => {
    const activeAncestors = collectActiveAncestorKeys(sidebar, path);
    if (activeAncestors.length === 0) return;
    setExpandedMap((prev) => {
      let changed = false;
      const next = { ...prev };
      for (const key of activeAncestors) {
        if (!next[key]) {
          next[key] = true;
          changed = true;
        }
      }
      return changed ? next : prev;
    });
  }, [sidebar, path]);

  // Keep active link gently visible inside sidebar scrollport without touching window scroll
  useEffect(() => {
    const navEl = navRef.current;
    if (!navEl) return;
    const raf = window.requestAnimationFrame(() => {
      const activeEl = navEl.querySelector('[aria-current="page"]') as HTMLElement | null;
      if (!activeEl) return;
      const navRect = navEl.getBoundingClientRect();
      const activeRect = activeEl.getBoundingClientRect();
      if (activeRect.top < navRect.top + 24 || activeRect.bottom > navRect.bottom - 24) {
        const offsetTop = activeRect.top - navRect.top + navEl.scrollTop;
        navEl.scrollTo({
          top: Math.max(0, offsetTop - navEl.clientHeight / 2 + activeEl.clientHeight / 2),
          behavior: 'smooth',
        });
      }
    });
    return () => window.cancelAnimationFrame(raf);
  }, [path]);

  const trimmedQuery = filterQuery.trim();
  const isFiltering = trimmedQuery.length > 0;

  const displayedItems = useMemo(
    () => filterSidebarItems(sidebar, trimmedQuery.toLowerCase()),
    [sidebar, trimmedQuery]
  );

  const totalNotesCount = useMemo(() => countLinksInList(sidebar), [sidebar]);
  const visibleNotesCount = useMemo(
    () => (isFiltering ? countLinksInList(displayedItems) : totalNotesCount),
    [isFiltering, displayedItems, totalNotesCount]
  );

  const allExpanded = useMemo(
    () => allCategoryKeys.length > 0 && allCategoryKeys.every((k) => Boolean(expandedMap[k])),
    [allCategoryKeys, expandedMap]
  );

  const toggleAllCategories = useCallback(() => {
    setExpandedMap((prev) => {
      const nextState = !(
        allCategoryKeys.length > 0 && allCategoryKeys.every((k) => Boolean(prev[k]))
      );
      const next: Record<string, boolean> = {};
      for (const key of allCategoryKeys) {
        next[key] = nextState;
      }
      return next;
    });
  }, [allCategoryKeys]);

  const toggleCategory = useCallback((key: string, siblingKeys: string[], isTopLevel: boolean) => {
    setExpandedMap((prev) => {
      const nextOpen = !prev[key];
      const next = { ...prev, [key]: nextOpen };
      // Keep top-level uncluttered like accordion when opening a new top-level track
      if (isTopLevel && nextOpen) {
        for (const sibling of siblingKeys) {
          if (sibling !== key) {
            next[sibling] = false;
          }
        }
      }
      return next;
    });
  }, []);

  const openGlobalSearch = useCallback(() => {
    window.dispatchEvent(new CustomEvent('sdl-open-search'));
  }, []);

  const renderItems = (
    items: SidebarItem[],
    level: number,
    parentKey: string
  ): ReactNode => {
    const siblingCategoryKeys = items
      .map((it, idx) => (it.type === 'category' ? getItemKey(it, parentKey, idx) : null))
      .filter((k): k is string => k !== null);

    return items.map((item, index) => {
      if (item.type === 'html') {
        return (
          <li
            key={`html-${index}`}
            className={clsx(styles.listItem, item.className)}
            // eslint-disable-next-line react/no-danger
            dangerouslySetInnerHTML={{ __html: item.value }}
          />
        );
      }

      if (item.type === 'link') {
        if (item.unlisted) return null;
        const active = isLinkActive(item, path);
        const isInternal = isInternalUrl(item.href);

        return (
          <li key={`${item.href}-${index}`} className={clsx(styles.listItem, item.className)}>
            <Link
              to={item.href}
              autoAddBaseUrl={item.autoAddBaseUrl}
              aria-current={active ? 'page' : undefined}
              onClick={() => onItemClick?.(item)}
              className={clsx(
                styles.linkItem,
                level === 1 && styles.linkItemTop,
                active && styles.linkItemActive
              )}
            >
              {level === 1 && <TrackIcon label={item.label} isCategory={false} />}
              <span className={styles.rowLabel}>
                <HighlightLabel label={item.label} query={filterQuery} />
              </span>
              {!isInternal && (
                <svg className={styles.externalIcon} viewBox="0 0 12 12" fill="none" aria-hidden="true">
                  <path d="M4.5 2.5h5v5M9.5 2.5l-6 6" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              )}
            </Link>
          </li>
        );
      }

      // Category item
      const key = getItemKey(item, parentKey, index);
      const collapsible = item.collapsible !== false;
      const isExpanded = !collapsible || isFiltering || Boolean(expandedMap[key]);
      const branchActive = isItemOrDescendantActive(item, path);
      const isCurrentPage =
        Boolean(item.href) &&
        !item.linkUnlisted &&
        normalizePath(item.href) === normalizePath(path);
      const childCount = countLinksInItem(item);

      return (
        <li key={key} className={clsx(styles.listItem, item.className)}>
          <div
            className={clsx(
              styles.categoryRow,
              branchActive && styles.categoryRowActive
            )}
          >
            {item.href && !item.linkUnlisted ? (
              <>
                <Link
                  to={item.href}
                  aria-current={isCurrentPage ? 'page' : undefined}
                  onClick={(e) => {
                    onItemClick?.(item);
                    if (collapsible) {
                      if (isCurrentPage) {
                        e.preventDefault();
                        toggleCategory(key, siblingCategoryKeys, level === 1);
                      } else if (!expandedMap[key]) {
                        toggleCategory(key, siblingCategoryKeys, level === 1);
                      }
                    }
                  }}
                  className={clsx(styles.rowBtn, level === 1 && styles.rowBtnTop)}
                >
                  {level === 1 && <TrackIcon label={item.label} isCategory />}
                  <span className={styles.rowLabel}>
                    <HighlightLabel label={item.label} query={filterQuery} />
                  </span>
                  {childCount > 0 && <span className={styles.itemCount}>{childCount}</span>}
                </Link>
                {collapsible && (
                  <button
                    type="button"
                    aria-label={isExpanded ? `Collapse ${item.label}` : `Expand ${item.label}`}
                    aria-expanded={isExpanded}
                    className={styles.chevronBtn}
                    onClick={() => toggleCategory(key, siblingCategoryKeys, level === 1)}
                  >
                    <svg
                      className={clsx(styles.chevronIcon, isExpanded && styles.chevronExpanded)}
                      viewBox="0 0 16 16"
                      fill="none"
                      aria-hidden="true"
                    >
                      <path
                        d="M6 4l4 4-4 4"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </button>
                )}
              </>
            ) : (
              <button
                type="button"
                aria-expanded={collapsible ? isExpanded : undefined}
                onClick={() => {
                  if (collapsible) {
                    toggleCategory(key, siblingCategoryKeys, level === 1);
                  }
                }}
                className={clsx(styles.rowBtn, level === 1 && styles.rowBtnTop)}
              >
                {level === 1 && <TrackIcon label={item.label} isCategory />}
                <span className={styles.rowLabel}>
                  <HighlightLabel label={item.label} query={filterQuery} />
                </span>
                {childCount > 0 && <span className={styles.itemCount}>{childCount}</span>}
                {collapsible && (
                  <svg
                    className={clsx(styles.chevronIcon, isExpanded && styles.chevronExpanded)}
                    viewBox="0 0 16 16"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path
                      d="M6 4l4 4-4 4"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                )}
              </button>
            )}
          </div>

          {isExpanded && item.items.length > 0 && (
            <ul
              className={clsx(
                styles.nestedList,
                level >= 2 && styles.nestedListDeep
              )}
            >
              {renderItems(item.items, level + 1, key)}
            </ul>
          )}
        </li>
      );
    });
  };

  return (
    <div className={styles.root}>
      <div className={styles.header}>
        <div className={styles.filterWrap}>
          <svg className={styles.filterIcon} viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <circle cx="7.2" cy="7.2" r="4.6" stroke="currentColor" strokeWidth="1.4" />
            <path d="M10.6 10.6 13.8 13.8" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
          </svg>
          <input
            ref={filterInputRef}
            type="text"
            value={filterQuery}
            onChange={(e) => setFilterQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape' && filterQuery) {
                e.preventDefault();
                setFilterQuery('');
              }
            }}
            placeholder="Filter chapters..."
            aria-label="Filter sidebar chapters"
            className={styles.filterInput}
          />
          {filterQuery && (
            <button
              type="button"
              className={styles.clearBtn}
              onClick={() => {
                setFilterQuery('');
                filterInputRef.current?.focus();
              }}
              aria-label="Clear filter"
            >
              <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
                <path d="M3 3l6 6M9 3 3 9" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
              </svg>
            </button>
          )}
        </div>

        <div className={styles.utilityRow}>
          <span className={styles.countMeta}>
            {isFiltering
              ? `${visibleNotesCount} ${visibleNotesCount === 1 ? 'match' : 'matches'}`
              : `${totalNotesCount} notes`}
          </span>
          <div className={styles.utilityActions}>
            {!isFiltering && allCategoryKeys.length > 0 && (
              <button
                type="button"
                className={styles.utilityBtn}
                onClick={toggleAllCategories}
                title={allExpanded ? 'Collapse all sections' : 'Expand all sections'}
              >
                {allExpanded ? 'Collapse all' : 'Expand all'}
              </button>
            )}
          </div>
        </div>
      </div>

      <nav ref={navRef} aria-label="Docs sidebar" className={styles.navScroll}>
        {displayedItems.length > 0 ? (
          <ul className={styles.treeList}>{renderItems(displayedItems, 1, 'root')}</ul>
        ) : (
          <div className={styles.emptyState}>
            <div>No matching chapters for &ldquo;{trimmedQuery}&rdquo;.</div>
            <button
              type="button"
              className={styles.emptyReset}
              onClick={() => setFilterQuery('')}
            >
              Reset filter
            </button>
          </div>
        )}
      </nav>

      <div className={styles.footer}>
        <button
          type="button"
          className={styles.footerAction}
          onClick={openGlobalSearch}
          title="Open global search (⌘K)"
        >
          <span className={styles.footerActionLeft}>
            <svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <circle cx="7.2" cy="7.2" r="4.6" stroke="currentColor" strokeWidth="1.4" />
              <path d="M10.6 10.6 13.8 13.8" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
            </svg>
            <span>Quick search</span>
          </span>
          <span className={styles.kbdHint}>⌘K</span>
        </button>

        {showCollapseButton && onCollapse && (
          <button
            type="button"
            className={styles.collapseBtn}
            onClick={onCollapse}
            aria-label="Collapse sidebar"
            title="Collapse sidebar"
          >
            <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <rect x="2" y="2.5" width="12" height="11" rx="1.8" stroke="currentColor" strokeWidth="1.35" />
              <path d="M6.2 2.5v11M11 6.2 9.2 8 11 9.8" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        )}
      </div>
    </div>
  );
}
