(function () {
  'use strict';
  var dismissedKey = 'kb_newsletter_slide_dismissed';

  function isDismissed() {
    try { return window.localStorage.getItem(dismissedKey) === '1'; } catch (e) { return false; }
  }

  function markDismissed() {
    try { window.localStorage.setItem(dismissedKey, '1'); } catch (e) {}
  }

  function init() {
    if (document.getElementById('kb-newsletter-slide')) { return; }

    var style = document.createElement('style');
    style.id = 'kb-newsletter-slide-css';
    style.textContent = '.kb-newsletter-slide{position:fixed;right:20px;bottom:20px;z-index:99990;width:min(360px,calc(100vw - 32px));max-height:calc(100vh - 40px);overflow:auto;box-sizing:border-box;padding:20px;border:1px solid #d9e2ef;border-radius:16px;background:#fff;box-shadow:0 18px 48px rgba(10,31,65,.24);font-family:inherit;opacity:0;transform:translateY(24px);pointer-events:none;transition:opacity .25s ease,transform .25s ease}' +
      '.kb-newsletter-slide.is-visible{opacity:1;transform:none;pointer-events:auto}' +
      '.kb-nl-slide-close{position:absolute;top:8px;right:10px;border:0;background:#f1f4f9;color:#0a1f41;border-radius:8px;width:30px;height:30px;font-size:0;line-height:1;cursor:pointer}' +
      '.kb-nl-slide-close:after{content:"X";font-size:15px;font-weight:700}' +
      '.kb-nl-slide-kicker{margin:0 24px 6px 0;font-size:11px;font-weight:800;letter-spacing:.14em;text-transform:uppercase;color:#0284c7}' +
      '.kb-newsletter-slide h2{margin:0 24px 6px 0;font-size:20px;line-height:1.25;color:#0a1f41}' +
      '.kb-nl-slide-sub{margin:0 0 14px;font-size:13px;line-height:1.5;color:#5b6676}' +
      '.kb-newsletter-slide label{display:block;margin:0 0 6px;font-size:12px;font-weight:700;color:#374151}' +
      '.kb-newsletter-slide input[type=email]{width:100%;box-sizing:border-box;border:1px solid #cbd5e1;border-radius:9px;padding:11px 12px;font-size:14px;margin:0 0 10px;background:#fbfcfe;color:#0a1f41}' +
      '.kb-newsletter-slide input[type=email]:focus{outline:none;border-color:#38BDF8;box-shadow:0 0 0 3px rgba(56,189,248,.18);background:#fff}' +
      '.kb-newsletter-slide button[type=submit]{width:100%;border:0;border-radius:9px;padding:11px 14px;font-size:14px;font-weight:700;color:#fff;cursor:pointer;background:linear-gradient(135deg,#38BDF8,#0ea5e9);box-shadow:0 8px 20px rgba(14,165,233,.28)}' +
      '.kb-newsletter-slide button[type=submit]:disabled{opacity:.65;cursor:default}' +
      '.kb-newsletter-slide .kb-newsletter-status{display:none;margin-top:9px;font-size:13px;line-height:1.4}' +
      '.kb-newsletter-slide .kb-newsletter-status.is-loading,.kb-newsletter-slide .kb-newsletter-status.is-error,.kb-newsletter-slide .kb-newsletter-status.is-success{display:block}' +
      '.kb-newsletter-slide .kb-newsletter-status.is-loading{color:#0284c7}' +
      '.kb-newsletter-slide .kb-newsletter-status.is-error{color:#d64545}' +
      '.kb-newsletter-slide .kb-newsletter-status.is-success{color:#14915b;font-weight:600}' +
      'html[data-theme="dark"] .kb-newsletter-slide{border-color:rgba(203,213,225,.2);background:#111c2e;box-shadow:0 18px 48px rgba(0,0,0,.4)}' +
      'html[data-theme="dark"] .kb-nl-slide-close{background:#1e293b;color:#f1f5f9}' +
      'html[data-theme="dark"] .kb-nl-slide-kicker{color:#7dd3fc}' +
      'html[data-theme="dark"] .kb-newsletter-slide h2{color:#f1f5f9}' +
      'html[data-theme="dark"] .kb-nl-slide-sub{color:#cbd5e1}' +
      'html[data-theme="dark"] .kb-newsletter-slide label{color:#cbd5e1}' +
      'html[data-theme="dark"] .kb-newsletter-slide input[type=email]{border-color:#334155;background:#0b1220;color:#f1f5f9}' +
      '@media (max-width:480px){.kb-newsletter-slide{right:12px;bottom:calc(12px + env(safe-area-inset-bottom,0px));width:calc(100vw - 24px);padding:18px}.kb-newsletter-slide h2{font-size:18px}}' +
      '@media (prefers-reduced-motion:reduce){.kb-newsletter-slide{transition:none;transform:none}}';
    document.head.appendChild(style);

    var slide = document.createElement('div');
    slide.id = 'kb-newsletter-slide';
    slide.className = 'kb-newsletter-slide';
    slide.setAttribute('aria-hidden', 'true');
    slide.setAttribute('aria-label', 'Newsletter signup');
    slide.innerHTML = '<button type="button" class="kb-nl-slide-close" data-kb-newsletter-slide-close aria-label="Close newsletter signup">X</button>' +
      '<p class="kb-nl-slide-kicker">44xtools newsletter</p>' +
      '<h2>Find your next favorite tool.</h2>' +
      '<p class="kb-nl-slide-sub">One short email a week with the best new tools, honest reviews, and practical tips.</p>' +
      '<form id="kb-newsletter-slide-form" novalidate>' +
      '<label for="kb-nl-slide-email">Email</label>' +
      '<input type="email" id="kb-nl-slide-email" name="email" placeholder="you@example.com" autocomplete="email" required />' +
      '<button type="submit">Subscribe</button>' +
      '<div id="kb-newsletter-slide-status" class="kb-newsletter-status" role="status" aria-live="polite"></div>' +
      '</form>';
    document.body.appendChild(slide);

    var form = document.getElementById('kb-newsletter-slide-form');
    var status = document.getElementById('kb-newsletter-slide-status');
    var submit = form.querySelector('button[type="submit"]');
    var emailInput = document.getElementById('kb-nl-slide-email');
    var shown = false;

    function setStatus(type, message) {
      status.className = 'kb-newsletter-status is-' + type;
      status.textContent = message;
    }

    function hideSlide() {
      slide.classList.remove('is-visible');
      slide.setAttribute('aria-hidden', 'true');
    }

    function showSlide() {
      if (isDismissed()) { return; }
      slide.classList.add('is-visible');
      slide.setAttribute('aria-hidden', 'false');
    }

    function checkScroll() {
      if (shown || isDismissed()) { return; }
      var doc = document.documentElement;
      var body = document.body;
      var scrollTop = window.pageYOffset || doc.scrollTop || body.scrollTop || 0;
      var pageHeight = Math.max(body.scrollHeight, doc.scrollHeight, body.offsetHeight, doc.offsetHeight, doc.clientHeight);
      var viewHeight = window.innerHeight || doc.clientHeight;
      var scrollable = Math.max(1, pageHeight - viewHeight);
      if (scrollTop / scrollable >= 0.7) {
        shown = true;
        showSlide();
      }
    }

    window.addEventListener('scroll', checkScroll, { passive: true });
    window.addEventListener('resize', checkScroll);
    checkScroll();

    slide.addEventListener('click', function (event) {
      if (event.target.closest && event.target.closest('[data-kb-newsletter-slide-close]')) {
        markDismissed();
        hideSlide();
      }
    });

    var modalStatus = document.getElementById('kb-newsletter-status');
    if (modalStatus && window.MutationObserver) {
      var modalObserver = new MutationObserver(function () {
        if (modalStatus.classList.contains('is-success')) {
          markDismissed();
          hideSlide();
        }
      });
      modalObserver.observe(modalStatus, { attributes: true, childList: true, subtree: true });
    }

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      var email = emailInput.value.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
        setStatus('error', 'Please enter a valid email address.');
        return;
      }
      if (!window.KB_NEWSLETTER_KEY) {
        setStatus('error', 'Signup is not configured yet.');
        return;
      }
      setStatus('loading', 'Verifying...');
      submit.disabled = true;
      submit.textContent = 'Verifying...';
      fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify({
          access_key: window.KB_NEWSLETTER_KEY,
          email: email,
          subject: 'New newsletter signup - 44xtools',
          from_name: '44xtools newsletter',
          message: 'Newsletter signup\nEmail: ' + email,
          botcheck: ''
        })
      }).then(function (response) { return response.json(); }).then(function (data) {
        if (data && data.success) {
          emailInput.disabled = true;
          setStatus('success', 'Thank you!');
          submit.textContent = 'Subscribed';
          markDismissed();
        } else {
          throw new Error('Submission failed');
        }
      }).catch(function () {
        submit.disabled = false;
        submit.textContent = 'Subscribe';
        setStatus('error', 'Something went wrong. Please try again.');
      });
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();

(function () {
  'use strict';

  function initBack() {
    if (!document.body.classList.contains('single') || document.getElementById('xt44-post-back')) { return; }
    if (!window.matchMedia || !window.matchMedia('(max-width: 767px)').matches) { return; }

    var style = document.createElement('style');
    style.id = 'xt44-post-back-css';
    style.textContent = '#xt44-post-back{position:fixed;top:12px;left:8px;z-index:1000001;width:36px;height:32px;border:0;border-radius:8px;background:#fff;color:#0a1f41;font-size:22px;line-height:1;display:flex;align-items:center;justify-content:center;cursor:pointer;box-shadow:0 2px 8px rgba(10,31,65,.18)}' +
      'html[data-theme="dark"] #xt44-post-back{background:#111c2e;color:#f1f5f9;box-shadow:0 2px 8px rgba(0,0,0,.35)}';
    document.head.appendChild(style);

    var button = document.createElement('button');
    button.type = 'button';
    button.id = 'xt44-post-back';
    button.setAttribute('aria-label', 'Back');
    button.textContent = '←';
    button.addEventListener('click', function () {
      if (window.history.length > 1) {
        window.history.back();
      } else {
        window.location.href = '/blog/';
      }
    });
    document.body.appendChild(button);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initBack);
  } else {
    initBack();
  }
})();
