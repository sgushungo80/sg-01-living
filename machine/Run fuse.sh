Run fuse.sh
  │
  ├─► reads registry.yaml
  ├─► installs each fragment (idempotent, append-only)
  ├─► runs each fragment's proof
  ├─► accumulates proven claims into os/fused-proof.json
  ├─► checks threshold
  │
  ├─► threshold reached? → sovereign_ready=true, done
  └─► threshold not reached? → look at missing proofs
        │
        └─► add a new fragment to registry.yaml that covers the missing proof
              └─► re-run fuse.sh
                    └─► cluster grows, threshold checked again
