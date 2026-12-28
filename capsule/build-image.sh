#!/usr/bin/env bash
# capsule/build-image.sh — build capsule/vm.qcow2 from official cloud image + cloud-init
set -euo pipefail

BASE_URL="https://cloud-images.ubuntu.com/noble/current/noble-server-cloudimg-amd64.img"
BASE_IMG="/tmp/noble-base.img"
OUT_DIR="capsule"
OUT_IMG="${OUT_DIR}/vm.qcow2"
SEED_ISO="/tmp/capsule-seed.iso"
WORK="/tmp/capsule-build"

mkdir -p "$OUT_DIR" "$WORK"

echo "==> Download base cloud image"
curl -fL --retry 3 -o "$BASE_IMG" "$BASE_URL"

echo "==> Convert to qcow2 and resize"
qemu-img convert -O qcow2 "$BASE_IMG" "$OUT_IMG"
qemu-img resize "$OUT_IMG" 4G

echo "==> Write cloud-init user-data"
cat > "$WORK/user-data" <<'EOF'
#cloud-config
users:
  - name: capsule
    sudo: ALL=(ALL) NOPASSWD:ALL
    shell: /bin/bash
    lock_passwd: true
    ssh_authorized_keys: []
package_update: false
packages: []
write_files:
  - path: /usr/local/bin/capsule-server
    permissions: '0755'
    content: |
      #!/usr/bin/env python3
      import json
      from datetime import datetime, timezone
      from http.server import BaseHTTPRequestHandler, HTTPServer

      def now():
          return datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")

      class H(BaseHTTPRequestHandler):
          def _send(self, code, obj):
              b = json.dumps(obj).encode()
              self.send_response(code)
              self.send_header("Content-Type", "application/json")
              self.send_header("Content-Length", str(len(b)))
              self.end_headers()
              self.wfile.write(b)
          def do_GET(self):
              if self.path == "/health":
                  self._send(200, {"ok": True, "lane": "capsule", "ts": now()})
              elif self.path == "/scoreboard":
                  self._send(200, {
                      "lane": "capsule", "score": 0,
                      "gates": {"A": "green", "B": "green", "C": "pending", "D": "red"},
                      "ts": now()
                  })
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

echo "==> Write cloud-init meta-data"
cat > "$WORK/meta-data" <<EOF
instance-id: capsule-$(date +%s)
local-hostname: capsule
EOF

echo "==> Build seed ISO"
cloud-localds "$SEED_ISO" "$WORK/user-data" "$WORK/meta-data"

echo "==> Attach seed ISO as a second disk (cloud-init reads it on first boot)"
# The seed ISO is embedded by attaching it during the first boot only.
# For a self-contained qcow2, we use virt-install --import to boot once,
# let cloud-init run, then detach the seed.
if command -v virt-install >/dev/null 2>&1; then
  virt-install \
    --name capsule-bake \
    --memory 512 --vcpus 1 \
    --disk "$OUT_IMG",format=qcow2 \
    --disk "$SEED_ISO",device=cdrom \
    --os-variant ubuntu24.04 \
    --network none \
    --graphics none --import --noautoconsole \
    --wait 60 || true
  virsh destroy capsule-bake 2>/dev/null || true
  virsh undefine capsule-bake 2>/dev/null || true
else
  echo "virt-install not found; booting QEMU directly for 60s to let cloud-init run"
  timeout 60 qemu-system-x86_64 \
    -M q35 -m 512 -smp 1 \
    -drive file="$OUT_IMG",format=qcow2,if=virtio \
    -drive file="$SEED_ISO",format=raw,if=virtio \
    -netdev user,id=n0 \
    -device virtio-net-pci,netdev=n0 \
    -nographic -serial mon:stdio >/tmp/capsule-bake.log 2>&1 || true
fi

echo "==> Done: ${OUT_IMG}"
ls -lh "$OUT_IMG"
