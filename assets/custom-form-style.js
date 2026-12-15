
(function () {
  const FORM_SELECTOR = 'shopify-forms-embed#app-embed';

  // URL of external CSS file in file assets/custom-form-style.css
  const CSS_URL = window.shopifyFormsCustomCssUrl;

  let cssPromise;

  function loadCustomCSS() {
    if (!cssPromise) {
      cssPromise = fetch(CSS_URL)
        .then(response => {
          if (!response.ok) {
            throw new Error('Failed to load custom form CSS');
          }

          return response.text();
        });
    }

    return cssPromise;
  }

  async function applyFormStyles() {
    const formEmbed = document.querySelector(FORM_SELECTOR);

    if (!formEmbed || !formEmbed.shadowRoot) {
      return false;
    }

    const shadowRoot = formEmbed.shadowRoot;

    if (shadowRoot.querySelector('#custom-shopify-form-styles')) {
      return true;
    }

    const cssText = await loadCustomCSS();

    // Check again after CSS loading
    if (shadowRoot.querySelector('#custom-shopify-form-styles')) {
      return true;
    }

    const style = document.createElement('style');

    style.id = 'custom-shopify-form-styles';
    style.textContent = cssText;

    shadowRoot.appendChild(style);

    console.log('Shopify Forms custom CSS applied');

    return true;
  }

  function init() {
    applyFormStyles();

    const observer = new MutationObserver(() => {
      applyFormStyles();
    });

    observer.observe(document.documentElement, {
      childList: true,
      subtree: true
    });
  }

  init();
})();
