
/* =========================================
   CORP BRAND SLIDESHOW
========================================= */

function initCorpBrandSlideshow(scope = document) {
  const sliders = scope.querySelectorAll('[data-slideshow]');

  sliders.forEach((slider) => {
    if (slider.dataset.initialized === 'true') return;

    const track = slider.querySelector('[data-slideshow-track]');
    if (!track) return;

    const slides = Array.from(track.children);
    const prevButtons = slider.querySelectorAll('[data-slideshow-prev]');
    const nextButtons = slider.querySelectorAll('[data-slideshow-next]');
    const dotsContainer = slider.querySelector('[data-slideshow-dots]');

    if (slides.length <= 1) {
      slider.dataset.initialized = 'true';
      return;
    }

    let currentIndex = 0;
    let autoPlay;

    const interval = 5000;

    /* =========================================
       DOTS
    ========================================= */

    let dots = [];

    if (dotsContainer) {
      dotsContainer.innerHTML = '';

      slides.forEach((_, index) => {
        const dot = document.createElement('button');

        dot.type = 'button';
        dot.className = 'corp-brand-slideshow__dot';
        dot.setAttribute('aria-label', `Go to slide ${index + 1}`);

        dot.addEventListener('click', () => {
          goToSlide(index);
        });

        dotsContainer.appendChild(dot);
        dots.push(dot);
      });
    }

    /* =========================================
       UPDATE SLIDE
    ========================================= */

    function updateSlide() {
      track.style.transform = `translateX(-${currentIndex * 100}%)`;

      dots.forEach((dot, index) => {
        dot.classList.toggle('is-active', index === currentIndex);
      });
    }

    function goToSlide(index) {
      currentIndex = (index + slides.length) % slides.length;
      updateSlide();
      restartAutoPlay();
    }

    function nextSlide() {
      currentIndex = (currentIndex + 1) % slides.length;
      updateSlide();
    }

    function prevSlide() {
      currentIndex = (currentIndex - 1 + slides.length) % slides.length;
      updateSlide();
    }

    /* =========================================
       BUTTONS
    ========================================= */

    prevButtons.forEach((button) => {
      button.addEventListener('click', prevSlide);
    });

    nextButtons.forEach((button) => {
      button.addEventListener('click', nextSlide);
    });

    /* =========================================
       AUTOPLAY
    ========================================= */

    function startAutoPlay() {
      stopAutoPlay();

      autoPlay = setInterval(nextSlide, interval);
    }

    function stopAutoPlay() {
      clearInterval(autoPlay);
    }

    function restartAutoPlay() {
      stopAutoPlay();

      if (!slider.matches(':hover')) {
        startAutoPlay();
      }
    }

    slider.addEventListener('mouseenter', stopAutoPlay);
    slider.addEventListener('mouseleave', startAutoPlay);

    /* =========================================
       INIT
    ========================================= */

    updateSlide();
    startAutoPlay();

    slider.dataset.initialized = 'true';
  });
}

/* =========================================
   INIT
========================================= */

document.addEventListener('DOMContentLoaded', () => {
  initCorpBrandSlideshow();
});
