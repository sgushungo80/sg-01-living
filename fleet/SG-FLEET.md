# SG-FLEET - Production Agents Fleet - Own Breeds
Owner: SG. Focus: build own, global, competitor.
Rule: Borrow pattern > Fuse > Rename SG > Own. No anonymous agents.

## Breeds
| Breed | Borrowed | Job | Runtime |
|---|---|---|---|
| Architect | Apple/Toyota/NASA | Spec, blueprint, DAG | Edge, VM |
| Creator | Lovable/Replit/v0 | Whole product multi-file | Edge, GitHub, Builder VM |
| Coder | SWE-agent/OpenHands/Aider | Write/patch code | GitHub Actions, Builder VM |
| Doctor | Mayo/Sentry/SRE | Detect, diagnose, fix, rollback | Cron, CI, cells |
| Verifier | NASA QA/CodeQL | Tests, security, truth score | CI, K3s |
| Operator | Kubernetes/AWS ops | Deploy, scale, heal, backup | Cloudflare, Proxmox |
| Data | Postgres/Snowflake | DB, pipeline, memory, search | KV, D1, R2, Vectorize |
| Researcher | Search/research pattern | Research, compare, future | Edge AI, AI VM |
| Designer | Apple/Figma pattern | UI, brand, polish | Creator pipeline |
| Guardian | Zero-trust/Vault | Secrets, permission, audit, legal | Edge, CI |
| Finance | Stripe/Berkshire | Ledger, cost, allocation | KV, D1 |
| Teacher | Mastery pattern | Train, eval, promote winners | Arena |

## Agent DNA
id, breed, version, parent, skills[], tools[], permissions[],
model, runtime, cost_limit, time_limit, score, status, created_at
Stored KV fleet:agent:{id}, D1 later. Registry is truth.

## Command
Supreme assigns > Architect DAG > Router breed > Worker executes >
Verifier gates > Doctor watches > Operator deploys > Memory records.
Teleport: job state moves sg-living <-> sg-02 <-> CI <-> VM cell.

## Production rules
Smallest permission. No secrets in code/chat. Patch on branch, tests before merge.
Idempotent steps, checkpoint, retry, rollback. Cost/time limit every job.
Verifier score: quality 40, correctness 30, speed 15, cost 15. Below 80 blocked.

## Breeding loop
Clone winner > mutate prompt/tools/model > arena same jobs >
Verifier scores > promote winner > retire loser > save DNA.
Controlled evolution, Guardian approves permission changes.

## Now and future
Now: edge Workers, KV registry, cron doctors, GitHub Actions coders.
Next: D1/R2/Vectorize, Queue/Workflow jobs.
Future: Proxmox cells, Builder/Data/AI/Gateway VMs, local models, cell replication.

## Endpoints V21
/fleet /fleet/breeds /fleet/register /fleet/job /doctor /doctor/run /liquid/status
