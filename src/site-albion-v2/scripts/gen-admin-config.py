# -*- coding: utf-8 -*-
"""Generate Sveltia CMS config.yml from the actual content tree (RU + EN).

Regenerate after structural changes (new/renamed page folders):
    python scripts/gen-admin-config.py
"""
import re
from pathlib import Path

import yaml

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "public" / "admin" / "config.yml"


# Технические поля — hidden: не редактируются, но гарантированно round-trip'ятся
# при сохранении (страховка от потери url/hreflang-пары при правках в CMS).
TECH_HIDDEN = [
    {"name": "url", "widget": "hidden"},
    {"name": "url_pair", "widget": "hidden"},
    {"name": "lang", "widget": "hidden"},
    {"name": "page_type", "widget": "hidden"},
]

PUBLISH_TOGGLE = {"label": "Опубликовано (снять галочку = черновик, страница уйдёт с сайта при следующем деплое)", "name": "publish", "widget": "boolean", "default": True, "required": False}
PUBLISH_HIDDEN = {"name": "publish", "widget": "hidden"}

BODY_HINT = "Картинка: перетащите файл в редактор или кнопка вставки изображения. Заголовки разделов — ##, вопросы FAQ — ###."

ARTICLE_FIELDS = [
    PUBLISH_TOGGLE,
    {"label": "Заголовок страницы (title, до ~60 знаков)", "name": "title", "widget": "string", "required": True},
    {"label": "Описание (description, до ~160 знаков)", "name": "description", "widget": "text", "required": True},
    {"label": "Дата публикации", "name": "datePublished", "widget": "datetime", "required": False, "date_format": "YYYY-MM-DD", "time_format": False},
    {"label": "Дата обновления", "name": "dateModified", "widget": "datetime", "required": False, "date_format": "YYYY-MM-DD", "time_format": False},
    {"label": "Текст статьи", "name": "body", "widget": "markdown", "required": True, "hint": BODY_HINT},
] + TECH_HIDDEN

PAGE_FIELDS = [
    {"label": "Заголовок страницы (title, до ~60 знаков)", "name": "title", "widget": "string", "required": True},
    {"label": "Описание (description, до ~160 знаков)", "name": "description", "widget": "text", "required": True},
    {"label": "Текст страницы", "name": "body", "widget": "markdown", "required": True, "hint": BODY_HINT},
] + TECH_HIDDEN + [PUBLISH_HIDDEN]


def h1_of(p):
    txt = p.read_text(encoding="utf-8")
    m = re.search(r"^#\s+(.+)$", txt, re.M)
    return m.group(1).strip()[:60] if m else p.parent.name


def folder_coll(name, label, folder):
    # preview: content/ru/blog -> /ru/blog/{{slug}}/, content/en/blog -> /blog/{{slug}}/
    rel = folder.split("content/")[-1]
    lang, sub = rel.split("/", 1)
    base = ("/ru/" if lang == "ru" else "/") + sub + "/"
    return {
        "name": name,
        "label": label,
        "label_singular": label,
        "folder": folder,
        "path": "{{slug}}/index",
        "extension": "md",
        "format": "yaml-frontmatter",
        "create": True,
        "summary": "{{title}}",
        "preview_path": base + "{{slug}}/",
        "fields": [dict(f) for f in ARTICLE_FIELDS],
    }


# Отзывы: единый источник src/data/reviews.json — сетка на странице отзывов
# и featured-подборка на главной читают отсюда. File collection поверх JSON.
IMAGES_COLL = {
    "name": "site-images",
    "label": "Фото на главной",
    "files": [
        {
            "name": "site-images-data",
            "label": "Фотографии главной страницы",
            "file": "src/site-albion-v2/src/data/site-images.json",
            "format": "json",
            "fields": [
                {
                    "label": "Групповое фото команды (блок «Наша команда»)",
                    "name": "team_group_photo",
                    "widget": "image",
                    "hint": "Загрузите новое фото — заменится на главной. Горизонтальное, до 500 КБ.",
                    "required": False,
                }
            ],
        }
    ],
}

REVIEWS_COLL = {
    "name": "reviews",
    "label": "Отзывы Google (главная + страница отзывов)",
    "label_singular": "Отзывы",
    "files": [
        {
            "name": "reviews-data",
            "label": "Список отзывов",
            "file": "src/site-albion-v2/src/data/reviews.json",
            "format": "json",
            "fields": [
                {"label": "Рейтинг Google (крупная цифра)", "name": "rating", "widget": "string", "hint": "Как в профиле Google, например 5.0"},
                {
                    "label": "Отзывы",
                    "name": "reviews",
                    "widget": "list",
                    "summary": "{{fields.author}}",
                    "fields": [
                        {"label": "Автор (как в Google, напр. «Anastasia K.»)", "name": "author", "widget": "string"},
                        {"label": "Текст (англ., оригинал)", "name": "text_en", "widget": "text"},
                        {"label": "Текст (рус., если хотите перевод; пусто = показывается оригинал)", "name": "text_ru", "widget": "text", "required": False},
                        {"label": "Показывать на главной (максимум 4)", "name": "featured", "widget": "boolean", "default": False, "required": False},
                        {"label": "Дата отзыва", "name": "date", "widget": "datetime", "date_format": "YYYY-MM-DD", "time_format": False, "required": False},
                    ],
                },
            ],
        }
    ],
}

RU_GROUPS = {
    # Структура повторяет меню сайта (site.ts NAV) покрывает ВСЕ контентные страницы.
    # Служебные лендинги (блог/события) и черновики — в отдельной группе внизу.
    "RU · Главная и контакты": ["", "kontakty", "anketa"],
    "RU · О нас": ["o-kompanii", "o-kompanii/missiya", "o-kompanii/rezultaty", "komanda", "kejsy", "otzyvy"],
    "RU · Школьникам": [
        "chastnye-shkoly", "chastnye-shkoly/pansiony", "chastnye-shkoly/dnevnye-shkoly", "chastnye-shkoly/opeka",
        "akademicheskaya-otsenka", "akademicheskaya-otsenka/apt", "karernoe-orientirovanie",
        "postuplenie-v-universitety", "postuplenie-v-universitety/ucas", "postuplenie-v-universitety/evropa",
        "postuplenie-v-universitety/ssha", "postuplenie-v-universitety/oksbridzh", "postuplenie-v-universitety/motivatsionnoe-pismo",
    ],
    "RU · Взрослым": [
        "executive-obrazovanie", "postuplenie-v-universitety/magistratura", "postuplenie-v-universitety/doktorantura",
        "executive-obrazovanie/upravlencheskie-programmy", "executive-obrazovanie/mba",
        "executive-obrazovanie/mba/oksford-said", "executive-obrazovanie/mba/oksford-emba",
    ],
    "RU · Обучение": [
        "repetitory", "chastnye-shkoly/vstupitelnye-ekzameny", "postuplenie-v-universitety/ekzameny",
        "repetitory/gcse", "repetitory/a-level", "repetitory/ib", "domashnee-obuchenie",
        "repetitory/intensivy", "repetitory/intensivy/paskha",
    ],
    "RU · Лагеря и язык": ["letnie-shkoly", "letnie-shkoly/oksford", "yazykovaya-podgotovka"],
    "RU · Ресурсы": ["resursy", "resursy/gid-dlya-roditeley", "resursy/gid-po-testam", "resursy/gid-po-intervyu", "gidy"],
    "RU · Служебное": ["blog", "sobytiya", "media", "privacy"],
}

EN_GROUPS = {
    "EN · Home & contact": ["", "contact", "apply"],
    "EN · About us": ["about", "about/mission", "about/results", "team", "cases", "reviews"],
    "EN · Students": [
        "private-schools", "private-schools/boarding", "private-schools/day-schools", "private-schools/guardianship",
        "assessment", "assessment/apt", "career-guidance",
        "university-admissions", "university-admissions/ucas", "university-admissions/europe",
        "university-admissions/usa", "university-admissions/oxbridge", "university-admissions/personal-statement",
    ],
    "EN · Adults": [
        "executive-education", "university-admissions/masters", "university-admissions/phd",
        "executive-education/management-programmes", "executive-education/mba",
        "executive-education/mba/oxford-said", "executive-education/mba/oxford-executive-mba",
    ],
    "EN · Tuition": [
        "tutors", "private-schools/entrance-exams", "university-admissions/admissions-tests",
        "tutors/gcse", "tutors/a-level", "tutors/ib", "tutors/homeschooling",
        "tutors/revision-courses", "tutors/revision-courses/easter",
    ],
    "EN · Camps & language": ["summer-schools", "summer-schools/oxford", "language-preparation"],
    "EN · Resources": ["resources", "resources/parents-guide", "resources/entrance-tests-guide", "resources/interview-guide", "guides"],
    "EN · Utility": ["blog", "events", "media", "privacy"],
}

def files_collection(lang, gi, label, dirs):
    base = ROOT / "content" / lang
    files = []
    for d in dirs:
        p = base / d / "index.md" if d else base / "index.md"
        if not p.exists():
            print(f"  skip missing: {lang}/{d or '(root)'}")
            continue
        rel = f"src/site-albion-v2/content/{lang}/{d + '/' if d else ''}index.md"
        prefix = "en-" if lang == "en" else ""
        url = ("/ru/" if lang == "ru" else "/") + (d + "/" if d else "")
        files.append({
            "name": prefix + (d or "home").replace("/", "-"),
            "label": h1_of(p),
            "file": rel,
            "format": "yaml-frontmatter",
            "preview_path": url,
            "fields": [dict(f) for f in PAGE_FIELDS],
        })
    if not files:
        return None
    return {"name": f"{lang}-group{gi}", "label": label, "files": files}


config = {
    "backend": {
        "name": "github",
        "repo": "maxbush/albion-mockups",
        "branch": "dev",
        "base_url": "https://auth.albion-consult.com",
        "auth_endpoint": "/auth",
    },
    "publish_mode": "simple",
    "site_url": "https://dev.albion-consult.com",
    "logo_url": "https://albion-consult.com/apple-icon.png",
    "display_url": "https://dev.albion-consult.com",
    "media_folder": "src/site-albion-v2/public/images/uploads",
    "public_folder": "/images/uploads",
    "collections": [],
}

# Строго: сначала все RU по порядку меню, создаваемые коллекции — в конце RU-блока
# (как в меню: Блог/Мероприятия/Ресурсы идут после разделов), затем всё EN зеркально.
for gi, (label, dirs) in enumerate(RU_GROUPS.items()):
    c = files_collection("ru", gi, label, dirs)
    if c:
        config["collections"].append(c)
config["collections"].append(IMAGES_COLL)
config["collections"].append(REVIEWS_COLL)
config["collections"].append(folder_coll("blog", "RU · Блог — статьи", "src/site-albion-v2/content/ru/blog"))
config["collections"].append(folder_coll("events", "RU · События", "src/site-albion-v2/content/ru/sobytiya"))
config["collections"].append(folder_coll("guides", "RU · Гиды — новые", "src/site-albion-v2/content/ru/resursy"))
for gi, (label, dirs) in enumerate(EN_GROUPS.items()):
    c = files_collection("en", gi + 20, label, dirs)
    if c:
        config["collections"].append(c)
config["collections"].append(folder_coll("en-blog", "EN · Blog posts", "src/site-albion-v2/content/en/blog"))
config["collections"].append(folder_coll("en-events", "EN · Events", "src/site-albion-v2/content/en/events"))
config["collections"].append(folder_coll("en-guides", "EN · Guides — new", "src/site-albion-v2/content/en/resources"))

header = "# Sveltia CMS configuration for ALBION site — GENERATED FILE.\n# Regenerate: python scripts/gen-admin-config.py\n# Auth: GitHub OAuth via broker (see infra/cms-auth/README.md).\n\n"
OUT.write_text(header + yaml.dump(config, allow_unicode=True, sort_keys=False, width=120), encoding="utf-8", newline="\n")
print("written", OUT)

# validation: reread
yaml.safe_load(OUT.read_text(encoding="utf-8"))
nfiles = sum(len(c.get("files", [])) for c in config["collections"])
print("yaml valid; collections:", len(config["collections"]), "| fixed page entries:", nfiles)
