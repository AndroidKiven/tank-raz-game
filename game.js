// 《钢铁坦克大作战 · RAZ Level A 93关开口冲锋》核心逻辑

(function () {
  'use strict';

  const SAVE_KEY = 'tank_raz_a_save_v1';

  const DEFAULT_SAVE = {
    clearedIds: [],
    gears: 0,
    equippedTank: 'morgan',
    equippedPaint: 'classic',
    equippedAmmo: 'plasma',
    unlockedTanks: ['morgan'],
    unlockedPaints: ['classic'],
    unlockedAmmos: ['plasma'],
    settings: {
      rate: 0.88,
      micMode: 'speech',     // 'speech' | 'mic' | 'tap'
      sensitivity: 'medium', // 'low' | 'medium' | 'high'
      autoListen: true
    }
  };

  let state = loadSave();
  let currentGarageTab = 'tanks';
  let currentZoneId = null;

  // 战斗运行时状态
  const battle = {
    active: false,
    book: null,
    bossKey: 'dozra',
    sentenceIndex: 0,
    phase: 'idle', // 'leading' | 'ready' | 'listening' | 'firing' | 'victory'
    charge: 0,
    rafId: null,
    tapTimerId: null,
    leadTimerIds: [],
    micStream: null,
    audioCtx: null,
    analyser: null,
    micAvailable: null, // null=未探测, true=可用, false=不可用
    recognition: null,
    speechSupported: !!(window.SpeechRecognition || window.webkitSpeechRecognition),
    matchedWordSet: new Set()
  };

  // ==================== 存档管理 ====================
  function loadSave() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return structuredClone(DEFAULT_SAVE);
      const parsed = JSON.parse(raw);
      return {
        ...structuredClone(DEFAULT_SAVE),
        ...parsed,
        settings: { ...DEFAULT_SAVE.settings, ...(parsed.settings || {}) }
      };
    } catch {
      return structuredClone(DEFAULT_SAVE);
    }
  }

  function persistSave() {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(state));
    } catch (e) {
      console.warn('存档失败:', e);
    }
  }

  // ==================== Web Audio 卡通音效合成 ====================
  const SoundFX = {
    ctx: null,
    ensure() {
      if (!this.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (AC) this.ctx = new AC();
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    },
    playClick() {
      const ctx = this.ensure();
      if (!ctx) return;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(560, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(840, ctx.currentTime + 0.06);
      gain.gain.setValueAtTime(0.12, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.07);
      osc.connect(gain).connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.07);
    },
    playLock() {
      const ctx = this.ensure();
      if (!ctx) return;
      [660, 990].forEach((freq, idx) => {
        const t = ctx.currentTime + idx * 0.08;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(0.18, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.1);
        osc.connect(gain).connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.1);
      });
    },
    playCannon(isFinal = false) {
      const ctx = this.ensure();
      if (!ctx) return;
      const now = ctx.currentTime;
      // 低频炮击轰鸣
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(isFinal ? 210 : 165, now);
      osc.frequency.exponentialRampToValueAtTime(34, now + (isFinal ? 0.45 : 0.28));
      gain.gain.setValueAtTime(isFinal ? 0.34 : 0.25, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + (isFinal ? 0.48 : 0.3));
      osc.connect(gain).connect(ctx.destination);
      osc.start(now);
      osc.stop(now + (isFinal ? 0.48 : 0.3));

      // 爆裂白噪音
      const bufSize = Math.floor(ctx.sampleRate * (isFinal ? 0.35 : 0.2));
      const buffer = ctx.createBuffer(1, bufSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bufSize, 1.5);
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(isFinal ? 1400 : 950, now);
      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(0.24, now);
      nGain.gain.exponentialRampToValueAtTime(0.001, now + (isFinal ? 0.35 : 0.2));
      noise.connect(filter).connect(nGain).connect(ctx.destination);
      noise.start(now);
    },
    playShieldBreak() {
      const ctx = this.ensure();
      if (!ctx) return;
      const now = ctx.currentTime;
      [880, 1174, 1568].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + i * 0.04);
        gain.gain.setValueAtTime(0.14, now + i * 0.04);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.04 + 0.16);
        osc.connect(gain).connect(ctx.destination);
        osc.start(now + i * 0.04);
        osc.stop(now + i * 0.04 + 0.16);
      });
    },
    playVictory() {
      const ctx = this.ensure();
      if (!ctx) return;
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((freq, idx) => {
        const t = ctx.currentTime + idx * 0.12;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(0.2, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
        osc.connect(gain).connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.3);
      });
    }
  };

  // ==================== iPad / iOS 音频与语音首次触控解锁 ====================
  let iosAudioUnlocked = false;
  function unlockIOSAudioOnce() {
    if (iosAudioUnlocked) return;
    iosAudioUnlocked = true;
    SoundFX.ensure();
    if ('speechSynthesis' in window) {
      try {
        const silent = new SpeechSynthesisUtterance('');
        silent.volume = 0;
        window.speechSynthesis.speak(silent);
      } catch {}
    }
  }
  window.addEventListener('touchstart', unlockIOSAudioOnce, { once: true, passive: true });
  window.addEventListener('pointerdown', unlockIOSAudioOnce, { once: true, passive: true });

  // ==================== 英文语音领读 (TTS) ====================
  let preferredVoice = null;
  function pickVoice() {
    if (!('speechSynthesis' in window)) return null;
    const voices = window.speechSynthesis.getVoices() || [];
    const enVoices = voices.filter(v => v.lang && v.lang.toLowerCase().startsWith('en'));
    // 安卓平板优先选用本地离线语音（localService=true），确保 utterance.rate 语速调节 100% 生效
    const localEn = enVoices.filter(v => v.localService);
    const pool = localEn.length > 0 ? localEn : enVoices;
    const preferNames = ['Samantha', 'Google US English', 'Karen', 'Alex', 'Victoria', 'Daniel', 'en-us'];
    for (const name of preferNames) {
      const v = pool.find(item => item.name.toLowerCase().includes(name.toLowerCase()));
      if (v) return v;
    }
    return pool.find(v => v.lang.toLowerCase() === 'en-us') || pool[0] || null;
  }
  if ('speechSynthesis' in window) {
    window.speechSynthesis.onvoiceschanged = () => { preferredVoice = pickVoice(); };
    preferredVoice = pickVoice();
  }

  function stopTTS() {
    battle.leadTimerIds.forEach(id => clearTimeout(id));
    battle.leadTimerIds = [];
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    document.querySelectorAll('.word-chip.word-active').forEach(el => el.classList.remove('word-active'));
  }

  function speakSingleWord(word) {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const cleanWord = word.replace(/[^a-zA-Z0-9'-]/g, '');
    setTimeout(() => {
      const u = new SpeechSynthesisUtterance(cleanWord);
      u.lang = 'en-US';
      if (!preferredVoice) preferredVoice = pickVoice();
      if (preferredVoice) u.voice = preferredVoice;
      u.rate = Math.max(0.4, Math.min(1.5, state.settings.rate));
      window.speechSynthesis.speak(u);
    }, 45);
  }

  function speakSentenceWithHighlight(sentence, onDone) {
    stopTTS();
    const chips = Array.from(document.querySelectorAll('#sentence-words .word-chip'));
    const words = sentence.split(/\s+/);

    // 计时器兜底逐词高亮（兼容所有浏览器）
    const msPerWord = Math.round(420 / state.settings.rate);
    words.forEach((_, idx) => {
      const tId = setTimeout(() => {
        chips.forEach(c => c.classList.remove('word-active'));
        if (chips[idx]) chips[idx].classList.add('word-active');
      }, idx * msPerWord);
      battle.leadTimerIds.push(tId);
    });

    const finishOnce = (() => {
      let called = false;
      return () => {
        if (called) return;
        called = true;
        chips.forEach(c => c.classList.remove('word-active'));
        if (onDone) onDone();
      };
    })();

    if (!('speechSynthesis' in window)) {
      const endId = setTimeout(finishOnce, words.length * msPerWord + 260);
      battle.leadTimerIds.push(endId);
      return;
    }

    const speakDelayId = setTimeout(() => {
      const u = new SpeechSynthesisUtterance(sentence);
      u.lang = 'en-US';
      if (!preferredVoice) preferredVoice = pickVoice();
      if (preferredVoice) u.voice = preferredVoice;
      u.rate = Math.max(0.4, Math.min(1.5, state.settings.rate));

      u.onend = () => {
        const endId = setTimeout(finishOnce, 220);
        battle.leadTimerIds.push(endId);
      };
      u.onerror = () => {
        const endId = setTimeout(finishOnce, 300);
        battle.leadTimerIds.push(endId);
      };

      window.speechSynthesis.speak(u);
    }, 45);
    battle.leadTimerIds.push(speakDelayId);

    // 超时保险，防止个别浏览器 onend 未触发
    const safetyId = setTimeout(finishOnce, Math.max(2400, words.length * msPerWord + 1400));
    battle.leadTimerIds.push(safetyId);
  }

  // ==================== 界面切换与 HUD ====================
  function showScreen(screenId) {
    stopListening();
    stopTTS();
    battle.active = (screenId === 'screen-battle');
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    document.getElementById(screenId).classList.add('active');
    updateHUD();
  }

  function updateHUD() {
    const cleared = state.clearedIds.length;
    document.getElementById('hud-cleared').textContent = `${cleared} / ${window.RAZ_BOOKS.length}`;
    document.getElementById('hud-gears').textContent = state.gears;
    const garageGears = document.getElementById('garage-gears');
    if (garageGears) garageGears.textContent = state.gears;
  }

  function getNextUnfinishedBook() {
    return window.RAZ_BOOKS.find(b => !state.clearedIds.includes(b.id)) || window.RAZ_BOOKS[0];
  }

  function getBossForBook(book) {
    if (book.num === 92) return 'dozra_king';
    if (book.num % 5 === 0) return 'dozra';
    const zone = window.RAZ_ZONES.find(z => z.bookIds.includes(book.id));
    return zone ? zone.boss : 'dozra';
  }

  // ==================== 首页渲染 ====================
  function renderHome() {
    updateHUD();
    const tank = window.HERO_TANKS.find(t => t.id === state.equippedTank) || window.HERO_TANKS[0];
    document.getElementById('banner-tank-svg').innerHTML = window.renderHeroTankSVG(tank.id, state.equippedPaint);
    document.getElementById('banner-tank-name').textContent = `当前出战：${tank.name} (${tank.enName})`;

    const nextLocked = window.HERO_TANKS.find(t => !state.unlockedTanks.includes(t.id));
    const hintEl = document.getElementById('banner-unlock-hint');
    if (nextLocked) {
      const remain = Math.max(0, nextLocked.unlockLevels - state.clearedIds.length);
      hintEl.textContent = remain > 0
        ? `再打通 ${remain} 关（或攒够 ${nextLocked.unlockGears} 齿轮），即可解锁【${nextLocked.name}】！`
        : `【${nextLocked.name}】已满足条件，快去车库领取！`;
    } else {
      hintEl.textContent = '太棒了！所有英雄坦克已全部解锁，继续向 93 关大满贯冲锋！';
    }

    const nextBook = getNextUnfinishedBook();
    document.getElementById('quick-play-label').textContent = `${nextBook.id} - ${nextBook.title}`;

    renderZones();
    renderAllBooks(document.getElementById('book-search-input').value || '');
  }

  function renderZones() {
    const grid = document.getElementById('zones-grid');
    grid.innerHTML = '';
    window.RAZ_ZONES.forEach(zone => {
      const doneCount = zone.bookIds.filter(id => state.clearedIds.includes(id)).length;
      const total = zone.bookIds.length;
      const pct = Math.round((doneCount / total) * 100);
      const boss = window.BOSS_TANKS[zone.boss] || window.BOSS_TANKS.dozra;

      const card = document.createElement('div');
      card.className = 'zone-card';
      card.style.borderLeftColor = zone.color;
      card.innerHTML = `
        <div class="zone-card-top">
          <div class="zone-title"><span>${zone.icon}</span><span>${zone.name}</span></div>
          <span class="zone-progress-pill ${doneCount === total ? 'done' : ''}">${doneCount} / ${total} 关</span>
        </div>
        <div class="zone-pattern">${zone.patternHint}</div>
        <div class="zone-pattern">守关 Boss：${boss.name}</div>
        <div class="zone-bar">
          <div class="zone-bar-fill" style="width:${pct}%; background:${zone.color};"></div>
        </div>
      `;
      card.addEventListener('click', () => {
        SoundFX.playClick();
        openZoneDetail(zone.id);
      });
      grid.appendChild(card);
    });

    if (currentZoneId) {
      openZoneDetail(currentZoneId);
    }
  }

  function openZoneDetail(zoneId) {
    currentZoneId = zoneId;
    const zone = window.RAZ_ZONES.find(z => z.id === zoneId);
    if (!zone) return;
    document.getElementById('zones-grid').classList.add('hidden');
    const panel = document.getElementById('zone-detail-panel');
    panel.classList.remove('hidden');
    document.getElementById('zone-detail-title').textContent = `${zone.icon} ${zone.name}`;
    document.getElementById('zone-detail-hint').textContent = `核心句型：${zone.patternHint}（共 ${zone.bookIds.length} 本绘本）`;

    const grid = document.getElementById('zone-books-grid');
    grid.innerHTML = '';
    zone.bookIds.forEach(id => {
      const book = window.RAZ_BOOKS.find(b => b.id === id);
      if (book) grid.appendChild(createBookCard(book));
    });
  }

  function createBookCard(book) {
    const isCleared = state.clearedIds.includes(book.id);
    const card = document.createElement('div');
    card.className = `book-card ${isCleared ? 'cleared' : ''}`;
    card.innerHTML = `
      <div class="book-card-head">
        <span class="book-num">#${book.id}</span>
        <span>${isCleared ? '⭐⭐⭐' : '⚔️ 7句'}</span>
      </div>
      <div class="book-title">${book.title}</div>
      <div class="book-pattern">${book.pattern}</div>
    `;
    card.addEventListener('click', () => {
      SoundFX.playClick();
      startBattle(book.id);
    });
    return card;
  }

  function renderAllBooks(keyword) {
    const grid = document.getElementById('all-books-grid');
    grid.innerHTML = '';
    const q = keyword.trim().toLowerCase();
    window.RAZ_BOOKS.forEach(book => {
      if (q && !book.id.includes(q) && !book.title.toLowerCase().includes(q) && !book.pattern.toLowerCase().includes(q)) {
        return;
      }
      grid.appendChild(createBookCard(book));
    });
  }

  // ==================== 战斗核心逻辑 ====================
  function initRadarBars() {
    const wrap = document.getElementById('radar-bars');
    wrap.innerHTML = '';
    for (let i = 0; i < 16; i++) {
      const bar = document.createElement('div');
      bar.className = 'radar-bar';
      wrap.appendChild(bar);
    }
  }

  function startBattle(bookId) {
    const book = window.RAZ_BOOKS.find(b => b.id === bookId);
    if (!book) return;

    battle.book = book;
    battle.bossKey = getBossForBook(book);
    battle.sentenceIndex = 0;
    battle.charge = 0;

    showScreen('screen-battle');
    document.getElementById('modal-victory').classList.add('hidden');

    const hero = window.HERO_TANKS.find(t => t.id === state.equippedTank) || window.HERO_TANKS[0];
    const boss = window.BOSS_TANKS[battle.bossKey] || window.BOSS_TANKS.dozra;

    document.getElementById('battle-book-title').textContent = `${book.id} - ${book.title}`;
    document.getElementById('battle-sight-words').textContent = `高频词：${book.sightWordsLabel}`;
    document.getElementById('battle-hero-name').textContent = hero.name;
    document.getElementById('battle-boss-name').textContent = boss.name;

    document.getElementById('hero-tank-slot').innerHTML = window.renderHeroTankSVG(hero.id, state.equippedPaint);
    const bossWrap = document.getElementById('boss-tank-wrap');
    bossWrap.classList.remove('defeated', 'hit');
    document.getElementById('boss-tank-slot').innerHTML = window.renderBossTankSVG(battle.bossKey, 'idle');

    renderBossShields();
    loadSentenceStep();
  }

  function renderBossShields() {
    const total = battle.book.sentences.length;
    const remaining = Math.max(0, total - battle.sentenceIndex);
    document.getElementById('boss-hp-text').textContent = `${remaining} / ${total}`;
    const wrap = document.getElementById('boss-shields');
    wrap.innerHTML = '';
    for (let i = 0; i < total; i++) {
      const pip = document.createElement('div');
      pip.className = `shield-pip ${i >= remaining ? 'broken' : ''}`;
      wrap.appendChild(pip);
    }
  }

  function loadSentenceStep() {
    stopListening();
    stopTTS();
    const total = battle.book.sentences.length;
    const idx = battle.sentenceIndex;
    const sentence = battle.book.sentences[idx];
    const isFinal = idx === total - 1;

    document.getElementById('battle-step-pill').textContent = isFinal
      ? `⚡ 第 ${idx + 1} / ${total} 句 · 终极大招！`
      : `第 ${idx + 1} / ${total} 句`;

    const card = document.getElementById('sentence-card');
    card.classList.toggle('final-shot', isFinal);

    // 渲染可点读单词（高亮高频词）
    const wordsEl = document.getElementById('sentence-words');
    wordsEl.innerHTML = '';
    const sightSet = new Set(battle.book.sightWords.map(w => w.toLowerCase()));
    sentence.split(/\s+/).forEach(word => {
      const clean = word.toLowerCase().replace(/[^a-z0-9'-]/g, '');
      const span = document.createElement('span');
      span.className = `word-chip ${sightSet.has(clean) ? 'sight-word' : ''}`;
      span.textContent = word;
      span.addEventListener('click', () => {
        span.classList.add('word-active');
        speakSingleWord(word);
        setTimeout(() => span.classList.remove('word-active'), 420);
      });
      wordsEl.appendChild(span);
    });

    // 重置雷达条与已匹配单词
    battle.matchedWordSet = new Set();
    setChargeUI(0);
    document.getElementById('radar-panel').classList.remove('locked');
    document.getElementById('hero-charge-aura').classList.remove('active');
    const heardBox = document.getElementById('radar-heard-box');
    if (heardBox) heardBox.classList.add('hidden');

    // 进入第一步：系统先领读
    beginLeadReading();
  }

  function beginLeadReading() {
    battle.phase = 'leading';
    const btnSpeak = document.getElementById('btn-speak');
    btnSpeak.disabled = true;
    btnSpeak.classList.remove('listening');
    document.getElementById('btn-speak-label').textContent = '先听坦克领读...';
    document.getElementById('radar-status-text').textContent = '🔊 第一步：竖起耳朵听领读！';

    const sentence = battle.book.sentences[battle.sentenceIndex];
    speakSentenceWithHighlight(sentence, () => {
      if (!battle.active || battle.phase !== 'leading') return;
      enterSpeakReady();
    });
  }

  function enterSpeakReady() {
    battle.phase = 'ready';
    const btnSpeak = document.getElementById('btn-speak');
    btnSpeak.disabled = false;

    const mode = state.settings.micMode;
    const canSpeech = mode === 'speech' && battle.speechSupported;
    const canMic = mode === 'mic' && battle.micAvailable !== false;

    document.getElementById('radar-mode-badge').textContent = canSpeech
      ? '🎯 英文发音检测'
      : canMic
      ? '🎤 真麦克风声控'
      : '⚡ 极简声波充能';

    if ((canSpeech || canMic) && state.settings.autoListen) {
      // 300ms 延迟避免录到扬声器尾音
      setTimeout(() => {
        if (battle.active && battle.phase === 'ready') {
          startListening();
        }
      }, 300);
    } else {
      document.getElementById('radar-status-text').textContent = '🎤 第二步：点下面大按钮，大声跟读开炮！';
      document.getElementById('btn-speak-label').textContent = '大声读出来 · 充能开炮！';
    }
  }

  // ==================== 4 岁半儿童高容错英文比对算法 ====================
  const NUM_WORD_MAP = {
    '0': 'zero', '1': 'one', '2': 'two', '3': 'three', '4': 'four',
    '5': 'five', '6': 'six', '7': 'seven', '8': 'eight', '9': 'nine', '10': 'ten'
  };

  // 常见 4 岁半幼儿发音 & 语音识别近音容错词表
  const PHONETIC_GROUPS = [
    ['a', 'an', 'uh', 'the', 'and'],
    ['i', 'eye', 'hi', 'aye', 'my'],
    ['see', 'sees', 'sea', 'she', 'c', 'seat', 'say'],
    ['fred', 'red', 'friend', 'bread', 'brad', 'fed', 'frank'],
    ['two', 'to', 'too', 'do', '2'],
    ['four', 'for', '4', 'floor'],
    ['one', 'won', 'want', 'run', '1'],
    ['three', 'tree', 'free', '3'],
    ['sun', 'son', 'some', 'fun'],
    ['red', 'read', 'bed', 'head'],
    ['blue', 'blew', 'flu', 'boo'],
    ['pear', 'pair', 'bear', 'hair', 'care'],
    ['hear', 'here', 'ear', 'near'],
    ['write', 'right', 'ride', 'white', 'light'],
    ['bee', 'bees', 'be', 'pea', 'peas', 'me'],
    ['this', 'these', 'is', 'dis', 'his', 'yes'],
    ['the', 'da', 'de', 'that', 'they', 'a'],
    ['there', 'their', 'they', 'where'],
    ['you', 'u', 'your', 'use'],
    ['are', 'r', 'our', 'or'],
    ['carlos', 'carlo', 'car', 'colors', 'color', 'kyle'],
    ['maria', 'mariah', 'marina', 'mia'],
    ['raccoon', 'lagoon', 'cocoon', 'cartoon', 'cool'],
    ['cat', 'cats', 'cut', 'cap', 'hat', 'kit'],
    ['dog', 'dogs', 'dock', 'log', 'dark', 'doll'],
    ['duck', 'ducks', 'dark', 'luck', 'truck', 'dog'],
    ['pig', 'pigs', 'big', 'pick', 'pink'],
    ['cow', 'cows', 'car', 'how', 'out'],
    ['bird', 'birds', 'bed', 'but', 'boat', 'bear'],
    ['sheep', 'ship', 'sleep', 'cheap', 'sheet'],
    ['sleep', 'sleeps', 'sleepy', 'sheep', 'slip'],
    ['swim', 'swims', 'swing', 'sweet'],
    ['hop', 'hops', 'hot', 'pop', 'top', 'up'],
    ['hat', 'hats', 'at', 'hot', 'cat', 'pat'],
    ['cup', 'cups', 'up', 'cap', 'cut', 'come'],
    ['ball', 'balls', 'bowl', 'boy', 'all', 'fall'],
    ['book', 'books', 'look', 'cook', 'good'],
    ['boat', 'boot', 'coat', 'both', 'goat'],
    ['coat', 'cold', 'boat', 'goat'],
    ['clean', 'green', 'queen', 'cream'],
    ['nice', 'ice', 'mice', 'night', 'rice'],
    ['safe', 'save', 'say', 'same'],
    ['wet', 'red', 'let', 'get', 'pet'],
    ['soft', 'salt', 'off', 'so'],
    ['sour', 'flower', 'power', 'hour', 'our'],
    ['hid', 'hit', 'head', 'it', 'kid', 'did'],
    ['who', 'how', 'hoo', 'do'],
    ['not', 'no', 'knot', 'hot', 'lot'],
    ['mad', 'bad', 'mat', 'dad', 'sad'],
    ['sad', 'said', 'sat', 'bad', 'dad'],
    ['kick', 'kicks', 'kid', 'quick', 'cake'],
    ['win', 'wind', 'when', 'in', 'one'],
    ['has', 'have', 'as', 'is', 'had'],
    ['in', 'on', 'an', 'and', 'it'],
    ['make', 'makes', 'bake', 'take', 'cake'],
    ['fish', 'dish', 'wish', 'finish'],
    ['frog', 'frogs', 'fog', 'log', 'dog'],
    ['bug', 'bugs', 'bag', 'big', 'hug'],
    ['hug', 'bug', 'rug', 'mug'],
    ['pea', 'peas', 'bee', 'bees', 'pee'],
    ['corn', 'horn', 'car', 'born'],
    ['kite', 'cat', 'night', 'light', 'kind'],
    ['skate', 'cake', 'gate', 'great']
  ];

  const FILLER_WORDS = new Set(['a', 'an', 'the', 'to', 'is', 'are', 'in', 'on', 'at', 'so']);

  function normalizeTokens(str) {
    return String(str || '')
      .toLowerCase()
      .replace(/[^a-z0-9\s']/g, ' ')
      .split(/\s+/)
      .filter(Boolean)
      .map(t => NUM_WORD_MAP[t] || t);
  }

  function stemSimple(w) {
    if (w.length <= 3) return w;
    if (w.endsWith('ies')) return w.slice(0, -3) + 'y';
    if (w.endsWith('es') && w.length > 4) return w.slice(0, -2);
    if (w.endsWith('s') && !w.endsWith('ss')) return w.slice(0, -1);
    if (w.endsWith('ing') && w.length > 5) return w.slice(0, -3);
    return w;
  }

  function levenshtein(a, b) {
    if (a === b) return 0;
    const m = a.length, n = b.length;
    if (m === 0) return n;
    if (n === 0) return m;
    const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
    for (let i = 0; i <= m; i++) dp[i][0] = i;
    for (let j = 0; j <= n; j++) dp[0][j] = j;
    for (let i = 1; i <= m; i++) {
      for (let j = 1; j <= n; j++) {
        const cost = a[i - 1] === b[j - 1] ? 0 : 1;
        dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
      }
    }
    return dp[m][n];
  }

  function isChildWordMatch(expected, spoken) {
    if (!expected || !spoken) return false;
    if (expected === spoken) return true;
    const se = stemSimple(expected);
    const ss = stemSimple(spoken);
    if (se === ss) return true;

    // 近音/童音词表容错
    for (const group of PHONETIC_GROUPS) {
      if ((group.includes(expected) || group.includes(se)) && (group.includes(spoken) || group.includes(ss))) {
        return true;
      }
    }

    // 包含关系（如识别成连读词或多了前后缀）
    if (se.length >= 4 && (ss.includes(se) || se.includes(ss))) return true;

    // 宽松编辑距离容错
    const dist = levenshtein(se, ss);
    if (se.length >= 3 && dist <= 1) return true;
    if (se.length >= 5 && dist <= 2) return true;
    if (se.length >= 4 && se[0] === ss[0] && dist <= 2) return true;

    return false;
  }

  function evaluateSpokenTranscripts(sentence, transcripts) {
    const targetWords = normalizeTokens(sentence);
    const allSpokenTokens = new Set();
    transcripts.forEach(t => {
      normalizeTokens(t).forEach(tok => allSpokenTokens.add(tok));
    });
    const spokenArr = Array.from(allSpokenTokens);

    // 累积命中本句的各个单词索引
    targetWords.forEach((tw, idx) => {
      if (battle.matchedWordSet.has(idx)) return;
      if (spokenArr.some(sw => isChildWordMatch(tw, sw))) {
        battle.matchedWordSet.add(idx);
      }
    });

    // 同步点亮屏幕上的绿色单词
    const chips = document.querySelectorAll('#sentence-words .word-chip');
    chips.forEach((chip, idx) => {
      if (battle.matchedWordSet.has(idx)) {
        chip.classList.add('word-matched');
      }
    });

    const total = targetWords.length;
    const matched = battle.matchedWordSet.size;
    const ratio = total > 0 ? matched / total : 1;

    // 统计实词（去掉 a/the/is 等容易被吞掉的小词）命中率
    const contentIndices = targetWords
      .map((w, i) => (FILLER_WORDS.has(w) ? -1 : i))
      .filter(i => i >= 0);
    const contentMatched = contentIndices.filter(i => battle.matchedWordSet.has(i)).length;
    const contentRatio = contentIndices.length > 0 ? contentMatched / contentIndices.length : ratio;

    // 4 岁半儿童友好通过门槛：
    // - 整句命中 >= 55%，或实词命中 >= 60%（3词以内短句命中 >= 2 词即可）
    const passed = total <= 3
      ? matched >= Math.max(1, total - 1)
      : (ratio >= 0.55 || contentRatio >= 0.6);

    const visualPct = passed ? 100 : Math.min(95, Math.round(Math.max(ratio, contentRatio) * 100));
    return { passed, visualPct, matched, total };
  }

  // ==================== 声控雷达 & 真英文发音检测 ====================
  async function ensureMicrophone() {
    if (battle.analyser) return true;
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      battle.micAvailable = false;
      return false;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
      const AC = window.AudioContext || window.webkitAudioContext;
      const ctx = new AC();
      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      analyser.smoothingTimeConstant = 0.72;
      source.connect(analyser);

      battle.micStream = stream;
      battle.audioCtx = ctx;
      battle.analyser = analyser;
      battle.micAvailable = true;
      return true;
    } catch (err) {
      console.warn('麦克风未授权或不可用，自动切换为极简声波充能模式:', err);
      battle.micAvailable = false;
      return false;
    }
  }

  async function startListening() {
    if (battle.phase === 'firing' || battle.phase === 'victory') return;
    stopListening();
    battle.phase = 'listening';

    const btnSpeak = document.getElementById('btn-speak');
    btnSpeak.disabled = false;
    btnSpeak.classList.add('listening');
    document.getElementById('hero-charge-aura').classList.add('active');

    const mode = state.settings.micMode;
    const isSecure = window.isSecureContext || location.hostname === 'localhost' || location.hostname === '127.0.0.1';

    // 模式 1：免费真英文发音检测（高容错逐词变绿）
    if (mode === 'speech' && battle.speechSupported && isSecure) {
      startSpeechRecognitionMode();
      return;
    }

    // 如果在 iPad 局域网普通 HTTP 下打开，给出温和提示并自动无缝用极简充能模式
    if ((mode === 'speech' || mode === 'mic') && !isSecure) {
      const heardBox = document.getElementById('radar-heard-box');
      const heardText = document.getElementById('radar-heard-text');
      if (heardBox && heardText) {
        heardBox.classList.remove('hidden');
        heardText.textContent = '💡 iPad 普通 HTTP 暂不支持开麦，已自动切为声波充能（点击绿色大按钮即可跟读开炮）';
      }
    }

    // 模式 2：纯本地麦克风音量声控
    if ((mode === 'mic' || mode === 'speech') && battle.micAvailable !== false && isSecure) {
      battle.charge = 0;
      setChargeUI(0);
      const ok = await ensureMicrophone();
      if (ok && battle.active && battle.phase === 'listening') {
        document.getElementById('radar-mode-badge').textContent = '🎤 真麦克风声控中';
        document.getElementById('radar-status-text').textContent = '🎤 轮到你啦！大声把句子读出来！';
        document.getElementById('btn-speak-label').textContent = '正在听你读...（大声读就能开炮！）';
        runMicLoop();
        return;
      }
    }

    // 模式 3：无麦极简声波充能（约 2 秒自动充满）
    battle.charge = 0;
    setChargeUI(0);
    document.getElementById('radar-mode-badge').textContent = '⚡ 极简声波充能';
    document.getElementById('radar-status-text').textContent = '🎤 大声跟着读！能量正在飙升！';
    document.getElementById('btn-speak-label').textContent = '声波充能中...大声读出来！';
    runTapChargeLoop();
  }

  function startSpeechRecognitionMode() {
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    const rec = new SpeechRec();
    rec.lang = 'en-US';
    rec.interimResults = true;
    rec.continuous = false;
    rec.maxAlternatives = 3;

    battle.recognition = rec;
    const sentence = battle.book.sentences[battle.sentenceIndex];

    const heardBox = document.getElementById('radar-heard-box');
    const heardText = document.getElementById('radar-heard-text');
    heardBox.classList.remove('hidden');
    heardText.textContent = '正在竖起耳朵听英文...';

    document.getElementById('radar-mode-badge').textContent = '🎯 英文发音检测中';
    document.getElementById('radar-status-text').textContent = '🎯 请大声读出英文句子，读对的词会变绿！';
    document.getElementById('btn-speak-label').textContent = '正在识别英文...（大声读出来！）';

    // 启动轻快待机声波动画
    const bars = Array.from(document.querySelectorAll('#radar-bars .radar-bar'));
    const animateWave = (now) => {
      if (!battle.active || battle.phase !== 'listening' || battle.recognition !== rec) return;
      bars.forEach((bar, i) => {
        const wave = Math.sin(now / 120 + i * 0.65) * 0.5 + 0.5;
        bar.style.height = `${Math.round(8 + wave * 20)}px`;
        bar.style.background = battle.charge > 0 ? '#4ADE80' : '#38BDF8';
      });
      battle.rafId = requestAnimationFrame(animateWave);
    };
    battle.rafId = requestAnimationFrame(animateWave);

    let hasPassed = false;
    let hadSpeechResult = false;

    rec.onresult = (event) => {
      if (!battle.active || battle.phase !== 'listening' || hasPassed) return;
      hadSpeechResult = true;
      const transcripts = [];
      let latestDisplay = '';
      for (let i = 0; i < event.results.length; i++) {
        const res = event.results[i];
        if (res[0] && res[0].transcript) {
          latestDisplay += res[0].transcript + ' ';
        }
        for (let a = 0; a < res.length; a++) {
          if (res[a] && res[a].transcript) transcripts.push(res[a].transcript);
        }
      }

      heardText.textContent = `"${latestDisplay.trim()}"`;

      const evalRes = evaluateSpokenTranscripts(sentence, transcripts);
      battle.charge = Math.max(battle.charge, evalRes.visualPct);
      setChargeUI(battle.charge);

      if (evalRes.passed) {
        hasPassed = true;
        try { rec.stop(); } catch {}
        triggerVoiceLockedFire();
      }
    };

    rec.onerror = (event) => {
      if (!battle.active || battle.phase !== 'listening' || hasPassed) return;
      const err = event.error;
      if (err === 'network' || err === 'service-not-allowed' || err === 'not-allowed') {
        // Chrome 无外网或未授权麦克风时自动温柔降级，绝不卡关！
        stopListening();
        heardText.textContent = err === 'network'
          ? '⚠️ 当前浏览器语音服务连不上，已切为本地声控（推荐 Safari / Edge）'
          : '⚠️ 未获取麦克风权限，已自动切为极简充能模式';
        battle.speechSupported = false;
        battle.phase = 'ready';
        startListening();
      } else if (err === 'no-speech') {
        document.getElementById('radar-status-text').textContent = '🎤 没听到声音，点大按钮再大声读一遍！';
        battle.phase = 'ready';
        document.getElementById('btn-speak').classList.remove('listening');
        document.getElementById('btn-speak-label').textContent = '再试一次 · 大声读出来！';
      }
    };

    rec.onend = () => {
      if (!battle.active || battle.phase !== 'listening' || hasPassed) return;
      stopListening();
      battle.phase = 'ready';
      const btnSpeak = document.getElementById('btn-speak');
      btnSpeak.classList.remove('listening');
      if (hadSpeechResult) {
        SoundFX.playClick();
        document.getElementById('radar-status-text').textContent = '🛡️ 差一点点就打中啦！再大声清楚读一遍！';
        document.getElementById('btn-speak-label').textContent = '再来一次 · 大声读出来！';
      } else {
        document.getElementById('radar-status-text').textContent = '🎤 点下面大按钮，大声读出来开炮！';
        document.getElementById('btn-speak-label').textContent = '大声读出来 · 充能开炮！';
      }
    };

    try {
      rec.start();
    } catch (e) {
      console.warn('SpeechRecognition 启动失败，降级:', e);
      battle.speechSupported = false;
      battle.phase = 'ready';
      startListening();
    }
  }

  function runMicLoop() {
    const data = new Uint8Array(battle.analyser.frequencyBinCount);
    const bars = Array.from(document.querySelectorAll('#radar-bars .radar-bar'));
    const thresholds = { low: 26, medium: 16, high: 9 };
    const threshold = thresholds[state.settings.sensitivity] || 16;

    const tick = () => {
      if (!battle.active || battle.phase !== 'listening') return;
      battle.analyser.getByteFrequencyData(data);

      // 计算平均音量（取人声频段）
      let sum = 0;
      const startBin = 2;
      const endBin = 42;
      for (let i = startBin; i < endBin; i++) sum += data[i];
      const avg = sum / (endBin - startBin);

      // 更新 16 根声波柱
      bars.forEach((bar, i) => {
        const val = data[startBin + i * 2] || 0;
        const h = Math.max(6, Math.min(36, Math.round((val / 160) * 36)));
        bar.style.height = `${h}px`;
        bar.style.background = avg > threshold ? '#4ADE80' : '#38BDF8';
      });

      // 只要孩子发声超过阈值，能量迅速上涨（约 1.1~1.5 秒满 100%）
      if (avg > threshold) {
        const boost = 1.45 + Math.min(2.2, (avg - threshold) / 14);
        battle.charge = Math.min(100, battle.charge + boost);
      } else {
        // 句中停顿不掉太快，保护 4 岁半孩子的断句节奏
        battle.charge = Math.max(0, battle.charge - 0.12);
      }

      setChargeUI(battle.charge);

      if (battle.charge >= 100) {
        triggerVoiceLockedFire();
        return;
      }
      battle.rafId = requestAnimationFrame(tick);
    };
    battle.rafId = requestAnimationFrame(tick);
  }

  function runTapChargeLoop() {
    const bars = Array.from(document.querySelectorAll('#radar-bars .radar-bar'));
    const start = performance.now();
    const duration = 2000;

    const tick = (now) => {
      if (!battle.active || battle.phase !== 'listening') return;
      const elapsed = now - start;
      battle.charge = Math.min(100, (elapsed / duration) * 100);
      setChargeUI(battle.charge);

      bars.forEach((bar, i) => {
        const wave = Math.sin(now / 90 + i * 0.7) * 0.5 + 0.5;
        const h = Math.round(10 + wave * 24);
        bar.style.height = `${h}px`;
        bar.style.background = '#4ADE80';
      });

      if (battle.charge >= 100) {
        triggerVoiceLockedFire();
        return;
      }
      battle.rafId = requestAnimationFrame(tick);
    };
    battle.rafId = requestAnimationFrame(tick);
  }

  function stopListening() {
    if (battle.recognition) {
      const r = battle.recognition;
      battle.recognition = null;
      try { r.onresult = null; r.onerror = null; r.onend = null; r.abort(); } catch {}
    }
    if (battle.rafId) {
      cancelAnimationFrame(battle.rafId);
      battle.rafId = null;
    }
    if (battle.tapTimerId) {
      clearTimeout(battle.tapTimerId);
      battle.tapTimerId = null;
    }
    document.querySelectorAll('#radar-bars .radar-bar').forEach(bar => {
      bar.style.height = '8px';
      bar.style.background = '#38BDF8';
    });
  }

  function setChargeUI(pct) {
    const val = Math.round(pct);
    document.getElementById('radar-progress-fill').style.width = `${val}%`;
    document.getElementById('radar-percent').textContent = `${val}%`;
  }

  // ==================== 锁定开炮与爆炸特效 ====================
  function triggerVoiceLockedFire() {
    stopListening();
    battle.phase = 'firing';
    setChargeUI(100);

    const isFinal = battle.sentenceIndex === battle.book.sentences.length - 1;
    const hero = window.HERO_TANKS.find(t => t.id === state.equippedTank) || window.HERO_TANKS[0];
    const ammo = window.AMMO_EFFECTS.find(a => a.id === state.equippedAmmo) || window.AMMO_EFFECTS[0];

    const panel = document.getElementById('radar-panel');
    panel.classList.add('locked');
    const btnSpeak = document.getElementById('btn-speak');
    btnSpeak.disabled = true;
    btnSpeak.classList.remove('listening');

    document.getElementById('radar-status-text').textContent = isFinal
      ? '🔥 VOICE LOCKED 100%! 终极超级主炮齐射！'
      : '✅ VOICE LOCKED 100%! PERFECT! 主炮发射！';
    document.getElementById('btn-speak-label').textContent = isFinal ? '💥 超级大招发射！！' : '💥 命中目标！';

    SoundFX.playLock();

    setTimeout(() => {
      if (!battle.active) return;
      fireProjectilesFX(hero, ammo, isFinal);
    }, 160);
  }

  function fireProjectilesFX(hero, ammo, isFinal) {
    const heroWrap = document.getElementById('hero-tank-wrap');
    const bossWrap = document.getElementById('boss-tank-wrap');
    const arena = document.getElementById('battle-arena');
    const fxLayer = document.getElementById('fx-layer');

    heroWrap.classList.remove('firing');
    void heroWrap.offsetWidth;
    heroWrap.classList.add('firing');
    SoundFX.playCannon(isFinal);

    // 发射炮弹（卡尔44等多炮塔坦克齐射多发！）
    const shotCount = isFinal ? Math.max(3, hero.barrels + 1) : hero.barrels;
    for (let i = 0; i < shotCount; i++) {
      setTimeout(() => {
        if (isFinal || ammo.id === 'rainbow' || ammo.id === 'lightning') {
          const beam = document.createElement('div');
          beam.className = 'laser-beam';
          beam.style.top = `${42 + i * 9}%`;
          beam.style.background = ammo.id === 'rainbow'
            ? 'linear-gradient(90deg, #F43F5E, #FACC15, #4ADE80, #38BDF8, #A855F7)'
            : `linear-gradient(90deg, #FFFFFF, ${ammo.color}, ${ammo.trail})`;
          beam.style.boxShadow = `0 0 20px ${ammo.color}`;
          fxLayer.appendChild(beam);
          setTimeout(() => beam.remove(), 480);
        } else {
          const p = document.createElement('div');
          p.className = 'projectile';
          p.style.top = `${40 + i * 11}%`;
          p.style.color = ammo.color;
          p.style.background = `linear-gradient(90deg, ${ammo.trail}, #FFFFFF)`;
          fxLayer.appendChild(p);
          setTimeout(() => p.remove(), 380);
        }
      }, i * 70);
    }

    // 命中 Boss 特效
    setTimeout(() => {
      if (!battle.active) return;
      arena.classList.remove('shake');
      void arena.offsetWidth;
      arena.classList.add('shake');

      bossWrap.classList.remove('hit');
      void bossWrap.offsetWidth;
      bossWrap.classList.add('hit');
      SoundFX.playShieldBreak();

      // 爆炸文字
      const boom = document.createElement('div');
      boom.className = 'boom-burst';
      boom.style.left = '76%';
      boom.style.top = '45%';
      const shouts = isFinal ? ['SUPER BOOM!!', 'K.O.!!'] : ['BOOM!', 'GREAT!', 'AWESOME!', 'POW!'];
      boom.textContent = shouts[Math.floor(Math.random() * shouts.length)];
      fxLayer.appendChild(boom);
      setTimeout(() => boom.remove(), 780);

      // 掉落齿轮小特效
      for (let g = 0; g < (isFinal ? 6 : 3); g++) {
        const gear = document.createElement('div');
        gear.className = 'gear-fly';
        gear.textContent = '⚙️';
        gear.style.left = '75%';
        gear.style.top = '50%';
        gear.style.setProperty('--dx', `${(Math.random() - 0.5) * 140}px`);
        gear.style.setProperty('--dy', `${-40 - Math.random() * 80}px`);
        fxLayer.appendChild(gear);
        setTimeout(() => gear.remove(), 820);
      }

      // 扣 1 格护盾 & 推进下一句
      battle.sentenceIndex += 1;
      renderBossShields();

      if (battle.sentenceIndex >= battle.book.sentences.length) {
        // Boss 击败！
        document.getElementById('boss-tank-slot').innerHTML = window.renderBossTankSVG(battle.bossKey, 'defeated');
        bossWrap.classList.add('defeated');
        setTimeout(() => completeLevel(), 850);
      } else {
        setTimeout(() => {
          if (battle.active) loadSentenceStep();
        }, 720);
      }
    }, 320);
  }

  // ==================== 通关结算与解锁检测 ====================
  function completeLevel() {
    battle.phase = 'victory';
    SoundFX.playVictory();

    const book = battle.book;
    const isFirstClear = !state.clearedIds.includes(book.id);
    if (isFirstClear) {
      state.clearedIds.push(book.id);
    }
    const rewardGears = isFirstClear ? 45 : 20;
    state.gears += rewardGears;

    // 检测是否因通关数解锁了新坦克
    let newlyUnlockedTank = null;
    window.HERO_TANKS.forEach(t => {
      if (!state.unlockedTanks.includes(t.id) && state.clearedIds.length >= t.unlockLevels) {
        state.unlockedTanks.push(t.id);
        if (!newlyUnlockedTank) newlyUnlockedTank = t;
      }
    });

    persistSave();
    updateHUD();

    // 填充胜利弹窗
    document.getElementById('victory-book-info').textContent =
      `已完成：${book.id} - ${book.title}（全部 7 句读完！）`;
    document.getElementById('victory-gears').textContent = `+${rewardGears}`;

    const unlockBanner = document.getElementById('victory-unlock-banner');
    if (newlyUnlockedTank) {
      unlockBanner.classList.remove('hidden');
      document.getElementById('victory-unlock-svg').innerHTML =
        window.renderHeroTankSVG(newlyUnlockedTank.id, state.equippedPaint);
      document.getElementById('victory-unlock-name').textContent =
        `${newlyUnlockedTank.name} (${newlyUnlockedTank.enName})`;
      document.getElementById('btn-equip-unlocked').onclick = () => {
        SoundFX.playClick();
        state.equippedTank = newlyUnlockedTank.id;
        persistSave();
        document.getElementById('btn-equip-unlocked').textContent = '✅ 已换上出战！';
      };
      document.getElementById('btn-equip-unlocked').textContent = '⚡ 立即换上出战！';
    } else {
      unlockBanner.classList.add('hidden');
    }

    document.getElementById('modal-victory').classList.remove('hidden');
  }

  // ==================== 坦克车库 ====================
  function renderGarage() {
    updateHUD();
    const tank = window.HERO_TANKS.find(t => t.id === state.equippedTank) || window.HERO_TANKS[0];
    const paint = window.PAINT_THEMES.find(p => p.id === state.equippedPaint) || window.PAINT_THEMES[0];
    const ammo = window.AMMO_EFFECTS.find(a => a.id === state.equippedAmmo) || window.AMMO_EFFECTS[0];

    document.getElementById('garage-preview-svg').innerHTML = window.renderHeroTankSVG(tank.id, paint.id);
    document.getElementById('garage-preview-badge').textContent = tank.badge;
    document.getElementById('garage-preview-name').textContent = `${tank.name} (${tank.enName})`;
    document.getElementById('garage-preview-desc').textContent = tank.desc;
    document.getElementById('garage-paint-tag').textContent = `🎨 涂装：${paint.name}`;
    document.getElementById('garage-ammo-tag').textContent = `${ammo.icon} 炮弹：${ammo.name}`;

    const grid = document.getElementById('garage-items-grid');
    grid.innerHTML = '';

    if (currentGarageTab === 'tanks') {
      window.HERO_TANKS.forEach(t => {
        const unlocked = state.unlockedTanks.includes(t.id);
        const equipped = state.equippedTank === t.id;
        const canBuy = !unlocked && state.gears >= t.unlockGears;
        const card = document.createElement('div');
        card.className = `garage-card ${equipped ? 'equipped' : ''} ${!unlocked ? 'locked' : ''}`;
        card.innerHTML = `
          <div class="garage-card-art">${window.renderHeroTankSVG(t.id, state.equippedPaint)}</div>
          <div class="garage-card-name">${t.name}</div>
          <div class="garage-card-sub">${unlocked ? t.desc : `通关 ${t.unlockLevels} 关免费解锁，或用 ${t.unlockGears} ⚙️ 提前解锁`}</div>
          <button class="garage-card-btn ${equipped ? 'equipped' : unlocked ? 'use' : canBuy ? 'buy' : 'cant-buy'}">
            ${equipped ? '✅ 出战中' : unlocked ? '换上出战' : `⚙️ ${t.unlockGears} 解锁`}
          </button>
        `;
        card.querySelector('button').addEventListener('click', () => {
          if (equipped) return;
          if (unlocked) {
            SoundFX.playClick();
            state.equippedTank = t.id;
            persistSave();
            renderGarage();
          } else if (canBuy) {
            SoundFX.playVictory();
            state.gears -= t.unlockGears;
            state.unlockedTanks.push(t.id);
            state.equippedTank = t.id;
            persistSave();
            renderGarage();
          }
        });
        grid.appendChild(card);
      });
    } else if (currentGarageTab === 'paints') {
      window.PAINT_THEMES.forEach(p => {
        const unlocked = state.unlockedPaints.includes(p.id);
        const equipped = state.equippedPaint === p.id;
        const canBuy = !unlocked && state.gears >= p.cost;
        const card = document.createElement('div');
        card.className = `garage-card ${equipped ? 'equipped' : ''}`;
        card.innerHTML = `
          <div class="garage-card-art">
            <div style="width:74px;height:74px;border-radius:50%;background:linear-gradient(135deg,${p.primary},${p.dark});border:5px solid ${p.accent};box-shadow:0 6px 14px rgba(0,0,0,0.2);"></div>
          </div>
          <div class="garage-card-name">${p.name}</div>
          <div class="garage-card-sub">${unlocked ? '已拥有专属涂装' : `需要 ${p.cost} 能量齿轮`}</div>
          <button class="garage-card-btn ${equipped ? 'equipped' : unlocked ? 'use' : canBuy ? 'buy' : 'cant-buy'}">
            ${equipped ? '✅ 使用中' : unlocked ? '换上涂装' : `⚙️ ${p.cost} 购买`}
          </button>
        `;
        card.querySelector('button').addEventListener('click', () => {
          if (equipped) return;
          if (unlocked) {
            SoundFX.playClick();
            state.equippedPaint = p.id;
            persistSave();
            renderGarage();
          } else if (canBuy) {
            SoundFX.playVictory();
            state.gears -= p.cost;
            state.unlockedPaints.push(p.id);
            state.equippedPaint = p.id;
            persistSave();
            renderGarage();
          }
        });
        grid.appendChild(card);
      });
    } else if (currentGarageTab === 'ammo') {
      window.AMMO_EFFECTS.forEach(a => {
        const unlocked = state.unlockedAmmos.includes(a.id);
        const equipped = state.equippedAmmo === a.id;
        const canBuy = !unlocked && state.gears >= a.cost;
        const card = document.createElement('div');
        card.className = `garage-card ${equipped ? 'equipped' : ''}`;
        card.innerHTML = `
          <div class="garage-card-art">${a.icon}</div>
          <div class="garage-card-name">${a.name}</div>
          <div class="garage-card-sub">${a.desc}</div>
          <button class="garage-card-btn ${equipped ? 'equipped' : unlocked ? 'use' : canBuy ? 'buy' : 'cant-buy'}">
            ${equipped ? '✅ 装备中' : unlocked ? '装备炮弹' : `⚙️ ${a.cost} 购买`}
          </button>
        `;
        card.querySelector('button').addEventListener('click', () => {
          if (equipped) return;
          if (unlocked) {
            SoundFX.playClick();
            state.equippedAmmo = a.id;
            persistSave();
            renderGarage();
          } else if (canBuy) {
            SoundFX.playVictory();
            state.gears -= a.cost;
            state.unlockedAmmos.push(a.id);
            state.equippedAmmo = a.id;
            persistSave();
            renderGarage();
          }
        });
        grid.appendChild(card);
      });
    }
  }

  // ==================== 家长设置绑定 ====================
  function syncRateUI() {
    const val = Number(state.settings.rate).toFixed(2);
    const battleSlider = document.getElementById('battle-rate-slider');
    const battleVal = document.getElementById('battle-rate-value');
    const settingSlider = document.getElementById('setting-rate-slider');
    const settingVal = document.getElementById('setting-rate-value');
    if (battleSlider) battleSlider.value = val;
    if (battleVal) battleVal.textContent = `${val}x`;
    if (settingSlider) settingSlider.value = val;
    if (settingVal) settingVal.textContent = `${val}x`;
  }

  let rateReplayTimer = null;
  function updateRate(newRate, replayIfInBattle = false) {
    const clamped = Math.max(0.4, Math.min(1.5, parseFloat(newRate) || 0.88));
    state.settings.rate = Math.round(clamped * 100) / 100;
    persistSave();
    syncRateUI();

    if (replayIfInBattle && battle.active && battle.phase !== 'firing' && battle.phase !== 'victory') {
      clearTimeout(rateReplayTimer);
      rateReplayTimer = setTimeout(() => {
        if (battle.active && battle.phase !== 'firing' && battle.phase !== 'victory') {
          stopListening();
          beginLeadReading();
        }
      }, 280);
    }
  }

  function syncSettingsUI() {
    syncRateUI();
    document.querySelectorAll('#setting-mic-mode button').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.val === state.settings.micMode);
    });
    document.querySelectorAll('#setting-sensitivity button').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.val === state.settings.sensitivity);
    });
    document.getElementById('setting-auto-listen').checked = !!state.settings.autoListen;
  }

  // ==================== 事件初始化 ====================
  function bindEvents() {
    // 顶部导航
    document.getElementById('btn-home-logo').addEventListener('click', () => {
      SoundFX.playClick();
      showScreen('screen-home');
      renderHome();
    });
    document.getElementById('btn-open-garage').addEventListener('click', () => {
      SoundFX.playClick();
      showScreen('screen-garage');
      renderGarage();
    });
    document.getElementById('btn-garage-back').addEventListener('click', () => {
      SoundFX.playClick();
      showScreen('screen-home');
      renderHome();
    });

    // 首页快速开战
    document.getElementById('btn-quick-play').addEventListener('click', () => {
      SoundFX.playClick();
      startBattle(getNextUnfinishedBook().id);
    });

    // 地图 Tab 切换
    document.querySelectorAll('.map-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        SoundFX.playClick();
        document.querySelectorAll('.map-tab').forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        const view = tab.dataset.view;
        document.querySelectorAll('.map-view').forEach(v => v.classList.remove('active'));
        document.getElementById(`view-${view}`).classList.add('active');
      });
    });

    document.getElementById('btn-back-zones').addEventListener('click', () => {
      SoundFX.playClick();
      currentZoneId = null;
      document.getElementById('zone-detail-panel').classList.add('hidden');
      document.getElementById('zones-grid').classList.remove('hidden');
    });

    document.getElementById('book-search-input').addEventListener('input', (e) => {
      renderAllBooks(e.target.value);
    });

    // 战斗界面按钮
    document.getElementById('btn-battle-back').addEventListener('click', () => {
      SoundFX.playClick();
      showScreen('screen-home');
      renderHome();
    });

    document.getElementById('btn-replay-tts').addEventListener('click', () => {
      if (battle.phase === 'firing' || battle.phase === 'victory') return;
      stopListening();
      beginLeadReading();
    });

    document.getElementById('btn-speak').addEventListener('click', () => {
      SoundFX.ensure();
      if (battle.phase === 'ready') {
        startListening();
      } else if (battle.phase === 'listening') {
        // 如果正在听时点击，直接加速充满开炮（方便孩子/家长手动触发）
        battle.charge = 100;
        triggerVoiceLockedFire();
      }
    });

    document.getElementById('btn-parent-pass').addEventListener('click', () => {
      if (!battle.active || battle.phase === 'firing' || battle.phase === 'victory') return;
      SoundFX.ensure();
      stopTTS();
      document.querySelectorAll('#sentence-words .word-chip').forEach(c => c.classList.add('word-matched'));
      battle.charge = 100;
      triggerVoiceLockedFire();
    });

    document.getElementById('btn-parent-retry').addEventListener('click', () => {
      if (battle.phase === 'firing' || battle.phase === 'victory') return;
      SoundFX.playClick();
      stopListening();
      battle.matchedWordSet = new Set();
      document.querySelectorAll('#sentence-words .word-chip').forEach(c => c.classList.remove('word-matched'));
      setChargeUI(0);
      document.getElementById('radar-status-text').textContent = '🛡️ 怪兽举起护盾！再听一遍大声跟读！';
      setTimeout(() => {
        if (battle.active) beginLeadReading();
      }, 350);
    });

    // 胜利弹窗
    document.getElementById('btn-victory-next').addEventListener('click', () => {
      SoundFX.playClick();
      document.getElementById('modal-victory').classList.add('hidden');
      const nextNum = (battle.book.num + 1) % window.RAZ_BOOKS.length;
      const nextBook = window.RAZ_BOOKS.find(b => b.num === nextNum) || window.RAZ_BOOKS[0];
      startBattle(nextBook.id);
    });
    document.getElementById('btn-victory-home').addEventListener('click', () => {
      SoundFX.playClick();
      document.getElementById('modal-victory').classList.add('hidden');
      showScreen('screen-home');
      renderHome();
    });

    // 车库 Tab
    document.querySelectorAll('.garage-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        SoundFX.playClick();
        document.querySelectorAll('.garage-tab').forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        currentGarageTab = tab.dataset.tab;
        renderGarage();
      });
    });

    // 家长设置弹窗
    const settingsModal = document.getElementById('modal-settings');
    document.getElementById('btn-open-settings').addEventListener('click', () => {
      SoundFX.playClick();
      syncSettingsUI();
      settingsModal.classList.remove('hidden');
    });
    const closeSettings = () => {
      SoundFX.playClick();
      settingsModal.classList.add('hidden');
    };
    document.getElementById('btn-close-settings').addEventListener('click', closeSettings);
    document.getElementById('btn-settings-ok').addEventListener('click', closeSettings);

    const onSettingRate = (e) => updateRate(e.target.value, false);
    const onBattleRate = (e) => updateRate(e.target.value, true);
    document.getElementById('setting-rate-slider').addEventListener('input', onSettingRate);
    document.getElementById('setting-rate-slider').addEventListener('change', onSettingRate);
    document.getElementById('battle-rate-slider').addEventListener('input', onBattleRate);
    document.getElementById('battle-rate-slider').addEventListener('change', onBattleRate);

    document.getElementById('btn-battle-rate-minus').addEventListener('click', () => {
      SoundFX.playClick();
      updateRate(state.settings.rate - 0.1, true);
    });
    document.getElementById('btn-battle-rate-plus').addEventListener('click', () => {
      SoundFX.playClick();
      updateRate(state.settings.rate + 0.1, true);
    });
    document.getElementById('btn-setting-rate-minus').addEventListener('click', () => {
      SoundFX.playClick();
      updateRate(state.settings.rate - 0.1, false);
    });
    document.getElementById('btn-setting-rate-plus').addEventListener('click', () => {
      SoundFX.playClick();
      updateRate(state.settings.rate + 0.1, false);
    });

    document.getElementById('btn-test-rate').addEventListener('click', () => {
      if (!('speechSynthesis' in window)) return;
      window.speechSynthesis.cancel();
      setTimeout(() => {
        const u = new SpeechSynthesisUtterance('This is a big tank. I can read it!');
        u.lang = 'en-US';
        if (!preferredVoice) preferredVoice = pickVoice();
        if (preferredVoice) u.voice = preferredVoice;
        u.rate = Math.max(0.4, Math.min(1.5, state.settings.rate));
        window.speechSynthesis.speak(u);
      }, 45);
    });
    document.querySelectorAll('#setting-mic-mode button').forEach(btn => {
      btn.addEventListener('click', () => {
        state.settings.micMode = btn.dataset.val;
        if (btn.dataset.val === 'mic') battle.micAvailable = null;
        if (btn.dataset.val === 'speech') {
          battle.speechSupported = !!(window.SpeechRecognition || window.webkitSpeechRecognition);
        }
        persistSave();
        syncSettingsUI();
      });
    });
    document.querySelectorAll('#setting-sensitivity button').forEach(btn => {
      btn.addEventListener('click', () => {
        state.settings.sensitivity = btn.dataset.val;
        persistSave();
        syncSettingsUI();
      });
    });
    document.getElementById('setting-auto-listen').addEventListener('change', (e) => {
      state.settings.autoListen = e.target.checked;
      persistSave();
    });
    document.getElementById('btn-reset-progress').addEventListener('click', () => {
      if (confirm('确定要清空所有通关记录、齿轮和已解锁坦克吗？')) {
        state = structuredClone(DEFAULT_SAVE);
        persistSave();
        syncSettingsUI();
        renderHome();
        settingsModal.classList.add('hidden');
      }
    });
  }

  // 启动初始化
  initRadarBars();
  bindEvents();
  syncRateUI();
  renderHome();
})();
