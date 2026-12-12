import React from 'react';
import clsx from 'clsx';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import ModernSidebar, { type SidebarItem } from '../../../components/ModernSidebar/ModernSidebar';
import styles from './styles.module.css';

interface DocSidebarDesktopProps {
  path: string;
  sidebar: SidebarItem[];
  onCollapse: () => void;
  isHidden: boolean;
}

function DocSidebarDesktop({ path, sidebar, onCollapse, isHidden }: DocSidebarDesktopProps) {
  const { siteConfig } = useDocusaurusContext();
  const themeConfig = siteConfig.themeConfig as {
    docs?: { sidebar?: { hideable?: boolean } };
  };
  const hideable = themeConfig?.docs?.sidebar?.hideable ?? true;

  return (
    <div className={clsx(styles.sidebar, isHidden && styles.sidebarHidden)}>
      <ModernSidebar
        sidebar={sidebar}
        path={path}
        onCollapse={onCollapse}
        showCollapseButton={hideable}
      />
    </div>
  );
}

export default React.memo(DocSidebarDesktop);
