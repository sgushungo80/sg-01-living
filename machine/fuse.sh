#!/usr/bin/env bash
# machine/fuse.sh — additive fragment fusion
# Installs every fragment in registry.yaml, runs its proof, accumulates proof.
# Never removes a fragment. Re-run to add new fragments from the registry.
set -euo pipefail

SG_ROOT="${SG_ROOT:-/opt/sg}"
REGISTRY="${SG_REGISTRY:-$SG_ROOT/machine/fragments/registry.yaml}"
PROOF_FILE="${SG_PROOF:-$SG_ROOT/os/fused-proof.json}"
SUMMARY="${SG_SUMMARY:-$SG_ROOT/work/fusion-summary.txt}"

mkdir -p "$(dirname "$PROOF_FILE")" "$(dirname "$SUMMARY")"
: > "$SUMMARY"

echo "==> Fusion started: $(date -u +%FT%TZ)" >> "$SUMMARY"

# Parse registry.yaml with python (no yq dependency)
python3 - "$REGISTRY" <<'PY' > /tmp/fragments.tsv
import sys, yaml
with open(sys.argv[1]) as f:
    data = yaml.safe_load(f)
for frag in data.get("fragments", []):
    print("\t".join([
        frag["name"],
        frag["install"],
        frag["proof"],
        ",".join(frag.get("proves", [])),
        frag.get("status", "active"),
    ]))
PY

# Accumulate proof across all fragments
declare -A PROOFS

while IFS=$'\t' read -r name install_script proof_script proves status; do
  [ "$status" = "active" ] || continue

  echo "==> Fragment: $name" >> "$SUMMARY"

  # Install if not yet installed (idempotent, append-only)
  if [ -f "$install_script" ]; then
    if bash "$install_script" >> "$SUMMARY" 2>&1; then
      echo "install=$name:ok" >> "$SUMMARY"
    else
      echo "install=$name:failed (non-blocking, fragment stays registered)" >> "$SUMMARY"
    fi
  else
    echo "install=$name:absent" >> "$SUMMARY"
  fi

  # Run proof (may fail; failure is recorded, not fatal)
  if [ -f "$proof_script" ]; then
    if bash "$proof_script" >> "$SUMMARY" 2>&1; then
      echo "proof=$name:ok" >> "$SUMMARY"
      IFS=',' read -ra PROVE_LIST <<< "$proves"
      for p in "${PROVE_LIST[@]}"; do
        PROOFS["$p"]=true
      done
    else
      echo "proof=$name:failed (fragment stays, proof not accumulated)" >> "$SUMMARY"
    fi
  else
    echo "proof=$name:absent" >> "$SUMMARY"
  fi
done < /tmp/fragments.tsv

# Write accumulated proof to JSON
python3 - "$PROOF_FILE" "${!PROOFS[@]}" <<'PY'
import json, sys, pathlib
out = pathlib.Path(sys.argv[1])
proven = sys.argv[2:]
out.write_text(json.dumps({"proven": sorted(proven), "ts": __import__("datetime").datetime.utcnow().isoformat() + "Z"}, indent=2))
PY

# Check threshold
if python3 -c "import json,sys; d=json.load(open('$PROOF_FILE')); sys.exit(0 if {'capsule_health_200','vm_qcow2_exists','forge_runs_in_vm','mirror_push_ok'} <= set(d['proven']) else 1)"; then
  echo "fusion_threshold=reached" >> "$SUMMARY"
else
  echo "fusion_threshold=not_yet (add more fragments to cover missing proofs)" >> "$SUMMARY"
fi

echo "==> Fusion complete: $(date -u +%FT%TZ)" >> "$SUMMARY"
cp "$SUMMARY" "$SG_ROOT/work/fusion-summary-latest.txt"
