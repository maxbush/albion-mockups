# ALBION CMS (Sveltia) — настройка админки

## Что это

Админка для Владимира: `https://albion-consult.com/admin/` — редактор контента с загрузкой картинок.
Технически: Sveltia CMS (статика в `src/site-albion-v2/public/admin/`), правки сохраняются коммитами
в ветку `dev` этого репозитория, GitHub Actions собирает и выкладывает на dev-стенд,
в прод — ручной запуск workflow с `target=prod`.

## Архитектура

```
Владимир → /admin/ → логин через GitHub → OAuth-брокер (auth.albion-consult.com)
         → коммит в ветку dev → GH Actions → dev.albion-consult.com (preview)
Макс     → workflow dispatch target=prod → albion-consult.com
```

## Развёртывание (один раз, ~20 минут)

### 1. GitHub OAuth App (в аккаунте maxbush)

https://github.com/settings/developers → New OAuth App:
- Application name: `ALBION CMS`
- Homepage URL: `https://albion-consult.com`
- Authorization callback URL: `https://auth.albion-consult.com/callback`

Сохранить Client ID и сгенерировать Client Secret.

### 2. Брокер на VPS (185.228.139.207)

```bash
sudo mkdir -p /opt/albion/cms-oauth /etc/albion
sudo cp infra/cms-auth/cms_oauth.py /opt/albion/cms-oauth/
sudo cp infra/cms-auth/cms-oauth.service /etc/systemd/system/

sudo tee /etc/albion/cms-oauth.env <<EOF
GITHUB_CLIENT_ID=вставить
GITHUB_CLIENT_SECRET=вставить
PORT=8611
EOF
sudo chmod 600 /etc/albion/cms-oauth.env

sudo systemctl daemon-reload
sudo systemctl enable --now cms-oauth
curl 127.0.0.1:8611/health   # -> ok
```

### 3. Caddy: хост для брокера

В Caddyfile добавить:

```
auth.albion-consult.com {
    reverse_proxy 127.0.0.1:8611
}
```

`sudo systemctl reload caddy`. DNS: A-запись `auth` → 185.228.139.207 (в панели Wix DNS,
там же где основная).

### 4. Доступ Владимира

- Владимир регистрирует GitHub-аккаунт (бесплатно).
- https://github.com/maxbush/albion-mockups/settings/access → Add collaborator → его логин, роль Write.
- Он открывает `https://albion-consult.com/admin/`, жмёт «Login with GitHub», подтверждает доступ.

Всё. Дальше он работает только в админке, GitHub больше не видит.

## Поток публикации

1. Владимир правит/сохраняет → коммит в `dev` → через ~5 минут видно на `https://dev.albion-consult.com` (стенд за паролем, noindex).
2. Публикация в прод: GitHub → Actions → Deploy site → Run workflow → target=`prod` (кнопка, 1 клик, делает Макс).
   Сборка при ошибке markdown просто падает — прод не ломается.

## Картинки

- Загрузка: drag-and-drop в редактор или медиабиблиотека.
- Файлы коммитятся в `src/site-albion-v2/public/images/uploads/`, в тексте вставляются как `![alt](/images/uploads/имя.jpg)`.
- Пайплайн уже рендерит картинки (image-блок в build-content.mjs).
- Рекомендация Владимиру: фото перед загрузкой ужимать (или позже добавить sharp-оптимизацию в сборку — TODO).

## Ограничения текущей версии (v1)

- EN-контент включён зеркально: коллекции `EN · …` дублируют русские (блог, события, гиды + все страницы).
- Поля `url`, `page_type`, `lang` Владимир не видит и не должен: url выводится пайплайном из пути файла автоматически (см. build-content.mjs, derive из пути).
- Новые разделы верхнего уровня через админку не создать (только статьи блога и события) — осознанно, это защита структуры сайта.
- При переименовании/удалении папок страниц конфиг перегенерируется: `python scripts/gen-admin-config.py` (из папки `src/site-albion-v2`).
- Гиды (`resursy`/`resources`) — creatable-коллекции: новые гайды создаются прямо в админке, как и статьи блога.

## Проверка после настройки

1. `/admin/` открывается, кнопка логина редиректит на GitHub.
2. После логина видны коллекции и страницы.
3. Тестовая правка в черновой статье → коммит в dev → видна на dev-стенде через 5 минут.
4. Загрузка картинки в блог → рендерится на странице.
