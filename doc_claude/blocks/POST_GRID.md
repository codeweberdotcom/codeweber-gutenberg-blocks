# Post Grid Block

Динамический блок (`codeweber-blocks/post-grid`), который выводит посты любого CPT в виде сетки или swiper-карусели. Рендерит каждую карточку через систему шаблонов темы `cw_render_post_card()` — блок не содержит собственной HTML-разметки карточек, только управление запросом, layout и runtime-фильтрацией.

## Где живёт

| Путь | Назначение |
|------|-----------|
| `src/blocks/post-grid/block.json` | Источник правды (атрибуты) |
| `src/blocks/post-grid/edit.js` | Editor UI: сайдбар + `ServerSideRender` превью |
| `src/blocks/post-grid/render.php` | Server-side рендер, fallback для WC-продуктов |
| `src/blocks/post-grid/save.js` | `return null` — динамический блок |
| `src/blocks/post-grid/view.js` | Front-end: swiper init, filter bar AJAX, theme effect re-init |
| `src/blocks/post-grid/sidebar.js` | TabPanel: Main / Layout / Title / Display / Filter / Settings |
| `src/blocks/post-grid/controls/MainControl.js` | PostType, Template, PostsPerPage, ImageSize, Sort, Lift |
| `src/blocks/post-grid/controls/LayoutControl.js` | Display mode, grid, swiper, load-more, border-radius |
| `src/blocks/post-grid/controls/TitleControl.js` | Tag, color, size, weight, transform, custom class |
| `src/blocks/post-grid/controls/DisplayControl.js` | Show Title/Date/Category/Comments/Excerpt + lengths + Overlay Card Options |
| `src/blocks/post-grid/controls/FilterControl.js` | Runtime filter-bar settings |
| `src/blocks/post-grid/style.scss`, `editor.scss` | Стили (минимально; фронт — Bootstrap темы) |
| `src/components/post-grid-template/PostGridTemplateControl.js` | Dropdown шаблонов — читает REST из темы, сбрасывает шаблон при смене CPT |

Плагин целиком отсылает к реестру и шаблонам темы:

| В теме codeweber | Роль |
|---|---|
| `functions/post-card-templates.php` | `cw_render_post_card()` — диспетчер шаблонов |
| `functions/post-cards-scanner.php` | Автоскан `templates/post-cards/` темы и зарегистрированных плагинами директорий |
| `functions/post-cards-registry.php` | Явные записи поверх скана; источник REST-эндпоинта |
| `templates/post-cards/<cpt>/*.php` | Сами шаблоны карточек |

**Новый шаблон карточки = один `.php` в нужной папке.** Ни в блоке, ни в реестре
править ничего не нужно — сканер темы подхватит файл, метаданные возьмёт из его
шапки. Подробности — `themes/codeweber/doc_claude/templates/POST_CARDS_SYSTEM.md`.

---

## Режим источника: Posts vs Taxonomy

В начале таба **Main** — переключатель **Source**: `Posts` (default) / `Taxonomy`.

### Taxonomy mode (`sourceType = 'taxonomy'`)

Вместо постов блок рендерит карточки **таксономических термов**.

В начале таба — переключатель **Manual term selection**:

#### Auto mode (default)
`get_terms()` запрос. Контролы (`TaxonomySourceSection`):
- **Taxonomy** — select из всех публичных таксономий сайта (REST `/wp/v2/taxonomies`). В скобках — связанный CPT: `product_cat (product)`.
- **Posts Per Page** — `RangeControl` 1–50.
- **Order By** — `name` / `count` / `slug` / `term_id`.
- **Order** — `ASC` / `DESC`.
- **Hide Empty** — toggle; если включён — `hide_empty=true` в `get_terms()`.
- **Parent** — `RangeControl` (0 = все верхнеуровневые / -1 = любой глубины / >0 = конкретный parent_id).

#### Manual term mode (`manualTermMode = true`)
Ручной выбор и порядок термов. Аналог `ManualPostsSection` для постов.

`ManualTermsSection` компонент:
- **Taxonomy select** — из `/wp/v2/taxonomies` (с типами в скобках), запоминается только для picker'а (не сохраняется в атрибут).
- **Term select** — загружает термы таксономии через `/wp/v2/{rest_base}` (`per_page=100`).
- **Add** — добавляет `{ type: 'term', taxonomy: slug, id, name }` в `manualTermItems`.
- **+ Add HTML Block** — picker HTML Blocks CPT (`/wp/v2/html_blocks`). Добавляет `{ type: 'html', id, name }`. Синий фон в списке, иконка `⟨/⟩`.
- Список с chevronUp/chevronDown reorder и кнопкой удаления ✕.
- Каждый item в списке показывает имя + `[taxonomy]` в скобках (для term).

`manualTermItems` — массив объектов: `{ type: 'term'|'html', taxonomy?: string, id: number, name: string }`.

**Render (render.php):**
- `type=term`: `get_term($id, $taxonomy)` → `cw_render_term_card()` / `cwgb_render_term_card()` (fallback).
- `type=html`: `get_post($id)` → `do_blocks($post->post_content)`.
- `get_terms()` не вызывается.
- Поддерживает оба `displayMode`: `grid` и `swiper`.

**Display tab (в taxonomy mode):**
- **Show Title** — имя терма.
- **Show Description** — описание терма (term->description), длина словами через `excerptLength`.
- **Show Term Count** — количество постов в терме (`term->count`).
- **Title Length** — максимальные символы имени (0 = без ограничения).
- Toggles Date/Category/Comments/Excerpt из post-mode скрыты.

**Filter tab** — скрыт в taxonomy mode.

**Sidebar tabs порядок:**
- Taxonomy mode: Main / Layout / Title / **Display** / Settings (Filter tab скрыт).
- Post mode: Main / Layout / Title / Display (если не `clients`) / **Filter** / Settings.

**Template selector (Main tab):** `PostGridTemplateControl` fetches `?source_type=taxonomy` → REST возвращает записи реестра темы для ключа `taxonomy`:
- `overlay-5` — тёмный оверлей, заголовок снизу, описание/счётчик на hover
- `overlay-5-primary` — primary-цветной оверлей на hover

Шаблоны живут в теме: `templates/post-cards/taxonomy/<slug>.php`. Рендер через `cw_render_term_card($term, $template, $display_settings, $template_args)` (тема). Если функции нет — fallback на `cwgb_render_term_card()` (плагин, overlay-1).

**Render (render.php):**
- При `$source_type === 'taxonomy'` блок проверяет `$manual_term_mode` (ручной выбор) или запускает `get_terms()`.
- Изображение: `thumbnail_id` из term meta → `wp_get_attachment_image_src()`. Если нет — шаблон показывает **placeholder**: серый блок `min-height:220px` с иконкой `uil-image` и названием терма.
- Layout (grid/swiper), col-классы, border-radius — те же, что в post-mode.
- `return;` в конце taxonomy-ветки предотвращает исполнение post-render кода.
- Load More отключается (`$load_more_enable = false`). Filter bar в taxonomy mode также отключён.

**Editor preview:** как и во всех остальных режимах — `ServerSideRender`, см. [Editor preview](#editor-preview).

---

## Inspector — 6 табов

### Main
Базовая конфигурация выборки и внешнего вида.

- **Source** — `Posts` / `Taxonomy` switcher (см. выше).
- **Post Type + Taxonomies** — компонент `PostTypeTaxonomyControl` (только в Posts mode). Выбор CPT и initial taxonomy restrictions (через `selectedTaxonomies`).
- **Template** — `PostGridTemplateControl`, список из REST `/codeweber-gutenberg-blocks/v1/post-card-templates?post_type=…` (возвращает записи реестра темы).
- **Enable Links** (условно для `clients`) — оборачивать клиентскую карточку в `<a href="…">` по `company_url`.
- **Posts Per Page** — `RangeControl` 1–50.
- **Image Size** — из опций темы.
- **Sort** — `PostSortControl` (orderby + order); скрыт в taxonomy mode.
- **Lift hover effect** — toggle; ставит `simpleEffect = 'lift'`. На фронте прокидывается в `template_args.enable_lift`.

### Layout
Визуальный layout сетки или slider.

- **Display Mode**: `grid` или `swiper`.
- **Grid Type**: `classic` (col-*-* на каждой карточке) или `columns-grid` (row-cols-*-* на контейнере).
- **Columns** + responsive (xs/sm/md/lg/xl/xxl) + **Row Cols** в режиме columns-grid.
- **Gap** — вертикальный/горизонтальный/общий, из темы или кастом. Responsive.
- **Border Radius** — `BorderRadiusControl` из темы.
- **Swiper** (если display mode `swiper`) — полный набор: effect, items per view responsive, margin, loop, autoplay, nav/dots/drag стили, centered, watch overflow, wrapper/slide class.
- **Load More** (только grid) — initial count, load more count, text, type (button/link), button size/style.

### Title
Управление тегом/размером/весом/цветом/трансформацией заголовка карточки через compose-класс.

**Use Alternative Title** — toggle в конце таба. Если включён, вместо штатного заголовка берётся мета `_alt_title` записи (поддерживает `<br>`, `<strong>`, `<em>`, `<span>`). Подробнее — `doc_claude/development/ALT_TITLE.md`.

- **Title Tag** — `h1`–`h6`, `p`, `div`, `span`, `display-1`…`display-6` (последние рендерятся как `<h2 class="display-N">`).
- **Title Color** + **Color Type** (`solid` / `soft` / `pale`) → `text-{color}` / `text-soft-{color}` / `text-pale-{color}`.
- **Title Size** — из `createSizeOptions()` темы: display-1..6, h1..6, fs-1..6, fs-13..200.
- **Title Weight** — `fw-light` / `normal` / `medium` / `semibold` / `bold` / `extrabold` / `black` / `bolder`.
- **Title Transform** — `text-uppercase` / `lowercase` / `capitalize`.
- **Title Class** — произвольные классы, дописываются в конец.

Все части склеиваются в `cwgb_post_grid_compose_title_class($attributes)`. Результат уходит в `$display['title_class']` для шаблона — **полностью заменяет** дефолтные классы шаблона при непустом значении.

Если выбран цвет — добавляется маркер `cwgb-title-color`. CSS плагина пробрасывает цвет на вложенный `<a class="link-dark">` внутри заголовка (см. `style.scss`).

### Paragraph
Та же типографика (Color/Color Type/Size/Weight/Transform/Class), но для excerpt-текста. Поля: `excerptColor`, `excerptColorType`, `excerptSize`, `excerptWeight`, `excerptTransform`, `excerptClass`. Собираются в `cwgb_post_grid_compose_typography_class($attributes, 'excerpt')` → `$display['excerpt_class']`.

**Без cwgb-title-color маркера** и без tag-логики — упрощённая версия compose title-функции, переиспользуемая и для Subtitle.

Пусто → у шаблона остаётся его собственный дефолтный класс (`mb-0` и т.п.).

### Subtitle
Та же типографика для текста категории/таксономии (`post-category` div). Поля: `categoryColor`, `categoryColorType`, `categorySize`, `categoryWeight`, `categoryTransform`, `categoryClass` → `cwgb_post_grid_compose_typography_class($attributes, 'category')` → `$display['category_class']`.

### Icon
Виден **только когда `postType === 'cw_module'`** — это единственный CPT, чьи шаблоны карточек рендерят иконку, привязанную к посту (`_module_icon`/`_module_color` мета), а не декоративную/фиксированную. Поля: `iconColor` (палитра темы, `text-{color}`), `iconFontSize` (готовые `fs-14`…`fs-48` из `utilities/icon_sizes.js`, тот же список что у блока Icon), `iconClass` (свободный текст). Собираются в `cwgb_post_grid_compose_icon_class($attributes)` → `$display['icon_class']`, добавляется к `<i class="uil uil-{icon}">` **в дополнение** к цвету из мета поста (не заменяет его — при заданном `iconColor` на теге будет два `text-*` класса, выигрывает по CSS-каскаду).

Условие видимости — `hasIconTab = attributes.postType === 'cw_module'` в `sidebar.js`. Не завязано на реестр шаблонов (там нет метаданных про поддержку иконки на клиенте) — просто прямая проверка CPT.

### Paragraph/Subtitle/Icon — область применения шаблонов

В отличие от Title (подключён к ~34 из 49 шаблонов темы + все 9 у cw-websites-for-sale), эти три — **точечно**, только там, где реально нужно на момент внедрения:

| Ключ | Где подключено |
|---|---|
| `excerpt_class` | `theme/templates/post-cards/post/default.php`, `post/card.php`; `cw-websites-for-sale/templates/post-cards/cw_module/{card,card-sm,card-2}.php` |
| `category_class` | `theme/templates/post-cards/post/default.php`, `post/card.php`; `cw_module/card-2.php` (единственный, кто выводит категорию модуля) |
| `icon_class` | все 3 шаблона `cw_module` |

Все ключи уже прокинуты в `$display_settings` для ЛЮБОГО CPT через единственную общую ветку (`else` в конце switch по `$post_type` в render.php — обслуживает `post` и любой незарегистрированный CPT, включая `cw_module`); специальные ветки (`clients`, `testimonials`, `documents`, `faq`, `staff`, `offices`, `cw_website`) их не получают — при необходимости добавляются туда так же, плюс правится соответствующий шаблон.

### Display
Видимость элементов карточки + длины.

- **Show Title / Date / Category / Comments / Excerpt** — 5 toggles.
- **Title Length** (0 = без ограничения; default 56).
- **Excerpt Length** (в словах, default 20).
- **Overlay Card Options** — показывается только для `overlay-5`, `overlay-5-primary`:
  - **Show Hover Arrow** — отключает `.hover_card_button_hide` в правом верхнем углу.
  - **Read More Label** — `none` / `view` / `more` / `read`. Рендерится как `<span class="hover more me-4">Подробнее</span>` внутри figcaption (не `<a>` — карточка уже обёрнута в anchor).

Display tab скрыт для `clients`.

### Filter
Runtime-фильтр **над** сеткой — AJAX-фильтрация по таксономии.

> **Manual mode**: filter bar поддерживается. Показываются только термины постов из ручного набора (`object_ids`). Для `manualItems`: `has_term()` проверяется per-item, html-блоки всегда рендерятся. Для legacy `post__in`: добавляется `tax_query` к WP_Query при активном фильтре.

- **Enable Filter Bar** — основной toggle.
- **Filter Taxonomy** — select из таксономий CPT (REST `/taxonomies/{post_type}`).
- **Filter Style**:
  - `default` — `<ul class="filter isotope-filter">` + `<li><a class="filter-item">…</a></li>` (как на archive-projects).
  - `btn-xs` — `<div><a class="filter-item btn btn-xs">…</a></div>`.
  - `btn-sm` — то же с `btn-sm`.
  - `badge` — `<div><a class="filter-item badge rounded-pill">…</a></div>`.
- **Active Button Class** — свободный текст, доп. классы для активной кнопки (`filterActiveClass`). Пусто → тематический дефолт по стилю: `btn-primary` (btn-xs/btn-sm), `bg-primary text-white` (badge), ничего (default).
- **Inactive Button Class** — то же для остальных (неактивных) кнопок (`filterInactiveClass`). Пусто → обычная `.btn`/`.badge` без цвета. Пример: `btn-outline-primary` для btn-стилей.
- **Inherit Text Color (text-reset)** — добавляет Bootstrap `.text-reset` к контейнеру фильтра (для тёмных/inverse-секций). Независимая настройка — при желании тот же эффект (`inherit`) можно получить, вписав `text-reset` прямо в поле класса.
- **"All" Button Label** — текст reset-кнопки.

> До этой версии здесь были палитровые контролы (`filterActiveColor`/`filterActiveColorType`/`filterInactiveColor`/`filterInactiveColorType`, солид/софт/бледный из палитры темы). Заменены на два текстовых поля — свободный ввод любых классов, без привязки к палитре, по аналогии с `optionButtonClass` в полях формы CodeWeber Forms.

**Переключение active/inactive классов (JS).** Каждый `<a class="filter-item">` несёт `data-cwgb-active-extra` и `data-cwgb-inactive-extra` — полные наборы дополнительных классов для каждого состояния (генерируются `cwgb_post_grid_filter_item_classes()` в render.php). На клик `view.js` не просто переключает `.active`, а меняет местами именно эти наборы на ВСЕХ кнопках бара — иначе цветовой модификатор (`btn-primary`/`bg-primary`/…), полученный кнопкой при первой отрисовке, никогда не снимается, и она выглядит «активной» даже после клика по другому фильтру (частый баг на "Все", раз это единственный пункт с цветом в initial render).

### Settings
- **Text Inverse** — добавляет `text-inverse` к wrapper'у блока (для тёмных фонов).
- **BlockMetaFields** — Block Class / Block Data / Block ID.

---

## Атрибуты — сгруппированная справка

### Source mode
`sourceType` (`post`/`taxonomy`), `sourceTaxonomy` (slug), `taxonomyParent` (int), `taxonomyHideEmpty` (bool), `taxonomyOrderBy` (`name`/`count`/`slug`/`term_id`), `taxonomyOrder` (`asc`/`desc`), `showTermCount` (bool), `manualTermMode` (bool), `manualTermItems` (array of `{type, taxonomy?, id, name}`).

### Query
`postType`, `postsPerPage`, `orderBy`, `order`, `imageSize`, `selectedTaxonomies` (dict: `slug → [term_ids]`).

`hierarchyMode` (`''`/`children`/`siblings`, default `''`) — Posts mode, not manual: limits the query to the children (`children`) or siblings (`siblings`, same parent) of the page being viewed via `post_parent`. Without page context (or a top-level page for `siblings`) the block renders nothing. Load More is forced off in this mode. Use for city/sub-service pages under a hub page (e.g. `services`).

### Display mode
`displayMode` (`grid`/`swiper`), `gridType`, `borderRadius`.

### Grid columns & gaps
`gridColumns`, `gridColumnsXs..Xxl`, `gridRowCols`, `gridRowColsSm..Xxl`, `gridGap`, `gridGapXs..Xxl`, `gridGapType`, `gridGapX*`, `gridGapY*`.

### Swiper
Большой блок: `swiperEffect`, `swiperItems*` (responsive), `swiperSpeed`, `swiperAutoplay*`, `swiperAutoHeight`, `swiperWatchOverflow`, `swiperMargin`, `swiperLoop`, `swiperNav`, `swiperDots`, `swiperDrag`, `swiperReverse`, `swiperUpdateResize`, `swiperNavStyle`, `swiperNavPosition`, `swiperDotsStyle`, `swiperContainerType`, `swiperItemsAuto`, `swiperCentered`, `swiperWrapperClass`, `swiperSlideClass`.

### Load More
`loadMoreEnable`, `loadMoreInitialCount`, `loadMoreLoadMoreCount`, `loadMoreText` (preset key), `loadMoreType` (button/link), `loadMoreButtonSize`, `loadMoreButtonStyle` (solid/outline).

### Template / Card
`template`, `titleTag`, `titleColor`, `titleColorType`, `titleSize`, `titleWeight`, `titleTransform`, `titleClass`, `enableLink` (clients), `simpleEffect` (`none`/`lift`).

### Display toggles
`showTitle`, `showDate`, `showCategory`, `showComments`, `showExcerpt`, `titleLength`, `excerptLength`, `showCardArrow`, `cardReadMore` (`none`/`view`/`more`/`read`).

### Alt Title
`useAltTitle` (bool, default `false`) — использовать мета `_alt_title` вместо штатного заголовка. Применяется только в post-mode (не в taxonomy/manual). При `true`: форсирует `title_length=0` и `use_html_title=true` в display_settings, вешает временный `the_title` фильтр на конкретный `post->ID` перед `cw_render_post_card()`. Подробнее — `doc_claude/development/ALT_TITLE.md`.

### Filter bar
`enableFilter`, `filterTaxonomy`, `filterStyle`, `filterActiveClass`, `filterInactiveClass`, `filterTextReset`, `filterAllLabel`.

### Wrapper
`blockClass`, `blockData`, `blockId`, `textInverse`.

---

## Display modes

### Grid
- Contenu: `<div class="cwgb-load-more-items row …">` → карточки через `cw_render_post_card()`.
- Две подмоды: `classic` (col-*-* на каждой карточке) и `columns-grid` (row-cols-*-* на контейнере + `<div class="col">` на карточках).
- Load More: добавочные посты грузит `LoadMoreAPI.php` (`?action=...` REST endpoint) — независимо от filter bar.

**Classic Grid — полный набор брейкпоинтов (render.php):**
`get_post_grid_col_classes()` генерирует: `col-{n}` (base), `col-{n}` (xs, без префикса), `col-sm-{n}`, `col-md-{n}`, `col-lg-{n}`, `col-xl-{n}`, `col-xxl-{n}` из атрибутов `gridColumns`, `gridColumnsXs`, `gridColumnsSm`, `gridColumnsMd`, `gridColumnsLg`, `gridColumnsXl`, `gridColumnsXxl`.

**Columns Grid — полный набор брейкпоинтов (render.php):**
`get_post_grid_container_classes()` генерирует: `row-cols-{n}`, `row-cols-sm-{n}`, `row-cols-md-{n}`, `row-cols-lg-{n}`, `row-cols-xl-{n}`, `row-cols-xxl-{n}` из атрибутов `gridRowCols`, `gridRowColsSm`, `gridRowColsMd`, `gridRowColsLg`, `gridRowColsXl`, `gridRowColsXxl`.

### Swiper
- Contenu: `<div class="swiper-container … [data-…]"><div class="swiper"><div class="swiper-wrapper">`.
- Тема сама вешает Swiper.js через `window.theme.swiperSlider()` на все `.swiper-container`.
- В swiper-режиме НЕ добавляется обёртка `col-*` — только `<div class="swiper-slide">`.

---

## Per-CPT поведение

| CPT | Директория шаблонов | Особенности |
|---|---|---|
| `post` | `post/` | default / card / card-content / slider / default-clickable / overlay-5 / overlay-5-primary |
| `clients` | `clients/` | client-simple / client-grid / client-card — только лого, заголовки/даты отключены; можно обернуть в `<a href=company_url>` |
| `testimonials` | `testimonials/` | default / card / blockquote / icon / horizontal — поля `_testimonial_*` через `register_rest_field` в admin |
| `staff` | `staff/` | default / card / circle / circle_center / circle_center_alt / horizontal — соц-иконки, avatar_size, bg_color |
| `documents` | `documents/` | card / card_download — кнопка AJAX-скачивания, иконка документа |
| `faq` | `faq/` | default — в excerpt попадает `post_content` (не стандартный excerpt) |
| `services` | `services/` | overlay-5 / overlay-5-primary — **без даты**, категория в правом верхнем углу, meta `_service_short_description` — предпочитается excerpt'у |
| `product` (WooCommerce) | `templates/woocommerce/cards/` | shop-card / shop-compact / shop-list / shop2 — путь подменяется фильтром `codeweber_post_card_template_path` |
| любой CPT без registry entry | `post/` | fallback через `codeweber_get_post_card_templates_for()` в `post-cards-registry.php` |

### Специфичный проброс в render.php

Для каждого CPT в `render_post_grid_item()` формируется свой `$display_settings` + `$template_args`:

- **clients** — `show_title=false`, особый `image_size='codeweber_clients_300-200'`, `enable_link` из атрибута.
- **testimonials** — спец-флаги `show_rating`, `show_company`, `bg_color`, `shadow`, `enable_lift` по `simpleEffect==='lift'`.
- **documents** — `hover_classes='overlay overlay-5'`, `show_category=false`, `show_comments=false`.
- **staff** — `image_size='codeweber_staff'`, `show_description`, `show_social`, `avatar_size`, `enable_lift`, `bg_color`.
- **faq** — `excerpt_length=80` для показа ответа.
- **post (и прочие без спец-обработки)** — hover_classes зависят от шаблона:
  - `overlay-5` → `overlay overlay-5`
  - `overlay-5-primary` → `overlay overlay-5 color` (primary-цветной оверлей)
  - `slider` / `card-content` → + `hover-scale`
  - прочие → `overlay overlay-1`
  - `default-clickable` → `enable_lift=true` всегда (шаблон требует).

`title_tag` и `title_class` идут из compose-helper для всех CPT единообразно (включая staff и documents — хардкоды h2/h4 убраны).

---

## Filter bar — архитектура

### Разметка (render.php)

Зависит от `$filter_style`:

```html
<!-- default -->
<ul class="cwgb-post-grid-filter filter isotope-filter mb-6 [text-reset]"
    data-cwgb-filter-for="{blockId}"
    data-cwgb-filter-taxonomy="{slug}"
    data-cwgb-filter-style="default">
    <li><a class="filter-item active" data-cwgb-filter-term="0"
           data-cwgb-active-extra="active" data-cwgb-inactive-extra="">All</a></li>
    <li><a class="filter-item" data-cwgb-filter-term="42"
           data-cwgb-active-extra="active" data-cwgb-inactive-extra="">Term</a></li>
</ul>

<!-- btn-xs / btn-sm / badge -->
<div class="cwgb-post-grid-filter mb-6 d-flex flex-wrap gap-2 align-items-center [text-reset]"
     data-cwgb-filter-for="{blockId}" …>
    <a class="filter-item btn btn-xs active btn-primary" data-cwgb-filter-term="0"
       data-cwgb-active-extra="active btn-primary" data-cwgb-inactive-extra="btn-outline-primary">All</a>
    <a class="filter-item btn btn-xs btn-outline-primary" data-cwgb-filter-term="42"
       data-cwgb-active-extra="active btn-primary" data-cwgb-inactive-extra="btn-outline-primary">Term</a>
</div>
```

`data-cwgb-active-extra` / `data-cwgb-inactive-extra` — одинаковые на КАЖДОЙ кнопке бара (полный набор классов для каждого состояния); `view.js` использует их, а не жёстко `.active`, чтобы корректно снять цвет со старой активной кнопки и поставить на новую (см. Inactive Color выше).

- Для `default` стиля тема автоматически снимает буллеты через `.filter:not(.basic-filter) ul { list-style: none; padding: 0 }` в `_type.scss`.
- Класс `.list-unstyled` НЕ используется сознательно — тема имеет глобальное правило `.list-unstyled li a.active { color: #9c886f !important }`, которое перекрывает активные цвета кнопок.
- `filter-item` остаётся на каждом `<a>` для JS-селектора.

### Query (render.php)

```php
if ($enable_filter && $filter_taxonomy && $filter_active_term > 0) {
    $runtime_selected_taxonomies[$filter_taxonomy] = [$filter_active_term];
}
```

Активный term из `$_GET['cwgb_filter']` **переопределяет** ограничение по той же таксономии в `selectedTaxonomies` (избегаем конфликт initial vs runtime).

### Результаты wrapper

```html
<div class="cwgb-post-grid-results" data-cwgb-results-for="{blockId}">
    <!-- swiper или grid с карточками -->
</div>
```

JS клиент подменяет только `innerHTML` этого контейнера при клике фильтра.

### REST endpoint

`POST /wp-json/codeweber-gutenberg-blocks/v1/post-grid/filter` — принимает:

```json
{
    "attributes": { … полный attributes блока … },
    "term_id": 42
}
```

Callback:
1. Кладёт `term_id` в `$_GET['cwgb_filter']`.
2. Вызывает `render_block(['blockName' => 'codeweber-blocks/post-grid', 'attrs' => $attributes])`.
3. Восстанавливает `$_GET['cwgb_filter']`.
4. Возвращает `{html}` (целый HTML блока, включая filter bar и results).

Используется `render_block()` API специально, чтобы НЕ дублировать логику рендера.

### Client (view.js)

```js
on click .filter-item:
    attrs = JSON.parse(wrapper.dataset.blockAttributes);
    attrs.blockId = blockId;  // синхронизация! см. gotchas
    POST /post-grid/filter { attributes, term_id }
    → parse response → find .cwgb-post-grid-results → replace innerHTML
    → re-init theme effects: imageHoverOverlay, iTooltip, rippleEffect, swiperSlider
```

---

## REST endpoints (плагин)

| Endpoint | Method | Назначение |
|---|---|---|
| `/codeweber-gutenberg-blocks/v1/post-card-templates?post_type=X` | GET | Список шаблонов для CPT из реестра темы (для Template-селектора) |
| `/codeweber-gutenberg-blocks/v1/taxonomies/{post_type}` | GET | Таксономии CPT + термины (для FilterControl) |
| `/codeweber-gutenberg-blocks/v1/post-grid/filter` | POST | Runtime-фильтрация, возвращает HTML блока |

Смотри `inc/Plugin.php` — `register_post_card_templates_endpoint`, `register_taxonomies_endpoint`, `register_post_grid_filter_endpoint`.

---

## Editor preview

Превью рендерит **PHP через `ServerSideRender`** — тот же `render.php`, что и на
фронте, для всех типов записей и обоих режимов (grid / swiper). JS-копий карточек
в плагине нет.

Так сделано потому, что набор шаблонов динамический: тема, дочерняя тема и любой
плагин подкладывают свои `.php` в `templates/post-cards/`. Зеркалить их в JSX
означало бы, что превью разъезжается с фронтом на первом же новом шаблоне (так и
было: для `services`, `projects`, `events`, `cw_website` и др. редактор показывал
голую картинку вместо карточки).

Что даёт ядро WP «из коробки» и чего поэтому нет в блоке:

- **debounce 500 мс** на запросы `/wp/v2/block-renderer/...` — собственный не нужен;
- **предыдущая разметка сохраняется**, пока грузится новая (спиннер появляется
  только через 1 секунду) — превью не моргает.

Запрос идёт методом **POST** (`httpMethod="POST"`): у блока около сотни атрибутов,
плюс `manualItems` — GET-строка упёрлась бы в лимит длины URL.

**Ре-инициализация скриптов темы.** Разметку подставляет PHP, значит `span.bg`
у overlay, swiper и ripple нужно поднимать вручную. В `edit.js` за это отвечает
`MutationObserver` на контейнере превью:

- наблюдение только `childList` **без** `subtree` — SSR заменяет содержимое одним
  узлом, а мутации самого swiper идут глубже и повторный цикл не запускают;
- на время инициализации observer отключается и подключается обратно через 400 мс —
  иначе изменения, сделанные самой инициализацией, вызвали бы её же заново;
- функции темы берутся из `root.ownerDocument.defaultView`, а не из `window`:
  ассеты темы живут в iframe холста редактора, в окне редактора их нет.

Filter bar в редакторе теперь рендерится реально (статически, без AJAX) — плашки
«виден только на фронте» больше нет.

**Сброс шаблона при смене CPT** живёт в `PostGridTemplateControl`: если после
успешного ответа REST сохранённое значение отсутствует в списке нового типа
записи — подставляется первый шаблон. На первой загрузке сброса не происходит
никогда, иначе сетевой сбой затирал бы сохранённый выбор.

---

## Gotchas & conventions

### blockId генерация

```php
if (empty($block_id)) {
    $block_id = 'cwgb-post-grid-' . substr(md5(json_encode($key_attrs) . get_the_ID()), 0, 8);
}
```

`get_the_ID()` возвращает разные значения на initial render (id страницы) и в REST callback (0). Поэтому **клиент синхронизирует `blockId`** перед отправкой REST-запроса:

```js
attrs.blockId = blockId;  // из data-block-id на wrapper'е
```

### $simple_effect в render_post_grid_item()

В теле функции `render_post_grid_item()` у неё свой scope — `$simple_effect` из верхнего уровня туда не долетает. Внутри читается локально: `$item_simple_effect = $attributes['simpleEffect'] ?? 'none'`.

### Hover re-init после filter swap

Theme's overlay effects требуют JS-инициализации (добавление `<span class="bg">`, привязка hover-handlers). После `results.innerHTML = newResults.innerHTML` view.js вызывает:

- `window.theme.imageHoverOverlay()` — добавляет span.bg
- `window.theme.iTooltip()` — тултипы
- `window.custom.rippleEffect()` — ripple на кнопках
- `window.theme.swiperSlider()` — swiper

Все вызовы под `typeof … === 'function'` — safe.

### selectedTaxonomies vs filterTaxonomy

- `selectedTaxonomies` (Main tab) — **initial pool**: жёсткое ограничение выдачи.
- `filterTaxonomy` (Filter tab) — **UI filter** для посетителя поверх pool.

Если обе настройки ссылаются на одну таксономию и user клацнул активный term — runtime overrides initial (`$runtime_selected_taxonomies[$filter_taxonomy] = [$active]`).

### Bottom-overlay z-index

Тема даёт `.bottom-overlay > * { z-index: 3 }` (ранее было `0`, что клало заголовок ПОД gradient `::after` с z-index 2). Если добавляете кастомный контент в bottom-overlay — он автоматически поверх градиента.

### text-start

`<figure class="overlay">` получает `text-align: center` от темы. Шаблоны overlay-5 внутри — не нуждаются в ручном `text-start`, тема сама переопределяет `.overlay-5 { text-align: left }` и `.bottom-overlay > *` наследуют нормально.

### Shop-*(WC) template col-wrap

Для `product` + `shop*` шаблонов карточка уже содержит `col-*` обёртку. Render.php пропускает внешний col-wrap и передаёт col-классы внутрь через `global $cw_shop_col_class`.

### display-* title tag

Когда `titleTag` = `display-1`..`display-6` — фактический тег **`<h2>`**, а значение `display-N` идёт в class через compose (чтобы семантика осталась заголовком, а размер — display).

---

## Эволюция блока (high-level)

Ключевые изменения, сделанные поверх оригинального блока:

1. **Удаление мёртвых атрибутов** — `enableLightbox`, `lightboxGallery`, `effectType`, `tooltipStyle`, `overlayStyle`, `overlayGradient`, `overlayColor`, `cursorStyle`, `enableHoverScale`. Удалён fallback-рендерер в render.php. Effects-таб убран; остался toggle `Lift hover effect`.
2. **Card Display panel** — show/hide title, date, category, comments, excerpt + lengths (прежде хардкод).
3. **Title tab** — полный набор типографики (tag, color, color type, size, weight, transform, custom class). Compose в единый class через `cwgb_post_grid_compose_title_class()`.
4. **Display tab** — вынесен из Main, скрыт для clients.
5. **post/overlay-5 редизайн** — `lift` на card-обёртку, justify-content-between → mt-auto для корректного позиционирования при скрытой дате, `card-interactive` + `hover_card_button_hide` стрелка, опциональный read-more label в figcaption, убран второй `<a>` (было 2 ссылки на один URL).
6. **overlay-5-primary** — новый вариант: клон overlay-5 с `.color` классом (primary-цветной overlay).
7. **services CPT** — собственная registry entry, `services/overlay-5` и `services/overlay-5-primary` без даты, категория в top-right, meta `_service_short_description` (отдельный metabox внизу edit-screen).
8. **Filter bar** — новый таб, 4 стиля (default/btn-xs/btn-sm/badge), активный цвет (solid/soft/pale), text-reset toggle, AJAX через `render_block()`-reuse.
9. **Theme fixes сопутствующие** — `.bottom-overlay > *` z-index 0→3, post/overlay-5 layout, помощники `helpers.php` для short_description.
10. **Taxonomy source mode** — переключатель Posts/Taxonomy в Main tab; `get_terms()` ветка в render.php; term-карточки с `thumbnail_id` из term meta, описанием терма как excerpt, счётчиком постов. В редакторе — `ServerSideRender`.

11. **Alternative Title** — атрибут `useAltTitle` (Title tab). Мета `_alt_title` с `wp_kses_post` санитизацией регистрируется для всех post types и taxonomies (`inc/AltTitleMeta.php`). Шаблоны карточек переключаются между `esc_html()` и `wp_kses_post()` через флаг `use_html_title` в display_settings. Post Grid использует временный `the_title` фильтр (scope: один post ID) — единственный способ переопределить заголовок, т.к. `cw_get_post_card_data()` вызывает `get_the_title()` внутри.

Полный журнал — в git log: `git log --oneline -- src/blocks/post-grid/` (плагин) и `git log --oneline -- templates/post-cards/post/ functions/post-cards-registry.php` (тема).

## Template `cells` (offices and taxonomy terms)

A bordered table-like grid, not a card per item. The theme templates
(`post-cards/offices/cells.php`, `post-cards/taxonomy/cells.php`) output only the
name link; `render.php` does the rest when `template === 'cells'` and the source
is either `offices` or a taxonomy (`$cwgb_is_cells_grid`):

- wrapper gains `card shadow-lg overflow-hidden`
- grid classes drop every `g*-N` and gain `g-0 border-top border-start`
  (any gutter breaks the shared cell edges)
- each item is wrapped in `col border-end border-bottom py-4 px-5` regardless of
  grid type — the borders belong to the cell, so `$col_classes` are not used

Row Cols settings still drive the column count (2 / md-3 / xl-4 matches the
original mockup).
