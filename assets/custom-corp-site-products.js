
/* =========================================
   CORP SITE PRODUCTS FILTER
========================================= */

function initCorpSiteProducts(scope = document) {
  const sections = scope.querySelectorAll(
    '[data-section-selector][data-filter-selector][data-product-selector]'
  );

  // Include scope itself if it matches the selector
  if (
    scope.matches?.(
      '[data-section-selector][data-filter-selector][data-product-selector]'
    )
  ) {
    sections.forEach; // No operation
  }

  const targets = [
    ...sections,
    ...(scope.matches?.(
      '[data-section-selector][data-filter-selector][data-product-selector]'
    ) ? [scope] : [])
  ];

  targets.forEach((section) => {
    if (section.dataset.filterInitialized === 'true') return;

    section.dataset.filterInitialized = 'true';

    // Get selectors from Liquid
    const filterSelector = section.dataset.filterSelector;
    const productSelector = section.dataset.productSelector;
    const activeClass = section.dataset.activeClass || 'is-active';

    const filterButtons = section.querySelectorAll(filterSelector);
    const products = section.querySelectorAll(productSelector);

    filterButtons.forEach((button) => {
      button.addEventListener('click', () => {
        const filterValue = (button.dataset.filter || '')
          .trim()
          .toLowerCase();

        /* Active button */
        filterButtons.forEach((btn) => {
          btn.classList.remove(activeClass);
        });

        button.classList.add(activeClass);

        /* Filter products */
        products.forEach((product) => {
          const productTags = (product.dataset.productTags || '')
            .split(',')
            .map((tag) => tag.trim().toLowerCase())
            .filter(Boolean);

          const shouldShow =
            filterValue === '' ||
            productTags.includes(filterValue);

          product.hidden = !shouldShow;
        });
      });
    });
  });
}

/* Initial page load */
document.addEventListener('DOMContentLoaded', () => {
  initCorpSiteProducts();
});

/* Shopify Theme Editor */
document.addEventListener('shopify:section:load', (event) => {
  initCorpSiteProducts(event.target);
});
