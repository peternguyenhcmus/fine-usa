/* Featured collection carousel: fixed-width slides (250px desktop, 230px mobile).
   The stock theme sets slidesPerView by count, so Swiper sizes slides itself (~285px).
   Here we re-init the instance with slidesPerView: 'auto' so Swiper measures the real
   slide width (set in custom-featured-product.css) and the scrollbar stays accurate. */
(function () {
  var SELECTOR = '.custom-featured-product-container .swiper-container.product-list--carousel';

  function reinit(el) {
    if (el.classList.contains('product-list--fixed-width')) return true;
    if (!el.swiper || typeof Swiper === 'undefined') return false;

    el.swiper.destroy(true, true);

    // Add the class BEFORE creating Swiper: with 'auto', Swiper measures slide widths
    // at init, so the 250px / 230px CSS must already be applied at that moment.
    el.classList.add('product-list--fixed-width');

    var swiper = new Swiper(el, {
      mode: 'horizontal',
      loop: false,
      resizeReInit: true,
      freeMode: true,
      freeModeFluid: true,
      scrollContainer: true,
      grabCursor: true,
      createPagination: false,
      slidesPerView: 'auto',
      spaceBetween: 20,
      mousewheel: { invert: true, forceToAxis: true },
      scrollbar: { el: el.querySelector('.swiper-scrollbar'), draggable: true },
      navigation: {
        nextEl: el.querySelector('.js-swiper-button-next'),
        prevEl: el.querySelector('.js-swiper-button-prev')
      },
      breakpoints: {
        // <= 767px (mobile): 230px slides, 15px gap
        767: { slidesPerView: 'auto', spaceBetween: 15 }
      },
      on: {
        init: function () {
          if (window.lazySizes) window.lazySizes.autoSizer.checkElems();
        }
      }
    });

    // Re-measure once everything (fonts, images) has finished loading.
    if (document.readyState !== 'complete') {
      window.addEventListener('load', function () { swiper.update(true); });
    }
    return true;
  }

  function run() {
    var pending = 0;
    document.querySelectorAll(SELECTOR).forEach(function (el) {
      if (!reinit(el)) pending += 1;
    });
    return pending === 0;
  }

  // Wait for the theme to create its Swiper instance, then replace it.
  function start() {
    var tries = 0;
    var timer = setInterval(function () {
      tries += 1;
      if (run() || tries > 50) clearInterval(timer);
    }, 100);
  }

  start();
  document.addEventListener('shopify:section:load', start);
})();
