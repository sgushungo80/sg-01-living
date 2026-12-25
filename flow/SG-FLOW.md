# SG-FLOW - Own Workflow Engine
Owner: SG. Borrow: n8n canvas + Temporal durability + Argo DAG +
GitHub Actions CI + Cloudflare Queues/Workflows + NATS stream + SRE rollback.
Fuse > Rename SG > Own.

## Core
Trigger > Architect DAG > Router > Fleet breeds parallel >
Verifier gate > Doctor watch > Operator deploy > Memory report.
Every node: id, breed, input, output, checkpoint, retry, timeout,
cost_limit, permission, status. Idempotent, resume from checkpoint.

## Triggers
cron, push, prompt, webhook, peer heartbeat, error, manual, schedule.

## Node states
queued, running, waiting, verifying, done, failed, retrying,
blocked, rolled_back, cancelled. Canvas /flow shows green/red live.
Pause/resume/retry single node, never restart whole workflow blindly.

## Workflow schema
{
  "id":"flow_create_product",
  "version":1,
  "trigger":"prompt",
  "nodes":[
    {"id":"spec","breed":"Architect","needs":[]},
    {"id":"build","breed":"Creator","needs":["spec"]},
    {"id":"code","breed":"Coder","needs":["build"]},
    {"id":"test","breed":"Verifier","needs":["code"]},
    {"id":"deploy","breed":"Operator","needs":["test"]},
    {"id":"doctor","breed":"Doctor","needs":["deploy"]}
  ],
  "gates":{"min_score":80,"no_secrets":true,"rollback":true}
}

## Standard flows
doctor_fix: detect > reproduce > patch branch > test > merge > deploy > verify/rollback
create_product: prompt > spec > design > build > test > preview > deploy > register
liquid_job: classify tier > queue > edge/LXC/KVM/GPU > checkpoint > verify > export pack
backup: snapshot > copy 3 > restore test > report
research: question > sources > compare > council > save memory

## Runtime now/next/future
Now: Workers cron + KV registry + GitHub Actions.
Next: D1 state, R2 artifacts, Queue jobs, Vectorize memory.
Future: NATS + Proxmox cells, Temporal-style durable runner on VM.
Portable: workflow JSON + Git + OCI/qcow2/SQL/Parquet export.

## Endpoints V21
/flow /flow/run /flow/status /flow/node/retry /fleet /doctor /liquid/job
