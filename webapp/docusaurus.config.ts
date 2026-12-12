import type * as Preset from '@docusaurus/preset-classic';
import type { Config } from '@docusaurus/types';
import { themes as prismThemes } from 'prism-react-renderer';
import globalSearchIndexPlugin from './plugins/global-search-index';

// This runs in Node.js - Don't use client-side code here (browser APIs, JSX...)

const config: Config = {
  title: 'System Design Learning',
  tagline: 'Structured architecture notes, case studies, and low-level design patterns.',
  favicon: 'img/favicon.ico',

  future: {
    v4: true,
  },

  stylesheets: [
    {
      href: 'https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600&family=Lora:ital,wght@0,400;0,600;1,400&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap',
      type: 'text/css',
    },
  ],

  presets: [
    [
      'classic',
      {
        docs: {
          sidebarPath: './sidebars.ts',
          breadcrumbs: true,
        },
        theme: {
          customCss: './src/css/custom.css',
        },
        blog: {
          path: 'readings',
          routeBasePath: 'readings',
          showReadingTime: true,
          feedOptions: {
            type: ['rss', 'atom'],
            xslt: true,
          },
          onInlineTags: 'warn',
          onInlineAuthors: 'warn',
          onUntruncatedBlogPosts: 'warn',
        },
      } satisfies Preset.Options,
    ],
  ],

  plugins: [globalSearchIndexPlugin],

  url: 'https://sd-learning.netlify.app',
  baseUrl: '/',

  organizationName: 'Ayush-k-Shukla',
  projectName: 'system-design-learning',

  onBrokenLinks: 'throw',
  onBrokenMarkdownLinks: 'warn',

  i18n: {
    defaultLocale: 'en',
    locales: ['en'],
  },

  themeConfig: {
    image: 'img/docusaurus-social-card.jpg',
    colorMode: {
      defaultMode: 'light',
      disableSwitch: false,
      respectPrefersColorScheme: true,
    },
    docs: {
      sidebar: {
        hideable: true,
        autoCollapseCategories: true,
      },
    },
    navbar: {
      title: 'System Design Learning',
      hideOnScroll: false,
      logo: {
        alt: 'System Design Learning Logo',
        src: 'img/logo.png',
      },
      items: [
        {
          type: 'docSidebar',
          sidebarId: 'tutorialSidebar',
          position: 'left',
          label: 'Notes',
        },
        {
          to: '/docs/Questions/steps-to-answer-sd',
          label: 'Case Studies',
          position: 'left',
        },
        { to: '/readings', label: 'Readings', position: 'left' },
        {
          href: 'https://github.com/Ayush-k-Shukla/system-design-learning',
          label: 'GitHub',
          position: 'right',
        },
      ],
    },
    footer: {
      style: 'light',
      links: [
        {
          title: 'Study Notes',
          items: [
            { label: 'Study Roadmap', to: '/docs/A-intro' },
            {
              label: 'High-Level Design',
              to: '/docs/High-Level-Design/Introduction/high-level-tradeoffs',
            },
            {
              label: 'Low-Level Design',
              to: '/docs/Low Level Design/oop',
            },
          ],
        },
        {
          title: 'Practice & Tech',
          items: [
            {
              label: 'System Design Questions',
              to: '/docs/Questions/steps-to-answer-sd',
            },
            {
              label: 'Core Technologies',
              to: '/docs/Technologies/kafka',
            },
            {
              label: 'AI & Vector Systems',
              to: '/docs/AI-Inspired/vector-db-index',
            },
          ],
        },
        {
          title: 'More',
          items: [
            { label: 'Engineering Readings', to: '/readings' },
            { label: 'LLD Code Implementations', to: '/docs/lld-questions' },
            { label: 'Document Style Explorer', to: '/style-preview' },
            {
              label: 'GitHub Repository',
              href: 'https://github.com/Ayush-k-Shukla/system-design-learning',
            },
          ],
        },
      ],
      copyright: `System Design Learning · Curated engineering notes by Ayush Kumar Shukla`,
    },
    prism: {
      theme: prismThemes.github,
      darkTheme: prismThemes.oneDark,
      additionalLanguages: ['java', 'bash', 'json', 'sql'],
    },
  } satisfies Preset.ThemeConfig,
};

export default config;
