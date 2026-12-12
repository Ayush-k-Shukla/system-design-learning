import Link from '@docusaurus/Link';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import Heading from '@theme/Heading';
import Layout from '@theme/Layout';
import type { ReactNode } from 'react';
import React from 'react';

import styles from './index.module.css';

interface CurriculumTrack {
  index: string;
  title: string;
  meta: string;
  description: string;
  to: string;
}

const CURRICULUM_TRACKS: CurriculumTrack[] = [
  {
    index: '01',
    title: 'High-Level Design',
    meta: '11 modules · Architecture foundations',
    description:
      'Tradeoffs, networking, database scaling, caching strategies, consistency models, and distributed patterns.',
    to: '/docs/High-Level-Design/Introduction/high-level-tradeoffs',
  },
  {
    index: '02',
    title: 'System Design Case Studies',
    meta: '10 guides · End-to-end walkthroughs',
    description:
      'Structured solutions for TinyURL, Rate Limiter, Leaderboard, Web Crawler, CDN, Notification System, and Snowflake.',
    to: '/docs/Questions/steps-to-answer-sd',
  },
  {
    index: '03',
    title: 'Low-Level Design & Patterns',
    meta: '11 notes · OOP & SOLID',
    description:
      'Object-oriented fundamentals paired with Creational, Structural, and Behavioral patterns in clean code.',
    to: '/docs/Low Level Design/oop',
  },
  {
    index: '04',
    title: 'Core Technologies',
    meta: '7 deep dives · Infrastructure internals',
    description:
      'How Kafka, RabbitMQ, Redis Sorted Sets, Temporal, Blob Storage, Signed URLs, and CRDTs work under the hood.',
    to: '/docs/Technologies/kafka',
  },
  {
    index: '05',
    title: 'AI & Vector Systems',
    meta: '4 guides · Embeddings & retrieval',
    description:
      'Approximate nearest neighbor indexes (IVF, HNSW, PQ/SQ), tokenization, distillation, and LLM fundamentals.',
    to: '/docs/AI-Inspired/vector-db-index',
  },
  {
    index: '06',
    title: 'LLD Code & Engineering Readings',
    meta: '9 Java implementations · 3 case essays',
    description:
      'Machine-coding implementations (ATM, Parking Lot, Show Booking, Circuit Breaker) and real-world engineering notes.',
    to: '/docs/lld-questions',
  },
];

const QUICK_REFERENCES = [
  {
    label: 'How to Answer System Design',
    to: '/docs/Questions/steps-to-answer-sd',
  },
  {
    label: 'Numbers Every Engineer Should Know',
    to: '/docs/High-Level-Design/Introduction/numbers',
  },
  {
    label: 'Consistent Hashing',
    to: '/docs/High-Level-Design/Patterns/consistent-hashing',
  },
  {
    label: 'Database Indexes',
    to: '/docs/High-Level-Design/Databases/database-indexes',
  },
  {
    label: 'Engineering Readings',
    to: '/readings',
  },
];

export default function Home(): ReactNode {
  const { siteConfig } = useDocusaurusContext();

  return (
    <Layout
      title={siteConfig.title}
      description="Structured system design notes, architecture diagrams, case studies, and low-level design patterns."
    >
      <main className={styles.page}>
        <section className={styles.hero}>
          <div className={styles.container}>
            <p className={styles.kicker}>System Design &amp; Architecture Study Guide</p>
            <Heading as="h1" className={styles.heroTitle}>
              Clear, structured notes for distributed systems and engineering interviews.
            </Heading>
            <p className={styles.heroSubtitle}>
              Organized by topic—from networking and database internals to end-to-end case studies
              and object-oriented design—built for distraction-free reading.
            </p>
            <div className={styles.heroActions}>
              <Link className={styles.primaryCta} to="/docs/A-intro">
                Start Reading Notes
              </Link>
              <Link className={styles.secondaryLink} to="/docs/Questions/steps-to-answer-sd">
                Browse Case Studies
              </Link>
            </div>
          </div>
        </section>

        <section className={styles.curriculumSection} aria-labelledby="curriculum-heading">
          <div className={styles.container}>
            <div className={styles.sectionHeader}>
              <Heading as="h2" id="curriculum-heading" className={styles.sectionTitle}>
                Curriculum
              </Heading>
              <p className={styles.sectionLead}>
                Six focused tracks covering fundamentals, real-world infrastructure, and practical implementations.
              </p>
            </div>

            <div className={styles.grid}>
              {CURRICULUM_TRACKS.map((track) => (
                <Link key={track.index} to={track.to} className={styles.card}>
                  <div className={styles.cardHeader}>
                    <span className={styles.cardIndex}>{track.index}</span>
                    <span className={styles.cardMeta}>{track.meta}</span>
                  </div>
                  <Heading as="h3" className={styles.cardTitle}>
                    {track.title}
                  </Heading>
                  <p className={styles.cardDescription}>{track.description}</p>
                  <span className={styles.cardAction}>Open track</span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        <section className={styles.referenceSection} aria-labelledby="references-heading">
          <div className={styles.container}>
            <div className={styles.referenceBox}>
              <div>
                <Heading as="h2" id="references-heading" className={styles.referenceTitle}>
                  Frequently Referenced Notes
                </Heading>
                <p className={styles.referenceSubtitle}>
                  Jump directly to high-signal cheat sheets and core architecture breakdowns.
                </p>
              </div>
              <ul className={styles.referenceList}>
                {QUICK_REFERENCES.map((item) => (
                  <li key={item.to}>
                    <Link to={item.to} className={styles.referenceLink}>
                      <span>{item.label}</span>
                      <span aria-hidden="true">-&gt;</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      </main>
    </Layout>
  );
}
