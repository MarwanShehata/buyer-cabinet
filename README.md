# Кабинет покупателя (прототип)

React + TypeScript + Vite, статические данные из `src/data/order.json`.

## Локальный запуск
Нужен Node.js 22.

    npm ci
    npm run dev

## Публикация на GitHub Pages
1. Создайте репозиторий на GitHub (не `<user>.github.io`).
2. Settings → Pages → Source: **GitHub Actions**.
3. `git init -b main && git add . && git commit -m "T1" && git remote add origin <url> && git push -u origin main`
4. Дождитесь workflow во вкладке Actions и откройте адрес из шага deploy.

## Ограничения
- Счёт один и тот же во всех состояниях: приложенный учебный PDF. В нём позиция 10 «ожидает подбора»
  и статус «не оплачено», даже когда на странице позиция исключена или заказ оплачен.
  Суммы и 9 позиций при этом совпадают.
- Сам PDF не помечен как предварительный, это сказано только на странице.
- Бэкенда и реальной оплаты нет.
