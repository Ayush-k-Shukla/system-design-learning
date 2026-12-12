import React, { useState, type ReactNode } from 'react';
import Layout from '@theme/Layout';
import Heading from '@theme/Heading';
import Link from '@docusaurus/Link';
import styles from './style-preview.module.css';

type StylePresetId = 'craft' | 'notion' | 'editorial' | 'stripe';

interface StylePreset {
  id: StylePresetId;
  name: string;
  subtitle: string;
  highlights: string[];
}

const PRESETS: StylePreset[] = [
  {
    id: 'craft',
    name: 'Craft / Modern Word Doc',
    subtitle: 'Elevated paper sheet on a soft canvas with generous breathing room and clear section hierarchy.',
    highlights: [
      'Centered elevated paper surface with generous margins',
      'Clean sans-serif headings paired with comfortable body measure',
      'Soft-tinted callouts and crisp, spacious comparison tables',
    ],
  },
  {
    id: 'notion',
    name: 'Notion Workspace',
    subtitle: 'Flat, calm, scannable layout tailored for dense bullet lists, checklists, and quick reference.',
    highlights: [
      'Ultra-clean white/dark surface with zero visual noise',
      'Refined bullet spacing and muted inline code badges',
      'Light hairline dividers and effortless scan rhythm',
    ],
  },
  {
    id: 'editorial',
    name: 'Editorial / Book Serif',
    subtitle: 'Magazine-grade long-form reading experience using warm paper tones and book serif prose.',
    highlights: [
      'Lora serif body prose paired with Plus Jakarta Sans titles',
      'Relaxed 1.82 line height and 66ch reading measure',
      'Centered section ornaments and italic pull-quote styling',
    ],
  },
  {
    id: 'stripe',
    name: 'Developer / Stripe Docs',
    subtitle: 'High-signal technical layout optimized for latency matrices, code blocks, and architecture diagrams.',
    highlights: [
      'Sharp 1px slate hairlines and tabular monospace numerals',
      'High-contrast table headers with subtle row hover states',
      'Compact technical code blocks and crisp diagram framing',
    ],
  },
];

export default function StylePreviewPage(): ReactNode {
  const [activePreset, setActivePreset] = useState<StylePresetId>('craft');
  const [showPaperFrame, setShowPaperFrame] = useState(true);

  const current = PRESETS.find((p) => p.id === activePreset) || PRESETS[0];

  return (
    <Layout
      title="Markdown Style Explorer"
      description="Live visual preview of different modern document styles applied to the exact same Markdown notes."
    >
      <main className={styles.wrapper}>
        <div className={styles.headerContainer}>
          <div className={styles.headerTop}>
            <div>
              <p className={styles.kicker}>Live Style Explorer · Same Markdown, Different Presentation</p>
              <Heading as="h1" className={styles.pageTitle}>
                Preview Modern Document Styles
              </Heading>
              <p className={styles.pageDesc}>
                Switch between presets below to see how your existing Markdown notes (headings, bullets,
                tables, quotes, code, and diagrams) can look like a polished modern doc without editing a single word.
              </p>
            </div>
            <Link className={styles.backLink} to="/docs/A-intro">
              Back to Notes
            </Link>
          </div>

          <div className={styles.controlsRow}>
            <div className={styles.presetTabs} role="tablist" aria-label="Document style presets">
              {PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  role="tab"
                  aria-selected={activePreset === preset.id}
                  className={`${styles.presetTab} ${
                    activePreset === preset.id ? styles.presetTabActive : ''
                  }`}
                  onClick={() => setActivePreset(preset.id)}
                >
                  {preset.name}
                </button>
              ))}
            </div>

            <button
              type="button"
              className={styles.optionBtn}
              aria-pressed={showPaperFrame}
              onClick={() => setShowPaperFrame((prev) => !prev)}
            >
              {showPaperFrame ? 'Paper sheet: On' : 'Paper sheet: Off'}
            </button>
          </div>

          <div className={styles.presetInfo}>
            <div className={styles.presetSummary}>
              <strong>{current.name}</strong>
              <span aria-hidden="true">·</span>
              <span>{current.subtitle}</span>
            </div>
            <ul className={styles.highlightList}>
              {current.highlights.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        </div>

        <section
          className={`${styles.stage} ${styles[`theme_${activePreset}`]}`}
          aria-label="Live rendered document sample"
        >
          <article
            className={`${styles.docSurface} ${
              showPaperFrame ? styles.docSurfaceFramed : styles.docSurfaceFlat
            }`}
          >
            <p className={styles.docBreadcrumb}>High-Level Design / Distributed Patterns</p>
            <h1>Bloom Filters &amp; Tradeoffs</h1>

            <p>
              A Bloom filter is a space-efficient probabilistic data structure used to test whether an
              element is a member of a set. It guarantees <strong>zero false negatives</strong> while
              allowing a small, tunable rate of false positives.
            </p>

            <blockquote>
              <p>
                <strong>Key takeaway:</strong> Use a Bloom filter in front of expensive disk or database
                lookups when an occasional false positive is acceptable, but missing an existing key is not.
              </p>
            </blockquote>

            <h2>How It Works</h2>
            <ul>
              <li>
                <strong>Bit Array:</strong> Allocate an array of <code>n</code> bits initialized to <code>0</code>.
              </li>
              <li>
                <strong>Hash Functions:</strong> Pass each key through <code>k</code> independent hash functions
                to set <code>k</code> positions to <code>1</code>.
              </li>
              <li>
                <strong>Membership Check:</strong> If any of the <code>k</code> bits for a queried key is{' '}
                <code>0</code>, the key is definitely not present.
              </li>
            </ul>

            <hr />

            <h2>Comparison Matrix</h2>
            <table>
              <thead>
                <tr>
                  <th>Variant</th>
                  <th>Memory Usage</th>
                  <th>Supports Deletion</th>
                  <th>Typical Use Case</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>
                    <strong>Traditional (BF)</strong>
                  </td>
                  <td>Low (1.44 bits / item)</td>
                  <td>No</td>
                  <td>Read-through cache guards</td>
                </tr>
                <tr>
                  <td>
                    <strong>Counting (CBF)</strong>
                  </td>
                  <td>Medium (4x counters)</td>
                  <td>Yes</td>
                  <td>Dynamic cache eviction</td>
                </tr>
                <tr>
                  <td>
                    <strong>Scalable (SBF)</strong>
                  </td>
                  <td>Dynamic growth</td>
                  <td>No</td>
                  <td>Web crawlers &amp; logs</td>
                </tr>
              </tbody>
            </table>

            <h3>Quick Implementation Sketch</h3>
            <pre>
              <code>{`public boolean mightContain(String key) {
  for (int i = 0; i < numHashes; i++) {
    int idx = Math.abs(hash(key, i) % bitSize);
    if (!bitSet.get(idx)) return false;
  }
  return true;
}`}</code>
            </pre>

            <figure className={styles.figure}>
              <img src="/img/hld/stateless-vs-full.png" alt="Architecture diagram example" />
              <figcaption>
                Fig. 1 — Diagrams automatically stay framed and legible in both light and dark modes.
              </figcaption>
            </figure>
          </article>
        </section>
      </main>
    </Layout>
  );
}
