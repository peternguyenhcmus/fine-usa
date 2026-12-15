# CLAUDE.md

File này hướng dẫn Claude Code (claude.ai/code) khi làm việc với repo này.

## Dự án là gì

Theme Shopify cho cửa hàng FINE USA (`fine-usa.myshopify.com`), được pull về bằng Shopify CLI. Theme dựa trên **Showcase 7.1.0** (Pixel Union) và đã được tùy biến. Không có package.json, bước build, linter hay test. Thư mục này là git repository, nhưng nguồn chính thức vẫn là store: thay đổi chỉ có hiệu lực sau khi push lên store.

## Lệnh

Chạy từ thư mục gốc của repo:

- `shopify theme dev --store fine-usa.myshopify.com`: preview local có hot reload. Không sửa `.shopify/dev` (dữ liệu phiên).
- `shopify theme check`: kiểm tra lỗi code Liquid.
- `shopify theme pull` / `shopify theme push`: đồng bộ với store. Pull trước khi sửa nếu có thể ai đó đã đổi theme trong admin. Chỉ push lên theme unpublished hoặc development, không push lên theme live trừ khi được yêu cầu.

## Kiến trúc

Cấu trúc Shopify OS 1.0 chuẩn (`layout/`, `templates/`, `sections/`, `snippets/`, `assets/`, `config/`, `locales/`).

- `layout/theme.liquid` là khung chính. `theme.pagefly.liquid` là layout cho các trang PageFly. Layout `gift_card` và `password` tách riêng.
- Template riêng cho từng trang đặt tên `page.<handle>.json` (ví dụ `page.corporate-site.json`). `gift_card` và `page.yotpo-subscriptions-manager` là file `.liquid`.
- `config/settings_data.json` chứa giá trị live và editor trong admin sẽ ghi đè nó, nên không sửa tay. Setting mới định nghĩa trong `config/settings_schema.json`.

### Code stock và code custom

1. **Stock Showcase**: các section `main-*.liquid`, `theme.js`, `vendor.min.js`, `styles.css.liquid` và các snippet gốc. Hạn chế sửa tối đa để dễ so sánh với bản upstream.
2. **Code custom của FINE**, luôn có prefix `custom-` hoặc `corp-site-`:
   - Section: `sections/corp-site-*.liquid` (trang corporate site), `custom-*.liquid`, `brand-fine-japan.liquid`.
   - Mỗi custom section tự load stylesheet ở đầu file bằng `{{ 'custom-xxx.css' | asset_url | stylesheet_tag }}`. Tên CSS khớp tên section (`corp-site-about-us.liquid` → `assets/custom-corp-site-about-us.css`). JS cấp trang (ví dụ `custom-corp-site-products.js`) load theo cách tương tự.
   - Setting trong schema (như màu) được truyền vào CSS qua custom property inline trên phần tử gốc (ví dụ `--about-bg`). CSS đọc các biến này, không hard-code màu.
   - Style custom toàn cục load từ `sections/header.liquid` (`custom-header.css`, `custom-theme-style.css`). Style form load từ `layout/theme.liquid` (`custom-form-style.css/js`).
   - `snippets/custom-product-card.liquid` là product card custom.

### Quy ước khi viết code custom mới

Khi tạo section hoặc page mới, dùng skill `new-custom-section` (`.claude/skills/new-custom-section/SKILL.md`). Section mẫu chuẩn là `custom-wellness`. Tóm tắt:

- **BEM**: block = class của section, element `__element`, modifier `--modifier`, chỉ một cấp element. Không dùng lại class của theme stock hay của section khác.
- **Màu**: chủ đạo navy `#232584` (hover `#1b1c66`, nền nhạt `#f3f3fb`); chữ nội dung `#403d3c`, tiêu đề `#1a1918`, chữ phụ `#807d7b`; viền `#e6e4e2`; nền xen kẽ `#faf9f8`; đỏ cảnh báo `#b50000`. Không thêm màu xám khác.
- **Chữ**: Montserrat / `var(--font-display)`, weight mặc định 600. **Spacing**: bội của 4. **Radius**: 16px cho card, 999px cho pill. **Container**: `max-width: 1200px`.
- **Responsive**: desktop-first, mobile dùng `@media screen and (max-width: 767px)`, kèm setting schema riêng `_mb` / `_mobile`.

### File của app bên thứ ba (không sửa tay, app sẽ ghi đè)

- **PageFly**: `assets/pagefly.*.css`, `sections/pf-*.liquid`, `sections/pagefly-section.liquid`, `snippets/pagefly-*.liquid`, `snippets/pf-*-css.liquid`, `templates/product.pf-*.json`.
- **Opinew** (reviews): các section và snippet `opinew_*`.
- **Yotpo** subscriptions: `page.yotpo-subscriptions-manager.liquid`.

### Locales

Chuỗi hiển thị mới thêm vào `locales/en.default.json` và dùng filter `t`. Các file ngôn ngữ khác đến từ theme gốc.
