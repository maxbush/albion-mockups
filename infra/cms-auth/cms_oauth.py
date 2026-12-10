#!/usr/bin/env python3
"""Minimal GitHub OAuth broker for Sveltia/Decap CMS (stdlib only).

Flow (same protocol as decap-cms-oauth providers):
  GET /auth     -> redirect browser to GitHub OAuth authorize page
  GET /callback -> exchange code for token, postMessage token back to the CMS window

Publishing:
  GET  /publish          -> self-service publish page (UI harmless, actions need key)
  GET  /publish/pending  -> JSON list of unpublished dev commits
  POST /publish/do       -> dispatch prod deploy workflow
  POST /publish/revert   -> revert one commit on dev (clean revert-commit via Git data API)
  POST /publish/revert-all -> revert all unpublished CMS commits, newest first

Env vars:
  GITHUB_CLIENT_ID, GITHUB_CLIENT_SECRET  - from the GitHub OAuth App
  GITHUB_PAT  - fine-grained PAT, repo-scoped, Actions:RW + Contents:RW
  PUBLISH_KEY - shared secret gating publish/revert actions
  PORT (default 8611), HOST (default 127.0.0.1)
"""
import hashlib
import hmac
import json
import os
import secrets
import urllib.error
import urllib.parse
import urllib.request
from http.server import BaseHTTPRequestHandler, HTTPServer

CLIENT_ID = os.environ.get("GITHUB_CLIENT_ID", "")
CLIENT_SECRET = os.environ.get("GITHUB_CLIENT_SECRET", "")
PORT = int(os.environ.get("PORT", "8611"))
HOST = os.environ.get("HOST", "127.0.0.1")
GITHUB_PAT = os.environ.get("GITHUB_PAT", "")
PUBLISH_KEY = os.environ.get("PUBLISH_KEY", "")
REPO = os.environ.get("GITHUB_REPO", "maxbush/albion-mockups")
BRANCH = "dev"

CMS_PREFIXES = ("Update ", "Create ", "Delete ", "Upload ")

PUBLISH_PAGE = """<!doctype html><html lang="ru"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Публикация сайта ALBION</title>
<style>
body{font-family:system-ui,sans-serif;max-width:600px;margin:6vh auto;padding:0 20px;color:#1a1a1a}
h1{font-size:22px}
.card{border:1px solid #ddd;border-radius:12px;padding:24px;margin:16px 0}
button{background:#1e4fd8;color:#fff;border:0;border-radius:8px;padding:16px 28px;font-size:18px;cursor:pointer;width:100%}
button:disabled{background:#999;cursor:default}
ol{padding-left:20px;line-height:1.7}
#status{margin-top:14px;font-size:15px;min-height:22px}
.ok{color:#0a7a30}.err{color:#b00020}
a{color:#1e4fd8}
.undo{background:none;border:none;color:#b00020;cursor:pointer;font-size:13px;padding:2px 6px;text-decoration:underline}
.undoall{background:none;border:1px solid #b00020;color:#b00020;border-radius:6px;padding:8px 14px;font-size:14px;cursor:pointer;margin-top:10px;width:auto}
li{margin:6px 0}
small{color:#777}
</style></head><body>
<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
<a href="https://albion-consult.com/admin/" style="font-size:15px">&larr; Вернуться в админку</a>
<a href="https://dev.albion-consult.com/ru/" style="font-size:15px">Превью-стенд &rarr;</a>
</div>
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
<p style="color:#666;font-size:14px">После нажатия правки появятся на <a href="https://albion-consult.com/">albion-consult.com</a> через 2–5 минут.</p>
<script>
var qs=new URLSearchParams(location.search);
var KEY=qs.get('key')||localStorage.getItem('albion_pub_key')||'';
if(qs.get('key')){localStorage.setItem('albion_pub_key',KEY);history.replaceState(null,'','/publish');}
function esc(s){return s.replace(/</g,'&lt;');}
function load(){
  if(!KEY){document.getElementById('pending').innerHTML='<span class="err">Нет ключа доступа. Откройте страницу по закладке, которую дал Макс, — один раз, дальше браузер запомнит.</span>';document.getElementById('pub').disabled=true;return;}
  fetch('/publish/pending?key='+encodeURIComponent(KEY))
   .then(function(r){return r.json()})
   .then(function(d){
     var el=document.getElementById('pending');
     if(d.error){el.innerHTML='<span class="err">Не смог проверить список изменений ('+esc(d.error)+').</span>';return;}
     if(!d.commits.length){el.innerHTML='<span class="ok">Нет неопубликованных изменений — прод и превью совпадают.</span>';document.getElementById('pub').disabled=true;return;}
     var h='<b>В прод уедут эти правки ('+d.commits.length+')</b>:<ul style="margin:8px 0;padding-left:18px">';
     d.commits.slice().reverse().forEach(function(c){
       h+='<li>'+esc(c.date)+' — '+esc(c.message);
       if(c.cms)h+=' <button class="undo" data-sha="'+c.full_sha+'" onclick="revertOne(this)">отменить</button>';
       h+='<br><small>'+c.files+' файл(ов)</small></li>';
     });
     h+='</ul><button class="undoall" onclick="revertAll()">Отменить все правки из админки</button>';
     el.innerHTML=h;
   })
   .catch(function(){document.getElementById('pending').textContent='';});
}
function post(url,btn){
  if(btn){btn.disabled=true;btn.textContent='Отменяю…';}
  return fetch(url+(url.indexOf('?')<0?'?':'&')+'key='+encodeURIComponent(KEY),{method:'POST'})
    .then(function(r){return r.json().then(function(d){return{ok:r.ok,d:d}})});
}
function revertOne(btn){
  if(!confirm('Отменить эту правку? Страница вернётся к виду до неё. Стенд обновится за 2–3 минуты.'))return;
  post('/publish/revert?sha='+btn.getAttribute('data-sha'),btn).then(function(x){
    if(x.ok){alert('Правка отменена. Через 2–3 минуты стенд обновится.');location.reload();}
    else{alert('Не получилось: '+(x.d.error||'неизвестная ошибка'));btn.disabled=false;btn.textContent='отменить';}
  });
}
function revertAll(){
  if(!confirm('Отменить ВСЕ неопубликованные правки из админки? Стенд вернётся к состоянию прода.'))return;
  var b=document.querySelector('.undoall');
  post('/publish/revert-all',b).then(function(x){
    if(x.ok){alert('Отменено правок: '+x.d.reverted+'. Через 2–3 минуты стенд обновится.');location.reload();}
    else{alert('Не получилось: '+(x.d.error||'неизвестная ошибка'));if(b){b.disabled=false;b.textContent='Отменить все правки из админки';}}
  });
}
function publish(){
  var b=document.getElementById('pub'),s=document.getElementById('status');
  b.disabled=true;s.textContent='Запускаю публикацию…';s.className='';
  fetch('/publish/do?key='+encodeURIComponent(KEY),{method:'POST'})
    .then(function(r){return r.json().then(function(d){return{ok:r.ok,d:d}})})
    .then(function(x){
      if(x.ok){s.textContent='Публикация запущена! Через 2–5 минут проверяйте albion-consult.com';s.className='ok';}
      else{s.textContent='Ошибка: '+(x.d.error||'неизвестная')+'. Напишите Максу.';s.className='err';b.disabled=false;}
    })
    .catch(function(){s.textContent='Сервер не ответил. Напишите Максу.';s.className='err';b.disabled=false;});
}
load();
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


def gh_api(path, method="GET", payload=None, use_pat=False):
    headers = {
        "User-Agent": "albion-publish-button",
        "Accept": "application/vnd.github+json",
    }
    if use_pat:
        headers["Authorization"] = f"Bearer {GITHUB_PAT}"
    data = json.dumps(payload).encode() if payload is not None else None
    if data:
        headers["Content-Type"] = "application/json"
    req = urllib.request.Request(f"https://api.github.com/repos/{REPO}{path}", data=data, headers=headers, method=method)
    try:
        with urllib.request.urlopen(req, timeout=15) as resp:
            raw = resp.read().decode()
            return resp.status, json.loads(raw) if raw else {}
    except urllib.error.HTTPError as exc:
        detail = exc.read().decode()[:300]
        raise RuntimeError(f"GitHub {exc.code}: {detail}")


def fetch_json(url, timeout=12):
    req = urllib.request.Request(url, headers={"User-Agent": "albion-publish-button"})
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
        _, cmp_data = gh_api(f"/compare/{prod_sha}...{BRANCH}")
    except Exception as exc:  # noqa: BLE001
        return {"error": str(exc), "commits": []}
    commits = []
    for c in cmp_data.get("commits", []):
        msg = c.get("commit", {}).get("message", "").splitlines()[0]
        if msg.startswith("chore: trigger") or msg.startswith("chore: retry"):
            continue
        commits.append({
            "sha": c.get("sha", "")[:7],
            "full_sha": c.get("sha", ""),
            "message": msg,
            "date": c.get("commit", {}).get("author", {}).get("date", "")[:16].replace("T", " "),
            "files": len(c.get("files", []) or []),
            "cms": msg.startswith(CMS_PREFIXES),
        })
    return {"commits": commits, "ahead": cmp_data.get("ahead_by", 0), "prod_built_at": ver.get("built_at", "")}


def revert_commit(sha):
    """Чистый revert одного коммита через Git data API: один коммит, без рабочей копии.

    Отказывает, если поверх правки были более новые изменения тех же файлов —
    чтобы не затереть чужую работу молча.
    """
    _, commit = gh_api(f"/commits/{sha}", use_pat=True)
    parents = commit.get("parents", [])
    if not parents:
        raise RuntimeError("у коммита нет родителя")
    parent_sha = parents[0]["sha"]
    files = commit.get("files", [])
    if not files:
        raise RuntimeError("в коммите нет файлов")

    # текущее состояние ветки
    _, ref = gh_api(f"/git/ref/heads/{BRANCH}", use_pat=True)
    head_sha = ref["object"]["sha"]
    _, head_commit = gh_api(f"/git/commits/{head_sha}", use_pat=True)
    base_tree = head_commit["tree"]["sha"]

    entries = []
    for f in files:
        path = f["filename"]
        status = f.get("status")
        # защита: файл не должен меняться поверх отменяемой правки
        try:
            _, cur = gh_api(f"/contents/{urllib.parse.quote(path)}?ref={BRANCH}", use_pat=True)
            cur_blob = cur.get("sha", "")
        except RuntimeError:
            cur_blob = None  # файла уже нет
        if status != "added" and cur_blob and cur_blob != f.get("sha"):
            raise RuntimeError(f"поверх правки в «{path}» есть более новые изменения — сначала отмените их")
        if status == "added":
            entries.append({"path": path, "mode": "100644", "type": "blob", "sha": None})
        else:
            # modified / removed: восстанавливаем версию родителя
            try:
                _, old = gh_api(f"/contents/{urllib.parse.quote(path)}?ref={parent_sha}", use_pat=True)
                entries.append({"path": path, "mode": "100644", "type": "blob", "sha": old["sha"]})
            except RuntimeError:
                if status == "modified":
                    # в родителе файла не было — значит правка его создала: удаляем
                    entries.append({"path": path, "mode": "100644", "type": "blob", "sha": None})

    _, tree = gh_api("/git/trees", method="POST", payload={"base_tree": base_tree, "tree": entries}, use_pat=True)
    msg = commit.get("commit", {}).get("message", "").splitlines()[0]
    _, new_commit = gh_api("/git/commits", method="POST", payload={
        "message": f"Revert \"{msg}\"",
        "tree": tree["sha"],
        "parents": [head_sha],
    }, use_pat=True)
    gh_api(f"/git/refs/heads/{BRANCH}", method="PATCH", payload={"sha": new_commit["sha"]}, use_pat=True)
    return new_commit["sha"]


class Handler(BaseHTTPRequestHandler):
    def _send(self, code, body, ctype="text/html; charset=utf-8"):
        data = body.encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", ctype)
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def _json(self, code, obj):
        self._send(code, json.dumps(obj, ensure_ascii=False), "application/json")

    def _key_ok(self, qs):
        return PUBLISH_KEY and (qs.get("key") or [""])[0] == PUBLISH_KEY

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
            # страница безвредна сама по себе; ключ требуется для действий и данных
            self._send(200, PUBLISH_PAGE)
            return

        if path == "/publish/pending":
            if not self._key_ok(qs):
                self._json(403, {"error": "неверный ключ"})
                return
            self._json(200, pending_commits())
            return

        self._send(404, "not found", "text/plain")

    def do_POST(self):
        parsed = urllib.parse.urlparse(self.path)
        path = parsed.path.rstrip("/") or "/"
        qs = urllib.parse.parse_qs(parsed.query)

        if not self._key_ok(qs):
            self._json(403, {"error": "неверный ключ"})
            return

        if path == "/publish/do":
            if not GITHUB_PAT:
                self._json(500, {"error": "сервер не настроен (нет токена)"})
                return
            req = urllib.request.Request(
                f"https://api.github.com/repos/{REPO}/actions/workflows/deploy.yml/dispatches",
                data=json.dumps({"ref": BRANCH}).encode(),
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
                        self._audit("publish")
                        self._json(200, {"ok": True})
                        return
                    self._json(502, {"error": f"GitHub ответил {resp.status}"})
            except urllib.error.HTTPError as exc:
                detail = exc.read().decode()[:200]
                self._json(502, {"error": f"GitHub: {exc.code} {detail}"})
            except Exception as exc:  # noqa: BLE001
                self._json(502, {"error": str(exc)})
            return

        if path == "/publish/revert":
            if not GITHUB_PAT:
                self._json(500, {"error": "сервер не настроен (нет токена)"})
                return
            sha = (qs.get("sha") or [""])[0]
            if not sha:
                self._json(400, {"error": "нет sha"})
                return
            try:
                new_sha = revert_commit(sha)
                self._audit("revert", f"target={sha} new={new_sha[:7]}")
                self._json(200, {"ok": True, "commit": new_sha[:7]})
            except Exception as exc:  # noqa: BLE001
                self._json(409, {"error": str(exc)})
            return

        if path == "/publish/revert-all":
            if not GITHUB_PAT:
                self._json(500, {"error": "сервер не настроен (нет токена)"})
                return
            pend = pending_commits()
            cms = [c for c in pend.get("commits", []) if c.get("cms")]
            if not cms:
                self._json(200, {"ok": True, "reverted": 0})
                return
            errors = []
            reverted = 0
            for c in reversed(cms):  # новые первыми
                try:
                    revert_commit(c["full_sha"])
                    reverted += 1
                except Exception as exc:  # noqa: BLE001
                    errors.append(f"{c['sha']}: {exc}")
                    break
            if errors:
                self._audit("revert-all", f"partial={reverted} errors=yes")
                self._json(409, {"error": "; ".join(errors), "reverted": reverted})
            else:
                self._audit("revert-all", f"reverted={reverted}")
                self._json(200, {"ok": True, "reverted": reverted})
            return

        self._send(404, "not found", "text/plain")

    def _audit(self, action, detail=""):
        import sys
        from datetime import datetime, timezone
        ip = self.client_address[0] if self.client_address else "?"
        ts = datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
        print(f"[audit] {ts} {action} ip={ip} {detail}", file=sys.stderr, flush=True)

    def log_message(self, fmt, *args):  # quieter logs
        pass


if __name__ == "__main__":
    if not CLIENT_ID or not CLIENT_SECRET:
        raise SystemExit("Set GITHUB_CLIENT_ID and GITHUB_CLIENT_SECRET")
    print(f"cms-oauth listening on {HOST}:{PORT}")
    HTTPServer((HOST, PORT), Handler).serve_forever()
