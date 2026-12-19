(function () {
  'use strict';
  var subscribedKey = 'kb_newsletter_subscribed';
  var dismissedKey = 'kb_newsletter_slide_dismissed';

  function isSuppressed() {
    try {
      return (
        window.localStorage.getItem(subscribedKey) === '1' ||
        window.localStorage.getItem(dismissedKey) === '1'
      );
    } catch (e) {
      return false;
    }
  }

  function markSubscribed() {
    try { window.localStorage.setItem(subscribedKey, '1'); } catch (e) {}
  }

  function markDismissed() {
    try { window.localStorage.setItem(dismissedKey, '1'); } catch (e) {}
  }

  function init() {
    if (!document.body.classList.contains('single-post')) { return; }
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
      if (isSuppressed()) { return; }
      slide.classList.add('is-visible');
      slide.setAttribute('aria-hidden', 'false');
    }

    function checkScroll() {
      if (shown || isSuppressed()) { return; }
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
          markSubscribed();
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
          markSubscribed();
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

  function initPinned() {
    var isMobile = !window.matchMedia || window.matchMedia('(max-width: 767px)').matches;
    var isPost = document.body.classList.contains('single');

    if (isPost && !document.getElementById('xt44-post-back')) {
      var backStyle = document.createElement('style');
      backStyle.id = 'xt44-post-back-css';
      backStyle.textContent =
        '#xt44-post-back{position:absolute!important;top:128px!important;left:max(24px, calc(50% - 585px))!important;z-index:10001;display:inline-flex;align-items:center;gap:8px;height:40px;padding:0 16px;border:0;border-radius:999px;background:#fff;color:#0a1f41;font-weight:600;font-size:14px;line-height:1;box-shadow:0 4px 16px rgba(10,31,65,.16);cursor:pointer;will-change:transform;transform:translateZ(0)}' +
        '#xt44-post-back svg{width:16px;height:16px;flex:none}' +
        'html[data-theme="dark"] #xt44-post-back{background:#111c2e;color:#f1f5f9}' +
        '@media (max-width:767px){#xt44-post-back{top:64px!important;left:calc(8px + env(safe-area-inset-left, 0px))!important;width:36px;height:32px;padding:0;justify-content:center;border-radius:8px}#xt44-post-back .xt44-back-label{display:none}}';
      document.head.appendChild(backStyle);

      var back = document.createElement('button');
      back.type = 'button';
      back.id = 'xt44-post-back';
      back.setAttribute('aria-label', 'Back');
      back.innerHTML =
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg><span class="xt44-back-label">Back</span>';
      back.addEventListener('click', function () {
        if (window.history.length > 1) {
          window.history.back();
        } else {
          window.location.href = '/blog/';
        }
      });
      document.body.appendChild(back);
    }

    if (!isMobile || document.getElementById('xt44-pinned-header')) { return; }
    document.body.classList.add('xt44-has-pinned-header');

    var style = document.createElement('style');
    style.id = 'xt44-pinned-header-css';
    style.textContent = '#xt44-pinned-header{display:none}' +
      '@media (max-width:767px){' +
      'body.xt44-has-pinned-header #xt44-pinned-header{display:flex;position:fixed!important;top:0!important;left:0;right:0;width:100%;max-width:100%;height:56px;align-items:center;gap:8px;padding:0 calc(12px + env(safe-area-inset-right, 0px)) 0 calc(12px + env(safe-area-inset-left, 0px));box-sizing:border-box;background:#fff;border-bottom:1px solid rgba(10,31,65,.12);z-index:10001;will-change:transform;transform:translateZ(0)}' +
      'html[data-theme="dark"] body.xt44-has-pinned-header #xt44-pinned-header{background:#111c2e;border-bottom-color:rgba(203,213,225,.15)}' +
      'body.showing-popup-drawer-from-right #xt44-pinned-header{pointer-events:none}' +
      'body.showing-popup-drawer-from-right #xt44-pinned-header .theme-toggle-44xtools{display:none!important}' +
      'body.xt44-has-pinned-header #inner-wrap{padding-top:56px!important}' +
      'body.xt44-has-pinned-header #mobile-header .site-header-upper-wrap{display:none!important}' +
      '#xt44-pinned-header #xt44-post-back{position:static!important;top:auto!important;left:auto!important;width:36px;height:32px;margin:0 8px 0 0;flex:none;border:0;border-radius:8px;background:#f1f4f9;color:#0a1f41;font-size:22px;line-height:1;display:flex;align-items:center;justify-content:center;cursor:pointer}' +
      'html[data-theme="dark"] #xt44-pinned-header #xt44-post-back{background:#1e293b;color:#f1f5f9}' +
      '#xt44-pinned-header .xt44-pinned-logo{display:flex;align-items:center;gap:7px;min-width:0;margin:0 8px 0 0;color:#0a1f41;text-decoration:none;font-weight:600;font-size:16px;line-height:1;white-space:nowrap}' +
      'html[data-theme="dark"] #xt44-pinned-header .xt44-pinned-logo{color:#f1f5f9}' +
      '#xt44-pinned-header .xt44-pinned-logo img{display:block;width:28px;height:auto;border-radius:4px}' +
      '#xt44-pinned-header .xt44-pinned-right{display:flex;align-items:center;gap:8px;margin-left:auto;flex:none}' +
      '#xt44-pinned-header #mobile-toggle,#xt44-pinned-header .theme-toggle-44xtools{position:static!important;top:auto!important;left:auto!important;right:auto!important;margin:0!important;flex:none}' +
      'html:not([data-theme="dark"]) #xt44-pinned-header #mobile-toggle{color:#0a1f41!important;background:#e8eef7!important;border-radius:8px}' +
      'html[data-theme="dark"] #xt44-pinned-header #mobile-toggle{color:#f1f5f9!important;background:#1e293b!important;border-radius:8px}' +
      '#xt44-pinned-header #mobile-toggle svg{fill:currentColor!important}' +
      '}' +
      '@media (max-width:360px){#xt44-pinned-header .xt44-pinned-logo span{display:none}}';
    document.head.appendChild(style);

    var bar = document.createElement('div');
    bar.id = 'xt44-pinned-header';


    var brand = document.querySelector('#mobile-header .site-branding a.brand') || document.querySelector('#masthead .site-branding a.brand');
    var logoImg = brand ? brand.querySelector('img') : null;
    var titleNode = brand ? brand.querySelector('.site-title') : null;
    var logo = document.createElement('a');
    logo.className = 'xt44-pinned-logo';
    logo.href = '/';
    if (logoImg) {
      var image = document.createElement('img');
      image.src = logoImg.getAttribute('src');
      image.alt = '';
      logo.appendChild(image);
    }
    var title = document.createElement('span');
    title.textContent = titleNode ? titleNode.textContent.trim() : '44xtools';
    logo.appendChild(title);

    var right = document.createElement('div');
    right.className = 'xt44-pinned-right';
    var theme = document.querySelector('.theme-toggle-44xtools');
    var menu = document.querySelector('#mobile-toggle');
    if (theme) { right.appendChild(theme); }
    if (menu) { right.appendChild(menu); }

    bar.appendChild(logo);
    bar.appendChild(right);
    document.body.appendChild(bar);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initPinned);
  } else {
    initPinned();
  }
})();

(function () {
  'use strict';

  function initTTS() {
    if (!window.speechSynthesis || !document.body.classList.contains('single-post')) { return; }
    var content = document.querySelector('.entry-content.single-content');
    if (!content || document.getElementById('xt44-tts')) { return; }

    var style = document.createElement('style');
    style.id = 'xt44-tts-css';
    style.textContent =
      '#xt44-tts{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin:0 0 24px;padding:12px 14px;border:1px solid #d9e2ef;border-radius:12px;background:#f8fbff}' +
      'html[data-theme="dark"] #xt44-tts{background:#111c2e;border-color:#334155}' +
      '#xt44-tts button{border:0;border-radius:8px;padding:9px 14px;font-weight:700;font-size:14px;cursor:pointer;background:#0284c7;color:#fff}' +
      '#xt44-tts button:hover:not(:disabled){background:#0369a1}' +
      '#xt44-tts button:disabled{opacity:.5;cursor:default}' +
      '#xt44-tts select{max-width:100%;padding:8px 10px;border:1px solid #cbd5e1;border-radius:8px;background:#fff;color:#0a1f41;font-size:14px}' +
      'html[data-theme="dark"] #xt44-tts select{background:#0b1220;color:#f1f5f9;border-color:#475569}';
    document.head.appendChild(style);

    var bar = document.createElement('div');
    bar.id = 'xt44-tts';
    bar.setAttribute('aria-label', 'Listen to this article');
    bar.innerHTML =
      '<button type="button" id="xt44-tts-play">Listen</button>' +
      '<button type="button" id="xt44-tts-stop" disabled>Stop</button>' +
      '<select id="xt44-tts-voice" aria-label="Voice"></select>';
    content.insertBefore(bar, content.firstChild);

    var playBtn = document.getElementById('xt44-tts-play');
    var stopBtn = document.getElementById('xt44-tts-stop');
    var voiceSelect = document.getElementById('xt44-tts-voice');

    function fillVoices() {
      var voices = speechSynthesis.getVoices();
      if (!voices.length) { return; }
      var english = voices.filter(function (v) { return /^en/i.test(v.lang); });
      var list = english.length ? english : voices;
      voiceSelect.innerHTML = '';
      list.forEach(function (v) {
        var option = document.createElement('option');
        option.value = v.name;
        option.textContent = v.name + ' (' + v.lang + ')';
        voiceSelect.appendChild(option);
      });
    }
    fillVoices();
    if (speechSynthesis.addEventListener) {
      speechSynthesis.addEventListener('voiceschanged', fillVoices);
    }

    var chunks = [];
    var index = 0;
    var speaking = false;

    function articleText() {
      var clone = content.cloneNode(true);
      var barClone = clone.querySelector('#xt44-tts');
      if (barClone) { barClone.parentNode.removeChild(barClone); }
      return clone.textContent.replace(/\s+/g, ' ').trim();
    }

    function splitText(text) {
      var sentences = text.match(/[^.!?]+[.!?]+|\S[^.!?]*$/g) || [text];
      var out = [];
      var current = '';
      sentences.forEach(function (sentence) {
        if ((current + sentence).length > 220 && current) {
          out.push(current.trim());
          current = sentence;
        } else {
          current += sentence;
        }
      });
      if (current.trim()) { out.push(current.trim()); }
      return out;
    }

    function selectedVoice() {
      var voices = speechSynthesis.getVoices();
      for (var i = 0; i < voices.length; i++) {
        if (voices[i].name === voiceSelect.value) { return voices[i]; }
      }
      return null;
    }

    function reset() {
      speaking = false;
      index = 0;
      chunks = [];
      playBtn.textContent = 'Listen';
      stopBtn.disabled = true;
    }

    function speakNext() {
      if (index >= chunks.length) { reset(); return; }
      var utterance = new SpeechSynthesisUtterance(chunks[index]);
      var voice = selectedVoice();
      if (voice) { utterance.voice = voice; utterance.lang = voice.lang; }
      utterance.onend = function () { index++; speakNext(); };
      utterance.onerror = function () { reset(); };
      speechSynthesis.speak(utterance);
    }

    playBtn.addEventListener('click', function () {
      if (speechSynthesis.paused) {
        speechSynthesis.resume();
        playBtn.textContent = 'Pause';
        return;
      }
      if (speechSynthesis.speaking) {
        speechSynthesis.pause();
        playBtn.textContent = 'Resume';
        return;
      }
      if (speaking) { return; }
      var text = articleText();
      if (!text) { return; }
      chunks = splitText(text);
      index = 0;
      speaking = true;
      playBtn.textContent = 'Pause';
      stopBtn.disabled = false;
      speakNext();
    });

    stopBtn.addEventListener('click', function () {
      speechSynthesis.cancel();
      reset();
    });

    window.addEventListener('beforeunload', function () { speechSynthesis.cancel(); });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initTTS);
  } else {
    initTTS();
  }
})();

