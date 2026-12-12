import fs from 'fs';
import path from 'path';
import type { LoadContext, Plugin } from '@docusaurus/types';

export interface SearchIndexItem {
  id: string;
  title: string;
  parentTitle?: string;
  category: string;
  url: string;
  kind: 'page' | 'section' | 'reading';
  excerpt: string;
  content: string;
}

interface LoadedDocLike {
  id: string;
  title: string;
  permalink: string;
  description?: string;
  source: string;
}

interface BlogPostLike {
  id: string;
  metadata: {
    title: string;
    permalink: string;
    description?: string;
    source: string;
    tags?: Array<{ label: string }>;
  };
}

function createGithubSlugger() {
  const counts = new Map<string, number>();
  return (raw: string): string => {
    const cleaned = raw
      .toLowerCase()
      .trim()
      .replace(/<[^>]+>/g, '')
      .replace(/`([^`]+)`/g, '$1')
      .replace(/[^\p{L}\p{N}\s_-]/gu, '')
      .replace(/\s+/g, '-');
    const base = cleaned || 'section';
    const seen = counts.get(base) ?? 0;
    counts.set(base, seen + 1);
    return seen === 0 ? base : `${base}-${seen}`;
  };
}

function stripMarkdown(md: string): string {
  return md
    .replace(/^---[\s\S]*?---\s*/, '')
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/!\[([^\]]*)\]\([^)]+\)/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/[#>*_~`|]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function cleanHeading(raw: string): string {
  return raw
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/[*_~]/g, '')
    .replace(/<[^>]+>/g, '')
    .replace(/\s*\{#[^}]+\}\s*$/, '')
    .trim();
}

function detectCategory(permalink: string): string {
  const decoded = decodeURIComponent(permalink);
  if (decoded.startsWith('/readings')) return 'Readings';
  if (decoded.includes('/High-Level-Design/')) return 'High-Level Design';
  if (decoded.includes('/Questions/')) return 'Case Studies';
  if (decoded.includes('/Low Level Design/')) return 'Low-Level Design';
  if (decoded.includes('/Technologies/')) return 'Core Technologies';
  if (decoded.includes('/AI-Inspired/')) return 'AI & Vector Systems';
  if (decoded.includes('/Nest/')) return 'Backend Internals';
  return 'Overview';
}

function extractSections(
  siteDir: string,
  sourcePath: string,
  pageTitle: string,
  permalink: string,
  category: string,
  kind: 'page' | 'reading',
  fallbackDescription?: string
): SearchIndexItem[] {
  const resolved = sourcePath.replace(/^@site\//, '');
  const fullPath = path.join(siteDir, resolved);
  let raw = '';
  try {
    raw = fs.readFileSync(fullPath, 'utf-8');
  } catch {
    return [
      {
        id: permalink,
        title: pageTitle,
        category,
        url: permalink,
        kind,
        excerpt: fallbackDescription || '',
        content: (fallbackDescription || '').slice(0, 600),
      },
    ];
  }

  const bodyWithoutFrontmatter = raw.replace(/^---[\s\S]*?---\s*/, '');
  const lines = bodyWithoutFrontmatter.split(/\r?\n/);
  const slugger = createGithubSlugger();

  // Consume top H1 in slugger to match Docusaurus heading ID sequence if needed
  const sections: Array<{ heading: string; slug: string; lines: string[]; level: number }> = [];
  const introLines: string[] = [];
  let currentSection: { heading: string; slug: string; lines: string[]; level: number } | null = null;
  let inCodeFence = false;

  for (const line of lines) {
    if (/^\s*```/.test(line)) {
      inCodeFence = !inCodeFence;
      if (currentSection) currentSection.lines.push(line);
      else introLines.push(line);
      continue;
    }

    if (!inCodeFence) {
      const headingMatch = line.match(/^(#{1,3})\s+(.+?)\s*#*$/);
      if (headingMatch) {
        const level = headingMatch[1].length;
        const text = cleanHeading(headingMatch[2]);
        const customIdMatch = headingMatch[2].match(/\{#([^}]+)\}\s*$/);
        const slug = customIdMatch ? customIdMatch[1] : slugger(text);

        if (level === 1) {
          continue;
        }

        if (currentSection) {
          sections.push(currentSection);
        }
        currentSection = { heading: text, slug, lines: [], level };
        continue;
      }
    }

    if (currentSection) {
      currentSection.lines.push(line);
    } else {
      introLines.push(line);
    }
  }

  if (currentSection) {
    sections.push(currentSection);
  }

  const fullPlain = stripMarkdown(bodyWithoutFrontmatter);
  const introPlain = stripMarkdown(introLines.join('\n'));
  const pageExcerpt = (introPlain || fullPlain || fallbackDescription || '').slice(0, 220);

  const results: SearchIndexItem[] = [
    {
      id: permalink,
      title: pageTitle,
      category,
      url: permalink,
      kind,
      excerpt: pageExcerpt,
      content: fullPlain.slice(0, 2000),
    },
  ];

  for (const sec of sections) {
    if (!sec.heading) continue;
    const secPlain = stripMarkdown(sec.lines.join('\n'));
    results.push({
      id: `${permalink}#${sec.slug}`,
      title: sec.heading,
      parentTitle: pageTitle,
      category,
      url: `${permalink}#${sec.slug}`,
      kind: 'section',
      excerpt: secPlain.slice(0, 180),
      content: secPlain.slice(0, 900),
    });
  }

  return results;
}

export default function globalSearchIndexPlugin(context: LoadContext): Plugin<void> {
  return {
    name: 'global-search-index',

    async allContentLoaded({ allContent, actions }) {
      const items: SearchIndexItem[] = [];

      const docsPluginData = allContent['docusaurus-plugin-content-docs']?.default as
        | { loadedVersions?: Array<{ docs?: LoadedDocLike[] }> }
        | undefined;
      const docs = docsPluginData?.loadedVersions?.[0]?.docs ?? [];

      for (const doc of docs) {
        const category = detectCategory(doc.permalink);
        items.push(
          ...extractSections(
            context.siteDir,
            doc.source,
            doc.title,
            doc.permalink,
            category,
            'page',
            doc.description
          )
        );
      }

      const blogPluginData = allContent['docusaurus-plugin-content-blog']?.default as
        | { blogPosts?: BlogPostLike[] }
        | undefined;
      const posts = blogPluginData?.blogPosts ?? [];

      for (const post of posts) {
        const { title, permalink, description, source } = post.metadata;
        items.push(
          ...extractSections(
            context.siteDir,
            source,
            title,
            permalink,
            'Readings',
            'reading',
            description
          )
        );
      }

      actions.setGlobalData({ items });
    },
  };
}
