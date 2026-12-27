# Практические примеры публикации через Coolify

Используйте вместе с [основной инструкцией](./README.md). Команды для активации
рассчитаны на Linux с Bash, GNU coreutils, `flock`, `jq`, Node.js и Python 3.12+.
Подставьте свой домен и пути. Проверяйте первый выпуск на тестовом домене.

## Маркер релиза

Перед упаковкой `dist/` запишите `dist/release.json`. Используйте один
формат в сборке, при активации и в проверке публичного сайта.

~~~json
{
  "sha": "0123456789abcdef0123456789abcdef01234567",
  "release_id": "0000000042-0123456789ab",
  "sequence": 42,
  "built_at": "2026-12-27T09:30:00Z"
}
~~~

`sha` — полный SHA исходников сайта. `built_at` — UTC в ISO 8601.
`sequence` — положительное целое до 2 147 483 647. Его назначает единый
владелец выпуска или сериализованная очередь публикации для этого сайта.
Счётчик хранится в журнале выпусков. Повтор той же доставки использует
те же номер, ID и артефакт. При повторной сборке с новым содержимым выделите
новый номер даже при том же SHA. `release_id` в этой схеме состоит из
10 цифр номера и первых 12 символов SHA через дефис.

На сборщике передайте `SOURCE_SHA` из проверенного checkout, а
`RELEASE_SEQUENCE` из утверждённой записи выпуска.

~~~bash
set -euo pipefail
[[ "$SOURCE_SHA" =~ ^[0-9a-f]{40}$ ]]
[[ "$RELEASE_SEQUENCE" =~ ^[1-9][0-9]{0,9}$ ]]
(( RELEASE_SEQUENCE <= 2147483647 ))
[[ -s dist/index.html ]]
release_id=$(printf '%010d-%.12s' "$RELEASE_SEQUENCE" "$SOURCE_SHA")
jq -n --arg sha "$SOURCE_SHA" --arg id "$release_id" \
  --argjson seq "$RELEASE_SEQUENCE" --arg utc "$(date -u +%FT%TZ)" \
  '{sha:$sha,release_id:$id,sequence:$seq,built_at:$utc}' > dist/release.json
~~~

Проверяйте оба значения `sha` и `release_id`. Повторная сборка того же SHA
может иметь другой ID. Для внешнего контроля отключите кеширование
`/release.json` на CDN и на фактическом HTTP-фронте.

## Контейнер за прокси Coolify

Минимальный финальный этап для Dockerfile. Этап `build` должен содержать
проверенный `/app/dist` с маркером.

~~~dockerfile
FROM nginx:alpine
COPY --from=build /app/dist/ /usr/share/nginx/html/
EXPOSE 80
HEALTHCHECK --interval=10s --timeout=3s --start-period=10s --retries=3 \
  CMD wget -q -O /dev/null http://127.0.0.1/release.json || exit 1
~~~

В Coolify задайте внутренний порт 80. При переносе примера на другой
образ проверьте наличие `wget`. Если здоровье настраивается через панель,
используйте тот же путь и ожидаемый статус 200. Health check подтверждает
готовность контейнера. Ревизию проверяйте запросом к публичному домену.

## Артефакт для хостового Nginx

**На сборщике.** После проверок упакуйте `dist/`. Если кандидат уже собран
в контейнере Coolify, на доверенном Docker-узле возьмите точный digest образа
из журнала деплоя. Извлеките файлы из временного контейнера без запуска
процесса и без привязки порта.

~~~bash
(
  set -euo pipefail
  image='registry.example.com/site@sha256:REPLACE_WITH_IMAGE_DIGEST'
  work=$(mktemp -d)
  cid=$(docker create "$image")
  trap 'docker rm "$cid" >/dev/null' EXIT
  mkdir "$work/dist"
  docker cp "$cid:/usr/share/nginx/html/." "$work/dist/"
  test -s "$work/dist/index.html"
  jq -e '.release_id and .sha' "$work/dist/release.json"
  printf 'Candidate files: %s\n' "$work/dist"
)
~~~

Упакуйте проверенный каталог и посчитайте SHA-256 архива. В архиве ожидается
содержимое `dist/`. Передайте архив по аутентифицированному каналу во входной
каталог вне веб-корня, например `/var/spool/site-promote/incoming/`. Если
используется сканирующий таймер, сначала загрузите файл под временным
именем и переименуйте его после завершения передачи. Ожидаемые ID, SHA
исходников, номер и SHA-256 архива передайте из доверенного журнала выпуска.
Дайте задаче активации доступ на чтение к этой записи.

~~~bash
tar -C dist -czf site.tar.gz .
sha256sum site.tar.gz
~~~

**На VPS.** Сохраните следующий пример как `site-promote`. Настройте
`SITE_ROOT` и путь `PUBLISHER` к проверенной копии
[публикатора](../vps/publish-static-release.mjs). Передавайте параметры
`archive expected_archive_sha256 expected_release_id expected_source_sha`
из утверждённой записи выпуска. Каталог `SITE_ROOT` и файл блокировки
должны быть доступны владельцу задачи активации. Nginx требуется только
чтение активного релиза. Используйте тот же файл блокировки для ручной
активации и отката.

~~~bash
#!/usr/bin/env bash
set -euo pipefail

archive=$1
archive_sha=$2
release_id=$3
source_sha=$4
root=${SITE_ROOT:-/srv/www/example.com}
publisher=${PUBLISHER:-/opt/site-publisher/publish-static-release.mjs}

[[ "$archive_sha" =~ ^[0-9a-f]{64}$ ]]
[[ "$release_id" =~ ^[0-9]{10}-[0-9a-f]{12}$ ]]
[[ "$source_sha" =~ ^[0-9a-f]{40}$ ]]
work=$(mktemp -d)
trap 'rm -rf -- "$work"' EXIT
cp -- "$archive" "$work/site.tar.gz"
digest=$(sha256sum "$work/site.tar.gz")
[[ "${digest%% *}" == "$archive_sha" ]]

mkdir "$work/dist"
python3 - "$work/site.tar.gz" "$work/dist" <<'PY'
import sys
import tarfile

def static_entries(member, destination):
    if not (member.isfile() or member.isdir()):
        raise tarfile.FilterError("expected a regular file or directory")
    return tarfile.data_filter(member, destination)

with tarfile.open(sys.argv[1], "r:gz") as artifact:
    artifact.extractall(sys.argv[2], filter=static_entries)
PY

marker="$work/dist/release.json"
sequence=$(jq -er --arg id "$release_id" --arg sha "$source_sha" '
  select(.release_id == $id and .sha == $sha)
  | .sequence
  | select(type == "number" and . == floor and . > 0 and . <= 2147483647)
' "$marker")
[[ "$release_id" == "$(printf '%010d-%.12s' "$sequence" "$source_sha")" ]]
[[ -s "$work/dist/index.html" ]]

(
  flock -x 9
  if [[ -L "$root/current" || -e "$root/current" ]]; then
    active=$(jq -er '.sequence | select(type == "number" and . == floor and . > 0 and . <= 2147483647)' \
      "$root/current/release.json")
    active_id=$(jq -er '.release_id' "$root/current/release.json")
    if [[ "$release_id" == "$active_id" ]]; then
      cmp -s "$marker" "$root/current/release.json"
      diff -qr -- "$work/dist" "$root/current/"
      printf 'Already active: %s\n' "$release_id"
      exit 0
    fi
    if (( sequence <= active )); then
      printf 'Rejected candidate %s because active sequence is %s\n' "$release_id" "$active" >&2
      exit 1
    fi
  fi
  node "$publisher" --artifact "$work/dist" --root "$root" --release "$release_id"
) 9>"$root/.publish.lock"
~~~

В этом примере удержание старых релизов выполняет оператор. После отката
оставьте автоматическую активацию на паузе, пока очередь и ожидаемая запись
не сверены с принятым решением. Сравнение с активным номером после отката
само по себе пропустит прежде отклонённый более новый кандидат. Перед
возобновлением удалите его из очереди допуска или замените запись разрешённым
выпуском. Для таймера вызывайте `site-promote` только с актуальной утверждённой
записью. Читайте её после получения общего замка или сериализуйте изменения
записи и запуски на уровне одной очереди. Журналируйте отклонённые кандидаты
и сверяйте публичные `sha` и `release_id` после активации.

## Контроль вебхуков с отдельного узла

Запускайте наблюдатель раз в минуту с отдельного хоста или сервиса мониторинга
с сетевым доступом к GitHub и публичному `/release.json`. Это позволит заметить
недоступность самого VPS. Для systemd используйте отдельного пользователя,
`StateDirectory=site-webhook-watch` и `StateDirectoryMode=0700`. Храните
`/var/lib/site-webhook-watch/state.json` с ожидаемыми SHA и ID релиза, GUID
доставки, принятыми попытками, временем следующей проверки и состоянием
уведомления. Используйте один процесс на сайт и атомарную запись файла.
Если выбран CI по расписанию, требуется отдельное долговечное хранилище
состояния и сериализация запусков.

За основу можно взять официальный пример GitHub и добавить проверки
ожидаемого выпуска, лимит попыток и уведомление из [раздела 4](./README.md#4-настройте-автодеплой-и-повтор-доставки).
Для systemd укажите в сервисе путь к адаптированному скрипту, а в таймере
используйте интервал в одну минуту. Код наблюдателя и его тестовую
конфигурацию храните отдельно от файла состояния и секретов.
[Пример GitHub для вебхука репозитория](https://docs.github.com/en/webhooks/using-webhooks/automatically-redelivering-failed-deliveries-for-a-repository-webhook) ·
[Пример GitHub для GitHub App](https://docs.github.com/en/webhooks/using-webhooks/automatically-redelivering-failed-deliveries-for-a-github-app-webhook).

Для описанного варианта с вебхуком репозитория подготовьте `REPOSITORY`
в виде `owner/repo`, числовой `HOOK_ID` и отдельный токен GitHub с нужным
доступом к этому вебхуку. Подайте токен из хранилища секретов через `GH_TOKEN`
и не выводите полные payload в журнал. Список доставок, проверка кандидата
и повтор выполняются следующими командами. Параметр `DELIVERY_ID` берётся из
выдачи первых команд.

~~~bash
endpoint="repos/$REPOSITORY/hooks/$HOOK_ID/deliveries"
gh api --paginate "$endpoint" \
  --jq '.[] | select(.event == "push") | {id,guid,delivered_at,status,status_code}'
gh api "$endpoint/$DELIVERY_ID" --jq '{
  event, status, status_code,
  repository: .request.payload.repository.full_name,
  ref: .request.payload.ref, sha: .request.payload.after
}'
~~~

Повторяйте доставку после сверки репозитория, `refs/heads/main` и SHA с
ожидаемым выпуском и только при подтверждённом временном сбое.

~~~bash
gh api --method POST -i "$endpoint/$DELIVERY_ID/attempts"
~~~

Ожидайте HTTP 202. После ответа сохраните факт запроса и дождитесь появления
новой доставки с тем же GUID. Сверяйте публичный маркер до запроса и после
окна ожидания. При смене ожидаемого выпуска завершите обработку старого.
Для GitHub App используйте `/app/hook/deliveries` и JWT самой App. Токен
установки App для этих операций не подходит. Если такой доступ хранит только
владелец, передайте ему GUID и ссылку на доставку для ручного повтора.
[API доставок репозитория](https://docs.github.com/en/rest/repos/webhooks) ·
[API доставок GitHub App](https://docs.github.com/en/rest/apps/webhooks).

До включения наблюдателя проверьте тестовый сценарий с временно недоступным
получателем. Подтвердите повтор, остановку повторов после успешной публикации
и одно уведомление после исчерпания попыток. Для уведомления используйте
согласованный канал мониторинга и отправляйте только сводку из runbook.
