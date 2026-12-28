# SG EXECUTIVE TEMPLATE
Owner: SG
Method: Blueprint-Forge-Gate-Capsule-Cell-Scoreboard-Resurrect
Rule: Provider fails = reroute, go forward. Mirror non-blocking.

## 1. Territory
- Repo: sg-01-living
- Structure: SG-OS V11
- Runtime: SG v20 AUTOMATED LIVE
- Edge cell A: sg-living
- Edge cell B peer: sg-02
- Mirror: GitLab sg-01living
- Data: Cloudflare KV
- Cron: */5 heartbeat, 22:00 forge

## 2. Borrowed Patterns -> SG
- SRE -> Doctor: SLO 99.9, error budget, /health /ready
- GitOps -> Forge: Git truth, midnight reconcile, drift fix
- Platform Eng -> Shell: executive control, self-service
- Well-Architected -> Scoreboard: security, reliability, cost, performance
- DORA -> Pulse: deploy freq, lead time, fail rate, recovery time
- Zero Trust -> Gate: verify all, tenant cell isolation, OIDC
- Cell Architecture -> Cells: sg-living + sg-02 peer, blast radius small
- Strangler Fig -> Liquid: replace provider piece by piece, no big bang
- Bulkhead -> Engines: one engine fails, whole system lives
- Circuit Breaker -> Gate: provider down, stop calls, fallback
- Backpressure -> Pulse: queue, rate limit, KV 429 protection
- Feature Flag -> Canary: 10% first, SG approve prod, auto-rollback
- Immutable Infra -> Capsule: OCI image, same everywhere, no manual patch
- Supply Chain -> Shield: SBOM, scan, signed image, provenance
- DR / Chaos -> Resurrect: kill cell test, restore timed, RTO 60m RPO 15m

## 3. Runtime Contract
Routes must exist:
- / = executive home
- /health = alive
- /ready = dependencies ready
- /status = scoreboard proof
- /scoreboard = alias /status
- /heartbeat = cron proof
- /machine?prompt= = agents
- /teleport = peer move
- /artifact/:id = output proof

Status must report:
version, alive, kv, github, ai, peer, cron, agents, routes, slo, dora, last_forge, last_mirror

## 4. Forge Tactics
- Create-if-missing, keep existing, safe-fix only
- One version only, exact names, no secrets in repo
- Gates before commit: syntax, health, scoreboard, blueprint
- Commit only if changed and green
- Mirror try after commit, failure = warning
- Report in Step Summary = proof

## 5. Next Queue In Order
1. Align blueprint: runtime v20, peer sg-02, routes list
2. Add /scoreboard alias = /status in worker
3. Add /health and /ready aliases if missing
4. KV protection: cache, backpressure, no write on every heartbeat if unchanged
5. Scoreboard fields: slo, dora, last_forge, last_mirror
6. Capsule Dockerfile proof in CI
7. Resurrect test: peer takeover when one cell down
8. Shield: SBOM + scan gate
9. Shell executive page from /status
10. Expand territory: next repo uses same template

## 6. Gate To Call Enterprise
- [ ] Runs on edge + capsule
- [ ] Measured scoreboard
- [ ] Peer failover tested
- [ ] Backup restore tested
- [ ] Canary + rollback tested
- [ ] No manual step for normal correction
