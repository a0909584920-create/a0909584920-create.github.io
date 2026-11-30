const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];

const state = { scene: "indoor", language: "zh-TW", timer: null, audio: null, startedAt: 0, level: "urgent", flashAnimation: null };

const copy = {
  "zh-TW": {
    ready: "選擇下方設定\n開始體驗", attention: "注意可能搖晃", urgent: "地震！立即趴下、掩護、穩住！",
    info: "所在地預估震度5弱，請持續保護頭頸。", indoor: "遠離玻璃及懸掛物。", outdoor: "遠離建築物、招牌及電線。", transit: "抓緊扶手，請勿奔跑或任意下車。",
    drop: "趴下", cover: "掩護", hold: "穩住", attentionStage: "注意級概念警訊", urgentStage: "立即行動級概念警訊",
    acknowledge: "我已採取保護動作", stop: "停止模擬", finish: "結束模擬", reaction: "反應時間", reactionHint: "此數據僅供原型測試。",
    postButton: "查看震後指引", postStage: "震後行動指引", postPrimary: "先檢查傷者與火源", postSecondary: "請勿搭乘電梯。未收到疏散指示前，留在安全位置。",
    publicStage: "公共場所警訊模式", publicNote: "公共廣播＋電子看板＋警示燈｜無手機者備援", disclaimer: "學生概念原型｜原創示範音效，非官方警報", close: "關閉",
    scenes: {
      indoor: { attention: "可能搖晃，先遠離玻璃與懸掛物。", urgent: "室內地震！趴下、掩護、穩住！", detail: "遠離玻璃，不要搭電梯，保護頭頸。", steps: ["趴下", "掩護", "穩住"], post: "不要搭乘電梯；檢查傷者與火源，確認收到疏散指示後再移動。" },
      outdoor: { attention: "可能搖晃，先遠離建築物、招牌與電線。", urgent: "室外地震！留在戶外，立即遠離建築物！", detail: "避開招牌、玻璃與電線，保護頭頸。", steps: ["留在戶外", "遠離建物", "保護頭頸"], post: "留意掉落物、破裂路面與電線；確認安全路線後再前往空曠處。" },
      transit: { attention: "可能搖晃，立即抓穩扶手並保持低姿勢。", urgent: "交通工具搖晃！抓穩扶手，不要奔跑！", detail: "不要自行下車，聽從駕駛或工作人員指示。", steps: ["抓緊扶手", "保持低姿", "勿自行下車"], post: "不要自行開門或下車；確認車外環境安全並依工作人員指示行動。" }
    }
  },
  "en-US": {
    ready: "Choose your settings\nto begin", attention: "Shaking may occur", urgent: "Earthquake! Drop, cover, and hold on!",
    info: "Estimated local intensity: 5-lower. Protect your head and neck.", indoor: "Stay away from windows and hanging objects.", outdoor: "Move away from buildings, signs, and power lines.", transit: "Hold on. Do not run or exit without instruction.",
    drop: "Drop", cover: "Cover", hold: "Hold on", attentionStage: "ATTENTION-LEVEL CONCEPT ALERT", urgentStage: "TAKE-ACTION CONCEPT ALERT",
    acknowledge: "I have taken protective action", stop: "Stop demo", finish: "Finish demo", reaction: "Response time", reactionHint: "Prototype test data only.",
    postButton: "View post-shaking guidance", postStage: "POST-SHAKING GUIDANCE", postPrimary: "Check for injuries and fire", postSecondary: "Do not use elevators. Stay in a safe place until evacuation is officially advised.",
    publicStage: "PUBLIC-SPACE ALERT MODE", publicNote: "Public address + display + warning light | Backup for people without phones", disclaimer: "Student concept prototype | Original demo sound, not an official alert", close: "Close",
    scenes: {
      indoor: { attention: "Shaking may occur. Move away from glass and hanging objects.", urgent: "Indoor earthquake! Drop, cover, and hold on!", detail: "Stay away from glass. Do not use elevators. Protect your head and neck.", steps: ["Drop", "Cover", "Hold on"], post: "Do not use elevators. Check for injuries and fire; move only after evacuation guidance." },
      outdoor: { attention: "Shaking may occur. Move away from buildings, signs, and power lines.", urgent: "Outdoor earthquake! Stay outside and move away from buildings!", detail: "Avoid signs, glass, and power lines. Protect your head and neck.", steps: ["Stay outside", "Move away", "Protect head"], post: "Watch for falling objects, damaged roads, and power lines; use a confirmed safe route." },
      transit: { attention: "Shaking may occur. Hold on and keep a low posture.", urgent: "Vehicle shaking! Hold on and do not run!", detail: "Do not exit on your own. Follow staff instructions.", steps: ["Hold on", "Stay low", "Do not exit"], post: "Do not open doors or exit on your own; follow staff after the outside area is confirmed safe." }
    }
  },
  "vi-VN": {
    ready: "Chọn cài đặt\nđể bắt đầu", attention: "Có thể xảy ra rung lắc", urgent: "Động đất! Hạ thấp người, che chắn và bám chắc!",
    info: "Cường độ dự kiến tại địa phương: cấp 5 yếu. Hãy bảo vệ đầu và cổ.", indoor: "Tránh xa cửa kính và vật treo.", outdoor: "Tránh xa tòa nhà, biển hiệu và đường dây điện.", transit: "Bám chắc, không chạy hoặc tự ý xuống xe.",
    drop: "Hạ thấp", cover: "Che chắn", hold: "Bám chắc", attentionStage: "CẢNH BÁO CHÚ Ý", urgentStage: "CẢNH BÁO HÀNH ĐỘNG NGAY",
    acknowledge: "Tôi đã thực hiện bảo vệ", stop: "Dừng mô phỏng", finish: "Kết thúc", reaction: "Thời gian phản ứng", reactionHint: "Chỉ là dữ liệu thử nghiệm nguyên mẫu.",
    postButton: "Xem hướng dẫn sau rung lắc", postStage: "HƯỚNG DẪN SAU RUNG LẮC", postPrimary: "Kiểm tra người bị thương và nguồn lửa", postSecondary: "Không dùng thang máy. Ở nơi an toàn cho đến khi có hướng dẫn sơ tán.",
    publicStage: "CHẾ ĐỘ CẢNH BÁO NƠI CÔNG CỘNG", publicNote: "Loa phát thanh + bảng điện tử + đèn cảnh báo | Dự phòng khi không có điện thoại", disclaimer: "Nguyên mẫu sinh viên | Âm thanh minh họa, không phải cảnh báo chính thức", close: "Đóng",
    scenes: {
      indoor: { attention: "Có thể rung lắc. Tránh xa kính và vật treo.", urgent: "Động đất trong nhà! Hạ thấp người, che chắn và bám chắc!", detail: "Tránh xa kính, không dùng thang máy và bảo vệ đầu cổ.", steps: ["Hạ thấp", "Che chắn", "Bám chắc"], post: "Không dùng thang máy; kiểm tra người bị thương và nguồn lửa trước khi di chuyển." },
      outdoor: { attention: "Có thể rung lắc. Tránh xa tòa nhà, biển hiệu và dây điện.", urgent: "Động đất ngoài trời! Ở ngoài và tránh xa tòa nhà!", detail: "Tránh biển hiệu, kính và dây điện; bảo vệ đầu cổ.", steps: ["Ở ngoài", "Tránh tòa nhà", "Bảo vệ đầu"], post: "Chú ý vật rơi, đường hỏng và dây điện; chỉ đi theo lộ trình an toàn." },
      transit: { attention: "Có thể rung lắc. Bám chắc và giữ tư thế thấp.", urgent: "Xe đang rung! Bám chắc và không chạy!", detail: "Không tự ý xuống xe; làm theo hướng dẫn của nhân viên.", steps: ["Bám chắc", "Giữ thấp", "Không xuống xe"], post: "Không tự mở cửa hoặc xuống xe; làm theo hướng dẫn sau khi bên ngoài được xác nhận an toàn." }
    }
  },
  "id-ID": {
    ready: "Pilih pengaturan\nuntuk memulai", attention: "Guncangan mungkin terjadi", urgent: "Gempa! Merunduk, berlindung, dan berpegangan!",
    info: "Perkiraan intensitas lokal: 5-lemah. Lindungi kepala dan leher.", indoor: "Jauhi kaca dan benda gantung.", outdoor: "Jauhi bangunan, papan, dan kabel listrik.", transit: "Berpegangan. Jangan berlari atau turun tanpa arahan.",
    drop: "Merunduk", cover: "Berlindung", hold: "Berpegangan", attentionStage: "PERINGATAN TINGKAT WASPADA", urgentStage: "PERINGATAN BERTINDAK SEKARANG",
    acknowledge: "Saya sudah melakukan tindakan perlindungan", stop: "Hentikan demo", finish: "Selesai", reaction: "Waktu respons", reactionHint: "Hanya data uji prototipe.",
    postButton: "Lihat panduan setelah guncangan", postStage: "PANDUAN SETELAH GUNCANGAN", postPrimary: "Periksa cedera dan sumber api", postSecondary: "Jangan gunakan lift. Tetap di tempat aman sampai ada arahan evakuasi.",
    publicStage: "MODE PERINGATAN RUANG PUBLIK", publicNote: "Pengeras suara + layar + lampu peringatan | Cadangan tanpa ponsel", disclaimer: "Prototipe mahasiswa | Suara demo asli, bukan peringatan resmi", close: "Tutup",
    scenes: {
      indoor: { attention: "Guncangan mungkin terjadi. Jauhi kaca dan benda gantung.", urgent: "Gempa di dalam ruangan! Merunduk, berlindung, dan berpegangan!", detail: "Jauhi kaca, jangan gunakan lift, dan lindungi kepala serta leher.", steps: ["Merunduk", "Berlindung", "Berpegangan"], post: "Jangan gunakan lift; periksa cedera dan sumber api sebelum bergerak." },
      outdoor: { attention: "Guncangan mungkin terjadi. Jauhi bangunan, papan, dan kabel.", urgent: "Gempa di luar ruangan! Tetap di luar dan jauhi bangunan!", detail: "Hindari papan, kaca, dan kabel; lindungi kepala serta leher.", steps: ["Tetap di luar", "Jauhi bangunan", "Lindungi kepala"], post: "Waspadai benda jatuh, jalan rusak, dan kabel; gunakan rute yang sudah dipastikan aman." },
      transit: { attention: "Guncangan mungkin terjadi. Berpegangan dan tetap merunduk.", urgent: "Kendaraan berguncang! Berpegangan dan jangan berlari!", detail: "Jangan turun sendiri; ikuti arahan petugas.", steps: ["Berpegangan", "Tetap rendah", "Jangan turun"], post: "Jangan membuka pintu atau turun sendiri; ikuti arahan setelah area luar dipastikan aman." }
    }
  }
};

const els = {
  screen: $("#phoneScreen"), pill: $("#statePill span"), primary: $("#primaryMessage"), secondary: $("#secondaryMessage"),
  kicker: $("#alertKicker"), steps: $("#actionSteps"), fill: $("#levelFill"), flash: $("#flashLayer"), public: $("#publicOverlay"),
  publicMessage: $("#publicMessage"), overlay: $("#alertOverlay"), overlayStage: $("#overlayStage"), overlayPrimary: $("#overlayPrimary"),
  overlaySecondary: $("#overlaySecondary"), overlayActions: $("#overlayActions"), ack: $("#ackActionBtn"), reaction: $("#reactionResult"), reactionTime: $("#reactionTime")
};

function selectedCopy() { return copy[state.language]; }
function selectedSceneCopy() { return selectedCopy().scenes[state.scene]; }
function format(text) { return text.replace("\n", "<br>"); }

function setScene(scene) {
  state.scene = scene;
  $$("#sceneOptions .choice").forEach(btn => {
    const active = btn.dataset.scene === scene;
    btn.classList.toggle("active", active);
    btn.setAttribute("aria-pressed", String(active));
  });
  updatePublicMode();
}

function clearTimer() {
  if (state.timer) window.clearTimeout(state.timer);
  state.timer = null;
  window.speechSynthesis?.cancel();
}

function tone(level) {
  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    const ctx = state.audio || new AudioContext();
    state.audio = ctx;
    const notes = level === "urgent" ? [[0,523],[.18,659],[.36,784],[.72,523],[.90,659],[1.08,784]] : [[0,440],[.62,554],[1.24,440]];
    notes.forEach(([offset, frequency]) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = level === "urgent" ? "triangle" : "sine";
      osc.frequency.value = frequency;
      gain.gain.setValueAtTime(.0001, ctx.currentTime + offset);
      gain.gain.exponentialRampToValueAtTime(.12, ctx.currentTime + offset + .025);
      gain.gain.exponentialRampToValueAtTime(.0001, ctx.currentTime + offset + .18);
      osc.connect(gain).connect(ctx.destination);
      osc.start(ctx.currentTime + offset);
      osc.stop(ctx.currentTime + offset + .2);
    });
  } catch (_) { /* Sound is optional in the web prototype. */ }
}

function speak(text, options = {}) {
  if (!("speechSynthesis" in window)) return;
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = state.language;
  utterance.rate = options.slow || $("#elderMode").checked || $("#visionMode").checked ? .72 : .9;
  utterance.volume = 1;
  if (!options.append) window.speechSynthesis.cancel();
  window.speechSynthesis.speak(utterance);
}

function tactile(level) {
  if (!("vibrate" in navigator)) return;
  const strong = $("#hearingMode").checked;
  if (level === "urgent") navigator.vibrate(strong ? [650,100,650,100,850] : [320,120,320,120,520]);
  else navigator.vibrate(strong ? [320,260,320] : [170,420,170]);
}

function screenFlash(level, force = false) {
  if (!force && (!$("#flashMode").checked && !$("#hearingMode").checked)) return;
  if (!force && document.hidden) return;
  state.flashAnimation?.cancel();
  els.flash.classList.remove("flash");
  const flashes = level === "urgent" ? 4 : 2;
  const frames = [];
  for (let i = 0; i < flashes; i += 1) {
    frames.push({ opacity: 0, offset: i / flashes });
    frames.push({ opacity: .92, offset: (i + .25) / flashes });
    frames.push({ opacity: 0, offset: (i + .58) / flashes });
  }
  frames.push({ opacity: 0, offset: 1 });
  if (typeof els.flash.animate === "function") {
    state.flashAnimation = els.flash.animate(frames, { duration: level === "urgent" ? 1800 : 1100, easing: "linear" });
  } else {
    void els.flash.offsetWidth;
    els.flash.style.animationIterationCount = flashes;
    els.flash.classList.add("flash");
  }
}

function setActionLabels(items, prefix) {
  $(prefix + "Drop").textContent = items[0];
  $(prefix + "Cover").textContent = items[1];
  $(prefix + "Hold").textContent = items[2];
}

function localizeOverlay(level) {
  const c = selectedCopy();
  const scene = selectedSceneCopy();
  els.overlayStage.textContent = level === "urgent" ? c.urgentStage : c.attentionStage;
  els.overlayPrimary.textContent = level === "urgent" ? scene.urgent : scene.attention;
  els.overlaySecondary.textContent = scene.detail;
  setActionLabels(scene.steps, "#overlay");
  els.ack.textContent = c.acknowledge;
  $("#stopAlertBtn").textContent = c.stop;
  $("#reactionHint").textContent = c.reactionHint;
  $("#postQuakeBtn").textContent = c.postButton;
  $("#overlayDisclaimer").textContent = c.disclaimer;
}

function openAlert(level) {
  els.overlay.className = `alert-overlay ${level === "attention" ? "attention-overlay" : ""}`;
  els.overlay.hidden = false;
  els.overlayActions.hidden = level !== "urgent";
  els.ack.hidden = false;
  els.reaction.hidden = true;
  localizeOverlay(level);
  state.startedAt = performance.now();
  requestAnimationFrame(() => els.ack.focus());
}

function present(level) {
  clearTimer();
  state.level = level;
  const c = selectedCopy();
  const scene = selectedSceneCopy();
  const urgent = level === "urgent";
  els.screen.className = `phone-screen active-alert ${level}`;
  els.pill.textContent = urgent ? c.urgentStage : c.attentionStage;
  els.kicker.textContent = urgent ? "ACTION NOW" : "BE ALERT";
  els.primary.textContent = urgent ? scene.urgent : scene.attention;
  els.secondary.textContent = scene.detail;
  $$("#actionSteps span").forEach((el, index) => { el.textContent = scene.steps[index]; });
  els.steps.hidden = !urgent;
  els.fill.style.width = urgent ? "100%" : "48%";
  openAlert(level);
  tone(level);
  tactile(level);
  screenFlash(level);
  const visionDetail = $("#visionMode").checked ? ` ${c.info}` : "";
  speak(`${urgent ? scene.urgent : scene.attention} ${scene.detail}${visionDetail}`);
  if (urgent) {
    state.timer = window.setTimeout(() => {
      els.kicker.textContent = "EARTHQUAKE INFORMATION";
      els.secondary.textContent = c.info;
      if (!els.overlay.hidden && els.reaction.hidden) els.overlaySecondary.textContent = c.info;
      if (!$("#visionMode").checked) speak(c.info);
    }, 5200);
  }
}

function acknowledgeAction() {
  const c = selectedCopy();
  const seconds = Math.max(0, (performance.now() - state.startedAt) / 1000).toFixed(1);
  navigator.vibrate?.(0);
  clearTimer();
  els.ack.hidden = true;
  els.reaction.hidden = false;
  els.reactionTime.textContent = `${c.reaction} ${seconds}${state.language === "zh-TW" ? " 秒" : " s"}`;
  els.overlaySecondary.textContent = c.info;
  $("#postQuakeBtn").focus();
}

function showPostQuake() {
  const c = selectedCopy();
  const scene = selectedSceneCopy();
  els.overlay.className = "alert-overlay post-overlay";
  els.overlayStage.textContent = c.postStage;
  els.overlayPrimary.textContent = c.postPrimary;
  els.overlaySecondary.textContent = scene.post;
  els.overlayActions.hidden = true;
  els.ack.hidden = true;
  els.reaction.hidden = true;
  $("#stopAlertBtn").textContent = c.finish;
  speak(`${c.postPrimary} ${scene.post}`, {slow: true});
}

function closeAlert() {
  clearTimer();
  navigator.vibrate?.(0);
  els.overlay.hidden = true;
  reset();
  $("#urgentBtn").focus();
}

function reset() {
  clearTimer();
  navigator.vibrate?.(0);
  const c = selectedCopy();
  els.screen.className = "phone-screen";
  els.pill.textContent = "系統待命中";
  els.kicker.textContent = "READY";
  els.primary.innerHTML = format(c.ready);
  els.secondary.textContent = "原型不連接真實地震速報，所有內容皆為模擬。";
  els.steps.hidden = true;
  els.fill.style.width = "8%";
}

function updatePublicMode() {
  const c = selectedCopy();
  const scene = selectedSceneCopy();
  els.publicMessage.textContent = `${scene.urgent} ${scene.detail}`;
  $("#publicStage").textContent = c.publicStage;
  setActionLabels(scene.steps, "#public");
  $("#publicNote").textContent = c.publicNote;
  $("#closePublicBtn").textContent = c.close;
}

$$("#sceneOptions .choice").forEach(btn => btn.addEventListener("click", () => setScene(btn.dataset.scene)));
$("#languageSelect").addEventListener("change", (event) => { state.language = event.target.value; updatePublicMode(); reset(); });
$("#elderMode").addEventListener("change", (event) => document.body.classList.toggle("elder-mode", event.target.checked));
$("#attentionBtn").addEventListener("click", () => present("attention"));
$("#urgentBtn").addEventListener("click", () => present("urgent"));
$("#resetBtn").addEventListener("click", reset);
$("#flashTestBtn").addEventListener("click", () => screenFlash("attention", true));
$("#ackActionBtn").addEventListener("click", acknowledgeAction);
$("#postQuakeBtn").addEventListener("click", showPostQuake);
$("#stopAlertBtn").addEventListener("click", closeAlert);
$("#publicModeBtn").addEventListener("click", () => {
  const scene = selectedSceneCopy();
  updatePublicMode();
  els.public.hidden = false;
  tone("urgent");
  speak(`${scene.urgent} ${scene.detail}`);
  screenFlash("urgent");
});
$("#closePublicBtn").addEventListener("click", () => { els.public.hidden = true; window.speechSynthesis?.cancel(); });

if ("serviceWorker" in navigator) window.addEventListener("load", () => navigator.serviceWorker.register("sw.js"));
updatePublicMode();
reset();

