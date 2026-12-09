# Быстрый старт: новый сайт с нуля

Инструкция для человека. Агенту — `docs/agent-guide/bootstrap-workflow.md`.

## Что вы получите

Сайт на Astro 5 + React 19 + Tailwind + shadcn/ui. Для локального редактирования можно включить Keystatic; публичная CMS-админка не предоставляется. Без базы данных: весь контент — файлы в git-репозитории.

## Требования

- Node.js 18+ (рекомендуется 22 LTS)
- git

## Шаги

```bash
# 1. Создать сайт из шаблона
node scripts/create-site.mjs --name my-site --domain example.com --target ../my-site

# 2. Установить зависимости и запустить
cd ../my-site
npm ci
npm run dev
```

- Публичный сайт: только после отдельной статической сборки и публикации `dist/` через Nginx.
- Для совместных изменений используйте GitHub и Pull Request; локальные правки можно делать обычным редактором или локальным профилем Keystatic.
- Публичный VPS не предоставляет `/keystatic` и не запускает Node/SSR.

## Что дальше

1. **Контент** — см. `content-editing.md`: GitHub workflow и локальное редактирование.
2. **Публикация** — см. `hosting.md` и [handover procedure](../agent-guide/generated-site-handover.md): verified static `dist/` release через Nginx.
3. **Агент** — откройте папку сайта в Claude Code: агент прочитает `CLAUDE.md`/`AGENTS.md` и будет работать по правилам проекта. Скиллы уже скопированы в `.agents/skills/`.

## Правила, которые нельзя нарушать

- Не добавляйте базу данных — контент живёт в git.
- Схемы контента описаны в двух файлах: `keystatic.config.ts` и `src/content.config.ts`. Меняются только парой.
- Новые посты создаются черновиками (`draft: true`); публикация — снятие флага.
