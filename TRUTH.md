# TRUTH.md - SG-01 LIVING - SG TECHNOLOGY - OWNER: SG - FOREVER

- 70% sovereign online, 90% provable, no 100% claims
- Sun primary, battery buffer, grid bonus, never need
- Sim is model, not reality
- No secrets in GitHub, ever
- Backup not tested = not backup
- CI fails = no deploy
- One package dies, others live
- No demo, no mock, no simulation passed as real
- If not in TRUTH.md with PASS + Date, it does not exist

## Repo
- https://github.com/sgushungo80/sg-01-living
- 1 repo = 1 forever home. Code in GitHub, Data in D1/R2/Postgres, Secrets in Vault only.

## Proof - Packages 1-6 - Real, Tested 2026-12-12
- Package 1 sg-01-skin-filter: PASS
    - Good: FILTER PASSED - received: hello
    - Bad: status blocked
    - CI: pass
    - Date: 2026-12-12
- Package 2 sg-01-brain-gate: PASS
    - Good: gate ALLOW, hash hash-5-hello, GATE PASSED
    - Bad: gate BLOCK, status blocked
    - Date: 2026-12-12
- Package 3 sg-01-core: PASS
    - First: from_memory false, CORE DONE
    - Second: from_memory true, same id job_1797087565998
    - KV memory works
    - Date: 2026-12-12
- Package 4 sg-01-audit: PASS
    - POST: audit true, AUDIT LOGGED
    - GET /audit: count 1, key audit:job_1797090892635
    - Date: 2026-12-12
- Package 5 sg-01-chain: PASS
    - Good: stage filter-gate-core-audit, CHAIN DONE
    - Bad: stage filter-gate, blocked
    - Repeat: from_memory true, same id job_1797092784356
    - Date: 2026-12-12
- Package 6 sg-01-dashboard: PASS
    - Good: stage filter-gate-core-audit, CHAIN DONE
    - Bad: stage filter-gate, blocked
    - Status: 5 workers, audit_count 3
    - Date: 2026-12-12

## Proof - Packages 7-12 - To Be Proven - Not Claimed Until PASS
- Package 7 sg-01-technology: PENDING - Public + Private website, Stealth
- Package 8 sg-01-power: PENDING - Virtual Power Ledger, Model not reality
- Package 9 sg-01-deploy: PENDING - SG Deploy fork of Dokploy, KVM-ready config only, no live KVM yet
- Package 10 sg-01-data: PENDING - D1 + R2 + Postgres, 3 copies, Restore tested
- Package 11 sg-01-brand: PENDING - Logo, Colors, Brand Guide in /brand/
- Package 12 sg-01-runbook: PENDING - SG-RUNBOOK.md, Restore from GitHub + USB tested

## What We Own - Forever
- Code: GitHub sg-01-living - Owned
- Logic: Workers filter-gate-core-audit-chain - Owned
- Data: KV + D1 + R2 - Owned, 3 copies planned
- Brand: SG Technology - Born from sg-01-living, Registration later
- Infra: Edge Workers owned logic, VPS KVM config owned, Metal rented later

## What We Do NOT Claim
- No live KVM yet - Config only
- No sgtechnology.com yet - Born on sg-01-living.pages.dev + duckdns
- No Pvt Ltd yet - Registration later
- No 100% sovereign - 70% now, 90% provable
