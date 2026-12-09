# -*- coding: utf-8 -*-
"""Generate Sveltia CMS config.yml from the actual content tree."""
import re
from pathlib import Path

ROOT = Path("C:/Users/Max/Desktop/Albion-site/albion-mockups/src/site-albion-v2")
CONTENT = ROOT / "content" / "ru"
OUT = ROOT / "public" / "admin" / "config.yml"

def h1_of(p):
    txt = p.read_text(encoding="utf-8")
    m = re.search(r"^#\s+(.+)$", txt, re.M)
    return m.group(1).strip()[:60] if m else p.parent.name

def yq(s):
    return '"' + s.replace('"', '\\"') + '"'

# folder collections that allow creation
FOLDER_COLLS = []
def folder_coll(name, label, folder, extra_fields=""):
    return f"""  - name: {yq(name)}
    label: {yq(label)}
    label_singular: {yq(label)}
    folder: {yq(folder)}
    path: "{{{{slug}}}}/index"
    extension: md
    format: yaml-frontmatter
    create: true
    slug:
      encoding: ascii
      sanitize_replacement: "-"
    summary: "{{{{title}}}}"
    fields:
      - {{ label: "Заголовок страницы (title, до ~60 знаков)", name: title, widget: string, required: true }}
      - {{ label: "Описание (description, до ~160 знаков)", name: description, widget: text, required: true }}
      - {{ label: "Дата публикации", name: datePublished, widget: datetime, required: false, date_format: "YYYY-MM-DD", time_format: false }}
      - {{ label: "Дата обновления", name: dateModified, widget: datetime, required: false, date_format: "YYYY-MM-DD", time_format: false }}
      - {{ label: "Текст статьи", name: body, widget: markdown, required: true, hint: "Картинка: перетащите файл в редактор или кнопка вставки изображения. Заголовки разделов — ##, вопросы FAQ — ###." }}
"""

PAGE_FIELDS = """    fields:
      - { label: "Заголовок страницы (title, до ~60 знаков)", name: title, widget: string, required: true }
      - { label: "Описание (description, до ~160 знаков)", name: description, widget: text, required: true }
      - { label: "Текст страницы", name: body, widget: markdown, required: true, hint: "Картинка: перетащите файл в редактор. Заголовки разделов — ##, вопросы FAQ — ###." }
"""

# groups: label -> list of content-relative dirs (in nesting order, index.md implied)
groups = {
    "Главная и разделы": ["", "blog", "resursy", "resursy/gid-dlya-roditeley", "resursy/gid-po-intervyu", "resursy/gid-po-testam", "sobytiya", "kontakty", "anketa"],
    "Частные школы": ["chastnye-shkoly", "chastnye-shkoly/pansiony", "chastnye-shkoly/dnevnye-shkoly", "chastnye-shkoly/vstupitelnye-ekzameny", "chastnye-shkoly/opeka"],
    "Поступление в вузы": ["postuplenie-v-universitety", "postuplenie-v-universitety/oksbridzh", "postuplenie-v-universitety/ucas", "postuplenie-v-universitety/ekzameny", "postuplenie-v-universitety/magistratura", "postuplenie-v-universitety/doktorantura", "postuplenie-v-universitety/motivatsionnoe-pismo", "postuplenie-v-universitety/evropa", "postuplenie-v-universitety/ssha"],
    "Репетиторы": ["repetitory", "repetitory/a-level", "repetitory/gcse", "repetitory/ib", "repetitory/intensivy", "repetitory/intensivy/paskha"],
    "Летние школы и язык": ["letnie-shkoly", "letnie-shkoly/oksford", "yazykovaya-podgotovka", "domashnee-obuchenie"],
    "Взрослым и executive": ["executive-obrazovanie", "executive-obrazovanie/mba", "executive-obrazovanie/mba/oksford-said", "executive-obrazovanie/mba/oksford-emba", "executive-obrazovanie/upravlencheskie-programmy", "karernoe-orientirovanie"],
    "О компании": ["o-kompanii", "o-kompanii/missiya", "o-kompanii/rezultaty", "komanda", "kejsy", "otzyvy"],
    "Оценка и прочее": ["akademicheskaya-otsenka", "akademicheskaya-otsenka/apt", "privacy"],
}

out = []
out.append("""# Sveltia CMS configuration for ALBION site.
# Docs: https://github.com/sveltia/sveltia-cms
# Auth: GitHub OAuth via broker (see docs/ADMIN-SETUP.md). Users log in with their GitHub accounts.
backend:
  name: github
  repo: maxbush/albion-mockups
  branch: dev
  base_url: https://auth.albion-consult.com
  auth_endpoint: /auth

publish_mode: simple
site_url: https://dev.albion-consult.com
logo_url: https://albion-consult.com/apple-icon.png
display_url: https://dev.albion-consult.com

media_folder: src/site-albion-v2/public/images/uploads
public_folder: /images/uploads

locale: ru

collections:
  # ---- Creatable collections (new entries allowed) ----
""")
out.append(folder_coll("blog", "Блог — статьи", "src/site-albion-v2/content/ru/blog"))
out.append(folder_coll("events", "События", "src/site-albion-v2/content/ru/sobytiya"))

# files collections per group
for gi, (label, dirs) in enumerate(groups.items()):
    files = []
    for d in dirs:
        p = CONTENT / d / "index.md" if d else CONTENT / "index.md"
        if not p.exists():
            continue
        rel = f"src/site-albion-v2/content/ru/{d + '/' if d else ''}index.md"
        title = h1_of(p)
        name = (d or "home").replace("/", "-")
        files.append((name, title, rel))
    if not files:
        continue
    out.append(f"""  - name: {yq('group' + str(gi))}
    label: {yq(label)}
    delete: false
    create: false
    files:
""")
    for name, title, rel in files:
        out.append(f"""      - name: {yq(name)}
        label: {yq(title)}
        file: {yq(rel)}
""")
        out.append(PAGE_FIELDS)

OUT.write_text("\n".join(out), encoding="utf-8", newline="\n")
print("written", OUT)
# validate yaml
try:
    import yaml
    yaml.safe_load(OUT.read_text(encoding="utf-8"))
    print("yaml valid")
except ImportError:
    print("pyyaml missing — skipping validation")
except Exception as e:
    print("YAML ERROR:", e)
