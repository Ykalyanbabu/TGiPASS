/**
 * TGiPASS AI Assistant — global widget (EN / Telugu).
 * Optional: set window.TGiPassAIChatbotConfig.apiUrl for live AI backend.
 */
(function (global) {
  'use strict';

  var CONFIG = global.TGiPassAIChatbotConfig || {};
  var STORAGE_LANG = 'tgipass-ai-chat-lang-v1';

  var I18N = {
    en: {
      title: 'TGiPASS AI Assistant',
      subtitle: 'Intelligent help · Real-time',
      placeholder: 'Ask about allotment, CFE, CFO, renewals…',
      send: 'Send message',
      close: 'Close chat',
      open: 'Open AI assistant',
      typing: 'Assistant is typing',
      powered: 'AI-assisted · Helpdesk: 040-23441636',
      welcome:
        'Hello! I am your TGiPASS AI assistant. Ask about Plot Allotment, Pre-Establishment (CFE), Pre-Operational (CFO), renewals, or portal navigation. How can I help?',
      chips: ['Plot allotment', 'Track CFE application', 'CFO payment', 'Helpdesk contact']
    },
    te: {
      title: 'TGiPASS AI సహాయకుడు',
      subtitle: 'తెలివైన సహాయం · తక్షణ ప్రత్యుత్తరాలు',
      placeholder: 'అ্যాలాట్‌మెంట్, CFE, CFO గురించి అడగండి…',
      send: 'సందేశం పంపండి',
      close: 'చాట్ మూసివేయి',
      open: 'AI సహాయకుడిని తెరవండి',
      typing: 'సహాయకుడు టైప్ చేస్తున్నారు',
      powered: 'AI సహాయం · హెల్ప్‌డెస్క్: 040-23441636',
      welcome:
        'నమస్కారం! నేను మీ TGiPASS AI సహాయకుడిని. ప్లాట్ అలాట్‌మెంట్, CFE, CFO, నవీకరణలు, పోర్టల్ నావిగేషన్ గురించి అడగండి. ఎలా సహాయం చేయగలను?',
      chips: ['ప్లాట్ అలాట్‌మెంట్', 'CFE ట్రాక్ చేయండి', 'CFO చెల్లింపు', 'హెల్ప్‌డెస్క్']
    }
  };

  var conversation = [];

  function t(lang) {
    return I18N[lang] || I18N.en;
  }

  function loadLang() {
    try {
      var s = localStorage.getItem(STORAGE_LANG);
      if (s === 'te' || s === 'en') return s;
    } catch (e) { /* ignore */ }
    return 'en';
  }

  function saveLang(lang) {
    try {
      localStorage.setItem(STORAGE_LANG, lang);
    } catch (e) { /* ignore */ }
  }

  function detectLangFromText(text) {
    if (/[\u0C00-\u0C7F]/.test(text)) return 'te';
    return null;
  }

  function escHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function formatBotText(text) {
    return escHtml(text).replace(/\n/g, '<br>');
  }

  function buildWidget() {
    if (document.getElementById('tgipass-ai-chatbot-root')) return;

    var root = document.createElement('div');
    root.id = 'tgipass-ai-chatbot-root';
    root.setAttribute('role', 'complementary');
    root.setAttribute('aria-label', 'TGiPASS AI Assistant');

    root.innerHTML =
      '<button type="button" class="tgipass-chat-fab" id="tgipass-chat-fab" aria-label="' +
      escHtml(t(loadLang()).open) +
      '">' +
      '<span class="tgipass-chat-fab-icon" aria-hidden="true"><i class="fi fi-rr-comment-alt"></i></span>' +
      '</button>' +
      '<div class="tgipass-chat-panel" id="tgipass-chat-panel" aria-hidden="true">' +
      '<div class="tgipass-chat-header">' +
      '  <div class="tgipass-chat-avatar" aria-hidden="true"><i class="fi fi-rr-sparkles"></i></div>' +
      '  <div class="tgipass-chat-header-text">' +
      '    <h2 id="tgipass-chat-title"></h2>' +
      '    <p id="tgipass-chat-subtitle"></p>' +
      '  </div>' +
      '  <div class="tgipass-chat-header-actions">' +
      '    <button type="button" class="tgipass-chat-lang" data-lang="en">EN</button>' +
      '    <button type="button" class="tgipass-chat-lang" data-lang="te">తె</button>' +
      '    <button type="button" class="tgipass-chat-close" id="tgipass-chat-close" aria-label="Close"><i class="fi fi-rr-cross-small"></i></button>' +
      '  </div>' +
      '</div>' +
      '<div class="tgipass-chat-messages" id="tgipass-chat-messages" role="log" aria-live="polite" aria-relevant="additions"></div>' +
      '<div class="tgipass-chat-chips" id="tgipass-chat-chips"></div>' +
      '<p class="tgipass-chat-status" id="tgipass-chat-status"></p>' +
      '<div class="tgipass-chat-compose">' +
      '  <textarea class="tgipass-chat-input" id="tgipass-chat-input" rows="1" autocomplete="off"></textarea>' +
      '  <button type="button" class="tgipass-chat-send" id="tgipass-chat-send" aria-label="Send"><i class="fi fi-rr-paper-plane"></i></button>' +
      '</div>' +
      '</div>';

    document.body.appendChild(root);
    bindUI(root);
    applyLanguage(loadLang(), true);
  }

  function bindUI(root) {
    var fab = root.querySelector('#tgipass-chat-fab');
    var closeBtn = root.querySelector('#tgipass-chat-close');
    var sendBtn = root.querySelector('#tgipass-chat-send');
    var input = root.querySelector('#tgipass-chat-input');

    fab.addEventListener('click', function () {
      openChat(root);
    });
    closeBtn.addEventListener('click', function () {
      closeChat(root);
    });

    root.querySelectorAll('.tgipass-chat-lang').forEach(function (btn) {
      btn.addEventListener('click', function () {
        applyLanguage(btn.getAttribute('data-lang'), false);
      });
    });

    sendBtn.addEventListener('click', function () {
      submitUserMessage(root);
    });

    input.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        submitUserMessage(root);
      }
    });

    input.addEventListener('input', function () {
      input.style.height = 'auto';
      input.style.height = Math.min(input.scrollHeight, 100) + 'px';
    });
  }

  function openChat(root) {
    root.classList.add('is-open');
    var panel = root.querySelector('#tgipass-chat-panel');
    if (panel) panel.setAttribute('aria-hidden', 'false');
    var input = root.querySelector('#tgipass-chat-input');
    var messages = root.querySelector('#tgipass-chat-messages');
    if (messages && !messages.querySelector('.tgipass-chat-msg')) {
      appendBotMessage(messages, t(loadLang()).welcome, false);
    }
    setTimeout(function () {
      if (input) input.focus();
    }, 200);
  }

  function closeChat(root) {
    root.classList.remove('is-open');
    var panel = root.querySelector('#tgipass-chat-panel');
    if (panel) panel.setAttribute('aria-hidden', 'true');
    var fab = root.querySelector('#tgipass-chat-fab');
    if (fab) fab.focus();
  }

  function applyLanguage(lang, skipWelcome) {
    lang = lang === 'te' ? 'te' : 'en';
    saveLang(lang);
    var strings = t(lang);
    var root = document.getElementById('tgipass-ai-chatbot-root');
    if (!root) return;

    document.getElementById('tgipass-chat-title').textContent = strings.title;
    document.getElementById('tgipass-chat-subtitle').textContent = strings.subtitle;
    document.getElementById('tgipass-chat-status').textContent = strings.powered;
    var input = document.getElementById('tgipass-chat-input');
    input.placeholder = strings.placeholder;
    document.getElementById('tgipass-chat-send').setAttribute('aria-label', strings.send);
    document.getElementById('tgipass-chat-fab').setAttribute('aria-label', strings.open);
    document.getElementById('tgipass-chat-close').setAttribute('aria-label', strings.close);

    root.querySelectorAll('.tgipass-chat-lang').forEach(function (btn) {
      btn.classList.toggle('is-active', btn.getAttribute('data-lang') === lang);
    });

    var chipsEl = document.getElementById('tgipass-chat-chips');
    chipsEl.innerHTML = '';
    strings.chips.forEach(function (label) {
      var chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'tgipass-chat-chip';
      chip.textContent = label;
      chip.addEventListener('click', function () {
        input.value = label;
        submitUserMessage(root);
      });
      chipsEl.appendChild(chip);
    });

    if (!skipWelcome && root.classList.contains('is-open')) {
      var messages = document.getElementById('tgipass-chat-messages');
      messages.innerHTML = '';
      appendBotMessage(messages, strings.welcome, false);
    }
  }

  function appendUserMessage(container, text) {
    var el = document.createElement('div');
    el.className = 'tgipass-chat-msg user';
    el.textContent = text;
    container.appendChild(el);
    container.scrollTop = container.scrollHeight;
    conversation.push({ role: 'user', content: text });
  }

  function appendBotMessage(container, text, animate) {
    var el = document.createElement('div');
    el.className = 'tgipass-chat-msg bot';
    container.appendChild(el);
    conversation.push({ role: 'assistant', content: text });

    if (!animate) {
      el.innerHTML = formatBotText(text);
      container.scrollTop = container.scrollHeight;
      return;
    }

    var i = 0;
    var chunk = 2;
    function tick() {
      i = Math.min(text.length, i + chunk);
      el.innerHTML = formatBotText(text.slice(0, i));
      container.scrollTop = container.scrollHeight;
      if (i < text.length) requestAnimationFrame(tick);
    }
    tick();
  }

  function showTyping(container) {
    var el = document.createElement('div');
    el.className = 'tgipass-chat-msg bot typing';
    el.setAttribute('data-typing', '1');
    el.innerHTML =
      '<span class="tgipass-chat-dot"></span><span class="tgipass-chat-dot"></span><span class="tgipass-chat-dot"></span>';
    container.appendChild(el);
    container.scrollTop = container.scrollHeight;
    return el;
  }

  function removeTyping(container) {
    var tEl = container.querySelector('[data-typing="1"]');
    if (tEl) tEl.remove();
  }

  function localIntelligence(userText, lang) {
    var q = userText.toLowerCase();
    var te = lang === 'te';

    if (/helpdesk|phone|contact|call|040/.test(q) || /హెల్ప్|ఫోన్|సంప్రదించ/.test(userText)) {
      return te
        ? 'హెల్ప్‌డెస్క్: 040-23441636. పోర్టల్ హెడర్‌లోని హెల్ప్ ఐకాన్ లేదా Help Desk మెనూ నుండి కూడా సంప్రదించవచ్చు.'
        : 'Helpdesk: 040-23441636. You can also use the Help Desk menu item or the header help options on the portal.';
    }
    if (/plot|allotment|tsiic|land/.test(q) || /ప్లాట్|అలాట్/.test(userText)) {
      return te
        ? 'ప్లాట్ అలాట్‌మెంట్: మెనూ → Plot Allotment → New Apply (plotallotment.html) లేదా Check Dashboard. చెల్లింపు ఆమోదాల కోసం Payment Print Ack కూడా అందుబాటులో ఉంది.'
        : 'Plot Allotment: Menu → Plot Allotment → New Apply (plotallotment.html) or Check Dashboard. Use Payment Print Ack after payment confirmation.';
    }
    if (/cfe|pre-establishment|establishment|questionnaire/.test(q) || /స్థాపన|cfe|ప్రశ్నావళి/.test(userText)) {
      return te
        ? 'Pre-Establishment (CFE): డాష్‌బోర్డ్, ప్రశ్నావళి, ప్రశ్నలకు స్పందన, చెల్లింపు మరియు ట్రాక్ అప్లికేషన్ మెనూ Pre-Establishment(CFE) కింద ఉన్నాయి.'
        : 'Pre-Establishment (CFE): Use Pre-Establishment (CFE) for dashboard, questionnaire, query response, payment, and Track Your Application.';
    }
    if (/cfo|pre-operational|operational/.test(q) || /ప్రియోపరేషనల్|cfo/.test(userText)) {
      return te
        ? 'Pre-Operational (CFO): మెనూ → Pre-Operational(CFO) — డాష్‌బోర్డ్, ప్రశ్నావళి, CAF, చెల్లింపు, CFO ప్రింట్.'
        : 'Pre-Operational (CFO): Menu → Pre-Operational (CFO) for dashboard, questionnaire, CAF, payment, and Print CFO.';
    }
    if (/renew|renewal/.test(q) || /నవీకర/.test(userText)) {
      return te
        ? 'నవీకరణలు: మెనూ → Renewals — డాష్‌బోర్డ్ మరియు అప్లికేషన్ జాబితా.'
        : 'Renewals: Menu → Renewals for dashboard and application list.';
    }
    if (/track|status|application/.test(q) || /స్థితి|ట్రాక్|దరఖాస్తు/.test(userText)) {
      return te
        ? 'దరఖాస్తు స్థితి: CFE లేదా CFO మెనూ నుండి **Track Your Application** (ApplicationTrakerDetailed.html) ఎంచుకోండి.'
        : 'Track status: From CFE or CFO menu, open Track Your Application (ApplicationTrakerDetailed.html).';
    }
    if (/dynamic ui|theme|custom/.test(q)) {
      return te
        ? 'డైనమిక్ UI: మెనూ → Dynamic UI — థీమ్, ఫాంట్, మెనూ లేఔట్, ఫారమ్ కాలమ్‌లను కస్టమైజ్ చేయండి.'
        : 'Dynamic UI: Menu → Dynamic UI to customize theme, fonts, menu layout, dashboard and form columns.';
    }
    if (/login|password|register/.test(q)) {
      return te
        ? 'నమోదు/లాగిన్: Registration.html లేదా authentication/login పేజీలను ఉపయోగించండి. పాస్‌వర్డ్ సమస్యలకు హెల్ప్‌డెస్క్‌ను సంప్రదించండి.'
        : 'Login/Registration: Use Registration.html or the authentication login page. For password issues, contact the helpdesk.';
    }
    if (/english|telugu|language|భాష/.test(q)) {
      return te
        ? 'మీరు పైన ఉన్న EN / తె బటన్లతో బాష మార్చవచ్చు. తెలుగులో ప్రశ్న అడిగితే తెలుగులో సమాధానం ఇస్తాను.'
        : 'Use EN or తె at the top to switch language. I can reply in Telugu when you write in Telugu.';
    }

    return te
      ? 'మీ ప్రశ్న కోసం ధన్యవాదాలు. ప్లాట్ అలాట్‌మెంట్, CFE, CFO, నవీకరణలు, ట్రాకింగ్ లేదా హెల్ప్‌డెస్క్ (040-23441636) గురించి అడగండి. నిర్దిష్టంగా చెప్పండి, మరింత సహాయం చేస్తాను.'
      : 'Thanks for your question. Ask about Plot Allotment, CFE, CFO, renewals, tracking, or the helpdesk (040-23441636). Share more detail and I will guide you step by step.';
  }

  function fetchAiReply(userText, lang) {
    if (!CONFIG.apiUrl) return Promise.resolve(null);
    return fetch(CONFIG.apiUrl, {
      method: 'POST',
      headers: Object.assign(
        { 'Content-Type': 'application/json' },
        CONFIG.headers || {}
      ),
      body: JSON.stringify({
        message: userText,
        lang: lang,
        history: conversation.slice(-12)
      })
    })
      .then(function (res) {
        if (!res.ok) throw new Error('API error');
        return res.json();
      })
      .then(function (data) {
        return data.reply || data.message || data.content || null;
      })
      .catch(function () {
        return null;
      });
  }

  function submitUserMessage(root) {
    var input = root.querySelector('#tgipass-chat-input');
    var text = (input.value || '').trim();
    if (!text) return;

    var lang = loadLang();
    var detected = detectLangFromText(text);
    if (detected) lang = detected;

    var messages = root.querySelector('#tgipass-chat-messages');
    var sendBtn = root.querySelector('#tgipass-chat-send');
    appendUserMessage(messages, text);
    input.value = '';
    input.style.height = 'auto';
    sendBtn.disabled = true;

    var typing = showTyping(messages);
    var delay = 400 + Math.random() * 500;

    Promise.all([
      new Promise(function (resolve) {
        setTimeout(resolve, delay);
      }),
      fetchAiReply(text, lang)
    ]).then(function (results) {
      removeTyping(messages);
      var apiReply = results[1];
      var reply = apiReply || localIntelligence(text, lang);
      appendBotMessage(messages, reply, true);
      sendBtn.disabled = false;
      input.focus();
    });
  }

  function init() {
    buildWidget();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  global.TGiPassAIChatbot = {
    open: function () {
      var root = document.getElementById('tgipass-ai-chatbot-root');
      if (root) openChat(root);
    },
    setLanguage: applyLanguage,
    CONFIG: CONFIG
  };
})(window);