/**
 * TGiPASS AI Assistant — floating widget · EN/Telugu · voice · documents · optional live API.
 */
(function (global) {
  'use strict';

  var STORAGE_KEY = 'tgipass-chatbot-history-v1';
  var STORAGE_LANG = 'tgipass-ai-chat-lang-v1';
  var SETTINGS_KEY = 'tgipass-chatbot-settings-v1';
  var MAX_FILE_BYTES = 5 * 1024 * 1024;
  var MAX_TEXT_EXTRACT = 12000;

  var I18N = {
    en: {
      title: 'TGiPASS AI',
      subtitle: 'Intelligent assistant · Live',
      placeholder: 'Ask about allotment, CFE, CFO, renewals…',
      send: 'Send',
      close: 'Close',
      open: 'Open AI assistant',
      clear: 'Clear chat',
      attach: 'Upload document',
      voice: 'Voice input',
      voiceStop: 'Stop listening',
      speakOn: 'Read replies aloud: on',
      speakOff: 'Read replies aloud: off',
      typing: 'Assistant is typing…',
      powered: 'AI-assisted · Helpdesk 040-23441636',
      hint: 'Enter to send · Shift+Enter for new line',
      welcome:
        'Hello! I am your TGiPASS AI assistant. Ask about Plot Allotment, CFE, CFO, renewals, or portal navigation. You can use voice or upload a document for context.',
      chips: ['Plot allotment', 'Track CFE', 'CFO payment', 'Helpdesk'],
      fileTooBig: 'File is too large (max 5 MB).',
      fileUnsupported: 'Could not read this file. Try .txt, .csv, or .json.',
      fileAttached: 'Document attached',
      listening: 'Listening…',
      voiceUnsupported: 'Voice is not supported in this browser.',
      noSpeech: 'No speech detected.'
    },
    te: {
      title: 'TGiPASS AI',
      subtitle: 'తెలివైన సహాయకుడు · తక్షణం',
      placeholder: 'అలాట్‌మెంట్, CFE, CFO గురించి అడగండి…',
      send: 'పంపు',
      close: 'మూసివేయి',
      open: 'AI సహాయకుడిని తెరవండి',
      clear: 'చాట్ క్లియర్',
      attach: 'డాక్యుమెంట్ అప్‌లోడ్',
      voice: 'వాయిస్ ఇన్‌పుట్',
      voiceStop: 'ఆపు',
      speakOn: 'బిగుసరింపు: ఆన్',
      speakOff: 'బిగుసరింపు: ఆఫ్',
      typing: 'సహాయకుడు టైప్ చేస్తున్నారు…',
      powered: 'AI సహాయం · హెల్ప్‌డెస్క్ 040-23441636',
      hint: 'పంపడానికి Enter · కొత్త లైన్ కోసం Shift+Enter',
      welcome:
        'నమస్కారం! ప్లాట్ అలాట్‌మెంట్, CFE, CFO, నవీకరణలు గురించి అడగండి. వాయిస్ లేదా డాక్యుమెంట్ అప్‌లోడ్ చేయవచ్చు.',
      chips: ['ప్లాట్ అలాట్‌మెంట్', 'CFE ట్రాక్', 'CFO చెల్లింపు', 'హెల్ప్‌డెస్క్'],
      fileTooBig: 'ఫైల్ చాలా పెద్దది (గరిష్టం 5 MB).',
      fileUnsupported: 'ఈ ఫైల్ చదవలేకపోయాను. .txt, .csv లేదా .json ప్రయత్నించండి.',
      fileAttached: 'డాక్యుమెంట్ జోడించబడింది',
      listening: 'వినుతున్నాను…',
      voiceUnsupported: 'ఈ బ్రౌజర్‌లో వాయిస్ మద్దతు లేదు.',
      noSpeech: 'మాటలు గుర్తించలేదు.'
    }
  };

  function mergeConfig() {
    var c = {
      proxyUrl: '',
      apiUrl: '',
      apiBaseUrl: 'https://api.openai.com/v1',
      model: 'gpt-4o-mini',
      apiKey: '',
      headers: {},
      systemPrompt:
        'You are the TGiPASS Telangana industrial portal assistant. Help with plot allotment, CFE, CFO, renewals, and navigation. Reply in the user language (English or Telugu). Be concise and professional.'
    };
    if (global.__TGIPASS_CHATBOT_CONFIG__) Object.assign(c, global.__TGIPASS_CHATBOT_CONFIG__);
    if (global.TGiPassAIChatbotConfig) {
      if (global.TGiPassAIChatbotConfig.apiUrl) c.proxyUrl = global.TGiPassAIChatbotConfig.apiUrl;
      Object.assign(c, global.TGiPassAIChatbotConfig);
    }
    try {
      var stored = localStorage.getItem(SETTINGS_KEY);
      if (stored) Object.assign(c, JSON.parse(stored));
    } catch (e) { /* ignore */ }
    if (c.apiUrl && !c.proxyUrl) c.proxyUrl = c.apiUrl;
    return c;
  }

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

  function loadHistory() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) { /* ignore */ }
    return [];
  }

  function saveHistory(messages) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(messages.slice(-40)));
    } catch (e) { /* ignore */ }
  }

  function escapeHtml(text) {
    var div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  function formatAssistantText(text) {
    return escapeHtml(text).replace(/\n/g, '<br>');
  }

  function formatTime(ts) {
    return new Date(ts).toLocaleString(undefined, {
      hour: '2-digit',
      minute: '2-digit',
      month: 'short',
      day: 'numeric'
    });
  }

  var state = {
    open: false,
    loading: false,
    lang: loadLang(),
    speakReplies: false,
    listening: false,
    pendingFile: null,
    messages: loadHistory(),
    els: null,
    recognition: null
  };

  function localIntelligence(userText, lang) {
    var q = userText.toLowerCase();
    var te = lang === 'te';
    if (/helpdesk|phone|contact|040/.test(q) || /హెల్ప్|సంప్రదించ/.test(userText)) {
      return te
        ? 'హెల్ప్‌డెస్క్: 040-23441636.'
        : 'Helpdesk: 040-23441636.';
    }
    if (/plot|allotment/.test(q) || /ప్లాట్|అలాట్/.test(userText)) {
      return te
        ? 'ప్లాట్ అలాట్‌మెంట్: మెనూ → Plot Allotment → New Apply.'
        : 'Plot Allotment: Menu → Plot Allotment → New Apply (plotallotment.html).';
    }
    if (/cfe|questionnaire/.test(q) || /cfe|ప్రశ్న/.test(userText)) {
      return te ? 'CFE: Pre-Establishment(CFE) మెనూ నుండి ప్రశ్నావళి, చెల్లింపు, ట్రాక్.' : 'CFE: Pre-Establishment (CFE) menu for questionnaire, payment, and tracking.';
    }
    if (/cfo/.test(q)) {
      return te ? 'CFO: Pre-Operational(CFO) మెనూ.' : 'CFO: Pre-Operational (CFO) menu.';
    }
    if (/track|status/.test(q) || /ట్రాక్|స్థితి/.test(userText)) {
      return te ? 'ట్రాక్: ApplicationTrakerDetailed.html' : 'Track: ApplicationTrakerDetailed.html from CFE/CFO menu.';
    }
    return te
      ? 'ప్లాట్ అలాట్‌మెంట్, CFE, CFO, నవీకరణలు లేదా హెల్ప్‌డెస్క్ గురించి అడగండి.'
      : 'Ask about Plot Allotment, CFE, CFO, renewals, or helpdesk (040-23441636).';
  }

  function fetchAiReply(userText, lang, fileContext) {
    var cfg = mergeConfig();
    var payload = {
      message: userText,
      lang: lang,
      history: state.messages.slice(-12).map(function (m) {
        return { role: m.role, content: m.content };
      })
    };
    if (fileContext) payload.documentText = fileContext;

    if (cfg.proxyUrl) {
      return fetch(cfg.proxyUrl, {
        method: 'POST',
        headers: Object.assign({ 'Content-Type': 'application/json' }, cfg.headers || {}),
        body: JSON.stringify(payload)
      })
        .then(function (res) {
          return res.json().then(function (data) {
            if (!res.ok) throw new Error(data.message || 'API error');
            return data.reply || data.message || data.content || null;
          });
        })
        .catch(function () {
          return null;
        });
    }
    if (cfg.apiKey) {
      var msgs = [{ role: 'system', content: cfg.systemPrompt }];
      state.messages.forEach(function (m) {
        if (!m.error) msgs.push({ role: m.role, content: m.content });
      });
      if (fileContext) userText += '\n\n[Uploaded document excerpt]\n' + fileContext.slice(0, MAX_TEXT_EXTRACT);
      msgs.push({ role: 'user', content: userText });
      return fetch(cfg.apiBaseUrl.replace(/\/$/, '') + '/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: 'Bearer ' + cfg.apiKey
        },
        body: JSON.stringify({ model: cfg.model, messages: msgs, temperature: 0.4 })
      })
        .then(function (res) {
          return res.json().then(function (data) {
            if (!res.ok) throw new Error((data.error && data.error.message) || 'API error');
            var choice = data.choices && data.choices[0];
            return choice && choice.message ? String(choice.message.content).trim() : null;
          });
        })
        .catch(function () {
          return null;
        });
    }
    return Promise.resolve(null);
  }

  function speakText(text, lang) {
    if (!state.speakReplies || !global.speechSynthesis) return;
    global.speechSynthesis.cancel();
    var u = new SpeechSynthesisUtterance(text);
    u.lang = lang === 'te' ? 'te-IN' : 'en-IN';
    u.rate = 1;
    global.speechSynthesis.speak(u);
  }

  function buildDom() {
    if (document.getElementById('tgipass-chatbot-root')) return;

    var root = document.createElement('div');
    root.id = 'tgipass-chatbot-root';
    root.className = 'tgipass-chatbot-root';

    root.innerHTML =
      '<section class="tgipass-chatbot-panel" role="dialog" aria-labelledby="tgipass-chatbot-title" aria-modal="true">' +
        '<header class="tgipass-chatbot-header">' +
          '<div class="tgipass-chatbot-header-brand">' +
            '<div class="tgipass-chatbot-avatar" aria-hidden="true"><i class="fi fi-rr-sparkles"></i></div>' +
            '<div>' +
              '<h2 class="tgipass-chatbot-header-title" id="tgipass-chatbot-title"></h2>' +
              '<p class="tgipass-chatbot-header-sub" id="tgipass-chatbot-sub"></p>' +
            '</div>' +
          '</div>' +
          '<div class="tgipass-chatbot-header-actions">' +
            '<button type="button" class="tgipass-chatbot-lang is-active" data-lang="en">EN</button>' +
            '<button type="button" class="tgipass-chatbot-lang" data-lang="te">తె</button>' +
            '<button type="button" class="tgipass-chatbot-speak" id="tgipass-chatbot-speak" title="TTS"></button>' +
            '<button type="button" class="tgipass-chatbot-clear" id="tgipass-chatbot-clear" aria-label="Clear"><i class="fi fi-rr-trash"></i></button>' +
            '<button type="button" class="tgipass-chatbot-close" id="tgipass-chatbot-close" aria-label="Close"><i class="fi fi-rr-cross"></i></button>' +
          '</div>' +
        '</header>' +
        '<div class="tgipass-chatbot-chips" id="tgipass-chatbot-chips"></div>' +
        '<div class="tgipass-chatbot-messages" id="tgipass-chatbot-messages" role="log" aria-live="polite"></div>' +
        '<div class="tgipass-chatbot-typing" id="tgipass-chatbot-typing"><span class="tgipass-chatbot-typing-dots"><span></span><span></span><span></span></span><span id="tgipass-chatbot-typing-text"></span></div>' +
        '<p class="tgipass-chatbot-powered" id="tgipass-chatbot-powered"></p>' +
        '<div class="tgipass-chatbot-attach-preview" id="tgipass-chatbot-attach-preview" hidden></div>' +
        '<footer class="tgipass-chatbot-footer">' +
          '<div class="tgipass-chatbot-toolbar">' +
            '<input type="file" class="visually-hidden" id="tgipass-chatbot-file" accept=".txt,.csv,.json,.pdf,application/pdf,text/*" />' +
            '<button type="button" class="tgipass-chatbot-icon-btn" id="tgipass-chatbot-attach" aria-label="Attach"><i class="fi fi-rr-clip"></i></button>' +
            '<button type="button" class="tgipass-chatbot-icon-btn" id="tgipass-chatbot-mic" aria-label="Voice"><i class="fi fi-rr-microphone"></i></button>' +
          '</div>' +
          '<div class="tgipass-chatbot-input-row">' +
            '<textarea class="tgipass-chatbot-input" id="tgipass-chatbot-input" rows="1"></textarea>' +
            '<button type="button" class="tgipass-chatbot-send" id="tgipass-chatbot-send"><i class="fi fi-rr-paper-plane"></i></button>' +
          '</div>' +
          '<p class="tgipass-chatbot-hint" id="tgipass-chatbot-hint"></p>' +
        '</footer>' +
      '</section>' +
      '<button type="button" class="tgipass-chatbot-fab" id="tgipass-chatbot-fab" aria-expanded="false">' +
        '<span class="tgipass-chatbot-fab-ring" aria-hidden="true"></span>' +
        '<i class="fi fi-rr-comment-dots" aria-hidden="true"></i>' +
      '</button>';

    document.body.appendChild(root);

    state.els = {
      root: root,
      messages: root.querySelector('#tgipass-chatbot-messages'),
      typing: root.querySelector('#tgipass-chatbot-typing'),
      input: root.querySelector('#tgipass-chatbot-input'),
      send: root.querySelector('#tgipass-chatbot-send'),
      fab: root.querySelector('#tgipass-chatbot-fab'),
      fileInput: root.querySelector('#tgipass-chatbot-file'),
      attachPreview: root.querySelector('#tgipass-chatbot-attach-preview'),
      chips: root.querySelector('#tgipass-chatbot-chips')
    };

    root.querySelector('#tgipass-chatbot-fab').addEventListener('click', toggleOpen);
    root.querySelector('#tgipass-chatbot-close').addEventListener('click', closePanel);
    root.querySelector('#tgipass-chatbot-clear').addEventListener('click', clearChat);
    root.querySelector('#tgipass-chatbot-send').addEventListener('click', onSend);
    root.querySelector('#tgipass-chatbot-attach').addEventListener('click', function () {
      state.els.fileInput.click();
    });
    root.querySelector('#tgipass-chatbot-mic').addEventListener('click', toggleVoice);
    root.querySelector('#tgipass-chatbot-speak').addEventListener('click', toggleSpeak);
    root.querySelector('#tgipass-chatbot-file').addEventListener('change', onFileSelected);

    root.querySelectorAll('.tgipass-chatbot-lang').forEach(function (btn) {
      btn.addEventListener('click', function () {
        applyLang(btn.getAttribute('data-lang'));
      });
    });

    state.els.input.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        onSend();
      }
    });

    state.els.input.addEventListener('input', function () {
      state.els.input.style.height = 'auto';
      state.els.input.style.height = Math.min(state.els.input.scrollHeight, 120) + 'px';
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && state.open) closePanel();
    });

    applyLang(state.lang, true);
    renderMessages();
  }

  function applyLang(lang, initial) {
    lang = lang === 'te' ? 'te' : 'en';
    state.lang = lang;
    saveLang(lang);
    var strings = t(lang);
    var root = document.getElementById('tgipass-chatbot-root');
    if (!root) return;

    document.getElementById('tgipass-chatbot-title').textContent = strings.title;
    document.getElementById('tgipass-chatbot-sub').textContent = strings.subtitle;
    document.getElementById('tgipass-chatbot-powered').textContent = strings.powered;
    document.getElementById('tgipass-chatbot-hint').textContent = strings.hint;
    document.getElementById('tgipass-chatbot-typing-text').textContent = strings.typing;
    state.els.input.placeholder = strings.placeholder;
    state.els.fab.setAttribute('aria-label', strings.open);
    document.getElementById('tgipass-chatbot-close').setAttribute('aria-label', strings.close);
    document.getElementById('tgipass-chatbot-clear').setAttribute('aria-label', strings.clear);
    document.getElementById('tgipass-chatbot-attach').setAttribute('aria-label', strings.attach);
    document.getElementById('tgipass-chatbot-mic').setAttribute('aria-label', strings.voice);

    root.querySelectorAll('.tgipass-chatbot-lang').forEach(function (btn) {
      btn.classList.toggle('is-active', btn.getAttribute('data-lang') === lang);
    });

    updateSpeakButton();
    renderChips(strings.chips);

    if (!initial && state.open && !state.messages.length) {
      pushWelcome();
    }
  }

  function renderChips(labels) {
    if (!state.els.chips) return;
    state.els.chips.innerHTML = '';
    labels.forEach(function (label) {
      var chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'tgipass-chatbot-chip';
      chip.textContent = label;
      chip.addEventListener('click', function () {
        state.els.input.value = label;
        onSend();
      });
      state.els.chips.appendChild(chip);
    });
  }

  function updateSpeakButton() {
    var btn = document.getElementById('tgipass-chatbot-speak');
    if (!btn) return;
    btn.textContent = state.speakReplies ? '🔊' : '🔈';
    btn.setAttribute('aria-pressed', state.speakReplies ? 'true' : 'false');
    btn.title = t(state.lang)[state.speakReplies ? 'speakOn' : 'speakOff'];
  }

  function toggleSpeak() {
    state.speakReplies = !state.speakReplies;
    updateSpeakButton();
  }

  function toggleOpen() {
    state.open ? closePanel() : openPanel();
  }

  function openPanel() {
    state.open = true;
    state.els.root.classList.add('is-open');
    state.els.fab.setAttribute('aria-expanded', 'true');
    if (!state.messages.length) pushWelcome();
    state.els.input.focus();
  }

  function closePanel() {
    state.open = false;
    state.els.root.classList.remove('is-open');
    state.els.fab.setAttribute('aria-expanded', 'false');
    stopVoice();
  }

  function pushWelcome() {
    if (state.messages.length) return;
    addMessage('assistant', t(state.lang).welcome);
  }

  function addMessage(role, content, persist) {
    var msg = { role: role, content: content, ts: Date.now() };
    if (persist !== false) {
      state.messages.push(msg);
      saveHistory(state.messages);
      renderMessages();
      if (role === 'assistant') speakText(content, state.lang);
    }
    return msg;
  }

  function renderMessages() {
    if (!state.els.messages) return;
    state.els.messages.innerHTML = state.messages
      .map(function (m) {
        var cls = m.role === 'user' ? 'is-user' : 'is-assistant';
        if (m.error) cls += ' is-error';
        var body =
          m.role === 'assistant' && !m.error ? formatAssistantText(m.content) : escapeHtml(m.content);
        return (
          '<div class="tgipass-chatbot-msg ' +
          cls +
          '"><div class="tgipass-chatbot-bubble">' +
          body +
          '</div><time class="tgipass-chatbot-time">' +
          formatTime(m.ts) +
          '</time></hgroup>'
        );
      })
      .join('');
    state.els.messages.scrollTop = state.els.messages.scrollHeight;
  }

  function setLoading(on) {
    state.loading = on;
    state.els.typing.classList.toggle('is-visible', on);
    state.els.send.disabled = on;
    state.els.input.disabled = on;
  }

  function clearChat() {
    if (state.loading) return;
    state.messages = [];
    state.pendingFile = null;
    state.els.attachPreview.hidden = true;
    saveHistory([]);
    renderMessages();
    pushWelcome();
  }

  function readFileAsText(file) {
    return new Promise(function (resolve, reject) {
      var reader = new FileReader();
      reader.onload = function () {
        resolve(String(reader.result || ''));
      };
      reader.onerror = reject;
      reader.readAsText(file);
    });
  }

  function onFileSelected(e) {
    var file = e.target.files && e.target.files[0];
    e.target.value = '';
    if (!file) return;
    var strings = t(state.lang);
    if (file.size > MAX_FILE_BYTES) {
      alert(strings.fileTooBig);
      return;
    }
    var name = file.name;
    var isText =
      /\.(txt|csv|json)$/i.test(name) ||
      (file.type && file.type.indexOf('text') === 0);

    if (!isText && file.type !== 'application/pdf') {
      state.pendingFile = { name: name, text: '[File: ' + name + ' — upload .txt/.csv for full text analysis]' };
      showAttachPreview(name);
      return;
    }

    if (file.type === 'application/pdf') {
      state.pendingFile = { name: name, text: '[PDF: ' + name + ' — connect AI backend for PDF parsing]' };
      showAttachPreview(name);
      return;
    }

    readFileAsText(file)
      .then(function (text) {
        state.pendingFile = { name: name, text: text.slice(0, MAX_TEXT_EXTRACT) };
        showAttachPreview(name);
      })
      .catch(function () {
        alert(strings.fileUnsupported);
      });
  }

  function showAttachPreview(name) {
    var strings = t(state.lang);
    state.els.attachPreview.hidden = false;
    state.els.attachPreview.innerHTML =
      '<span class="tgipass-chatbot-attach-tag"><i class="fi fi-rr-document"></i> ' +
      escapeHtml(name) +
      '</span><span>' +
      escapeHtml(strings.fileAttached) +
      '</span>';
  }

  function onSend() {
    if (state.loading) return;
    var text = (state.els.input.value || '').trim();
    if (!text && !state.pendingFile) return;

    var lang = state.lang;
    var detected = detectLangFromText(text);
    if (detected) {
      lang = detected;
      if (lang !== state.lang) applyLang(lang);
    }

    var display = text;
    if (state.pendingFile) {
      display = text
        ? text + '\n📎 ' + state.pendingFile.name
        : '📎 ' + state.pendingFile.name;
    }

    state.els.input.value = '';
    state.els.input.style.height = 'auto';
    addMessage('user', display);

    var fileContext = state.pendingFile ? state.pendingFile.text : '';
    state.pendingFile = null;
    state.els.attachPreview.hidden = true;

    requestReply(text || ('Summarize the uploaded document: ' + (fileContext.slice(0, 80) || '')), lang, fileContext);
  }

  function requestReply(userText, lang, fileContext) {
    setLoading(true);
    var delay = Promise.resolve();
    if (!mergeConfig().proxyUrl && !mergeConfig().apiKey) {
      delay = new Promise(function (r) {
        setTimeout(r, 450);
      });
    }
    Promise.all([delay, fetchAiReply(userText, lang, fileContext)]).then(function (results) {
      var reply = results[1] || localIntelligence(userText, lang);
      addMessage('assistant', reply);
      setLoading(false);
      state.els.input.focus();
    });
  }

  function toggleVoice() {
    var strings = t(state.lang);
    var SR = global.SpeechRecognition || global.webkitSpeechRecognition;
    if (!SR) {
      alert(strings.voiceUnsupported);
      return;
    }
    if (state.listening) {
      stopVoice();
      return;
    }
    if (!state.recognition) {
      state.recognition = new SR();
      state.recognition.interimResults = false;
      state.recognition.maxAlternatives = 1;
      state.recognition.onresult = function (ev) {
        var t0 = ev.results[0][0].transcript;
        state.els.input.value = (state.els.input.value + ' ' + t0).trim();
        stopVoice();
      };
      state.recognition.onerror = stopVoice;
      state.recognition.onend = function () {
        state.listening = false;
        document.getElementById('tgipass-chatbot-mic').classList.remove('is-listening');
      };
    }
    state.recognition.lang = state.lang === 'te' ? 'te-IN' : 'en-IN';
    state.listening = true;
    document.getElementById('tgipass-chatbot-mic').classList.add('is-listening');
    try {
      state.recognition.start();
    } catch (err) {
      stopVoice();
    }
  }

  function stopVoice() {
    state.listening = false;
    var mic = document.getElementById('tgipass-chatbot-mic');
    if (mic) mic.classList.remove('is-listening');
    if (state.recognition) {
      try {
        state.recognition.stop();
      } catch (e) { /* ignore */ }
    }
  }

  global.TGiPassChatbot = {
    init: buildDom,
    open: openPanel,
    close: closePanel,
    clear: clearChat,
    setLanguage: applyLang
  };

  global.TGiPassAIChatbot = global.TGiPassAIChatbot || global.TGiPassChatbot;

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', buildDom);
  } else {
    buildDom();
  }
})(window);