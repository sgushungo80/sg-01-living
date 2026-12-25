# SG-MACHINE-EFFICIENCY - Executive Modules As Machine Techniques
Owner: SG. Borrow: Google SRE, Netflix, Cloudflare edge, Temporal,
Kafka, Redis, Kubernetes, Toyota lean, CPU pipeline/cache.
Fuse > SG own Stackflow machine.

## SG-STACKFLOW
Trigger > Cache check > Dedupe > Router > Queue > Parallel DAG >
Stream result > Verify > Store checkpoint > Learn.
Stack = layers. Flow = movement. No idle, no repeat, no block.

## Efficiency techniques
Cache: KV/edge/CDN, prompt/result/tool cache, TTL, stale-while-revalidate.
Dedupe/idempotency: same job key = one execution, safe retry.
Queue/batch: small tasks batched, priority lanes, backpressure.
Parallel: fan-out independent nodes, fan-in merge, async non-blocking.
Pool: reuse connections/workers/models, warm pool, cold-start shield.
Stream: partial result first, SSE/WebSocket, progressive UI.
Compress: gzip/brotli, minify, image resize, delta sync only changes.
Index: DB index, vector search, inverted search, precomputed views.
Lazy/prefetch: load on demand, prefetch predicted next room/tool.
Route: nearest edge/cell, cheapest capable model, load balance.
Circuit breaker: failing provider paused, fallback route, half-open test.
Retry: exponential backoff+jitter, max attempts, dead-letter queue.
Checkpoint: resume not restart, teleport state, saga rollback.
Autoscale: scale workers by queue depth, scale to zero idle.
Budget: token/time/cost limit per job, early stop, small model first.
Observe: trace id, latency p50/p95, error budget, bottleneck heatmap.

## Executive module efficiency
Strategy: cache decisions, reuse templates. Product: acceptance test early.
Architect: DAG critical path. Fleet: right breed/model size.
Rooms: preloaded equipment. Flow: parallel+queue. Doctor: known-fix cache.
Verifier: risk-based testing. Finance: cost router. Audit: evidence reuse.
Teacher: promote fastest correct breed. Supreme: one report, no noise.

## Machine rules
Measure before optimize. Cache before compute. Small before big.
Parallel before wait. Stream before complete. Resume before restart.
Fallback before fail. Evidence before claim.

## Targets
Cache hit >70%. p95 API <500ms edge. Duplicate jobs 0.
Retry success >95%. Cost/job tracked. Idle compute near 0.
Endpoints V21: /efficiency /stackflow /queue /cache /metrics /doctor
