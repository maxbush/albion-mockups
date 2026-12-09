#!/usr/bin/env python3
"""Minimal GitHub OAuth broker for Sveltia/Decap CMS (stdlib only).

Flow (same protocol as decap-cms-oauth providers):
  GET /auth     -> redirect browser to GitHub OAuth authorize page
  GET /callback -> exchange code for token, postMessage token back to the CMS window

Env vars:
  GITHUB_CLIENT_ID, GITHUB_CLIENT_SECRET  - from the GitHub OAuth App
  PORT (default 8611), HOST (default 127.0.0.1)
"""
import hashlib
import hmac
import json
import os
import secrets
import urllib.parse
import urllib.request
from http.server import BaseHTTPRequestHandler, HTTPServer

CLIENT_ID = os.environ.get("GITHUB_CLIENT_ID", "")
CLIENT_SECRET = os.environ.get("GITHUB_CLIENT_SECRET", "")
PORT = int(os.environ.get("PORT", "8611"))
HOST = os.environ.get("HOST", "127.0.0.1")

SUCCESS_PAGE = """<!doctype html><html><body><script>
(function () {
  function recv(e) {
    if (e.data !== "authorizing:github") return;
    window.removeEventListener("message", recv);
    window.opener.postMessage(
      "authorization:github:success:" + JSON.stringify({ token: %s, provider: "github" }),
      e.origin
    );
  }
  window.addEventListener("message", recv, false);
  window.opener.postMessage("authorizing:github", "*");
})();
</script>Авторизация завершена, это окно можно закрыть.</body></html>"""

ERROR_PAGE = """<!doctype html><html><body><p>Ошибка авторизации: %s</p></body></html>"""


class Handler(BaseHTTPRequestHandler):
    def _send(self, code, body, ctype="text/html; charset=utf-8"):
        data = body.encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", ctype)
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def do_GET(self):
        parsed = urllib.parse.urlparse(self.path)
        path = parsed.path.rstrip("/") or "/"
        qs = urllib.parse.parse_qs(parsed.query)

        if path in ("/auth", ""):
            nonce = secrets.token_urlsafe(16)
            sig = hmac.new(CLIENT_SECRET.encode(), nonce.encode(), hashlib.sha256).hexdigest()[:24]
            state = f"{nonce}.{sig}"
            params = urllib.parse.urlencode({
                "client_id": CLIENT_ID,
                "scope": "public_repo",  # репозиторий публичный; не таскать права на приватные
                "state": state,
            })
            self.send_response(302)
            self.send_header("Location", f"https://github.com/login/oauth/authorize?{params}")
            self.end_headers()
            return

        if path == "/callback":
            state = (qs.get("state") or [""])[0]
            nonce, _, sig = state.partition(".")
            expect = hmac.new(CLIENT_SECRET.encode(), nonce.encode(), hashlib.sha256).hexdigest()[:24]
            if not nonce or not hmac.compare_digest(sig, expect):
                self._send(400, ERROR_PAGE % "невалидный state (защита от CSRF)")
                return
            code = (qs.get("code") or [""])[0]
            if not code:
                self._send(400, ERROR_PAGE % "нет кода от GitHub")
                return
            req = urllib.request.Request(
                "https://github.com/login/oauth/access_token",
                data=urllib.parse.urlencode({
                    "client_id": CLIENT_ID,
                    "client_secret": CLIENT_SECRET,
                    "code": code,
                }).encode(),
                headers={"Accept": "application/json"},
            )
            try:
                with urllib.request.urlopen(req, timeout=15) as resp:
                    data = json.loads(resp.read().decode())
            except Exception as exc:  # noqa: BLE001
                self._send(502, ERROR_PAGE % f"GitHub недоступен: {exc}")
                return
            token = data.get("access_token")
            if not token:
                self._send(401, ERROR_PAGE % data.get("error_description", "GitHub не выдал токен"))
                return
            self._send(200, SUCCESS_PAGE % json.dumps(token))
            return

        if path == "/health":
            self._send(200, "ok", "text/plain")
            return

        self._send(404, "not found", "text/plain")

    def log_message(self, fmt, *args):  # quieter logs
        pass


if __name__ == "__main__":
    if not CLIENT_ID or not CLIENT_SECRET:
        raise SystemExit("Set GITHUB_CLIENT_ID and GITHUB_CLIENT_SECRET")
    print(f"cms-oauth listening on {HOST}:{PORT}")
    HTTPServer((HOST, PORT), Handler).serve_forever()
