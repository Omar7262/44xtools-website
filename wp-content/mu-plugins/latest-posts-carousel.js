(function () {
  'use strict';

  function injectCss() {
    if (document.getElementById('xt44-latest-carousel-css')) { return; }
    var style = document.createElement('style');
    style.id = 'xt44-latest-carousel-css';
    style.textContent = '.xt44-latest-carousel{display:grid!important;grid-template-columns:minmax(0,1.1fr) minmax(0,1fr);grid-template-rows:repeat(2,minmax(0,1fr));gap:18px;list-style:none;padding:0!important;margin:0!important}' +
      '.xt44-latest-carousel>li{display:block;width:auto!important;margin:0!important;min-width:0;will-change:transform,opacity}' +
      '.xt44-latest-carousel>li.xt44-latest-main{grid-column:1;grid-row:1 / span 2}' +
      '.xt44-latest-carousel>li.xt44-latest-side{grid-column:2}' +
      '.xt44-latest-carousel>li>.wp-block-group,.xt44-latest-carousel>li>article{height:100%;box-sizing:border-box}' +
      '.xt44-latest-carousel>li.xt44-latest-main>.wp-block-group{display:flex;flex-direction:column}' +
      '.xt44-latest-carousel>li.xt44-latest-main>.wp-block-group>.wp-block-group__inner-container{display:flex;flex-direction:column;height:100%}' +
      '.xt44-latest-carousel .xt44-latest-main .wp-block-post-featured-image{flex:1 1 auto;min-height:0;margin-bottom:0}' +
      '.xt44-latest-carousel .xt44-latest-main .wp-block-post-featured-image img{height:100%!important;width:100%!important;aspect-ratio:auto!important;object-fit:cover!important}' +
      '.xt44-latest-carousel .xt44-latest-main .wp-block-post-excerpt{display:flex;flex:1 1 auto;flex-direction:column;min-height:0}' +
      '.xt44-latest-carousel .xt44-latest-main .wp-block-post-excerpt__excerpt{flex:1 1 auto;overflow:hidden}' +
      '.xt44-latest-carousel .xt44-latest-main .wp-block-post-excerpt__more-text{margin-top:auto;padding-top:8px}' +
      '.xt44-latest-carousel .xt44-latest-main .wp-block-post-featured-image img{width:100%!important;height:auto!important;aspect-ratio:16/9!important;object-fit:cover!important}' +
      '.xt44-latest-carousel .xt44-latest-side .wp-block-post-featured-image img{width:100%!important;height:100%!important;aspect-ratio:16/7!important;object-fit:cover!important}' +
      '.xt44-latest-carousel .xt44-latest-side h2,.xt44-latest-carousel .xt44-latest-side h3{font-size:16px!important;line-height:1.3!important;margin:0 0 4px!important}' +
      '.xt44-latest-carousel .xt44-latest-side .wp-block-post-excerpt,.xt44-latest-carousel .xt44-latest-side .entry-meta{display:none}' +
      '.xt44-latest-carousel .xt44-latest-side .wp-block-group{padding:14px!important}' +
      '@media (max-width:767px){.xt44-latest-carousel{grid-template-columns:minmax(0,1.1fr) minmax(0,1fr)!important;grid-template-rows:repeat(2,minmax(0,1fr))!important;gap:10px!important}.xt44-latest-carousel>li.xt44-latest-main{grid-column:1!important;grid-row:1 / span 2!important}.xt44-latest-carousel>li.xt44-latest-side{grid-column:2!important}.xt44-latest-carousel .xt44-latest-main h3{font-size:18px!important;line-height:1.2!important}.xt44-latest-carousel .xt44-latest-main .wp-block-post-excerpt{display:flex!important;font-size:12px!important}.xt44-latest-carousel .xt44-latest-main .wp-block-post-excerpt__excerpt{display:-webkit-box!important;-webkit-line-clamp:4!important;-webkit-box-orient:vertical!important;overflow:hidden!important}.xt44-latest-carousel .xt44-latest-main .wp-block-post-excerpt__more-text{font-size:12px!important;padding-top:4px!important}.xt44-latest-carousel .xt44-latest-side h3{font-size:12px!important;line-height:1.2!important}.xt44-latest-carousel .xt44-latest-side .wp-block-group{padding:8px!important}}';
    document.head.appendChild(style);
  }

  function setup(list, itemSelector) {
    if (list.classList.contains('xt44-latest-carousel')) { return null; }
    var original = Array.prototype.slice.call(list.querySelectorAll(itemSelector));
    if (!original.length) { return null; }

    list.classList.add('xt44-latest-carousel');
    var index = 0;
    var timer = null;
    var paused = false;
    var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    var transitioning = false;

    function animateIn(item, position) {
      if (reduceMotion || !item.animate) { return; }
      var frames = position === 0
        ? [{ opacity: 0, transform: 'translateX(-18px) scale(.985)' }, { opacity: 1, transform: 'none' }]
        : [{ opacity: 0, transform: 'translateY(12px) scale(.985)' }, { opacity: 1, transform: 'none' }];
      item.animate(frames, { duration: 520, easing: 'cubic-bezier(.2,.8,.2,1)' });
    }

    function animateOut(item) {
      if (reduceMotion || !item.animate) { return Promise.resolve(); }
      var animation = item.animate(
        [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'scale(.985)' }],
        { duration: 220, easing: 'ease-in' }
      );
      return animation.finished ? animation.finished.catch(function () {}) : Promise.resolve();
    }

    function render(animate) {
      var count = original.length;
      original.forEach(function (item) {
        item.style.display = 'none';
        item.classList.remove('xt44-latest-main', 'xt44-latest-side');
      });
      var visible = Math.min(3, count);
      for (var i = 0; i < visible; i++) {
        var item = original[(index + i) % count];
        item.style.display = '';
        item.classList.add(i === 0 ? 'xt44-latest-main' : 'xt44-latest-side');
        list.appendChild(item);
        if (animate !== false) { animateIn(item, i); }
      }
    }

    function next() {
      if (transitioning) { return; }
      transitioning = true;
      var safety = window.setTimeout(function () { transitioning = false; }, 1800);
      var visibleItems = original.filter(function (item) { return item.style.display !== 'none'; });
      Promise.all(visibleItems.map(animateOut)).then(function () {
        window.clearTimeout(safety);
        index = (index + 1) % original.length;
        render(true);
        transitioning = false;
      });
    }

    function stop() {
      if (timer) {
        window.clearTimeout(timer);
        timer = null;
      }
    }

    function start() {
      stop();
      if (reduceMotion || original.length < 2) { return; }
      function tick() {
        if (!paused && !document.hidden) { next(); }
        timer = window.setTimeout(tick, 3200);
      }
      timer = window.setTimeout(tick, 400);
    }

    // Pause only for a real mouse hovering, never for touch taps (a tap used
    // to leave the carousel paused forever via focusin).
    list.addEventListener('pointerenter', function (event) {
      if (!event.pointerType || event.pointerType === 'mouse') { paused = true; }
    });
    list.addEventListener('pointerleave', function (event) {
      if (!event.pointerType || event.pointerType === 'mouse') { paused = false; }
    });

    document.addEventListener('visibilitychange', function () {
      if (document.hidden) { stop(); } else { start(); }
    });

    render();
    start();

    return {
      refresh: function () {
        original = Array.prototype.slice.call(list.querySelectorAll(itemSelector));
        index = 0;
        transitioning = false;
        render();
        start();
      }
    };
  }

  function init() {
    injectCss();
    var instances = [];
    var headings = Array.prototype.slice.call(document.querySelectorAll('h1, h2, h3'));
    var heading = headings.filter(function (node) {
      return /latest\s+from\s+the\s+blog/i.test(node.textContent || '');
    })[0];
    if (heading) {
      var scope = heading.closest('section, .wp-block-group') || document;
      var homeList = scope.querySelector('ul.wp-block-post-template');
      if (homeList) { instances.push(setup(homeList, 'li.wp-block-post')); }
    }
    instances = instances.filter(Boolean);
    window.xt44LatestCarouselRefresh = function () {
      instances.forEach(function (instance) { instance.refresh(); });
    };
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
