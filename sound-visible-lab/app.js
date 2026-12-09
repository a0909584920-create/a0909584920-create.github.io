let currentAudio = null;
let audioStopTimer = null;
const listened = new Set();

function playSample(source, maxSeconds = null) {
  if (audioStopTimer) { clearTimeout(audioStopTimer); audioStopTimer = null; }
  if (currentAudio) { currentAudio.pause(); currentAudio.currentTime = 0; }
  currentAudio = new Audio(source);
  currentAudio.volume = 0.84;
  currentAudio.play().catch(() => {});
  if (maxSeconds) audioStopTimer = setTimeout(() => {
    currentAudio.pause(); currentAudio.currentTime = 0;
  }, maxSeconds * 1000);
  return currentAudio;
}

document.querySelectorAll(".mystery-card").forEach((button) => button.addEventListener("click", () => {
  document.querySelectorAll(".mystery-card").forEach((item) => item.classList.remove("playing"));
  button.classList.add("playing");
  listened.add(button.dataset.index);
  const audio = playSample(button.dataset.sample, Number(button.dataset.maxSeconds) || null);
  document.querySelector("#listenStatus").textContent = `正在播放未知聲音 ${String(Number(button.dataset.index) + 1).padStart(2, "0")}；已聽 ${listened.size}／3`;
  document.querySelector("#revealInstruments").disabled = listened.size < 3;
  audio.addEventListener("ended", () => button.classList.remove("playing"), { once: true });
}));

document.querySelector("#revealInstruments").addEventListener("click", () => {
  document.querySelector("#instrumentReveal").hidden = false;
  document.querySelectorAll(".mystery-card").forEach((button) => {
    button.querySelector("strong").textContent = `${button.dataset.name} A4`;
    button.querySelector("small").textContent = "再次播放並核對線索";
  });
  document.querySelector("#listenStatus").textContent = "答案揭曉：音高相同，音色仍可辨認。";
});

const dominoData = {
  piano: ["按下琴鍵", "琴槌敲擊琴弦", "琴弦振動", "響板與琴身放大聲音"],
  violin: ["拉動琴弓", "弓毛摩擦琴弦", "琴弦振動", "琴橋把振動傳入琴身"],
  flute: ["吹氣", "氣流碰到吹口邊緣", "管內空氣柱振動", "聲音由管身向外傳出"],
};
const dominoIcons = {
  "按下琴鍵":"🎹", "琴槌敲擊琴弦":"↘│", "琴弦振動":"〰", "響板與琴身放大聲音":"◉)))",
  "拉動琴弓":"╱↔", "弓毛摩擦琴弦":"╱≋", "琴橋把振動傳入琴身":"♢)))",
  "吹氣":"≈→", "氣流碰到吹口邊緣":"→◁", "管內空氣柱振動":"(〰)", "聲音由管身向外傳出":"━)))",
};
let activeInstrument = "piano";
let dominoStep = 0;
let dominoSelection = [];
const dominoAudio = {
  piano: { source: "https://sound-visible-lab-kaiwen.a135791161.chatgpt.site/assets/a4/piano-a4.wav", seconds: null },
  violin: { source: "https://sound-visible-lab-kaiwen.a135791161.chatgpt.site/assets/provided/violin-user.mp3", seconds: 4.5 },
  flute: { source: "https://sound-visible-lab-kaiwen.a135791161.chatgpt.site/assets/provided/flute-user.mp3", seconds: 4.5 },
};
function shuffled(items) { return [...items].sort(() => Math.random() - 0.5); }
function renderDomino() {
  dominoStep = 0;
  dominoSelection = [];
  document.querySelector("#pushDomino").disabled = true;
  const verifyLink = document.querySelector("#goVerify");
  verifyLink.classList.add("is-disabled");
  verifyLink.setAttribute("aria-disabled", "true");
  const board = document.querySelector("#dominoBoard");
  board.innerHTML = "";
  shuffled(dominoData[activeInstrument]).forEach((label) => {
    const button = document.createElement("button");
    button.type = "button"; button.dataset.label = label;
    button.innerHTML = `<span class="domino-visual" aria-hidden="true">${dominoIcons[label] || "〰"}</span><span class="domino-label">${label}</span>`;
    button.addEventListener("click", () => chooseDomino(button));
    board.appendChild(button);
  });
  document.querySelector("#dominoFeedback").textContent = "請依照目前的理解，依序選出四個步驟。";
}
function chooseDomino(button) {
  button.classList.add("selected"); button.disabled = true; button.style.order = dominoStep;
  button.dataset.step = dominoStep;
  dominoSelection.push(button.dataset.label);
  button.querySelector(".domino-label").textContent = `${dominoStep + 1}. ${button.dataset.label}`; dominoStep += 1;
  if (dominoStep === 4) {
    document.querySelector("#pushDomino").disabled = false;
    document.querySelector("#dominoFeedback").textContent = "初次排列已完成。先推倒並保留答案，再到活動三核對證據。";
  } else document.querySelector("#dominoFeedback").textContent = `已排入 ${dominoStep}／4；網站暫時不公布對錯。`;
}
document.querySelectorAll(".domino-tab").forEach((button) => button.addEventListener("click", () => {
  document.querySelectorAll(".domino-tab").forEach((item) => item.classList.remove("active"));
  button.classList.add("active"); activeInstrument = button.dataset.instrument; renderDomino();
}));
document.querySelector("#resetDomino").addEventListener("click", renderDomino);
document.querySelector("#goVerify").addEventListener("click", (event) => {
  if (event.currentTarget.getAttribute("aria-disabled") === "true") event.preventDefault();
});
function dominoClick(pitch = 1) {
  const AudioEngine = window.AudioContext || window.webkitAudioContext;
  if (!AudioEngine) return;
  const engine = new AudioEngine(); const oscillator = engine.createOscillator(); const gain = engine.createGain();
  oscillator.type = "triangle"; oscillator.frequency.value = 105 * pitch;
  gain.gain.setValueAtTime(.16, engine.currentTime); gain.gain.exponentialRampToValueAtTime(.001, engine.currentTime + .075);
  oscillator.connect(gain).connect(engine.destination); oscillator.start(); oscillator.stop(engine.currentTime + .08);
}
document.querySelector("#pushDomino").addEventListener("click", () => {
  const push = document.querySelector("#pushDomino"); push.disabled = true;
  const isCorrect = dominoSelection.every((label, index) => label === dominoData[activeInstrument][index]);
  const cards = [...document.querySelectorAll("#dominoBoard button")].sort((a, b) => Number(a.dataset.step) - Number(b.dataset.step));
  cards.forEach((card, index) => setTimeout(() => {
    card.classList.add("falling"); dominoClick(1 + index * .08);
    if (index === cards.length - 1) setTimeout(() => {
      if (isCorrect) {
        const sound = dominoAudio[activeInstrument]; playSample(sound.source, sound.seconds);
        document.querySelector("#dominoFeedback").textContent = "因果順序正確，成功聽見樂器聲音！仍可到活動三查看完整發聲證據。";
      } else {
        document.querySelector("#dominoFeedback").textContent = "骨牌倒下了，卻沒有形成聲音：因果順序還有問題。請到活動三找證據，再返回修改。";
      }
      const verifyLink = document.querySelector("#goVerify");
      verifyLink.classList.remove("is-disabled");
      verifyLink.setAttribute("aria-disabled", "false");
    }, 330);
  }, index * 330));
});
renderDomino();

const formationCanvas = document.querySelector("#formationCanvas");
const formationContext = formationCanvas.getContext("2d");
let formationFrame = null;

function playFormationAnimation() {
  const image = document.querySelector("#plateImage");
  const frame = document.querySelector(".plate-frame");
  if (!image.complete || !image.naturalWidth) return;
  if (formationFrame) cancelAnimationFrame(formationFrame);

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const width = frame.clientWidth; const height = frame.clientHeight;
  formationCanvas.width = Math.round(width * dpr); formationCanvas.height = Math.round(height * dpr);
  formationContext.setTransform(dpr, 0, 0, dpr, 0, 0);

  const sampleWidth = 180;
  const sampleHeight = Math.max(1, Math.round(sampleWidth * image.naturalHeight / image.naturalWidth));
  const sampleCanvas = document.createElement("canvas");
  sampleCanvas.width = sampleWidth; sampleCanvas.height = sampleHeight;
  const sampleContext = sampleCanvas.getContext("2d", { willReadFrequently: true });
  sampleContext.drawImage(image, 0, 0, sampleWidth, sampleHeight);
  const pixels = sampleContext.getImageData(0, 0, sampleWidth, sampleHeight).data;
  const candidates = [];
  for (let y = 4; y < sampleHeight - 4; y += 2) for (let x = 5; x < sampleWidth - 5; x += 2) {
    const index = (y * sampleWidth + x) * 4;
    const r = pixels[index]; const g = pixels[index + 1]; const b = pixels[index + 2];
    const brightness = (r + g + b) / 3; const spread = Math.max(r, g, b) - Math.min(r, g, b);
    if (brightness > 132 && spread < 42 && Math.random() < .34) candidates.push({ x, y });
  }
  if (!candidates.length) return;

  const scale = Math.min(width / image.naturalWidth, height / image.naturalHeight);
  const drawWidth = image.naturalWidth * scale; const drawHeight = image.naturalHeight * scale;
  const offsetX = (width - drawWidth) / 2; const offsetY = (height - drawHeight) / 2;
  const count = Math.min(320, candidates.length);
  const particles = Array.from({ length: count }, (_, index) => {
    const target = candidates[Math.floor(index * candidates.length / count)];
    return {
      sx: offsetX + Math.random() * drawWidth,
      sy: offsetY + Math.random() * drawHeight,
      tx: offsetX + target.x / sampleWidth * drawWidth,
      ty: offsetY + target.y / sampleHeight * drawHeight,
      size: .8 + Math.random() * 1.4,
    };
  });

  formationCanvas.classList.add("playing");
  const start = performance.now();
  function animate(now) {
    const progress = Math.min(1, (now - start) / 3000);
    const eased = 1 - Math.pow(1 - progress, 3);
    formationContext.clearRect(0, 0, width, height);
    formationContext.fillStyle = `rgba(4,24,30,${.76 * (1 - progress)})`;
    formationContext.fillRect(0, 0, width, height);
    particles.forEach((particle) => {
      const jitter = (1 - eased) * 7;
      const x = particle.sx + (particle.tx - particle.sx) * eased + (Math.random() - .5) * jitter;
      const y = particle.sy + (particle.ty - particle.sy) * eased + (Math.random() - .5) * jitter;
      formationContext.beginPath(); formationContext.arc(x, y, particle.size, 0, Math.PI * 2);
      formationContext.fillStyle = `rgba(255,250,230,${.55 + eased * .4})`; formationContext.fill();
    });
    if (progress < 1) formationFrame = requestAnimationFrame(animate);
    else setTimeout(() => formationCanvas.classList.remove("playing"), 450);
  }
  formationFrame = requestAnimationFrame(animate);
}

document.querySelector("#playFormation").addEventListener("click", playFormationAnimation);

document.querySelectorAll(".plate-tab").forEach((button) => button.addEventListener("click", () => {
  document.querySelectorAll(".plate-tab").forEach((item) => item.classList.remove("active")); button.classList.add("active");
  const hz = button.dataset.hz; const image = document.querySelector("#plateImage");
  image.addEventListener("load", playFormationAnimation, { once: true });
  image.src = `https://sound-visible-lab-kaiwen.a135791161.chatgpt.site/assets/chladni/isu-${hz}hz.png`; image.alt = `克拉尼板在${hz} Hz共振時的真實沙粒圖形`;
  document.querySelector("#plateHz").textContent = `${hz} Hz`;
}));

document.querySelectorAll("[data-claim]").forEach((button) => button.addEventListener("click", () => {
  const feedback = document.querySelector("#claimFeedback");
  if (button.dataset.claim === "true") feedback.textContent = "有證據支持：沙粒排列能呈現這塊板的節線與振動模式。";
  if (button.dataset.claim === "conditional") feedback.textContent = "正確，但要加條件：頻率、板材、尺寸、固定方式或驅動位置改變，結果都可能不同。";
  if (button.dataset.claim === "false") feedback.textContent = "超過證據範圍：這些圖案屬於板面條件，不能直接當成樂器身分或固定指紋。";
}));

document.querySelectorAll("[data-range-demo]").forEach((button) => button.addEventListener("click", () => {
  document.querySelectorAll(".range-row").forEach((row) => row.classList.remove("active")); button.classList.add("active");
  playSample(button.dataset.rangeDemo, Number(button.dataset.maxSeconds) || null);
  document.querySelector("#rangeStatus").textContent = `正在播放${button.dataset.rangeName}的A4（440 Hz）。三件樂器都能演奏這個音高，但音色仍不相同。`;
}));

const unlockInstrument = document.querySelector("#unlockInstrument");
const unlockClue = document.querySelector("#unlockClue");
const unlockMechanism = document.querySelector("#unlockMechanism");
const unlockStatus = document.querySelector("#unlockStatus");
const finalMessage = document.querySelector("#finalMessage");
document.querySelector("#playUnlockSound").addEventListener("click", () => {
  playSample("https://sound-visible-lab-kaiwen.a135791161.chatgpt.site/assets/provided/violin-user.mp3", 4.5);
  unlockStatus.textContent = "聲音播放中：請先判斷，再與組員比較理由。";
});
document.querySelector("#checkUnlock").addEventListener("click", () => {
  finalMessage.hidden = true;
  if (!unlockInstrument.value || !unlockClue.value || !unlockMechanism.value) { unlockStatus.textContent = "還有欄位未完成，請補齊整條證據鏈。"; return; }
  const correct = unlockInstrument.value === "violin" && unlockClue.value === "friction" && unlockMechanism.value === "bow";
  if (correct) { unlockStatus.textContent = "證據一致，成功解鎖！"; finalMessage.hidden = false; return; }
  const problems = [];
  if (unlockInstrument.value !== "violin") problems.push("樂器判斷");
  if (unlockClue.value !== "friction") problems.push("聽覺線索");
  if (unlockMechanism.value !== "bow") problems.push("發聲機制");
  unlockStatus.textContent = `${problems.join("、")}尚未與聲音證據一致。請重聽、討論後修改；系統不直接公布答案。`;
});
document.querySelector("#resetUnlock").addEventListener("click", () => {
  unlockInstrument.value = ""; unlockClue.value = ""; unlockMechanism.value = ""; finalMessage.hidden = true;
  unlockStatus.textContent = "請重新播放並完成判斷。";
});

const canvas = document.querySelector("#heroCanvas");
const context = canvas.getContext("2d");
let frame = 0;
function drawHero() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2); const rect = canvas.getBoundingClientRect();
  canvas.width = rect.width * dpr; canvas.height = rect.height * dpr; context.scale(dpr, dpr);
  const cx = rect.width * .8; const cy = rect.height * .52; context.clearRect(0, 0, rect.width, rect.height);
  context.strokeStyle = "rgba(239,185,90,.23)"; context.lineWidth = 1.2;
  for (let radius = 50; radius < Math.min(rect.width, rect.height) * .6; radius += 34) {
    context.beginPath();
    for (let angle = 0; angle <= Math.PI * 2 + .04; angle += .04) {
      const wobble = Math.sin(angle * 4 + radius * .025) * 9;
      const x = cx + Math.cos(angle) * (radius + wobble); const y = cy + Math.sin(angle) * (radius * .72 + wobble);
      angle === 0 ? context.moveTo(x, y) : context.lineTo(x, y);
    }
    context.stroke();
  }
}
window.addEventListener("resize", () => { cancelAnimationFrame(frame); frame = requestAnimationFrame(drawHero); });
drawHero();

