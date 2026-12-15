---
name: new-custom-section
description: Create or edit a FINE custom Shopify section (sections/custom-*.liquid + assets/custom-*.css) following the store's conventions for BEM naming, schema-driven CSS variables, colors, typography, spacing and breakpoints. Use whenever the user asks for a new section, page block or custom layout in this theme.
---

# Tạo custom section mới

Section mẫu chuẩn: `sections/custom-wellness.liquid` + `assets/custom-wellness.css`. Đọc cả hai file trước khi viết section mới và làm theo cấu trúc của chúng.

## Các file cần tạo

Với section tên `custom-<name>`, tạo hai file cùng tên:

- `sections/custom-<name>.liquid`
- `assets/custom-<name>.css`

Section thuộc trang corporate site dùng prefix `corp-site-<name>` (`sections/corp-site-<name>.liquid`, `assets/custom-corp-site-<name>.css`). Không sửa section stock `main-*` hay file của app bên thứ ba (PageFly, Opinew, Yotpo) để làm việc này.

## Cấu trúc file Liquid (theo đúng thứ tự)

1. Comment tác giả: `{% comment %} By <author> {% endcomment %}`
2. Stylesheet: `{{ 'custom-<name>.css' | asset_url | stylesheet_tag }}`
3. Thẻ gốc `<section class="custom-<name>" style="...">`, truyền toàn bộ giá trị schema vào CSS qua biến inline, chia nhóm bằng `{% comment %} DESKTOP {% endcomment %}` và `{% comment %} MOBILE {% endcomment %}`.
4. Markup. Bọc mọi setting tùy chọn trong `{% if section.settings.x != blank %}`. Phần tử gốc của mỗi block phải có `{{ block.shopify_attributes }}`.
5. `{% schema %}` đặt cuối file.

## Quy tắc schema

- Mọi giá trị hiển thị đều là setting: màu (`color`), cỡ chữ (`range`, `unit: "px"`), spacing (`range`, `step: 4`), text, ảnh, link. Không hard-code các giá trị này trong CSS.
- Nhóm setting bằng `header` theo thứ tự: Section/Background, Content, Button, Desktop, Mobile.
- Mobile có setting riêng, hậu tố `_mb` (cỡ chữ) hoặc `_mobile` (padding). Tên biến CSS theo cùng quy tắc: `--heading-size` / `--heading-size-mb`.
- Setting padding chuẩn của section: `padding_horizontal_desktop`, `padding_vertical_desktop`, `padding_horizontal_mobile`, `padding_vertical_mobile`, truyền vào CSS dưới dạng `--section-padding-x-*` / `--section-padding-y-*`.
- Phần tử lặp lại dùng `blocks`, có `max_blocks`. Luôn thêm `presets` kèm block mẫu để section thêm được từ editor.
- Giá trị `default` lấy từ bảng màu bên dưới. Tên section trong schema: `"Custom <Name>"`.

## Quy tắc CSS

**Đặt tên theo BEM.** Block = class của section (`.custom-<name>`), element dùng `__element` (`.custom-<name>__heading`), modifier dùng `--modifier`. Chỉ một cấp element: `__box-title`, không dùng `__box__title`. Không dùng lại class của theme stock hoặc của section khác.

**Cấu trúc:** block có `width: 100%` và background. `__container` có `max-width: 1200px; margin: 0 auto; padding: var(--section-padding-y-desktop) var(--section-padding-x-desktop)`. Dùng grid hoặc flex với `gap`. Chú thích từng khu vực (`/* Left */`, `/* Right */`, `/* Mobile */`). Giữ header file `/* by <author> */`.

**Không hard-code** màu, cỡ chữ do schema điều khiển, hay padding của section: đọc chúng bằng `var(--...)`.

### Bảng màu (chỉ dùng các màu này khi buộc phải đặt màu cố định)

| Vai trò | Giá trị |
|---|---|
| Chủ đạo (navy) | `#232584`, hover/đậm `#1b1c66`, nền nhạt `#f3f3fb` |
| Chữ nội dung | `#403d3c` |
| Chữ tiêu đề | `#1a1918` |
| Chữ phụ | `#807d7b` |
| Viền | `#e6e4e2` |
| Nền xen kẽ | `#faf9f8` |
| Trắng | `#ffffff` |
| Đỏ (sale, cảnh báo) | `#b50000` |
| Đổ bóng | `rgba(26, 25, 24, 0.08)` |

Không thêm màu xám khác. Các xám lạnh kiểu Tailwind như `#374151` là code cũ, không dùng cho code mới.

### Typography

- Font: `font-family: var(--font-display)` hoặc `Montserrat, sans-serif`. Còn lại để `inherit`.
- Weight: mặc định `600`, chữ phụ `500`, nhấn mạnh `700`. Tránh `400`.
- Cỡ chữ cố định: 12, 13, 14, 16, 20, 32, 40px. Cỡ chữ do schema điều khiển thì dùng biến.
- Line-height: `1.2` tiêu đề, `1.4` đến `1.5` label và chữ nhỏ, `1.6` đoạn văn.

### Spacing, hình dạng, hiệu ứng

- Spacing là bội của 4: 8, 12, 16, 20, 24, 32, 40px. `gap` 8, 12, 16, 20 trong component, 32 hoặc 40 giữa các khối lớn.
- Padding card 16, 20 hoặc 24px. Padding nút từ khoảng `8px 16px` đến `13px 26px`.
- Radius: `16px` cho card, `999px` cho pill và nút, `50%` cho hình tròn, `8px` cho phần tử nhỏ.
- Transition: `all 0.3s ease`, hoặc `160ms ease` khi chỉ đổi màu.
- Tránh dùng `!important`.

### Responsive

Viết desktop trước (desktop-first). Khối override cho mobile đặt cuối file: `@media screen and (max-width: 767px)`. Chỉ thêm mốc tablet `989px` khi thật sự cần. Phần mobile chuyển sang các biến `-mb` / `-mobile` và đưa grid về một cột.

## Locale và văn bản

Văn bản cho merchant chỉnh nằm trong setting của schema (kèm `default`). Chuỗi UI cố định không phải setting thì thêm vào `locales/en.default.json` và hiển thị bằng filter `t`.

## Checklist trước khi xong

- [ ] File `.liquid` và `.css` cùng tên, thẻ stylesheet nằm đầu file.
- [ ] Mọi class bắt đầu bằng tên block và theo BEM.
- [ ] CSS không hard-code màu, cỡ chữ từ schema hay padding của section.
- [ ] Có setting mobile và khối `max-width: 767px`.
- [ ] Có `presets`, block có `block.shopify_attributes`.
- [ ] Chạy `shopify theme check` và sửa lỗi trong các file mới.
- [ ] Không push lên theme live trừ khi được yêu cầu.
