---
title: Topic Backlog
sidebar_position: 9
---

# Topic Backlog & Study Checklist

Upcoming system design, distributed systems, and AI engineering topics queued for deeper notes.

---

## Systems & Infrastructure

- Web Application Firewall (WAF)
- OSI model layers and protocol responsibilities
- Back-of-the-envelope estimation drills
- CoDel active queue management strategy
- Write-Ahead Logging (WAL) internals
- Transformers, Feed-Forward Networks (FFN), and Attention mechanisms

## Advanced Distributed Systems

- Splitting a monolith safely (strangler fig & data boundaries)
- Active-active multi-region conflict resolution
- Change Data Capture (CDC) vs. dual writes
- Search index freshness vs. ranking quality tradeoffs
- Rebalancing shards under skewed traffic
- Noisy neighbor isolation in multi-tenant systems
- Watermarks and late-arriving events in stream processing
- Exactly-once semantics vs. practical idempotent deduplication

---

## AI Engineering Syllabus

### LLM Basics

- Tokens and tokenization boundaries
- Context windows and attention scaling
- Prompt design and system prompts
- Temperature and top-p sampling
- Structured outputs and JSON mode
- Function calling and tool calling
- Agents and agent memory
- Guardrails and hallucination mitigation
- Model latency and routing
- Small vs. large model tradeoffs
- Fine-tuning vs. prompting
- Open-weight vs. closed models

### RAG & Retrieval

- Embeddings and vector search
- Vector databases and indexing
- Chunking strategies and chunk overlap
- Metadata filtering
- Hybrid search (keyword + semantic)
- Reranking pipelines
- Retrieval recall vs. retrieval precision
- Query rewriting
- Document freshness and incremental updates
- Permission-aware retrieval
- Citation grounding and evidence selection
- Context packing and missing-information detection

### AI System Architecture

- API gateway and request routing
- Model gateway and prompt service
- Inference, retrieval, and ranking services
- Feature stores
- Offline pipelines vs. online serving
- Async processing and queueing
- Streaming responses (SSE)
- Rate limiting and fan-out / fan-in
- Batch vs. real-time inference
- Human-in-the-loop systems and fallback workflows

### Cost & Performance

- Token budgeting
- Prompt compression and prompt caching
- Semantic caching and response caching
- Request batching
- Model quantization and distillation
- Latency budgets and cold starts
- GPU utilization and throughput
- Cost per query and cost per user
- Model selection and inference scaling
- Backpressure and load shedding

### Evaluation & Quality

- Offline vs. online evaluations
- Golden datasets and human review
- LLM-as-a-Judge
- A/B testing and regression testing
- Answer relevance, factual accuracy, faithfulness, and groundedness
- Toxicity and safety checks
- Drift detection and feedback loops
- Confidence scoring, escalation criteria, and quality monitoring

### Reliability & Security

- Timeouts, retries, and circuit breakers
- Failover, model fallbacks, and graceful degradation
- Observability, tracing, prompt logs, and token metrics
- Error budgets
- PII redaction and data privacy
- Access control, prompt injection, and jailbreak defense
- Audit logs and compliance
