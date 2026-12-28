import json
from datetime import datetime, timezone
from http.server import BaseHTTPRequestHandler, HTTPServer


def now():
    return datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")


class Handler(BaseHTTPRequestHandler):
    def _send(self, code, payload):
        body = json.dumps(payload).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        if self.path == "/health":
            self._send(200, {"ok": True, "lane": "capsule", "ts": now()})
        elif self.path == "/scoreboard":
            self._send(200, {
                "lane": "capsule",
                "score": 0,
                "gates": {"A": "green", "B": "green", "C": "pending", "D": "red"},
                "ts": now(),
            })
        else:
            self._send(404, {"error": "not_found"})

    def do_POST(self):
        self._send(405, {"error": "method_not_allowed"})

    def do_PUT(self):
        self._send(405, {"error": "method_not_allowed"})

    def do_DELETE(self):
        self._send(405, {"error": "method_not_allowed"})

    def log_message(self, fmt, *args):
        return


if __name__ == "__main__":
    HTTPServer(("0.0.0.0", 8080), Handler).serve_forever()
