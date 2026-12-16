# Dashboard Tab Order for Automad

Порядок вкладок редактора страницы в панели [Automad](https://automad.org): «Настройки», «Содержание», «Кастомизация», «Файлы».

- В конце строки вкладок появляется кнопка ⇅ «Порядок вкладок».
- Она открывает окно со списком вкладок. Список перетаскивается библиотекой `sortable-tree` из ядра панели и выглядит как дерево страниц.
- Порядок применяется сразу, хранится в `localStorage` браузера и общий для всех страниц и общих данных.
- Первая вкладка открывается по умолчанию.
- «Сбросить» возвращает стандартный порядок.

Ядро Automad не меняется. `init.php` подключается Composer'ом (`autoload.files`) и добавляет скрипт `dist/tab-order.js` в `<head>` страниц панели.

## Установка

Панель Automad → «Пакеты» → «Частные репозитории» → «Добавить пакет»:

- **Название пакета:** `d2boy/dashboard-tab-order`
- **URL репозитория:** адрес этого репозитория на GitHub
- **Ветка:** `main`

Для установки из GitHub в панели нужен токен доступа с правом чтения (раздел «Аутентификация»), даже для публичного репозитория.

## Совместимость

Проверено с Automad 2.0.0-beta.78. Скрипт опирается на разметку панели (`am-switcher`, `am-switcher-link[am-section]`, `am-modal`) и классы дерева страниц (`am-c-tree`). Если обновление Automad их поменяет, кнопка просто не появится, панель продолжит работать.

---

# English

Reorder the page editor tabs (Settings, Content, Customizations, Files) in the Automad dashboard. A ⇅ button at the end of the tab bar opens a dialog with a drag-and-drop list built with the dashboard's own `sortable-tree` library and page tree styles. The order is stored in the browser's `localStorage`; the first tab opens by default. No core files are modified: `init.php` is loaded via Composer `autoload.files` and injects `dist/tab-order.js` into the dashboard `<head>`.

Install via Dashboard → Packages → Private Repositories → Add package, name `d2boy/dashboard-tab-order`, branch `main`.

## License

MIT
