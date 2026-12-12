# TRUTH.md - SG-01

- 70% sovereign online, 90% provable, no 100% claims
- Sun primary, battery buffer, grid bonus, never need
- Sim is model, not reality
- No secrets in GitHub, ever
- Backup not tested = not backup
- CI fails = no deploy
- One package dies, others live

## Proof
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
