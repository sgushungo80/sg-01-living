# SG EXECUTIVE TEMPLATE V2
Owner: SG
Vision: Own cloud, liquid elastic virtual machines, edge + sovereign.
Method: Blueprint-Forge-Gate-Capsule-Cell-Scoreboard-Resurrect
Rule: Files are templates. VMs are living system. Provider fails = reroute.

## Planes: Alongside, Not Inside
inside_borrowed: [Cloudflare Worker v20, KV, AI, GitHub]
alongside_sg: [SG-FORGE, SG-Doctor, SG-Scoreboard, peer sg-02, GitLab mirror, Capsule]
sovereign_own: [SG-OS, VM templates, Executive Shell, Identity, Data backup, Rules]
rule: Inside can die. Alongside detects. Sovereign resurrects elsewhere.

## Territory Now
repo: sg-01-living
structure: SG-OS V11
runtime: SG v20 AUTOMATED LIVE, worker.js
cells: [sg-living, sg-02]
cron: heartbeat */5, forge 22:00 UTC
routes: [/, /status, /scoreboard, /health, /ready, /heartbeat, /machine, /run, /teleport, /artifact/:id]

## Virtual Machines Apply Templates
vm-data: template data/v1, driver KV->Postgres/S3, proof backup restore
vm-identity: template identity/v1, driver OIDC/WebAuthn, proof tenant isolation
vm-gate: template gate/v1, driver Cloudflare/VPS, proof TLS WAF rate breaker
vm-observe: template observe/v1, driver logs/metrics/traces, proof SLO DORA live
vm-shield: template shield/v1, driver SBOM/scan/sign, proof gate blocks bad
vm-resurrect: template resurrect/v1, driver peer/mirror/capsule, proof timed takeover
vm-shell: template shell/v1, driver executive UI/API, proof SG control
vm-commerce: template commerce/v1, driver billing/quotas, proof tenant limits
vm-capsule: template capsule/v1, driver OCI/microVM, proof same image anywhere
vm-cell: template cell/v1, driver edge/VPS/Kubernetes, proof liquid move
vm-mind: template mind/v1, driver Workers AI/own API, proof fallback brain
vm-pulse: template pulse/v1, driver queue/cron/events, proof backpressure no 429

VM contract:
vm, template, cell, driver, desired, actual, health, state, scale, liquid, proof
Proof = measured live, not file exists.

## Borrowed Enterprise Patterns -> SG Own
SRE -> Doctor: SLO 99.9, error budget, external health proof
GitOps -> Forge: Git desired state, reconcile VMs, drift correction
Platform Engineering -> Shell: executive self-service control plane
Well-Architected -> Scoreboard: security reliability cost performance proof
DORA -> Pulse: deploy freq, lead time, fail rate, recovery time
Zero Trust -> Gate+Identity: verify all, least privilege, tenant cells
Cell Architecture -> Cells: small blast radius, peer takeover
Strangler Fig -> Liquid: replace borrowed piece by piece, own grows alongside
Sidecar -> Alongside Doctor/Scoreboard: observe without inside dependency
Bulkhead -> VM isolation: one VM fails, system lives
Circuit Breaker -> Gate: provider down, fallback fast
Backpressure -> Pulse: queue, cache, KV write only if changed
Feature Flag/Canary -> Deploy: 10%, SG approve, auto-rollback
Immutable Infra -> Capsule: OCI image, no manual patch
Supply Chain -> Shield: SBOM, scan, signed, provenance
Chaos/DR -> Resurrect: kill cell test, restore RTO 60m RPO 15m
Event Sourcing -> Ledger: artifact, trace, heartbeat proof chain
CQRS -> Scoreboard read model separate from machine write model

## Forge Tactics
Apply template -> reconcile VM -> gate health -> commit proof -> mirror non-blocking
Create-if-missing, safe-fix only, exact names, no secrets, one version
External Doctor hits live scoreboard + heartbeat + peer, records alongside proof

## Next Queue
1. VM registry in blueprint + alongside planes
2. External Doctor proof in Forge summary
3. KV protection: write only if changed, cache status
4. Scoreboard SLO/DORA/VM fields live
5. Capsule OCI build proof in CI, push GHCR
6. Resurrect peer takeover test
7. Shield SBOM/scan gate
8. Shell executive from scoreboard
9. Data backup export KV -> repo artifact/S3 pattern
10. Expand territory: other repos apply same template

## Enterprise Gate
VMs running alongside + inside, measured scoreboard, failover tested,
restore tested, canary rollback tested, provider exit tested,
no manual normal correction. SG approves prod.
