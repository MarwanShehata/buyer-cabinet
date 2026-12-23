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
- Бэкенда и реальной оплаты нет. Действия покупателя никуда не отправляются.
- Отметка об оплате берётся из демо-состояния, а не из данных: поле `paymentStatus: "unpaid"`
  в `order.json` не используется.
- Суммы на странице и в PDF совпадают, формат разный: «131 786 ₽» и «131 786,00 руб.».
- Сам предварительный PDF не помечен как предварительный, это сказано на странице.
