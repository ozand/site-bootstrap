# Хостинг

Целевая архитектура разделяет GitHub-редактирование, сборку и публичную
публикацию: совместные правки проходят через GitHub и Pull Request, личные
правки можно делать локально. Keystatic доступен только как опциональный
локальный профиль; hosted/private editor service не входит в поддерживаемую
модель. Сборка выполняется отдельно, а публичный VPS обслуживает только
проверенный статический релиз через Nginx. Подробности — в
[архитектурном контракте](../architecture/separated-static-site.md).

## Другие провайдеры

Vercel, Netlify и Cloudflare не являются частью целевого публичного VPS
контракта этого проекта. Их адаптеры и provider-specific rollout требуют
отдельного решения и проверки; не переносите на них автоматически правила
публичного статического VPS.

```bash
npx astro add vercel     # заменит адаптер
vercel --prod            # или подключите репозиторий в дашборде Vercel
```

Provider-specific hosting does not imply a supported hosted Keystatic editor. Keep content editing in GitHub or local files.

## Netlify / Cloudflare

Аналогично: `npx astro add netlify` или `npx astro add cloudflare`. Это изменяет hosting adapter, но не включает hosted Keystatic editing.

## VPS

Целевая архитектура публикует на VPS только проверенный статический релиз:
Nginx обслуживает `current`, который указывает на `releases/<release-id>/`.
Публичный хост отдаёт статические файлы. Сборка выполняется отдельно на
локальном Docker/CI host после `npm ci`, `npm run verify` и `npm run build`.

[Инструкция по Coolify](../../hosting/coolify/README.md) описывает установку
на VPS, автодеплой из GitHub, проверку публичного сайта и откат.

Готовые VPS-файлы в `hosting/vps/` — исторический Node/Docker baseline и
implementation reference для follow-up issues; они не являются разрешением
запускать публичный Node/Keystatic runtime в целевой архитектуре.

```bash
# Follow-up deployment implementation; not a production command by itself.
docker compose up -d --build
```

## Важно про Keystatic и публичную публикацию

- Keystatic не размещается на публичном VPS или приватном editor host. Для личных правок можно запустить локальный профиль в `local`-режиме; совместная работа идёт через GitHub.
- Публичный VPS не выполняет Node/SSR, не предоставляет `/keystatic` и не
  хранит runtime-базу данных.
- `local`-режим остаётся вариантом локальной разработки/непубликуемого
  редактора; он не является публичной production auth или publication boundary.
- После commit в GitHub отдельный build host выполняет проверку и публикует
  только статический `dist/` release.
