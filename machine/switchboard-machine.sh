#!/usr/bin/env bash
# machine/switchboard-machine.sh
# One machine that forges: ndh + QEMU + capsule VM + systemd timer.
# Run once as root. No GitHub Actions, no Cloudflare dependency.
set -euo pipefail

SG_ROOT="${SG_ROOT:-/opt/sg}"
SG_REPO="${SG_REPO:-$SG_ROOT/repo}"
SG_WORK="${SG_WORK:-$SG_ROOT/work}"
SG_LOG="${SG_LOG:-/var/log/sg-switchboard.log}"
SG_INTERVAL="${SG_INTERVAL:-30min}"

PRIMARY="https://sg-living.gushungos1980.workers.dev"
PEER="https://sg-02.gushungos1980.workers.dev"
KV_NS="08570314be574509b88524e36093ae32"

echo "==> SG switchboard machine: $SG_ROOT"
sudo mkdir -p "$SG_ROOT" "$SG_WORK" "$(dirname "$SG_LOG")"

# ---------------------------------------------------------------
# 1. Dependencies: Node >= 22, QEMU, cloud-image-utils, git
# ---------------------------------------------------------------
echo "==> Installing dependencies"
sudo apt-get update -q
sudo apt-get install -y -q --no-install-recommends \
  curl git ca-certificates \
  qemu-system-x86 qemu-utils cloud-image-utils \
  nodejs npm

NODE_MAJOR=$(node -v | sed 's/v\([0-9]*\).*/\1/')
if [ "$NODE_MAJOR" -lt 22 ]; then
  echo "==> Node $NODE_MAJOR too old; installing Node 22"
  curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
  sudo apt-get install -y -q nodejs
fi

# ---------------------------------------------------------------
# 2. KVM enable (udev rule with static_node=kvm)
# ---------------------------------------------------------------
echo "==> Enabling KVM"
echo 'KERNEL=="kvm", GROUP="kvm", MODE="0666", OPTIONS+="static_node=kvm"' \
  | sudo tee /etc/udev/rules.d/99-kvm4all.rules
sudo udevadm control --reload-rules
sudo udevadm trigger --name-match=kvm

# ---------------------------------------------------------------
# 3. Install ndh (runs GitHub Actions workflows locally, offline)
# ---------------------------------------------------------------
echo "==> Installing ndh"
if ! command -v ndh >/dev/null 2>&1; then
  sudo npm install -g notdownhub
fi
ndh install   # pre-warm runner stack (~66 MB), one-time

# ---------------------------------------------------------------
# 4. Clone repo to $SG_REPO
# ---------------------------------------------------------------
if [ ! -d "$SG_REPO/.git" ]; then
  echo "==> Cloning repo to $SG_REPO"
  sudo git clone https://github.com/sgushungo80/sg-01-living.git "$SG_REPO"
fi

# ---------------------------------------------------------------
# 5. Write capsule/build-image.sh (cloud-init qcow2 builder)
# ---------------------------------------------------------------
if [ ! -f "$SG_REPO/capsule/build-image.sh" ]; then
  echo "==> Writing capsule/build-image.sh"
  sudo mkdir -p "$SG_REPO/capsule"
  sudo tee "$SG_REPO/capsule/build-image.sh" > /dev/null <<'BUILDEOF'
#!/usr/bin/env bash
# capsule/build-image.sh — official Ubuntu cloud image + cloud-init /health server
set -euo pipefail
BASE_URL="https://cloud-images.ubuntu.com/noble/current/noble-server-cloudimg-amd64.img"
BASE_IMG="/tmp/noble-base.img"
OUT_DIR="capsule"; OUT_IMG="${OUT_DIR}/vm.qcow2"
SEED_ISO="/tmp/capsule-seed.iso"; WORK="/tmp/capsule-build"
mkdir -p "$OUT_DIR" "$WORK"
curl -fL --retry 3 -o "$BASE_IMG" "$BASE_URL"
qemu-img convert -O qcow2 "$BASE_IMG" "$OUT_IMG"
qemu-img resize "$OUT_IMG" 4G

cat > "$WORK/user-data" <<'EOF'
#cloud-config
users:
  - name: capsule
    sudo: ALL=(ALL) NOPASSWD:ALL
    shell: /bin/bash
    lock_passwd: true
write_files:
  - path: /usr/local/bin/capsule-server
    permissions: '0755'
    content: |
      #!/usr/bin/env python3
      import json
      from datetime import datetime, timezone
      from http.server import BaseHTTPRequestHandler, HTTPServer
      def now(): return datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
      class H(BaseHTTPRequestHandler):
          def _send(self, code, obj):
              b = json.dumps(obj).encode()
              self.send_response(code)
              self.send_header("Content-Type", "application/json")
              self.send_header("Content-Length", str(len(b)))
              self.end_headers(); self.wfile.write(b)
          def do_GET(self):
              if self.path in ("/health", "/healthz"):
                  self._send(200, {"ok": True, "lane": "capsule", "ts": now()})
              elif self.path == "/scoreboard":
                  self._send(200, {"lane": "capsule", "score": 0,
                      "gates": {"A": "green", "B": "green", "C": "pending", "D": "red"},
                      "ts": now()})
              else:
                  self._send(404, {"error": "not_found"})
          def log_message(self, *a): return
      if __name__ == "__main__":
          HTTPServer(("0.0.0.0", 8080), H).serve_forever()
  - path: /etc/systemd/system/capsule.service
    permissions: '0644'
    content: |
      [Unit]
      Description=Capsule health server
      After=network.target
      [Service]
      ExecStart=/usr/local/bin/capsule-server
      Restart=always
      RestartSec=1
      [Install]
      WantedBy=multi-user.target
runcmd:
  - systemctl daemon-reload
  - systemctl enable --now capsule.service
EOF

cat > "$WORK/meta-data" <<EOF
instance-id: capsule-$(date +%s)
local-hostname: capsule
EOF

cloud-localds "$SEED_ISO" "$WORK/user-data" "$WORK/meta-data"

# Boot once with seed as CD-ROM so cloud-init applies. Seed attachment must be
# media=cdrom,readonly=on — cloud-init NoCloud expects CD-ROM, not virtio.
timeout 90 qemu-system-x86_64 -M q35 -m 512 -smp 1 \
  -drive file="$OUT_IMG",format=qcow2,if=virtio \
  -drive file="$SEED_ISO",media=cdrom,readonly=on \
  -netdev user,id=n0 \
  -device virtio-net-pci,netdev=n0 \
  -nographic -serial mon:stdio >/tmp/capsule-bake.log 2>&1 || true

ls -lh "$OUT_IMG"
BUILDEOF
  sudo chmod 755 "$SG_REPO/capsule/build-image.sh"
fi

# ---------------------------------------------------------------
# 6. Write /opt/sg/switchboard-run.sh (the script systemd runs)
# ---------------------------------------------------------------
echo "==> Writing $SG_ROOT/switchboard-run.sh"
sudo tee "$SG_ROOT/switchboard-run.sh" > /dev/null <<EOF
#!/usr/bin/env bash
# $SG_ROOT/switchboard-run.sh — run sg-forge.yml via ndh on this machine
set -euo pipefail
REPO="\${SG_REPO:-$SG_REPO}"
WORK="\${SG_WORK:-$SG_WORK}"
LOG="\${SG_LOG:-$SG_LOG}"
SUMMARY="\$WORK/switchboard-summary.txt"
mkdir -p "\$WORK" "\$(dirname "\$LOG")"
exec >>"\$LOG" 2>&1
echo "===== switchboard \$(date -u +%FT%TZ) ====="
cd "\$REPO"
git pull --ff-only origin main 2>/dev/null || true

# Run sg-forge.yml locally via ndh. -P ubuntu-latest=-self-hosted forces host
# execution (not containerized) so QEMU/KVM works inside the workflow steps.
ndh run -W .github/workflows/sg-forge.yml --event workflow_dispatch \\
  -P ubuntu-latest=-self-hosted \\
  > "\$SUMMARY" 2>&1 || true

echo "## switchboard summary" >> "\$SUMMARY"
grep -E 'capsule_build=|capsule_health_ok=|peer/|manifest_verify=|sovereign_ready=|kv_sync=' \\
  "\$SUMMARY" >> "\$SUMMARY" || true
cp "\$SUMMARY" "\$WORK/switchboard-summary-latest.txt"
echo "===== done ====="
EOF
sudo chmod 755 "$SG_ROOT/switchboard-run.sh"

# ---------------------------------------------------------------
# 7. Write systemd service unit
# ---------------------------------------------------------------
echo "==> Writing /etc/systemd/system/sg-switchboard.service"
sudo tee /etc/systemd/system/sg-switchboard.service > /dev/null <<EOF
[Unit]
Description=SG switchboard forge run
After=network.target

[Service]
Type=oneshot
ExecStart=$SG_ROOT/switchboard-run.sh
User=root
StandardOutput=journal
StandardError=journal
EOF

# ---------------------------------------------------------------
# 8. Write systemd timer unit
# ---------------------------------------------------------------
echo "==> Writing /etc/systemd/system/sg-switchboard.timer"
sudo tee /etc/systemd/system/sg-switchboard.timer > /dev/null <<EOF
[Unit]
Description=Run sg-forge.yml every $SG_INTERVAL

[Timer]
OnBootSec=5min
OnUnitActiveSec=$SG_INTERVAL
Persistent=true
RandomizedDelaySec=60
Unit=sg-switchboard.service

[Install]
WantedBy=timers.target
EOF

# ---------------------------------------------------------------
# 9. Reload systemd, enable timer
# ---------------------------------------------------------------
echo "==> Enabling timer"
sudo systemctl daemon-reload
sudo systemctl enable --now sg-switchboard.timer

# ---------------------------------------------------------------
# 10. Verify
# ---------------------------------------------------------------
echo ""
echo "==> Switchboard machine ready. Verify:"
echo "    systemctl list-timers | grep sg-switchboard"
echo "    sudo systemctl start sg-switchboard.service"
echo "    sudo journalctl -u sg-switchboard.service -f"
echo "    cat $SG_WORK/switchboard-summary-latest.txt"
echo ""
systemctl list-timers | grep sg-switchboard || true
