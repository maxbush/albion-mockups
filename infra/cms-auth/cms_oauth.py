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
# Публикация в прод: PAT с правом actions:write на репозиторий + секретный ключ страницы
GITHUB_PAT = os.environ.get("GITHUB_PAT", "")
PUBLISH_KEY = os.environ.get("PUBLISH_KEY", "")
REPO = os.environ.get("GITHUB_REPO", "maxbush/albion-mockups")

PUBLISH_PAGE = """<!doctype html><html lang="ru"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Публикация сайта ALBION</title>
<style>
body{font-family:system-ui,sans-serif;max-width:560px;margin:8vh auto;padding:0 20px;color:#1a1a1a}
h1{font-size:22px}
.card{border:1px solid #ddd;border-radius:12px;padding:24px;margin:16px 0}
button{background:#1e4fd8;color:#fff;border:0;border-radius:8px;padding:16px 28px;font-size:18px;cursor:pointer;width:100%%}
button:disabled{background:#999;cursor:default}
ol{padding-left:20px;line-height:1.7}
#status{margin-top:14px;font-size:15px;min-height:22px}
.ok{color:#0a7a30}.err{color:#b00020}
a{color:#1e4fd8}
</style></head><body>
<h1>Публикация сайта ALBION</h1>
<div class="card">
<ol>
<li>Сохранили правки в <a href="https://albion-consult.com/admin/">админке</a></li>
<li>Подождали 2–3 минуты, проверили на <a href="https://dev.albion-consult.com/ru/">превью-стенде</a></li>
<li>Если всё хорошо — нажмите кнопку ниже</li>
</ol>
<div id="pending" style="margin:14px 0;font-size:14px">Проверяю, что уедет в прод…</div>
<button id="pub" onclick="publish()">Опубликовать на боевом сайте</button>
<div id="status"></div>
</div>
<p style="color:#666;font-size:14px">После нажатия правки появятся на <a href="https://albion-consult.com/">albion-consult.com</a> через 2–5 минут. Если что-то пойдёт не так — напишите Максу, откат занимает минуту.</p>
<script>
var KEY=new URLSearchParams(location.search).get('key')||'';
fetch('/publish/pending?key='+encodeURIComponent(KEY))
 .then(function(r){return r.json()})
 .then(function(d){
   var el=document.getElementById('pending');
   if(d.error){el.innerHTML='<span style="color:#b00020">Не смог проверить список изменений — перед публикацией уточните у Макса.</span>';return;}
   if(!d.commits.length){el.innerHTML='<span class="ok">Нет неопубликованных изменений — прод и превью совпадают.</span>';document.getElementById('pub').disabled=true;return;}
   var h='<b>В прод уедут эти правки ('+d.commits.length+')</b> — проверьте, что здесь только то, что нужно:<ul style="margin:8px 0;padding-left:18px">';
   d.commits.slice().reverse().forEach(function(c){h+='<li style="margin:4px 0">'+c.date+' — '+c.message.replace(/</g,'&lt;')+'</li>';});
   h+='</ul>';
   el.innerHTML=h;
 })
 .catch(function(){document.getElementById('pending').textContent='';});
function publish(){
  var b=document.getElementById('pub'),s=document.getElementById('status');
  b.disabled=true;s.textContent='Запускаю публикацию…';s.className='';
  fetch('/publish/do?key='+encodeURIComponent(KEY),{method:'POST'})
    .then(function(r){return r.json().then(function(d){return{ok:r.ok,d:d}})})
    .then(function(x){
      if(x.ok){s.textContent='Публикация запущена! Через 2–5 минут проверяйте albion-consult.com';s.className='ok';}
      else{s.textContent='Ошибка: '+(x.d.error||'неизвестная')+'. Напишите Максу.';s.className='err';}
    })
    .catch(function(){s.textContent='Сервер не ответил. Напишите Максу.';s.className='err';});
}
</script>
</body></html>"""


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


def fetch_json(url, timeout=12):
    req = urllib.request.Request(url, headers={"User-Agent": "albion-publish-button", "Accept": "application/vnd.github+json"})
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        return json.loads(resp.read().decode())


def pending_commits():
    """Какие коммиты ветки dev ещё не в проде — то, что уедет при публикации."""
    try:
        ver = fetch_json("https://albion-consult.com/version.json")
        prod_sha = ver.get("commit", "")
    except Exception:
        return {"error": "no-version", "commits": []}
    try:
        cmp_data = fetch_json(f"https://api.github.com/repos/{REPO}/compare/{prod_sha}...dev")
    except Exception as exc:  # noqa: BLE001
        return {"error": f"github: {exc}", "commits": []}
    commits = []
    for c in cmp_data.get("commits", []):
        msg = c.get("commit", {}).get("message", "").splitlines()[0]
        if msg.startswith("chore: trigger") or msg.startswith("chore: retry"):
            continue
        files = len(c.get("files", []) or [])
        commits.append({
            "sha": c.get("sha", "")[:7],
            "message": msg,
            "date": c.get("commit", {}).get("author", {}).get("date", "")[:16].replace("T", " "),
            "files": files,
        })
    return {"commits": commits, "ahead": cmp_data.get("ahead_by", 0), "prod_built_at": ver.get("built_at", "")}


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

        if path == "/publish":
            if not PUBLISH_KEY or (qs.get("key") or [""])[0] != PUBLISH_KEY:
                self._send(403, "forbidden", "text/plain")
                return
            self._send(200, PUBLISH_PAGE)
            return

        if path == "/publish/pending":
            if not PUBLISH_KEY or (qs.get("key") or [""])[0] != PUBLISH_KEY:
                self._send(403, json.dumps({"error": "неверный ключ"}), "application/json")
                return
            self._send(200, json.dumps(pending_commits(), ensure_ascii=False), "application/json")
            return

        self._send(404, "not found", "text/plain")

    def do_POST(self):
        parsed = urllib.parse.urlparse(self.path)
        path = parsed.path.rstrip("/") or "/"
        qs = urllib.parse.parse_qs(parsed.query)

        if path == "/publish/do":
            if not PUBLISH_KEY or (qs.get("key") or [""])[0] != PUBLISH_KEY:
                self._send(403, json.dumps({"error": "неверный ключ"}), "application/json")
                return
            if not GITHUB_PAT:
                self._send(500, json.dumps({"error": "сервер не настроен (нет токена)"}), "application/json")
                return
            req = urllib.request.Request(
                f"https://api.github.com/repos/{REPO}/actions/workflows/deploy.yml/dispatches",
                data=json.dumps({"ref": "dev"}).encode(),
                headers={
                    "Accept": "application/vnd.github+json",
                    "Authorization": f"Bearer {GITHUB_PAT}",
                    "User-Agent": "albion-publish-button",
                    "Content-Type": "application/json",
                },
                method="POST",
            )
            try:
                with urllib.request.urlopen(req, timeout=15) as resp:
                    if resp.status in (204, 201):
                        self._send(200, json.dumps({"ok": True}), "application/json")
                        return
                    self._send(502, json.dumps({"error": f"GitHub ответил {resp.status}"}), "application/json")
            except urllib.error.HTTPError as exc:
                detail = exc.read().decode()[:200]
                self._send(502, json.dumps({"error": f"GitHub: {exc.code} {detail}"}), "application/json")
            except Exception as exc:  # noqa: BLE001
                self._send(502, json.dumps({"error": str(exc)}), "application/json")
            return

        self._send(404, "not found", "text/plain")

    def log_message(self, fmt, *args):  # quieter logs
        pass


if __name__ == "__main__":
    if not CLIENT_ID or not CLIENT_SECRET:
        raise SystemExit("Set GITHUB_CLIENT_ID and GITHUB_CLIENT_SECRET")
    print(f"cms-oauth listening on {HOST}:{PORT}")
    HTTPServer((HOST, PORT), Handler).serve_forever()
