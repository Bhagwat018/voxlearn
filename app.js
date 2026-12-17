/**
 * Live Voice Translator & Language Learner
 * Zero-cost client-side app using Web Speech API, MyMemory/LibreTranslate, and localStorage.
 */

/* ============================================================================
   1. CONFIGURATION
   ============================================================================ */

const LANGUAGES = {
  hi: { code: 'hi', bcp47: 'hi-IN', name: 'Hindi', nativeName: 'हिन्दी', voicePrefs: ['hi-IN'] },
  en: { code: 'en', bcp47: 'en-US', name: 'English', nativeName: 'English', voicePrefs: ['en-IN', 'en-US', 'en-GB'] },
  mr: { code: 'mr', bcp47: 'mr-IN', name: 'Marathi', nativeName: 'मराठी', voicePrefs: ['mr-IN'] },
  ta: { code: 'ta', bcp47: 'ta-IN', name: 'Tamil', nativeName: 'தமிழ்', voicePrefs: ['ta-IN'] },
  te: { code: 'te', bcp47: 'te-IN', name: 'Telugu', nativeName: 'తెలుగు', voicePrefs: ['te-IN'] },
  bn: { code: 'bn', bcp47: 'bn-IN', name: 'Bengali', nativeName: 'বাংলা', voicePrefs: ['bn-IN', 'bn-BD'] },
  gu: { code: 'gu', bcp47: 'gu-IN', name: 'Gujarati', nativeName: 'ગુજરાતી', voicePrefs: ['gu-IN'] },
  kn: { code: 'kn', bcp47: 'kn-IN', name: 'Kannada', nativeName: 'ಕನ್ನಡ', voicePrefs: ['kn-IN'] },
  ml: { code: 'ml', bcp47: 'ml-IN', name: 'Malayalam', nativeName: 'മലയാളം', voicePrefs: ['ml-IN'] },
  pa: { code: 'pa', bcp47: 'pa-IN', name: 'Punjabi', nativeName: 'ਪੰਜਾਬੀ', voicePrefs: ['pa-IN'] },
  ur: { code: 'ur', bcp47: 'ur-IN', name: 'Urdu', nativeName: 'اردو', voicePrefs: ['ur-IN', 'ur-PK'] },
  es: { code: 'es', bcp47: 'es-ES', name: 'Spanish', nativeName: 'Español', voicePrefs: ['es-ES', 'es-US'] },
  fr: { code: 'fr', bcp47: 'fr-FR', name: 'French', nativeName: 'Français', voicePrefs: ['fr-FR'] },
  de: { code: 'de', bcp47: 'de-DE', name: 'German', nativeName: 'Deutsch', voicePrefs: ['de-DE'] },
  it: { code: 'it', bcp47: 'it-IT', name: 'Italian', nativeName: 'Italiano', voicePrefs: ['it-IT'] },
  pt: { code: 'pt', bcp47: 'pt-BR', name: 'Portuguese', nativeName: 'Português', voicePrefs: ['pt-BR', 'pt-PT'] },
  ru: { code: 'ru', bcp47: 'ru-RU', name: 'Russian', nativeName: 'Русский', voicePrefs: ['ru-RU'] },
  ja: { code: 'ja', bcp47: 'ja-JP', name: 'Japanese', nativeName: '日本語', voicePrefs: ['ja-JP'] },
  ko: { code: 'ko', bcp47: 'ko-KR', name: 'Korean', nativeName: '한국어', voicePrefs: ['ko-KR'] },
  zh: { code: 'zh', bcp47: 'zh-CN', name: 'Chinese', nativeName: '中文', voicePrefs: ['zh-CN', 'zh-TW'] },
  ar: { code: 'ar', bcp47: 'ar-SA', name: 'Arabic', nativeName: 'العربية', voicePrefs: ['ar-SA'] }
};

const TRANSLATION_CONFIG = {
  provider: 'mymemory', // 'mymemory' | 'libretranslate'
  mymemoryUrl: 'https://api.mymemory.translated.net/get',
  libretranslateUrl: 'https://libretranslate.com/translate',
  libretranslateApiKey: ''
};

const PHRASEBOOK = {
  greetings: [
    'Hello, how are you?',
    'Nice to meet you.',
    'Good morning!',
    'Thank you very much.',
    'Excuse me, please.'
  ],
  travel: [
    'Where is the nearest train station?',
    'How do I get to the airport?',
    'Please take me to this address.',
    'What time does the bus leave?'
  ],
  food: [
    'I would like to order food.',
    'Can I see the menu, please?',
    'Is this dish vegetarian?',
    'The bill, please.'
  ],
  shopping: [
    'How much does this cost?',
    'Can you give me a discount?',
    'Do you accept credit cards?',
    'I am just looking, thank you.'
  ],
  emergency: [
    'I need help, please.',
    'Please call a doctor.',
    'I lost my passport.',
    'Where is the nearest hospital?'
  ]
};

const STORAGE_KEYS = {
  history: 'voice_translator_history_v1',
  flashcards: 'voice_translator_flashcards_v1',
  stats: 'voice_translator_stats_v1'
};

const MAX_HISTORY_ITEMS = 100;

/* ============================================================================
   2. STATE & DOM
   ============================================================================ */

const state = {
  sourceLang: 'hi',
  targetLang: 'en',
  isListening: false,
  isSpeaking: false,
  recognition: null,
  history: [],
  flashcards: [],
  quizHideTranslations: false,
  practiceIndex: 0,
  practiceTarget: 'Hello, how are you?',
  practiceHint: '',
  stats: { streak: 0, todayCount: 0, lastDate: '' }
};

const dom = {
  browserBanner: document.getElementById('browserBanner'),
  errorBanner: document.getElementById('errorBanner'),
  errorMessage: document.getElementById('errorMessage'),
  dismissErrorBtn: document.getElementById('dismissErrorBtn'),
  streakCount: document.getElementById('streakCount'),
  todayCount: document.getElementById('todayCount'),
  sourceLangSelect: document.getElementById('sourceLangSelect'),
  targetLangSelect: document.getElementById('targetLangSelect'),
  swapLangBtn: document.getElementById('swapLangBtn'),
  autoSpeakToggle: document.getElementById('autoSpeakToggle'),
  micBtn: document.getElementById('micBtn'),
  micBtnText: document.getElementById('micBtnText'),
  micStatus: document.getElementById('micStatus'),
  originalLangBadge: document.getElementById('originalLangBadge'),
  targetLangBadge: document.getElementById('targetLangBadge'),
  interimText: document.getElementById('interimText'),
  latestTranslation: document.getElementById('latestTranslation'),
  translationStatusTag: document.getElementById('translationStatusTag'),
  manualForm: document.getElementById('manualForm'),
  manualInput: document.getElementById('manualInput'),
  historyList: document.getElementById('historyList'),
  exportHistoryBtn: document.getElementById('exportHistoryBtn'),
  clearHistoryBtn: document.getElementById('clearHistoryBtn'),
  themeToggleBtn: document.getElementById('themeToggleBtn'),
  helpBtn: document.getElementById('helpBtn'),
  helpModal: document.getElementById('helpModal'),
  closeHelpBtn: document.getElementById('closeHelpBtn'),
  // Tabs & Learning
  tabBtns: document.querySelectorAll('.tab-btn'),
  tabPanels: document.querySelectorAll('.tab-panel'),
  flashcardCount: document.getElementById('flashcardCount'),
  practiceLangLabel: document.getElementById('practiceLangLabel'),
  practiceTargetText: document.getElementById('practiceTargetText'),
  practiceNativeHint: document.getElementById('practiceNativeHint'),
  practiceListenBtn: document.getElementById('practiceListenBtn'),
  practiceSlowBtn: document.getElementById('practiceSlowBtn'),
  practiceSpeakBtn: document.getElementById('practiceSpeakBtn'),
  nextPracticeBtn: document.getElementById('nextPracticeBtn'),
  practiceResultBox: document.getElementById('practiceResultBox'),
  practiceScore: document.getElementById('practiceScore'),
  practiceHeardText: document.getElementById('practiceHeardText'),
  practiceWordDiff: document.getElementById('practiceWordDiff'),
  phraseCategorySelect: document.getElementById('phraseCategorySelect'),
  phrasebookList: document.getElementById('phrasebookList'),
  quizModeBtn: document.getElementById('quizModeBtn'),
  flashcardsList: document.getElementById('flashcardsList')
};

/* ============================================================================
   3. INITIALIZATION
   ============================================================================ */

function init() {
  initTheme();
  populateLanguageSelectors();
  updateLanguageBadges();
  loadStats();
  loadHistory();
  loadFlashcards();
  renderHistory();
  renderFlashcards();
  renderPhrasebook();
  loadPracticePhrase();
  setupSpeechRecognition();
  bindEvents();
  refreshIcons();
}

function refreshIcons() {
  if (window.lucide) {
    window.lucide.createIcons();
  }
}

function initTheme() {
  const saved = localStorage.getItem('voxlearn_theme') || 'dark';
  document.documentElement.setAttribute('data-theme', saved);
  const iconEl = document.getElementById('themeIcon');
  if (iconEl) iconEl.setAttribute('data-lucide', saved === 'dark' ? 'sun' : 'moon');
}

function populateLanguageSelectors() {
  const entries = Object.values(LANGUAGES);
  const buildOptions = (selectEl, selectedCode) => {
    selectEl.innerHTML = '';
    entries.forEach((lang) => {
      const opt = document.createElement('option');
      opt.value = lang.code;
      opt.textContent = `${lang.name} (${lang.nativeName})`;
      if (lang.code === selectedCode) opt.selected = true;
      selectEl.appendChild(opt);
    });
  };

  buildOptions(dom.sourceLangSelect, state.sourceLang);
  buildOptions(dom.targetLangSelect, state.targetLang);
}

function updateLanguageBadges() {
  const src = LANGUAGES[state.sourceLang];
  const tgt = LANGUAGES[state.targetLang];
  dom.originalLangBadge.textContent = `${src.name} (${src.bcp47})`;
  dom.targetLangBadge.textContent = `${tgt.name} (${tgt.bcp47})`;
  dom.practiceLangLabel.textContent = tgt.name;
}

/* ============================================================================
   4. SPEECH-TO-TEXT (Web Speech API)
   ============================================================================ */

function setupSpeechRecognition() {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

  if (!SpeechRecognition) {
    dom.browserBanner.classList.remove('hidden');
    dom.micBtn.disabled = true;
    dom.micStatus.textContent = 'Voice input unavailable in this browser.';
    return;
  }

  const recognition = new SpeechRecognition();
  recognition.continuous = true;
  recognition.interimResults = true;
  recognition.lang = LANGUAGES[state.sourceLang].bcp47;

  recognition.onstart = () => {
    state.isListening = true;
    updateMicUI();
  };

  recognition.onresult = (event) => {
    if (state.isSpeaking) return;

    let interimTranscript = '';
    let finalTranscript = '';

    for (let i = event.resultIndex; i < event.results.length; i++) {
      const result = event.results[i];
      const transcript = result[0].transcript;
      if (result.isFinal) {
        finalTranscript += transcript;
      } else {
        interimTranscript += transcript;
      }
    }

    if (interimTranscript.trim()) {
      dom.interimText.textContent = interimTranscript.trim();
      dom.interimText.classList.remove('placeholder');
    }

    if (finalTranscript.trim()) {
      const cleanFinal = finalTranscript.trim();
      dom.interimText.textContent = cleanFinal;
      dom.interimText.classList.remove('placeholder');
      handleFinalSentence(cleanFinal);
    }
  };

  recognition.onerror = (event) => {
    if (event.error === 'no-speech' || event.error === 'aborted') return;
    if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
      showError('Microphone access was denied. Please allow microphone permission in your browser.');
      stopListening();
      return;
    }
    showError(`Speech recognition error: ${event.error}`);
  };

  recognition.onend = () => {
    if (state.isListening) {
      try {
        recognition.lang = LANGUAGES[state.sourceLang].bcp47;
        recognition.start();
      } catch {
        state.isListening = false;
        updateMicUI();
      }
    } else {
      updateMicUI();
    }
  };

  state.recognition = recognition;
}

function startListening() {
  if (!state.recognition) return;
  hideError();
  state.isListening = true;
  state.recognition.lang = LANGUAGES[state.sourceLang].bcp47;
  try {
    state.recognition.start();
  } catch {
    // Already started
  }
  updateMicUI();
}

function stopListening() {
  state.isListening = false;
  if (state.recognition) {
    try {
      state.recognition.stop();
    } catch {
      // Ignore
    }
  }
  updateMicUI();
}

function updateMicUI() {
  dom.micBtn.classList.toggle('recording', state.isListening);
  dom.micBtn.setAttribute('aria-pressed', String(state.isListening));
  dom.micBtnText.textContent = state.isListening ? 'Stop Listening' : 'Start Listening';
  dom.micStatus.textContent = state.isListening
    ? `Listening in ${LANGUAGES[state.sourceLang].name}...`
    : 'Click the microphone and start speaking';
}

/* ============================================================================
   5. TRANSLATION (MyMemory + LibreTranslate Fallback)
   ============================================================================ */

async function translateText(text, sourceCode, targetCode) {
  if (sourceCode === targetCode) return text;
  if (TRANSLATION_CONFIG.provider === 'libretranslate') {
    return translateWithLibreTranslate(text, sourceCode, targetCode);
  }
  return translateWithMyMemory(text, sourceCode, targetCode);
}

async function translateWithMyMemory(text, sourceCode, targetCode) {
  const url = `${TRANSLATION_CONFIG.mymemoryUrl}?q=${encodeURIComponent(text)}&langpair=${sourceCode}|${targetCode}`;
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Translation failed (HTTP ${response.status}).`);

  const data = await response.json();
  if (data.responseStatus === 429) {
    throw new Error('MyMemory daily free rate limit reached. Try again later or switch to LibreTranslate.');
  }
  if (data.responseStatus !== 200 || !data.responseData?.translatedText) {
    throw new Error(data.responseDetails || 'Translation failed.');
  }
  return data.responseData.translatedText;
}

async function translateWithLibreTranslate(text, sourceCode, targetCode) {
  const payload = { q: text, source: sourceCode, target: targetCode, format: 'text' };
  if (TRANSLATION_CONFIG.libretranslateApiKey) payload.api_key = TRANSLATION_CONFIG.libretranslateApiKey;

  const response = await fetch(TRANSLATION_CONFIG.libretranslateUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  if (!response.ok) throw new Error(`LibreTranslate failed (HTTP ${response.status}).`);

  const data = await response.json();
  if (!data.translatedText) throw new Error('LibreTranslate returned an empty translation.');
  return data.translatedText;
}

async function handleFinalSentence(text) {
  const src = state.sourceLang;
  const tgt = state.targetLang;
  dom.translationStatusTag.textContent = 'Translating...';

  try {
    const translated = await translateText(text, src, tgt);
    dom.latestTranslation.textContent = translated;
    dom.latestTranslation.classList.remove('placeholder');
    dom.translationStatusTag.textContent = 'Translated';
    hideError();

    recordPracticeActivity();
    addHistoryItem({
      id: Date.now().toString(),
      original: text,
      translated,
      sourceLang: src,
      targetLang: tgt,
      timestamp: new Date().toISOString()
    });

    if (dom.autoSpeakToggle.checked) {
      speakText(translated, tgt);
    }
  } catch (err) {
    dom.translationStatusTag.textContent = 'Error';
    showError(err.message || 'Network error while translating.');
  }
}

/* ============================================================================
   6. TEXT-TO-SPEECH & BEST VOICE PICKER
   ============================================================================ */

function pickBestVoice(langCode) {
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;

  const langConfig = LANGUAGES[langCode];
  const prefs = (langConfig.voicePrefs || [langConfig.bcp47]).map((p) => p.toLowerCase());
  const baseLang = langCode.toLowerCase();

  const qualityScore = (voice) => {
    const name = voice.name.toLowerCase();
    let score = 0;
    if (name.includes('natural') || name.includes('neural')) score += 60;
    if (name.includes('google')) score += 50;
    if (name.includes('enhanced') || name.includes('premium')) score += 40;
    if (name.includes('female') || name.includes('lekha') || name.includes('samantha') || name.includes('veena') || name.includes('karen')) score += 30;
    if (!voice.localService) score += 20;
    // Penalize robotic legacy macOS male voices
    if (name.includes('rishi') || name.includes('daniel') || name.includes('fred') || name.includes('albert')) score -= 40;
    return score;
  };

  for (const pref of prefs) {
    const matches = voices
      .filter((v) => v.lang.toLowerCase() === pref)
      .sort((a, b) => qualityScore(b) - qualityScore(a));
    if (matches.length > 0) return matches[0];
  }

  const baseMatches = voices
    .filter((v) => v.lang.toLowerCase().startsWith(baseLang))
    .sort((a, b) => qualityScore(b) - qualityScore(a));

  return baseMatches[0] || null;
}

function speakText(text, langCode, rate = 0.96) {
  if (!('speechSynthesis' in window) || !text) return;

  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = LANGUAGES[langCode].bcp47;
  utterance.rate = rate;
  utterance.pitch = 1.0;

  const bestVoice = pickBestVoice(langCode);
  if (bestVoice) utterance.voice = bestVoice;

  utterance.onstart = () => {
    state.isSpeaking = true;
  };

  const clearSpeakingFlag = () => {
    setTimeout(() => {
      state.isSpeaking = false;
    }, 350);
  };

  utterance.onend = clearSpeakingFlag;
  utterance.onerror = clearSpeakingFlag;
  window.speechSynthesis.speak(utterance);
}

/* ============================================================================
   7. HISTORY, FLASHCARDS & STREAK (localStorage)
   ============================================================================ */

function loadStats() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.stats);
    if (raw) state.stats = JSON.parse(raw);
  } catch {
    // Ignore
  }
  const today = new Date().toISOString().slice(0, 10);
  if (state.stats.lastDate !== today) {
    state.stats.todayCount = 0;
  }
  renderStats();
}

function recordPracticeActivity() {
  const today = new Date().toISOString().slice(0, 10);
  if (state.stats.lastDate !== today) {
    const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
    state.stats.streak = state.stats.lastDate === yesterday ? state.stats.streak + 1 : 1;
    state.stats.todayCount = 0;
    state.stats.lastDate = today;
  }
  state.stats.todayCount += 1;
  try {
    localStorage.setItem(STORAGE_KEYS.stats, JSON.stringify(state.stats));
  } catch {
    // Ignore
  }
  renderStats();
}

function renderStats() {
  dom.streakCount.textContent = state.stats.streak;
  dom.todayCount.textContent = state.stats.todayCount;
}

function loadHistory() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.history);
    state.history = raw ? JSON.parse(raw) : [];
  } catch {
    state.history = [];
  }
}

function saveHistory() {
  try {
    localStorage.setItem(STORAGE_KEYS.history, JSON.stringify(state.history));
  } catch {
    // Ignore
  }
}

function addHistoryItem(item) {
  state.history.unshift(item);
  if (state.history.length > MAX_HISTORY_ITEMS) {
    state.history = state.history.slice(0, MAX_HISTORY_ITEMS);
  }
  saveHistory();
  renderHistory();
}

function renderHistory() {
  if (state.history.length === 0) {
    dom.historyList.innerHTML =
      '<p class="empty-history">No translations yet. Speak or type a sentence to begin.</p>';
    return;
  }

  dom.historyList.innerHTML = '';
  state.history.forEach((item) => {
    const srcName = LANGUAGES[item.sourceLang]?.name || item.sourceLang;
    const tgtName = LANGUAGES[item.targetLang]?.name || item.targetLang;
    const timeStr = new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const isSaved = state.flashcards.some((f) => f.id === item.id);

    const card = document.createElement('div');
    card.className = 'history-item';
    card.innerHTML = `
      <div class="history-pair">
        <div>
          <div class="history-col-label">${escapeHtml(srcName)}</div>
          <div class="history-text">${escapeHtml(item.original)}</div>
        </div>
        <div>
          <div class="history-col-label">${escapeHtml(tgtName)}</div>
          <div class="history-text history-translated">${escapeHtml(item.translated)}</div>
        </div>
      </div>
      <div class="history-meta">
        <span>${timeStr}</span>
        <div class="history-actions">
          <button class="action-btn replay-btn" type="button"><i data-lucide="volume-2" class="icon-xs"></i> Replay</button>
          <button class="action-btn slow-btn" type="button"><i data-lucide="gauge" class="icon-xs"></i> Slow</button>
          <button class="action-btn copy-btn" type="button"><i data-lucide="copy" class="icon-xs"></i> Copy</button>
          <button class="action-btn save-btn ${isSaved ? 'saved' : ''}" type="button"><i data-lucide="bookmark" class="icon-xs"></i> ${isSaved ? 'Saved' : 'Save'}</button>
        </div>
      </div>
    `;

    card.querySelector('.replay-btn').addEventListener('click', () => speakText(item.translated, item.targetLang, 0.96));
    card.querySelector('.slow-btn').addEventListener('click', () => speakText(item.translated, item.targetLang, 0.7));

    const copyBtn = card.querySelector('.copy-btn');
    copyBtn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(item.translated);
        copyBtn.textContent = '✓ Copied';
        setTimeout(() => { copyBtn.textContent = '📋 Copy'; }, 1500);
      } catch {
        showError('Could not copy to clipboard.');
      }
    });

    card.querySelector('.save-btn').addEventListener('click', () => toggleFlashcard(item));
    dom.historyList.appendChild(card);
  });
  refreshIcons();
}

function loadFlashcards() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.flashcards);
    state.flashcards = raw ? JSON.parse(raw) : [];
  } catch {
    state.flashcards = [];
  }
}

function saveFlashcards() {
  try {
    localStorage.setItem(STORAGE_KEYS.flashcards, JSON.stringify(state.flashcards));
  } catch {
    // Ignore
  }
}

function toggleFlashcard(item) {
  const idx = state.flashcards.findIndex((f) => f.id === item.id);
  if (idx >= 0) {
    state.flashcards.splice(idx, 1);
  } else {
    state.flashcards.unshift(item);
  }
  saveFlashcards();
  renderHistory();
  renderFlashcards();
}

function renderFlashcards() {
  dom.flashcardCount.textContent = state.flashcards.length;
  if (state.flashcards.length === 0) {
    dom.flashcardsList.innerHTML =
      '<p class="empty-history">No flashcards saved yet. Click "☆ Save" on any translation in History.</p>';
    return;
  }

  dom.flashcardsList.innerHTML = '';
  state.flashcards.forEach((item) => {
    const card = document.createElement('div');
    card.className = 'flashcard-item';
    card.innerHTML = `
      <div>
        <div class="history-text">${escapeHtml(item.original)}</div>
        <div class="history-text history-translated flashcard-translation ${state.quizHideTranslations ? 'blurred' : ''}">
          ${escapeHtml(item.translated)}
        </div>
      </div>
      <div class="history-actions">
        <button class="action-btn fc-speak" type="button"><i data-lucide="volume-2" class="icon-xs"></i></button>
        <button class="action-btn fc-remove" type="button"><i data-lucide="x" class="icon-xs"></i></button>
      </div>
    `;

    card.addEventListener('click', (e) => {
      if (e.target.closest('button')) return;
      const transEl = card.querySelector('.flashcard-translation');
      transEl.classList.toggle('blurred');
    });

    card.querySelector('.fc-speak').addEventListener('click', () => speakText(item.translated, item.targetLang, 0.96));
    card.querySelector('.fc-remove').addEventListener('click', () => toggleFlashcard(item));
    dom.flashcardsList.appendChild(card);
  });
  refreshIcons();
}

/* ============================================================================
   8. PRONUNCIATION PRACTICE & PHRASEBOOK
   ============================================================================ */

async function loadPracticePhrase() {
  const allPhrases = Object.values(PHRASEBOOK).flat();
  const basePhrase = allPhrases[state.practiceIndex % allPhrases.length];

  dom.practiceTargetText.textContent = 'Loading...';
  dom.practiceNativeHint.textContent = basePhrase;
  dom.practiceResultBox.classList.add('hidden');

  try {
    const targetPhrase = state.targetLang === 'en'
      ? basePhrase
      : await translateText(basePhrase, 'en', state.targetLang);
    const nativeHint = state.sourceLang === 'en'
      ? basePhrase
      : await translateText(basePhrase, 'en', state.sourceLang);

    state.practiceTarget = targetPhrase;
    state.practiceHint = nativeHint;
    dom.practiceTargetText.textContent = targetPhrase;
    dom.practiceNativeHint.textContent = nativeHint;
  } catch {
    state.practiceTarget = basePhrase;
    dom.practiceTargetText.textContent = basePhrase;
  }
}

function runPronunciationCheck() {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition) {
    showError('Speech recognition is not supported in this browser.');
    return;
  }

  if (state.isListening) stopListening();

  const rec = new SpeechRecognition();
  rec.lang = LANGUAGES[state.targetLang].bcp47;
  rec.interimResults = false;
  rec.maxAlternatives = 1;

  dom.practiceSpeakBtn.textContent = '🎙️ Listening...';
  dom.practiceSpeakBtn.disabled = true;

  rec.onresult = (event) => {
    const spoken = event.results[0][0].transcript.trim();
    evaluatePronunciation(spoken, state.practiceTarget);
    recordPracticeActivity();
  };

  rec.onerror = (event) => {
    showError(`Practice mic error: ${event.error}`);
  };

  rec.onend = () => {
    dom.practiceSpeakBtn.textContent = '🎙️ Repeat Now';
    dom.practiceSpeakBtn.disabled = false;
  };

  rec.start();
}

function evaluatePronunciation(spoken, target) {
  const normalize = (s) => s.toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, '').trim().split(/\s+/).filter(Boolean);
  const targetWords = normalize(target);
  const spokenWords = normalize(spoken);

  let matched = 0;
  dom.practiceWordDiff.innerHTML = '';

  targetWords.forEach((word) => {
    const hit = spokenWords.includes(word);
    if (hit) matched += 1;
    const chip = document.createElement('span');
    chip.className = `word-chip ${hit ? 'match' : 'miss'}`;
    chip.textContent = word;
    dom.practiceWordDiff.appendChild(chip);
  });

  const score = targetWords.length ? Math.round((matched / targetWords.length) * 100) : 0;
  dom.practiceScore.textContent = `${score}%`;
  dom.practiceHeardText.textContent = spoken;
  dom.practiceResultBox.classList.remove('hidden');
}

function renderPhrasebook() {
  const category = dom.phraseCategorySelect.value;
  const phrases = PHRASEBOOK[category] || [];
  dom.phrasebookList.innerHTML = '';

  phrases.forEach((phrase) => {
    const row = document.createElement('div');
    row.className = 'phrase-item';
    row.innerHTML = `
      <div>
        <div class="history-text">${escapeHtml(phrase)}</div>
        <div class="history-text history-translated phrase-trans">Click Translate &amp; Speak →</div>
      </div>
      <div class="history-actions">
        <button class="action-btn phrase-go" type="button"><i data-lucide="volume-2" class="icon-xs"></i> Translate</button>
      </div>
    `;

    row.querySelector('.phrase-go').addEventListener('click', async () => {
      const transEl = row.querySelector('.phrase-trans');
      transEl.textContent = 'Translating...';
      try {
        const translated = await translateText(phrase, 'en', state.targetLang);
        transEl.textContent = translated;
        speakText(translated, state.targetLang, 0.96);
        recordPracticeActivity();
      } catch (err) {
        transEl.textContent = 'Error translating.';
        showError(err.message);
      }
    });

    dom.phrasebookList.appendChild(row);
  });
  refreshIcons();
}

/* ============================================================================
   9. EVENT BINDINGS & HELPERS
   ============================================================================ */

function bindEvents() {
  dom.tabBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetTab = btn.dataset.tab;
      dom.tabBtns.forEach((b) => b.classList.toggle('active', b === btn));
      dom.tabPanels.forEach((p) => p.classList.toggle('hidden', p.id !== `tab-${targetTab}`));
    });
  });

  dom.micBtn.addEventListener('click', () => {
    if (state.isListening) stopListening();
    else startListening();
  });

  dom.swapLangBtn.addEventListener('click', () => {
    const prevSource = state.sourceLang;
    state.sourceLang = state.targetLang;
    state.targetLang = prevSource;
    dom.sourceLangSelect.value = state.sourceLang;
    dom.targetLangSelect.value = state.targetLang;
    updateLanguageBadges();
    loadPracticePhrase();
    if (state.isListening && state.recognition) state.recognition.stop();
    updateMicUI();
  });

  dom.sourceLangSelect.addEventListener('change', (e) => {
    state.sourceLang = e.target.value;
    updateLanguageBadges();
    loadPracticePhrase();
    if (state.isListening && state.recognition) state.recognition.stop();
    updateMicUI();
  });

  dom.targetLangSelect.addEventListener('change', (e) => {
    state.targetLang = e.target.value;
    updateLanguageBadges();
    loadPracticePhrase();
  });

  dom.manualForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = dom.manualInput.value.trim();
    if (!text) return;
    dom.interimText.textContent = text;
    dom.interimText.classList.remove('placeholder');
    dom.manualInput.value = '';
    handleFinalSentence(text);
  });

  dom.clearHistoryBtn.addEventListener('click', () => {
    state.history = [];
    saveHistory();
    renderHistory();
  });

  dom.exportHistoryBtn.addEventListener('click', () => {
    if (state.history.length === 0) return;
    const lines = state.history.map((h) => `[${h.sourceLang} -> ${h.targetLang}] ${h.original}  =>  ${h.translated}`);
    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `voxlearn-history-${new Date().toISOString().slice(0, 10)}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  });

  dom.themeToggleBtn.addEventListener('click', () => {
    const current = document.documentElement.getAttribute('data-theme') || 'dark';
    const next = current === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem('voxlearn_theme', next);
    const iconEl = document.getElementById('themeIcon');
    if (iconEl) iconEl.setAttribute('data-lucide', next === 'dark' ? 'sun' : 'moon');
    refreshIcons();
  });

  dom.helpBtn.addEventListener('click', () => {
    dom.helpModal.classList.remove('hidden');
    refreshIcons();
  });

  dom.closeHelpBtn.addEventListener('click', () => {
    dom.helpModal.classList.add('hidden');
  });

  dom.helpModal.addEventListener('click', (e) => {
    if (e.target === dom.helpModal) dom.helpModal.classList.add('hidden');
  });

  document.addEventListener('keydown', (e) => {
    if (e.ctrlKey && e.key.toLowerCase() === 'm') {
      e.preventDefault();
      if (state.isListening) stopListening();
      else startListening();
    }
  });

  dom.practiceListenBtn.addEventListener('click', () => speakText(state.practiceTarget, state.targetLang, 0.96));
  dom.practiceSlowBtn.addEventListener('click', () => speakText(state.practiceTarget, state.targetLang, 0.7));
  dom.practiceSpeakBtn.addEventListener('click', runPronunciationCheck);
  dom.nextPracticeBtn.addEventListener('click', () => {
    state.practiceIndex += 1;
    loadPracticePhrase();
  });

  dom.phraseCategorySelect.addEventListener('change', renderPhrasebook);

  dom.quizModeBtn.addEventListener('click', () => {
    state.quizHideTranslations = !state.quizHideTranslations;
    dom.quizModeBtn.textContent = state.quizHideTranslations ? 'Show Translations' : 'Hide Translations';
    renderFlashcards();
  });

  dom.dismissErrorBtn.addEventListener('click', hideError);

  if ('speechSynthesis' in window) {
    window.speechSynthesis.getVoices();
  }
}

function showError(msg) {
  dom.errorMessage.textContent = msg;
  dom.errorBanner.classList.remove('hidden');
}

function hideError() {
  dom.errorBanner.classList.add('hidden');
  dom.errorMessage.textContent = '';
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

document.addEventListener('DOMContentLoaded', init);
