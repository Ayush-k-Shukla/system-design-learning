---
title: Study Roadmap
sidebar_position: 1
---

# System Design Learning

A structured set of architecture notes, visual diagrams, and real-world case studies covering distributed systems, low-level object-oriented design, and modern AI infrastructure.

> **Tip for reading:** Use the **Focus mode** toggle at the top right of any note (or press `Esc` to exit) to hide sidebars and read in a centered, distraction-free column.

---

## Where to Start

| Track | What You Will Learn | Recommended Entry |
| :--- | :--- | :--- |
| **High-Level Design** | Tradeoffs, networking, databases, caching, consistency, security, and distributed patterns. | [High-Level Tradeoffs](./High-Level-Design/1-Introduction/1-high-level-tradeoffs.md) |
| **Case Studies & Questions** | Interview framework and end-to-end designs (TinyURL, Rate Limiter, Leaderboard, Crawler, CDN). | [How to Answer System Design](./Questions/1-steps-to-answer-sd.md) |
| **Low-Level Design** | OOP, SOLID principles, and Creational, Structural, and Behavioral patterns. | [OOP Fundamentals](./Low%20Level%20Design/1-oop.md) |
| **Core Technologies** | Deep dives into Kafka, RabbitMQ, Redis Sorted Sets, Temporal, Blob Storage, and CRDTs. | [Kafka Internals](./Technologies/kafka.md) |
| **AI & Vector Systems** | Vector database indexes (IVF, HNSW, PQ/SQ), embeddings, and LLM foundations. | [Vector Database Indexes](./AI-Inspired/2-vector-db-index.md) |
| **LLD Code Implementations** | Full Java implementations for ATM, Parking Lot, Show Booking, Logger, and more. | [LLD Implementations](./lld-questions.md) |

---

## Suggested Study Order

1. **Build mental math and baselines** with [Numbers To Know](./High-Level-Design/1-Introduction/4-numbers.md) and [What Happens When You Hit a URL](./High-Level-Design/1-Introduction/3-what-happens-when-hit-url.md).
2. **Master data and scaling primitives** across [Databases](./High-Level-Design/4-Databases/1-databases.md), [Caching](./High-Level-Design/5-Scalability/1-caches.md), and [Distributed Patterns](./High-Level-Design/8-Patterns/3-consistent-hashing.md).
3. **Practice end-to-end synthesis** by walking through [How to Answer](./Questions/1-steps-to-answer-sd.md) and applying it to [TinyURL](./Questions/TinyUrl.md), [Rate Limiter](./Questions/rate-limiter.md), and [Notification System](./Questions/notification-system.md).
