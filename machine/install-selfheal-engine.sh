#!/usr/bin/env bash
# machine/install-selfheal-engine.sh
# Adds Dagu (orchestration) + Spero (remediation) to the switchboard machine.
set -euo pipefail

SG_ROOT="${SG_ROOT:-/opt/sg}"
SG_SCRIPTS="$SG_ROOT/scripts"
mkdir -p "$SG_SCRIPTS"

# ---------------------------------------------------------------
# 1. Install Dagu (single binary, no external DB)
# ---------------------------------------------------------------
echo "==> Installing Dagu"
curl -fsSL https://raw.githubusercontent.com/dagucloud/dagu/main/scripts/installer.sh | bash

# ---------------------------------------------------------------
# 2. Install Spero (policy-governed remediation)
# ---------------------------------------------------------------
echo "==> Installing Spero"
pip install --quiet "spero" || pip3 install --quiet "spero"

# ---------------------------------------------------------------
# 3. Write step scripts (called by Dagu)
# ---------------------------------------------------------------
cat > "$SG_SCRIPTS/doctor.sh" <<'EOF'
#!/usr/bin/env bash
set -euo pipefail
cd "${SG_REPO:-/opt/sg/repo}"
ndh run -W .github/workflows/sg-forge.yml --event workflow_dispatch \
  -P ubuntu-latest=-self-hosted -j Doctor 2>&1 | tail -20
EOF

cat > "$SG_SCRIPTS/vm-capsule.sh" <<'EOF'
#!/usr/bin/env bash
set -euo pipefail
cd "${SG_REPO:-/opt/sg/repo}"
ndh run -W .github/workflows/sg-forge.yml --event workflow_dispatch \
  -P ubuntu-latest=-self-hosted -j vm-capsule 2>&1 | tail -20
EOF

cat > "$SG_SCRIPTS/vm-resurrect.sh" <<'EOF'
#!/usr/bin/env bash
set -euo pipefail
PEER="${SG_PEER:-https://sg-02.gushungos1980.workers.dev}"
for path in /health /scoreboard; do
  code=$(curl -sS --max-time 15 -o /dev/null -w "%{http_code}" "$PEER$path" || echo "000")
  echo "peer$path -> $code"
  [ "$code" = "200" ] || exit 1
done
EOF

cat > "$SG_SCRIPTS/vm-data.sh" <<'EOF'
#!/usr/bin/env bash
set -euo pipefail
cd "${SG_REPO:-/opt/sg/repo}"
files=$(find os -maxdepth 1 -name '*.json' -type f | sort)
[ -n "$files" ] || { echo "no os/*.json"; exit 1; }
: > os/backup-manifest.txt
for f in $files; do sha256sum "$f" >> os/backup-manifest.txt; done
sha256sum -c os/backup-manifest.txt
EOF

cat > "$SG_SCRIPTS/sovereignty-flip.sh" <<'EOF'
#!/usr/bin/env bash
set -euo pipefail
cd "${SG_REPO:-/opt/sg/repo}"
ndh run -W .github/workflows/sg-forge.yml --event workflow_dispatch \
  -P ubuntu-latest=-self-hosted -j "Sovereignty flip" 2>&1 | tail -20
EOF

chmod 755 "$SG_SCRIPTS"/*.sh

# ---------------------------------------------------------------
# 4. Write Dagu DAG
# ---------------------------------------------------------------
cat > "$SG_ROOT/sg-selfheal.yaml" <<'EOF'
name: sg-selfheal
schedule: "*/30 * * * *"

steps:
  - name: doctor
    command: bash /opt/sg/scripts/doctor.sh
    retryPolicy: { limit: 2, intervalSec: 30 }

  - name: build-capsule
    command: bash /opt/sg/repo/capsule/build-image.sh
    depends: [doctor]
    retryPolicy: { limit: 1, intervalSec: 60 }

  - name: vm-capsule
    command: bash /opt/sg/scripts/vm-capsule.sh
    depends: [build-capsule]

  - name: vm-resurrect
    command: bash /opt/sg/scripts/vm-resurrect.sh
    depends: [doctor]

  - name: vm-data
    command: bash /opt/sg/scripts/vm-data.sh
    depends: [doctor]

  - name: sovereignty-flip
    command: bash /opt/sg/scripts/sovereignty-flip.sh
    depends: [vm-capsule, vm-resurrect, vm-data]
EOF

# ---------------------------------------------------------------
# 5. Write Spero policy for capsule
# ---------------------------------------------------------------
cat > "$SG_ROOT/spero-capsule.yaml" <<'EOF'
target: capsule-health
probe:
  type: http
  url: http://localhost:18080/health
  expect: 200
remediations:
  - type: command
    command: bash /opt/sg/scripts/vm-capsule.sh
    autonomy: auto
  - type: command
    command: bash /opt/sg/repo/capsule/build-image.sh
    autonomy: gated
EOF

# ---------------------------------------------------------------
# 6. Start Dagu (single process, web UI on :8000)
# ---------------------------------------------------------------
echo "==> Starting Dagu"
dagu start-all --dags "$SG_ROOT" &

echo ""
echo "==> Self-heal engine ready:"
echo "    Dagu UI:  http://localhost:8000"
echo "    DAG:      $SG_ROOT/sg-selfheal.yaml"
echo "    Spero:    $SG_ROOT/spero-capsule.yaml"
echo "    Logs:     dagu status sg-selfheal"
