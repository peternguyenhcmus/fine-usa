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

  function esc(value) {
    var div = document.createElement('div');
    div.textContent = value == null ? '' : String(value);
    return div.innerHTML.replace(/"/g, '&quot;');
  }

  function getSaleProducts(root) {
    var node = root.querySelector('[data-custom-cart-upsell-sale]');
    if (!node) return [];
    try {
      return JSON.parse(node.textContent).filter(Boolean);
    } catch (e) {
      return [];
    }
  }

  function renderCard(root, button, product) {
    var card = root.querySelector('.custom-cart-upsell__card');
    var labelText = button.querySelector('.custom-cart-upsell__button-label').textContent;
    var data = button.dataset;

    card.innerHTML =
      '<a class="custom-cart-upsell__image" href="' + esc(product.url) + '">' +
        '<img src="' + esc(product.image) + '" alt="' + esc(product.alt) + '" loading="lazy">' +
      '</a>' +
      '<div class="custom-cart-upsell__info">' +
        '<a class="custom-cart-upsell__title" href="' + esc(product.url) + '">' + esc(product.title) + '</a>' +
        '<div class="custom-cart-upsell__price">' +
          '<span class="custom-cart-upsell__price-sale">' + esc(product.price) + '</span> ' +
          '<s class="custom-cart-upsell__price-compare">' + esc(product.compare) + '</s>' +
        '</div>' +
      '</div>' +
      '<button type="button" class="custom-cart-upsell__button"' +
        ' data-variant-id="' + esc(product.variantId) + '"' +
        ' data-label-adding="' + esc(data.labelAdding) + '"' +
        ' data-label-error="' + esc(data.labelError) + '">' +
        '<i class="fa-solid fa-plus"></i> ' +
        '<span class="custom-cart-upsell__button-label">' + esc(labelText) + '</span>' +
      '</button>';

    root.dataset.productId = product.id;

    var heading = root.querySelector('.custom-cart-upsell__heading');
    if (heading && root.dataset.headingSale) heading.textContent = root.dataset.headingSale;
  }

  // After an add, suggest the next on-sale product that is not in the cart yet
  function showNextSale(root, button, label, originalLabel) {
    return fetch(window.Shopify.routes.root + 'cart.js')
      .then(function (res) { return res.json(); })
      .then(function (cart) {
        var inCart = {};
        cart.items.forEach(function (item) { inCart[item.product_id] = true; });

        var next = getSaleProducts(root).filter(function (p) {
          return !inCart[p.id] && String(p.id) !== root.dataset.productId;
        })[0];

        if (next) {
          renderCard(root, button, next);
        } else if (root.dataset.hideIfInCart === 'true') {
          root.remove();
        } else {
          button.disabled = false;
          label.textContent = originalLabel;
        }
      });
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
        return showNextSale(root, button, label, originalLabel);
      })
      .catch(function (err) {
        button.disabled = false;
        label.textContent = originalLabel;
        showError(root, (err && err.description) || button.dataset.labelError);
      });
  }

  document.addEventListener('click', onClick);
})();
