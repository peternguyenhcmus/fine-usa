# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

A Shopify theme for the FINE USA store (`fine-usa.myshopify.com`), pulled from the store with Shopify CLI. It is based on the **Showcase 7.1.0** theme (Pixel Union) and customized. There is no package.json, build step, linter or test suite, and the folder is not a git repository. Edits to files here are the source of truth only after they are pushed to the store.

## Commands

Use Shopify CLI (run from the repo root):

- `shopify theme dev --store fine-usa.myshopify.com` starts a local preview with hot reload. The `.shopify/dev` folder holds its session data, so don't edit it.
- `shopify theme check` lints the Liquid code.
- `shopify theme pull` / `shopify theme push` sync with the store. Pull before editing if someone may have changed the theme in the Shopify admin. Push to an unpublished or development theme, not the live one, unless asked to.

## Architecture

Standard Shopify OS 1.0 layout: `layout/` → `templates/` → `sections/` → `snippets/`, with `assets/`, `config/` and `locales/`.

- `layout/theme.liquid` is the main shell. It renders `head-tag`, `header`, `{{ content_for_layout }}`, `popup`, `footer` and `body-end-tag`. `theme.pagefly.liquid` is the layout PageFly pages use. `gift_card` and `password` layouts are separate.
- `templates/*.json` pick which sections appear on each page type. Page-specific variants are named `page.<handle>.json` (e.g. `page.corporate-site.json`, `page.brand-fine-japan.json`). A few templates (`gift_card`, `page.yotpo-subscriptions-manager`) are `.liquid`.
- `config/settings_schema.json` defines the theme settings. `config/settings_data.json` holds the live values, and the Shopify admin editor overwrites it. Avoid hand-editing it.

### Two kinds of code live side by side

1. **Stock Showcase theme**: `main-*.liquid` sections, `theme.js`, `vendor.min.js`, `styles.css.liquid`, and the stock snippets. Change these as little as possible, because it keeps the theme easy to compare with upstream.
2. **FINE custom code**, always prefixed `custom-` or `corp-site-`:
   - Custom sections: `sections/corp-site-*.liquid` (the corporate site page), `custom-*.liquid`, `brand-fine-japan.liquid`.
   - Each custom section loads its own stylesheet at the top of the file with `{{ 'custom-xxx.css' | asset_url | stylesheet_tag }}`. The CSS file name matches the section name (e.g. `corp-site-about-us.liquid` → `assets/custom-corp-site-about-us.css`). Page-level JS (e.g. `custom-corp-site-products.js`) is loaded the same way.
   - Section schema settings, such as colors, are passed to CSS through inline custom properties on the root element (e.g. `--about-bg`, `--about-accent`). The CSS reads these variables, so there are no hard-coded colors.
   - Global custom styling is loaded from `sections/header.liquid` (`custom-header.css`, `custom-theme-style.css`). Form styles load from `layout/theme.liquid` (`custom-form-style.css/js`).
   - `snippets/custom-product-card.liquid` is the custom product card.

### Third-party app files (do not hand-edit)

- **PageFly** (page builder): `assets/pagefly.*.css`, `sections/pf-*.liquid`, `sections/pagefly-section.liquid`, `snippets/pagefly-*.liquid` and `snippets/pf-*-css.liquid`, `templates/product.pf-*.json`. The app generates and overwrites these.
- **Opinew** (reviews): `opinew_*` sections and snippets.
- **Yotpo** subscriptions: `page.yotpo-subscriptions-manager.liquid`.

### Locales

`locales/en.default.json` is the default. Put any new user-facing string in it and use the `t` filter. Other language files (da, de, es, fr, it, nl, pt-BR, pt-PT) come from the base theme.
