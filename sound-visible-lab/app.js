const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

const state = {
  comparedSpectrum: false,
  selectedInstrument: 'piano',
  fundamentalOnly: false,
  playedFingerprints: new Set(),
  plateMode: 'none',
  completedRoutes: new Set(),
  currentRoute: 'piano',
  answer: [],
  classification: {},
  firstClassification: null,
  evidenceRevealed: false
};

const instrumentData = {
  piano: {
    name: '鋼琴',
    harmonics: [1, .68, .44, .32, .22, .15, .10, .07],
    insight: '鋼琴的起音明顯，聲音隨後逐漸衰減。',
    color: '#de6b3f'
  },
  violin: {
    name: '小提琴',
    harmonics: [.82, 1, .76, .58, .44, .35, .28, .20],
    insight: '小提琴含有較多明顯泛音，音色較明亮。',
    color: '#e4ad3f'
  },
  flute: {
    name: '長笛',
    harmonics: [1, .30, .12, .06, .03, .02, .01, .005],
    insight: '長笛的基頻較突出，高次泛音相對柔和。',
    color: '#3f8780'
  }
};

const routeData = {
  piano: {
    name: '鋼琴',
    steps: ['琴槌敲擊', '琴弦振動', '琴橋傳遞', '音板振動', '推動空氣'],
    yes: '鋼琴音板和克拉尼板都具有多種板面振動模式。',
    no: '單一金屬板不能代表琴弦、琴橋與木質音板的完整互動。'
  },
  violin: {
    name: '小提琴',
    steps: ['琴弓摩擦', '琴弦振動', '琴橋傳遞', '面板與背板振動', '推動空氣'],
    yes: '小提琴面板與背板也具有多種節線和振動模式。',
    no: '克拉尼板不能完整呈現琴弦、琴橋、音柱與琴體空氣的耦合。'
  },
  flute: {
    name: '長笛',
    steps: ['吹出氣流', '氣流經過吹口邊緣', '管內空氣柱振動', '按鍵改變有效管長', '聲音向外輻射'],
    yes: '長笛和板子都會在特定條件下形成較容易維持的振動模式。',
    no: '長笛主要共振的是管內空氣柱，不是金屬管身像平板一樣振動。'
  }
};

// Scroll progress
const progressBar = $('#progressBar');
function updateProgress() {
  const max = document.documentElement.scrollHeight - innerHeight;
  progressBar.style.width = `${max > 0 ? (scrollY / max) * 100 : 0}%`;
}
addEventListener('scroll', updateProgress, { passive: true });
updateProgress();

// Brief dialog
const briefDialog = $('#briefDialog');
$('#openBrief').addEventListener('click', () => briefDialog.showModal());
$('#closeBrief').addEventListener('click', () => briefDialog.close());
$('#briefStart').addEventListener('click', () => { briefDialog.close(); location.hash = 'spectrum'; });

// Hero Chladni-like illustration
const heroCanvas = $('#heroCanvas');
const heroCtx = heroCanvas.getContext('2d');
let heroDots = [];
function resizeHero() {
  const dpr = Math.min(devicePixelRatio || 1, 2);
  heroCanvas.width = Math.floor(heroCanvas.clientWidth * dpr);
  heroCanvas.height = Math.floor(heroCanvas.clientHeight * dpr);
  heroCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const cx = heroCanvas.clientWidth * .76;
  const cy = heroCanvas.clientHeight * .47;
  const scale = Math.min(heroCanvas.clientWidth, heroCanvas.clientHeight) * .28;
  heroDots = Array.from({ length: 430 }, (_, i) => {
    const t = (i / 430) * Math.PI * 2;
    const r = scale * (.56 + .18 * Math.sin(5 * t) + .06 * Math.sin(9 * t));
    return { x: cx + r * Math.cos(t), y: cy + r * .76 * Math.sin(t), phase: Math.random() * Math.PI * 2 };
  });
}
function drawHero(time = 0) {
  heroCtx.clearRect(0, 0, heroCanvas.clientWidth, heroCanvas.clientHeight);
  heroCtx.fillStyle = '#e7b44e';
  heroDots.forEach((p, i) => {
    const pulse = 1.2 + Math.sin(time * .0015 + p.phase) * .7;
    heroCtx.globalAlpha = .45 + (i % 9) / 18;
    heroCtx.beginPath();
    heroCtx.arc(p.x, p.y, pulse, 0, Math.PI * 2);
    heroCtx.fill();
  });
  heroCtx.globalAlpha = 1;
  requestAnimationFrame(drawHero);
}
resizeHero();
addEventListener('resize', resizeHero);
requestAnimationFrame(drawHero);

// Spectrum comparison
const spectrumCanvas = $('#spectrumCanvas');
const spectrumCtx = spectrumCanvas.getContext('2d');
function drawSpectrum() {
  const dpr = Math.min(devicePixelRatio || 1, 2);
  const width = spectrumCanvas.clientWidth;
  const height = spectrumCanvas.clientHeight;
  spectrumCanvas.width = width * dpr;
  spectrumCanvas.height = height * dpr;
  spectrumCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  spectrumCtx.clearRect(0, 0, width, height);

  const pad = { l: 58, r: 28, t: 32, b: 54 };
  const w = width - pad.l - pad.r;
  const h = height - pad.t - pad.b;
  spectrumCtx.strokeStyle = 'rgba(255,255,255,.12)';
  spectrumCtx.fillStyle = 'rgba(255,255,255,.48)';
  spectrumCtx.font = '12px Noto Sans TC';
  spectrumCtx.textAlign = 'center';
  [0, 440, 880, 1320, 1760, 2200, 2640, 3080, 3520].forEach((freq) => {
    const x = pad.l + (freq / 3600) * w;
    spectrumCtx.beginPath();
    spectrumCtx.moveTo(x, pad.t);
    spectrumCtx.lineTo(x, pad.t + h);
    spectrumCtx.stroke();
    spectrumCtx.fillText(freq === 0 ? '0 Hz' : freq, x, height - 22);
  });
  for (let i = 0; i <= 4; i++) {
    const y = pad.t + (i / 4) * h;
    spectrumCtx.beginPath();
    spectrumCtx.moveTo(pad.l, y);
    spectrumCtx.lineTo(pad.l + w, y);
    spectrumCtx.stroke();
  }

  const data = instrumentData[state.selectedInstrument];
  const harmonics = state.fundamentalOnly ? [1] : data.harmonics;
  harmonics.forEach((amp, index) => {
    const freq = 440 * (index + 1);
    const x = pad.l + (freq / 3600) * w;
    const barH = amp * h * .82;
    const grad = spectrumCtx.createLinearGradient(0, pad.t + h - barH, 0, pad.t + h);
    grad.addColorStop(0, index === 0 ? '#de6b3f' : '#e4ad3f');
    grad.addColorStop(1, index === 0 ? '#9f3823' : '#8f6412');
    spectrumCtx.fillStyle = grad;
    spectrumCtx.beginPath();
    spectrumCtx.roundRect(x - 13, pad.t + h - barH, 26, barH, 8);
    spectrumCtx.fill();
    spectrumCtx.fillStyle = 'rgba(255,255,255,.82)';
    spectrumCtx.fillText(index === 0 ? '基頻' : `${index + 1}f`, x, pad.t + h - barH - 10);
  });
  spectrumCtx.textAlign = 'left';
  spectrumCtx.fillStyle = 'rgba(255,255,255,.45)';
  spectrumCtx.fillText('相對強度', 14, 22);
}

$$('.instrument-button').forEach((button) => {
  button.addEventListener('click', () => {
    state.selectedInstrument = button.dataset.instrument;
    $$('.instrument-button').forEach((b) => b.classList.toggle('active', b === button));
    const data = instrumentData[state.selectedInstrument];
    $('#instrumentName').textContent = `${data.name} A4`;
    $('#spectrumInsight').textContent = state.fundamentalOnly ? '只剩單一正弦基頻，原本的樂器身分大幅減弱。' : data.insight;
    drawSpectrum();
  });
});

$('#fundamentalToggle').addEventListener('change', (event) => {
  state.fundamentalOnly = event.target.checked;
  $('#spectrumInsight').textContent = state.fundamentalOnly ? '只剩單一正弦基頻，原本的樂器身分大幅減弱。' : instrumentData[state.selectedInstrument].insight;
  drawSpectrum();
});

let audioContext;
function playSynth() {
  audioContext ||= new (window.AudioContext || window.webkitAudioContext)();
  const now = audioContext.currentTime;
  const master = audioContext.createGain();
  master.gain.setValueAtTime(.0001, now);
  master.connect(audioContext.destination);
  const data = instrumentData[state.selectedInstrument];
  const harmonics = state.fundamentalOnly ? [1] : data.harmonics;
  const duration = state.selectedInstrument === 'piano' ? 2.8 : 2.4;
  const attack = state.selectedInstrument === 'piano' ? .008 : .08;
  master.gain.exponentialRampToValueAtTime(.16, now + attack);
  if (state.selectedInstrument === 'piano') master.gain.exponentialRampToValueAtTime(.0001, now + duration);
  else {
    master.gain.setValueAtTime(.14, now + duration - .25);
    master.gain.exponentialRampToValueAtTime(.0001, now + duration);
  }
  harmonics.forEach((amp, i) => {
    const osc = audioContext.createOscillator();
    const gain = audioContext.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(440 * (i + 1), now);
    if (state.selectedInstrument === 'violin' && i < 4) {
      osc.detune.setValueAtTime((i % 2 ? 3 : -3), now);
    }
    gain.gain.value = amp / Math.max(1, i + 1);
    osc.connect(gain).connect(master);
    osc.start(now);
    osc.stop(now + duration + .05);
  });
}
$('#playTone').addEventListener('click', playSynth);
$('#markSpectrum').addEventListener('click', (event) => {
  state.comparedSpectrum = true;
  event.currentTarget.textContent = '已完成比較 ✓';
  event.currentTarget.classList.add('done');
});
addEventListener('resize', drawSpectrum);
drawSpectrum();

// Microphone spectrum
let micStream;
let micFrame;
async function startMic() {
  try {
    audioContext ||= new (window.AudioContext || window.webkitAudioContext)();
    micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const source = audioContext.createMediaStreamSource(micStream);
    const analyser = audioContext.createAnalyser();
    analyser.fftSize = 8192;
    analyser.smoothingTimeConstant = .72;
    source.connect(analyser);
    $('#startMic').disabled = true;
    $('#stopMic').disabled = false;
    $('#micStatus').textContent = '測量中：請演奏一個穩定的長音';
    drawMic(analyser);
  } catch (error) {
    $('#micStatus').textContent = '無法啟動麥克風。請確認瀏覽器權限或改用 HTTPS。';
  }
}
function drawMic(analyser) {
  const canvas = $('#micCanvas');
  const ctx = canvas.getContext('2d');
  const bins = new Uint8Array(analyser.frequencyBinCount);
  const render = () => {
    analyser.getByteFrequencyData(bins);
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    if (canvas.width !== width * dpr) { canvas.width = width * dpr; canvas.height = height * dpr; ctx.setTransform(dpr,0,0,dpr,0,0); }
    ctx.clearRect(0, 0, width, height);
    const sampleRate = audioContext.sampleRate;
    const maxHz = 3000;
    const maxBin = Math.floor(maxHz / (sampleRate / analyser.fftSize));
    let peak = 0;
    let peakIndex = 0;
    for (let i = 1; i < maxBin; i++) {
      if (bins[i] > peak) { peak = bins[i]; peakIndex = i; }
    }
    const bars = 120;
    for (let b = 0; b < bars; b++) {
      const start = Math.floor((b / bars) * maxBin);
      const end = Math.max(start + 1, Math.floor(((b + 1) / bars) * maxBin));
      let value = 0;
      for (let i = start; i < end; i++) value = Math.max(value, bins[i]);
      const h = (value / 255) * (height - 38);
      ctx.fillStyle = b / bars < .22 ? '#de6b3f' : '#62a79f';
      ctx.fillRect((b / bars) * width, height - h, Math.max(2, width / bars - 2), h);
    }
    ctx.fillStyle = 'rgba(255,255,255,.5)';
    ctx.font = '12px Noto Sans TC';
    ctx.fillText('0 Hz', 10, height - 10);
    ctx.fillText('1500 Hz', width / 2 - 24, height - 10);
    ctx.fillText('3000 Hz', width - 58, height - 10);
    const peakHz = Math.round(peakIndex * sampleRate / analyser.fftSize);
    $('#peakFrequency').textContent = peak > 12 ? `${peakHz} Hz` : '— Hz';
    micFrame = requestAnimationFrame(render);
  };
  render();
}
function stopMic() {
  cancelAnimationFrame(micFrame);
  micStream?.getTracks().forEach((track) => track.stop());
  micStream = null;
  $('#startMic').disabled = false;
  $('#stopMic').disabled = true;
  $('#micStatus').textContent = '測量已停止';
}
$('#startMic').addEventListener('click', startMic);
$('#stopMic').addEventListener('click', stopMic);

// Data-derived A4 timbre fingerprints using real University of Iowa recordings.
const fingerprintMeta = {
  piano: { canvas: 'fingerprintPiano', bars: 'barsPiano', attack: 'attackPiano', sustain: 'sustainPiano', audio: 'https://sound-visible-lab-kaiwen.a135791161.chatgpt.site/assets/a4/piano-a4.wav', colors: ['#efbf5c', '#de6b3f'] },
  violin: { canvas: 'fingerprintViolin', bars: 'barsViolin', attack: 'attackViolin', sustain: 'sustainViolin', audio: 'https://sound-visible-lab-kaiwen.a135791161.chatgpt.site/assets/a4/violin-a4.wav', colors: ['#7ec9be', '#efbf5c'] },
  flute: { canvas: 'fingerprintFlute', bars: 'barsFlute', attack: 'attackFlute', sustain: 'sustainFlute', audio: 'https://sound-visible-lab-kaiwen.a135791161.chatgpt.site/assets/a4/flute-a4.wav', colors: ['#d8f0e9', '#7ec9be'] }
};
let fingerprintData = {};
let activeFingerprint = null;

function seededRandom(seedText) {
  let seed = 2166136261;
  for (const character of seedText) seed = Math.imul(seed ^ character.charCodeAt(0), 16777619);
  return () => {
    seed += 0x6D2B79F5;
    let value = seed;
    value = Math.imul(value ^ value >>> 15, value | 1);
    value ^= value + Math.imul(value ^ value >>> 7, value | 61);
    return ((value ^ value >>> 14) >>> 0) / 4294967296;
  };
}

function drawFingerprint(key, motion = 0) {
  const data = fingerprintData[key];
  const meta = fingerprintMeta[key];
  if (!data || !meta) return;
  const canvas = document.getElementById(meta.canvas);
  const width = canvas.clientWidth || 360;
  const height = canvas.clientHeight || width;
  const dpr = Math.min(devicePixelRatio || 1, 2);
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const cx = width / 2;
  const cy = height / 2;
  const scale = Math.min(width, height);
  const background = ctx.createRadialGradient(cx, cy, 4, cx, cy, scale * .56);
  background.addColorStop(0, '#153c43');
  background.addColorStop(.58, '#0a252c');
  background.addColorStop(1, '#06171c');
  ctx.fillStyle = background;
  ctx.fillRect(0, 0, width, height);

  ctx.strokeStyle = 'rgba(255,255,255,.055)';
  ctx.lineWidth = 1;
  for (let ring = 1; ring <= 5; ring++) {
    ctx.beginPath();
    ctx.arc(cx, cy, scale * ring * .075, 0, Math.PI * 2);
    ctx.stroke();
  }

  const attackForce = Math.max(.08, 1 - data.attackMs / 1300);
  const rayRandom = seededRandom(`${key}-attack`);
  ctx.save();
  ctx.globalAlpha = .08 + attackForce * .34;
  ctx.strokeStyle = meta.colors[0];
  for (let ray = 0; ray < 20; ray++) {
    const angle = rayRandom() * Math.PI * 2 + motion * .08;
    const inner = scale * .028;
    const outer = scale * (.11 + attackForce * (.11 + rayRandom() * .1));
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(angle) * inner, cy + Math.sin(angle) * inner);
    ctx.lineTo(cx + Math.cos(angle) * outer, cy + Math.sin(angle) * outer);
    ctx.stroke();
  }
  ctx.restore();

  data.harmonics.forEach((amplitude, index) => {
    const random = seededRandom(`${key}-harmonic-${index}`);
    const layer = index + 1;
    const count = Math.round(34 + amplitude * 190);
    const baseRadius = scale * (.085 + index * .024);
    const deformation = scale * (.009 + amplitude * .047);
    const lobes = layer + 2;
    const phase = random() * Math.PI * 2 + motion * (.05 + index * .002);
    for (let point = 0; point < count; point++) {
      const angle = random() * Math.PI * 2;
      const jitter = (random() - .5) * (1.4 + amplitude * 3.2);
      const radius = baseRadius + Math.sin(lobes * angle + phase) * deformation + jitter;
      const x = cx + Math.cos(angle) * radius;
      const y = cy + Math.sin(angle) * radius;
      ctx.globalAlpha = .16 + amplitude * .72;
      ctx.fillStyle = point % 7 === 0 ? meta.colors[1] : meta.colors[0];
      ctx.beginPath();
      ctx.arc(x, y, .55 + amplitude * 1.25, 0, Math.PI * 2);
      ctx.fill();
    }
  });

  const sustain = Math.min(1.35, data.sustainRatio);
  ctx.globalAlpha = .1 + sustain * .13;
  ctx.strokeStyle = meta.colors[1];
  ctx.lineWidth = 1 + sustain;
  ctx.beginPath();
  for (let step = 0; step <= 240; step++) {
    const angle = step / 240 * Math.PI * 2;
    const radius = scale * (.39 + Math.sin(angle * 7 + motion * .1) * .008 * sustain);
    const x = cx + Math.cos(angle) * radius;
    const y = cy + Math.sin(angle) * radius;
    if (step === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.stroke();
  ctx.globalAlpha = 1;

  ctx.fillStyle = '#fff8e8';
  ctx.beginPath();
  ctx.arc(cx, cy, 3.2, 0, Math.PI * 2);
  ctx.fill();
}

function renderFingerprintReadout(key) {
  const data = fingerprintData[key];
  const meta = fingerprintMeta[key];
  const bars = document.getElementById(meta.bars);
  bars.innerHTML = data.harmonics.map((value, index) => `<i style="height:${Math.max(4, value * 100)}%" title="第 ${index + 1} 泛音：${Math.round(value * 100)}%"></i>`).join('');
  document.getElementById(meta.attack).textContent = `${data.attackMs} ms`;
  document.getElementById(meta.sustain).textContent = `${data.sustainRatio.toFixed(2)}×`;
  drawFingerprint(key);
}

function stopFingerprintAudio() {
  if (!activeFingerprint) return;
  activeFingerprint.audio.pause();
  activeFingerprint.audio.currentTime = 0;
  activeFingerprint.card.classList.remove('playing');
  activeFingerprint.button.textContent = '▶ 播放';
  drawFingerprint(activeFingerprint.key);
  activeFingerprint = null;
}

function animateFingerprint(key, audio) {
  if (!activeFingerprint || activeFingerprint.audio !== audio || audio.paused || audio.ended) return;
  drawFingerprint(key, audio.currentTime * 4);
  requestAnimationFrame(() => animateFingerprint(key, audio));
}

$$('[data-play-fingerprint]').forEach((button) => {
  button.addEventListener('click', async () => {
    const key = button.dataset.playFingerprint;
    if (!fingerprintData[key]) return;
    if (activeFingerprint?.key === key) {
      stopFingerprintAudio();
      return;
    }
    stopFingerprintAudio();
    const audio = new Audio(fingerprintMeta[key].audio);
    const card = button.closest('.fingerprint-card');
    activeFingerprint = { key, audio, card, button };
    card.classList.add('playing');
    button.textContent = '■ 停止';
    state.playedFingerprints.add(key);
    audio.addEventListener('ended', stopFingerprintAudio, { once: true });
    try {
      await audio.play();
      animateFingerprint(key, audio);
    } catch {
      button.textContent = '播放失敗';
      card.classList.remove('playing');
      activeFingerprint = null;
    }
  });
});

fetch('https://sound-visible-lab-kaiwen.a135791161.chatgpt.site/assets/a4/analysis.json')
  .then((response) => {
    if (!response.ok) throw new Error('A4 analysis not found');
    return response.json();
  })
  .then((data) => {
    fingerprintData = data;
    Object.keys(fingerprintMeta).forEach(renderFingerprintReadout);
  })
  .catch(() => {
    $$('.fingerprint-play').forEach((button) => { button.disabled = true; button.textContent = '資料載入失敗'; });
  });

// Chladni teaching simulation
const plateCanvas = $('#plateCanvas');
const plateCtx = plateCanvas.getContext('2d');
let particles = [];
function resetParticles() {
  const rect = plateCanvas.getBoundingClientRect();
  particles = Array.from({ length: 520 }, () => ({
    x: Math.random() * rect.width,
    y: Math.random() * rect.height,
    seed: Math.random() * Math.PI * 2,
    targetX: 0,
    targetY: 0
  }));
  assignTargets();
}
function modePoint(mode, t, index, width, height) {
  const cx = width / 2;
  const cy = height / 2;
  const sx = width * .36;
  const sy = height * .34;
  if (mode === 'a') {
    const branch = index % 2;
    return branch === 0 ? { x: cx + Math.cos(t) * sx, y: cy } : { x: cx, y: cy + Math.sin(t) * sy };
  }
  if (mode === 'b') {
    const branch = index % 3;
    if (branch === 0) return { x: cx + Math.cos(t) * sx * .72, y: cy + Math.sin(t) * sy * .72 };
    const angle = branch === 1 ? Math.PI / 4 : -Math.PI / 4;
    return { x: cx + Math.cos(angle) * Math.cos(t) * sx, y: cy + Math.sin(angle) * Math.cos(t) * sy };
  }
  const r = .56 + .2 * Math.cos(4 * t);
  return { x: cx + Math.cos(t) * sx * r, y: cy + Math.sin(t) * sy * r };
}
function assignTargets() {
  const rect = plateCanvas.getBoundingClientRect();
  particles.forEach((p, i) => {
    const t = (i / particles.length) * Math.PI * 2 * 4;
    const target = modePoint(state.plateMode, t, i, rect.width, rect.height);
    p.targetX = target.x;
    p.targetY = target.y;
  });
}
function drawPlate(time = 0) {
  const width = plateCanvas.clientWidth;
  const height = plateCanvas.clientHeight;
  const dpr = Math.min(devicePixelRatio || 1, 2);
  if (plateCanvas.width !== width * dpr) {
    plateCanvas.width = width * dpr;
    plateCanvas.height = height * dpr;
    plateCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    resetParticles();
  }
  plateCtx.clearRect(0, 0, width, height);
  const grd = plateCtx.createRadialGradient(width / 2, height / 2, 20, width / 2, height / 2, Math.max(width, height) * .65);
  grd.addColorStop(0, '#1d4b53');
  grd.addColorStop(1, '#0d2a31');
  plateCtx.fillStyle = grd;
  plateCtx.fillRect(0, 0, width, height);
  plateCtx.strokeStyle = 'rgba(255,255,255,.14)';
  plateCtx.lineWidth = 1;
  plateCtx.strokeRect(22, 22, width - 44, height - 44);

  particles.forEach((p, i) => {
    if (state.plateMode === 'none') {
      p.x += Math.cos(time * .012 + p.seed) * .52;
      p.y += Math.sin(time * .016 + p.seed * 1.7) * .52;
      if (p.x < 28 || p.x > width - 28 || p.y < 28 || p.y > height - 28) {
        p.x = 28 + Math.random() * (width - 56);
        p.y = 28 + Math.random() * (height - 56);
      }
    } else {
      p.x += (p.targetX - p.x) * .018;
      p.y += (p.targetY - p.y) * .018;
      p.x += Math.cos(time * .01 + p.seed) * .12;
      p.y += Math.sin(time * .013 + p.seed) * .12;
    }
    plateCtx.globalAlpha = .52 + (i % 7) * .065;
    plateCtx.fillStyle = i % 17 === 0 ? '#fff8e8' : '#efbf5c';
    plateCtx.beginPath();
    plateCtx.arc(p.x, p.y, i % 13 === 0 ? 2.2 : 1.45, 0, Math.PI * 2);
    plateCtx.fill();
  });
  plateCtx.globalAlpha = 1;
  requestAnimationFrame(drawPlate);
}

const plateMessages = {
  none: { chip: '尚未鎖定共振', title: '先慢慢掃頻，而不是輸入一個喜歡的音', body: '當振動突然增強、沙粒開始聚集成穩定線條，才表示接近這塊板的共振模式。請選擇左側頻率查看真實實驗照片。' },
  60: { src: 'https://sound-visible-lab-kaiwen.a135791161.chatgpt.site/assets/chladni/isu-60hz.png', alt: '愛荷華州立大學克拉尼板在 60 Hz 時的實驗照片，沙粒主要形成兩側縱向節線', chip: '實驗實拍｜60 Hz', title: '沙粒形成兩側縱向聚集帶', body: '這是同一套設備在 60 Hz 的實際結果。白色沙粒停在振幅較小的節線附近；中央固定點也清楚可見。' },
  175: { src: 'https://sound-visible-lab-kaiwen.a135791161.chatgpt.site/assets/chladni/isu-175hz.png', alt: '愛荷華州立大學克拉尼板在 175 Hz 時的實驗照片，中心與四角形成弧形節線', chip: '實驗實拍｜175 Hz', title: '節線改組成中央與四角的弧形', body: '頻率改為 175 Hz 後，圖形不是把 60 Hz 的排列縮小，而是切換到另一個板面振動模式。' },
  323: { src: 'https://sound-visible-lab-kaiwen.a135791161.chatgpt.site/assets/chladni/isu-323hz.png', alt: '愛荷華州立大學克拉尼板在 323 Hz 時的實驗照片，中央環形與外圍弧形節線並存', chip: '實驗實拍｜323 Hz', title: '中央出現環形節線，外圍也重新排列', body: '323 Hz 的沙粒分布顯示中央環形與外圍節線。這讓學生可以直接比較：同一塊板在不同共振頻率下會有不同的空間模式。' },
  479: { src: 'https://sound-visible-lab-kaiwen.a135791161.chatgpt.site/assets/chladni/isu-479hz.png', alt: '愛荷華州立大學克拉尼板在 479 Hz 時的實驗照片，節線形成更細分的排列', chip: '實驗實拍｜479 Hz', title: '較高頻率帶來另一組更細分的節線', body: '圖形複雜度描述板面的振動方式，不代表音樂更好聽，也不能用來判斷樂器品質。這仍是物理模式，不是審美分數。' }
};
$$('.mode-button').forEach((button) => {
  button.addEventListener('click', () => {
    state.plateMode = button.dataset.mode;
    $$('.mode-button').forEach((b) => b.classList.toggle('active', b === button));
    const m = plateMessages[state.plateMode];
    const isPhoto = Boolean(m.src);
    plateCanvas.hidden = isPhoto;
    const photo = $('#platePhoto');
    photo.hidden = !isPhoto;
    $('#plateCredit').hidden = !isPhoto;
    $('#plateStamp').textContent = isPhoto ? `實驗實拍｜${state.plateMode} Hz` : '動態示意｜掃頻中';
    if (isPhoto) {
      photo.src = m.src;
      photo.alt = m.alt;
    } else {
      photo.removeAttribute('src');
      photo.alt = '';
      resetParticles();
    }
    $('#plateMessage').innerHTML = `<span class="result-chip ${state.plateMode === 'none' ? 'neutral' : 'resonant'}">${m.chip}</span><h3>${m.title}</h3><p>${m.body}</p>`;
  });
});
resetParticles();
requestAnimationFrame(drawPlate);

// Route activity
function shuffle(array) {
  return [...array].sort(() => Math.random() - .5);
}
function renderRoute() {
  const data = routeData[state.currentRoute];
  state.answer = [];
  $('#routePieces').innerHTML = '';
  shuffle(data.steps).forEach((step) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'route-piece';
    button.textContent = step;
    button.addEventListener('click', () => {
      state.answer.push(step);
      button.disabled = true;
      renderAnswer();
    });
    $('#routePieces').append(button);
  });
  $('#analogyYes').textContent = data.yes;
  $('#analogyNo').textContent = data.no;
  $('#routeFeedback').className = 'route-feedback';
  $('#routeFeedback').textContent = '';
  renderAnswer();
}
function renderAnswer() {
  const answer = $('#routeAnswer');
  if (!state.answer.length) {
    answer.className = 'route-answer empty';
    answer.innerHTML = '<span>從第一個發生的動作開始</span>';
    return;
  }
  answer.className = 'route-answer';
  answer.innerHTML = state.answer.map((step) => `<span class="answer-chip">${step}</span>`).join('');
}
$$('.route-tab').forEach((tab) => {
  tab.addEventListener('click', () => {
    state.currentRoute = tab.dataset.route;
    $$('.route-tab').forEach((t) => t.classList.toggle('active', t === tab));
    renderRoute();
  });
});
$('#checkRoute').addEventListener('click', () => {
  const correct = routeData[state.currentRoute].steps;
  const ok = state.answer.length === correct.length && state.answer.every((step, i) => step === correct[i]);
  const feedback = $('#routeFeedback');
  if (ok) {
    state.completedRoutes.add(state.currentRoute);
    feedback.className = 'route-feedback success';
    feedback.textContent = `正確。你已完成${routeData[state.currentRoute].name}的振動路線。`;
  } else {
    feedback.className = 'route-feedback error';
    feedback.textContent = state.answer.length < correct.length ? '路線還沒有排完，請把所有元件加入。' : '順序還需要調整。想想能量最先從哪裡進入樂器。';
  }
});
$('#resetRoute').addEventListener('click', renderRoute);
renderRoute();

// Classification challenge
const cardPool = $('#cardPool');
const sortZones = $$('.sort-zone');
const groupNames = { pool: '待分類區', 1: '第 1 組', 2: '第 2 組', 3: '第 3 組' };

function playSimpleTone(frequency) {
  audioContext ||= new (window.AudioContext || window.webkitAudioContext)();
  const now = audioContext.currentTime;
  const oscillator = audioContext.createOscillator();
  const gain = audioContext.createGain();
  oscillator.type = 'sine';
  oscillator.frequency.setValueAtTime(frequency, now);
  gain.gain.setValueAtTime(.0001, now);
  gain.gain.exponentialRampToValueAtTime(.16, now + .02);
  gain.gain.exponentialRampToValueAtTime(.0001, now + 1.15);
  oscillator.connect(gain).connect(audioContext.destination);
  oscillator.start(now);
  oscillator.stop(now + 1.2);
}

function moveCard(card) {
  const current = state.classification[card.dataset.cardId] || 'pool';
  const next = current === 'pool' ? '1' : current === '1' ? '2' : current === '2' ? '3' : 'pool';
  state.classification[card.dataset.cardId] = next;
  const destination = next === 'pool' ? cardPool : $(`.sort-zone[data-zone="${next}"]`);
  destination.append(card);
  $('#classificationStatus').textContent = `${card.querySelector('span').textContent} ${card.dataset.note} 已移到${groupNames[next]}。`;
}

$$('.sort-card').forEach((card) => {
  state.classification[card.dataset.cardId] = 'pool';
  card.addEventListener('click', (event) => {
    if (event.target.closest('.card-audio')) return;
    moveCard(card);
  });
  card.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      moveCard(card);
    }
  });
});

$$('.card-audio').forEach((button) => {
  button.addEventListener('click', async (event) => {
    event.stopPropagation();
    if (button.dataset.audio) {
      try { await new Audio(button.dataset.audio).play(); }
      catch { button.textContent = '×'; }
    } else {
      playSimpleTone(Number(button.dataset.tone));
    }
  });
});

$('#saveFirstSort').addEventListener('click', () => {
  const rule = $('#classificationRule').value.trim();
  const sortedCount = Object.values(state.classification).filter((group) => group !== 'pool').length;
  if (!rule || sortedCount < 5) {
    $('#classificationStatus').textContent = !rule ? '請先寫下分類規則。' : '請先把五張卡片都分組。';
    return;
  }
  state.firstClassification = { rule, groups: { ...state.classification } };
  $('#classificationStatus').textContent = `已保存第一次分類：「${rule}」。現在可以加入克拉尼證據。`;
  $('#saveFirstSort').textContent = '第一次分類已保存 ✓';
});

$('#revealEvidence').addEventListener('click', () => {
  if (!state.firstClassification) {
    $('#classificationStatus').textContent = '請先完成並保存第一次分類，再加入新證據。';
    return;
  }
  state.evidenceRevealed = true;
  $('.classification-lab').classList.add('evidence-on');
  $('#evidenceReveal').hidden = false;
  $('#revealEvidence').textContent = '克拉尼證據已加入 ✓';
  $('#classificationStatus').textContent = '請觀察五張卡片下方的頻率模式，再移動卡片完成第二次分類。';
  $('#evidenceReveal').scrollIntoView({ behavior: 'smooth', block: 'center' });
});

// Report
$('#reportDate').textContent = new Intl.DateTimeFormat('zh-TW', { dateStyle: 'medium' }).format(new Date());
$('#generateReport').addEventListener('click', () => {
  const reflection = $('#classificationReflection').value.trim();
  const currentGroups = Object.entries(state.classification)
    .filter(([, group]) => group !== 'pool')
    .reduce((acc, [id, group]) => {
      acc[group] ||= [];
      const card = $(`.sort-card[data-card-id="${id}"]`);
      acc[group].push(`${card.querySelector('span').textContent} ${card.dataset.note}`);
      return acc;
    }, {});
  const grouping = Object.entries(currentGroups).map(([group, cards]) => {
    const customName = $(`.group-name[data-group-name="${group}"]`).value.trim();
    return `${customName || `第${group}組`}：${cards.join('、')}`;
  }).join('；');
  $('#reportSpectrum').textContent = state.comparedSpectrum ? '同一個 A4 可以具有不同的泛音分布；只留下基頻後，樂器的音色身分明顯減弱。' : '尚未完成三件樂器的比較。';
  $('#reportPlate').textContent = state.plateMode === 'none' ? '必須掃描頻率才能找到特定板子的共振點，不能先假設某個音一定形成圖形。' : `比較了 Iowa State 實驗中的 ${state.plateMode} Hz 模式：${plateMessages[state.plateMode].title}；也知道這個頻率不能直接套用到另一塊板子。`;
  $('#reportRoute').textContent = state.completedRoutes.size ? `已完成：${[...state.completedRoutes].map((key) => routeData[key].name).join('、')}。` : '尚未完成樂器振動路線。';
  $('#reportDesign').textContent = state.firstClassification
    ? `第一次規則：「${state.firstClassification.rule}」。${grouping || '第二次分類尚未完成。'}${reflection ? ` 修正理由：${reflection}` : ' 尚未填寫修正理由。'}`
    : '尚未保存第一次分類。';
  $('#reportEmpty').hidden = true;
  $('#reportContent').hidden = false;
  $('#reportCard').scrollIntoView({ behavior: 'smooth', block: 'center' });
});

// Keep canvases crisp after layout changes.
addEventListener('resize', () => {
  drawSpectrum();
  assignTargets();
  if (!$('#fingerprints').hidden) Object.keys(fingerprintMeta).forEach((key) => drawFingerprint(key));
});

