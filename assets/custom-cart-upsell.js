/* by hao.nguyen@fineusa.com */

(function () {
  var SELECTOR = '[data-custom-cart-upsell]';

  function refreshHeaderCart() {
    var headerSelector = '#site-control .cart:not(.nav-search)';
    fetch(window.Shopify.routes.root + 'cart')
      .then(function (res) { return res.text(); })
      .then(function (html) {
        var doc = new DOMParser().parseFromString(html, 'text/html');
        var fresh = doc.querySelectorAll(headerSelector);
        document.querySelectorAll(headerSelector).forEach(function (el, i) {
          if (fresh[i]) el.replaceWith(fresh[i]);
        });
      })
      .catch(function () {});
  }

  function showError(root, text) {
    var msg = root.querySelector('.custom-cart-upsell__message');
    if (!msg) return;
    msg.textContent = text;
    msg.hidden = false;
  }

  function onClick(evt) {
    var button = evt.target.closest('.custom-cart-upsell__button');
    if (!button) return;

    var root = button.closest(SELECTOR);
    var label = button.querySelector('.custom-cart-upsell__button-label');
    var originalLabel = label.textContent;
    var msg = root.querySelector('.custom-cart-upsell__message');

    if (msg) msg.hidden = true;
    button.disabled = true;
    label.textContent = button.dataset.labelAdding;

    fetch(window.Shopify.routes.root + 'cart/add.js', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: Number(button.dataset.variantId), quantity: 1 })
    })
      .then(function (res) {
        return res.json().then(function (data) {
          if (!res.ok) throw data;
          return data;
        });
      })
      .then(function () {
        // cart-form in theme.js listens to this event and re-renders the cart
        document.dispatchEvent(new CustomEvent('theme:cartchanged', { bubbles: true, cancelable: false }));
        refreshHeaderCart();
        if (root.dataset.hideIfInCart === 'true') {
          root.remove();
        } else {
          button.disabled = false;
          label.textContent = originalLabel;
        }
      })
      .catch(function (err) {
        button.disabled = false;
        label.textContent = originalLabel;
        showError(root, (err && err.description) || button.dataset.labelError);
      });
  }

  document.addEventListener('click', onClick);
})();
