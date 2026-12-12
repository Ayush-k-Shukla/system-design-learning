import React from 'react';
import styles from './styles.module.css';

interface ExpandButtonProps {
  toggleSidebar: () => void;
}

export default function DocRootLayoutSidebarExpandButton({ toggleSidebar }: ExpandButtonProps) {
  return (
    <button
      type="button"
      className={styles.expandButton}
      title="Expand sidebar"
      aria-label="Expand sidebar"
      onClick={toggleSidebar}
    >
      <span className={styles.iconWrap} aria-hidden="true">
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
          <rect x="2" y="2.5" width="12" height="11" rx="1.8" stroke="currentColor" strokeWidth="1.35" />
          <path d="M6.2 2.5v11M9.2 6.2 11 8l-1.8 1.8" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
    </button>
  );
}
