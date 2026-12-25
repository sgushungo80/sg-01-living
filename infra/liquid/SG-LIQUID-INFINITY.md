# SG-LIQUID-INFINITY - Own Creation
Owner: SG. Focus: build own, global, competitor. Not selling first.
Rule: Borrow pattern > Fuse > Rename SG > Own. Open source, practical, proven, cutting edge.

## Borrowed ways > SG own
- AWS EC2 / Azure VM > SG-CELL: Proxmox KVM+LXC host, clone/snapshot/rollback
- Kubernetes / Google Borg > SG-FLOW: K3s scheduling, self-heal, scale
- Temporal / Airflow > SG-DAG: durable jobs, checkpoint, resume, retry
- Kafka / NATS > SG-STREAM: JetStream queue, backpressure, priority lanes
- Cloudflare Edge > SG-EDGE: sg-living + sg-02 control plane, teleport, cron
- Lovable / Replit / v0 > SG-CREATE: prompt > spec > multi-file product > preview > deploy
- GitHub / GitOps > SG-TRUTH: repo is truth, OpenTofu+Ansible+cloud-init rebuild all
- S3 / Google storage > SG-VAULT: Garage S3 + ZFS + PBS + Restic, 3 copies
- Postgres / Valkey > SG-DATA: database + cache, SQL/Parquet/JSON export
- WireGuard / Tailscale > SG-MESH: WireGuard + Headscale + CoreDNS + Caddy
- Vault / Keycloak > SG-GUARD: OpenBao secrets + Keycloak identity + fail2ban
- Prometheus / Datadog > SG-EYE: Prometheus+Grafana+Loki+Uptime Kuma
- Ollama / vLLM / OpenAI agents > SG-BRAIN: local AI + Workers AI overflow + Qdrant memory
- Toyota / NASA / Mayo > SG-COUNCILS: Architects design, Doctors health, Correction root-cause, Mastery score, Supreme one truth

## Architecture
SG-EDGE (sg-living, sg-02) > SG-DAG jobs > SG-STREAM queue > SG-CELL pool
Cell: Proxmox host 8c/16t, 32GB, 1TB NVMe recommended.
VMs: Builder 4vCPU/8GB, Data 2/8, AI-Tools 4/12, Gateway 1/2.
Light job LXC/container, heavy job KVM, AI job GPU/local model, instant job edge.

## High complexity jobs
Decompose into DAG steps. Each step idempotent, checkpointed to Postgres+Garage.
Fail: retry other VM. Crash/power: resume checkpoint. Pool full: queue, priority lanes Critical>Build>Research>Background.

## Portability
Standard formats only: Git, OCI image, qcow2, SQL dump, Parquet, JSON, OpenTofu state.
Export pack per product/job. Restore any host 1 command. No lock-in.

## Scalable infinity
Infinity = replicate cells. Cell1 today, add Cell2/3/N same blueprint.
Cells join SG-MESH, share queue/registry, live migrate VMs, requeue jobs from dead cell.
Loop: template creates VM, VM creates product, product creates job, job improves template.

## Cutting edge all areas
Compute KVM+LXC+K3s, Storage ZFS+Garage, Network mesh+own DNS, AI local+edge,
Security zero public ports, Observe metrics/logs/traces, Backup snapshot+PBS+Restic,
Creation whole product, Operation councils, Recovery rollback+rebuild, Export portable.

## Build order
V21 SG-CREATE + liquid registry/job API in worker.js
V22 D1+R2+Vectorize data core
V23 Queue/Workflow council jobs
V24 Host Cell1 Proxmox + 4 VMs + mesh tunnel
V25 Cell replication + live migration
