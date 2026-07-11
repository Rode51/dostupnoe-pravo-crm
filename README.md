# DostupnoePravo CRM

Прототип CRM для юриста — тестовое задание «Доступное Право»: таблица клиентов, добавление, смена
статуса, счётчик по статусам, карточка клиента (дело + заметки), Telegram-уведомление о новых
клиентах.

## Стек

- **Next.js 14** (App Router, TypeScript) + **Tailwind CSS**
- **Supabase** (Postgres) — таблицы `clients`, `telegram_subscribers`, доступ только с сервера через
  service-role ключ (RLS включён, публичных политик нет)
- **Telegram Bot API** — уведомление всем подписчикам бота при добавлении клиента
- **Vercel** — деплой

Почему такой стек: `git push` + пара минут в консоли Vercel/Supabase — быстрее и надёжнее под
дедлайн 24 часа, чем поднимать что-то на своём сервере.

## Функционал

- Таблица клиентов + 3 карточки-счётчика по статусам (Новый / В работе / Закрыт)
- Сортировка таблицы по дате и по статусу
- Добавление клиента и смена статуса — без перезагрузки страницы
- Карточка клиента (`/clients/[id]`): дело + заметки юриста с сохранением
- Уведомление в Telegram всем, кто подписался через бота [@Pravo5151_bot](https://t.me/Pravo5151_bot)
  (кнопка «Подключить уведомления в Telegram» на главной странице)

## Переменные окружения

Скопировать `.env.local.example` → `.env.local` и заполнить:

| Переменная | Назначение |
|---|---|
| `SUPABASE_URL` | URL Supabase-проекта |
| `SUPABASE_SERVICE_ROLE_KEY` | service-role ключ (не anon — используется только на сервере) |
| `TELEGRAM_BOT_TOKEN` | токен Telegram-бота |

Схема БД — `supabase/schema.sql` (таблицы `clients`, `telegram_subscribers` с RLS без политик).

## Как запустить локально

```bash
npm install
npm run dev
```

Открыть [http://localhost:3000](http://localhost:3000).

## Живая ссылка

[dostupnoe-pravo-crm-umber.vercel.app](https://dostupnoe-pravo-crm-umber.vercel.app)
