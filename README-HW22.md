# HW-22-Playwright: автотесты для Tallinn Delivery App

UI-тесты на Playwright (TypeScript) для https://fe-delivery.tallinn-learning.ee/signin.
Запросы авторизации и заказов подменяются моками через `page.route()`, настоящий бэкенд не нужен.

## Что покрыто

Файл `tests/ui/uiOnMocks.spec.ts`:

| Тест | Что проверяет |
|---|---|
| TL-22-1 | Вход с замоканной авторизацией |
| TL-22-2 | Создание заказа, в уведомлении виден номер заказа |
| TL-22-3 | Поиск заказа со статусом OPEN |
| TL-22-4 | Заказ не найден: ответ 200 с пустым телом, сообщение "Order not found" |
| TL-22-5 | Ошибка сервера 500, сообщение "An unexpected error has occurred" |
| TL-22-6 | Заказ со статусом DELIVERED, сценарий сделан с помощью Playwright MCP |

Моки:
- `POST/GET /login/student` возвращает фейковый токен `fake-jwt-token`
- `GET /orders/<id>` возвращает заказ, пустой ответ или 500, в зависимости от теста
- все данные выдуманные, настоящих токенов и паролей в репозитории нет

## Структура

```
pom/            page objects (atoms, organisms, pages)
tests/ui/       тесты
config/         чтение переменных окружения
ai/             запрос к агенту и описание работы с MCP
```

## Установка

```
npm ci
npx playwright install
```

## Переменные окружения

Тесты требуют переменную `URL` (адрес приложения). Остальные обязательные
переменные перечислены в `config/env-data.ts`.

PowerShell:

```
$env:URL="https://fe-delivery.tallinn-learning.ee"
```

Bash:

```
export URL=https://fe-delivery.tallinn-learning.ee
```

Файлы с настоящими значениями (`.env` и т.п.) в репозиторий не коммитятся.

## Запуск

Все тесты:

```
npx playwright test
```

Только тесты на моках:

```
npx playwright test tests/ui/uiOnMocks.spec.ts
```

Один тест, с браузером:

```
npx playwright test tests/ui/uiOnMocks.spec.ts -g "TL-22-6" --headed
```

Отчёт:

```
npx playwright show-report
```

## CI

Тесты запускаются в GitHub Actions (`.github/workflows`). Переменная `URL`
задаётся в workflow.

## ИИ и Playwright MCP

Запросы к агенту (Codex) и описание того, как MCP помог с кейсом DELIVERED:
[ai/prompt-delivered.md](ai/prompt-delivered.md)