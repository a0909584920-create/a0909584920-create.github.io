const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];

const state = { scene: "indoor", language: "zh-TW", audio: null, startedAt: 0, announcement: "", announcementClip: "", voicePlayback: null, flashAnimation: null };

const copy = {
  "zh-TW": {
    ready: "選擇下方設定\n開始體驗", attention: "注意可能搖晃", urgent: "地震！立即趴下、掩護、穩住！",
    info: "請持續保護頭頸。搖晃停止後，再查看震後指引。",
    drop: "趴下", cover: "掩護", hold: "穩住", attentionStage: "注意級概念警訊", urgentStage: "立即行動級概念警訊",
    acknowledge: "我已採取保護動作", stop: "停止模擬", finish: "結束模擬", reaction: "反應時間", reactionHint: "此數據僅供原型測試。",
    postButton: "查看震後指引", postStage: "震後行動指引",
    publicStage: "公共場所警訊模式", publicNote: "公共廣播＋電子看板＋警示燈｜無手機者備援", disclaimer: "學生概念原型｜原創示範音效，非官方警報", close: "關閉",
    scenes: {
      indoor: { attention: "可能搖晃，先遠離玻璃與懸掛物。", urgent: "室內地震！趴下、掩護、穩住！", detail: "遠離玻璃，不要搭電梯，保護頭頸。", steps: ["趴下", "掩護", "穩住"] },
      outdoor: { attention: "可能搖晃，先遠離建築物、招牌與電線。", urgent: "室外地震！留在戶外，立即遠離建築物！", detail: "避開招牌、玻璃與電線，保護頭頸。", steps: ["留在戶外", "遠離建物", "保護頭頸"] },
      transit: { attention: "可能搖晃，立即抓穩扶手並保持低姿勢。", urgent: "交通工具搖晃！抓穩扶手，不要奔跑！", detail: "不要自行下車，聽從駕駛或工作人員指示。", steps: ["抓緊扶手", "保持低姿", "勿自行下車"] }
    }
  },
  "en-US": {
    ready: "Choose your settings\nto begin", attention: "Shaking may occur", urgent: "Earthquake! Drop, cover, and hold on!",
    info: "Keep protecting your head and neck. View the next steps after the shaking stops.",
    drop: "Drop", cover: "Cover", hold: "Hold on", attentionStage: "ATTENTION-LEVEL CONCEPT ALERT", urgentStage: "TAKE-ACTION CONCEPT ALERT",
    acknowledge: "I have taken protective action", stop: "Stop demo", finish: "Finish demo", reaction: "Response time", reactionHint: "Prototype test data only.",
    postButton: "View post-shaking guidance", postStage: "POST-SHAKING GUIDANCE",
    publicStage: "PUBLIC-SPACE ALERT MODE", publicNote: "Public address + display + warning light | Backup for people without phones", disclaimer: "Student concept prototype | Original demo sound, not an official alert", close: "Close",
    scenes: {
      indoor: { attention: "Shaking may occur. Move away from glass and hanging objects.", urgent: "Indoor earthquake! Drop, cover, and hold on!", detail: "Stay away from glass. Do not use elevators. Protect your head and neck.", steps: ["Drop", "Cover", "Hold on"] },
      outdoor: { attention: "Shaking may occur. Move away from buildings, signs, and power lines.", urgent: "Outdoor earthquake! Stay outside and move away from buildings!", detail: "Avoid signs, glass, and power lines. Protect your head and neck.", steps: ["Stay outside", "Move away", "Protect head"] },
      transit: { attention: "Shaking may occur. Hold on and keep a low posture.", urgent: "Vehicle shaking! Hold on and do not run!", detail: "Do not exit on your own. Follow staff instructions.", steps: ["Hold on", "Stay low", "Do not exit"] }
    }
  },
  "vi-VN": {
    ready: "Chọn cài đặt\nđể bắt đầu", attention: "Có thể xảy ra rung lắc", urgent: "Động đất! Hạ thấp người, che chắn và bám chắc!",
    info: "Tiếp tục bảo vệ đầu và cổ. Xem hướng dẫn tiếp theo khi hết rung lắc.",
    drop: "Hạ thấp", cover: "Che chắn", hold: "Bám chắc", attentionStage: "CẢNH BÁO CHÚ Ý", urgentStage: "CẢNH BÁO HÀNH ĐỘNG NGAY",
    acknowledge: "Tôi đã thực hiện bảo vệ", stop: "Dừng mô phỏng", finish: "Kết thúc", reaction: "Thời gian phản ứng", reactionHint: "Chỉ là dữ liệu thử nghiệm nguyên mẫu.",
    postButton: "Xem hướng dẫn sau rung lắc", postStage: "HƯỚNG DẪN SAU RUNG LẮC",
    publicStage: "CHẾ ĐỘ CẢNH BÁO NƠI CÔNG CỘNG", publicNote: "Loa phát thanh + bảng điện tử + đèn cảnh báo | Dự phòng khi không có điện thoại", disclaimer: "Nguyên mẫu sinh viên | Âm thanh minh họa, không phải cảnh báo chính thức", close: "Đóng",
    scenes: {
      indoor: { attention: "Có thể rung lắc. Tránh xa kính và vật treo.", urgent: "Động đất trong nhà! Hạ thấp người, che chắn và bám chắc!", detail: "Tránh xa kính, không dùng thang máy và bảo vệ đầu cổ.", steps: ["Hạ thấp", "Che chắn", "Bám chắc"] },
      outdoor: { attention: "Có thể rung lắc. Tránh xa tòa nhà, biển hiệu và dây điện.", urgent: "Động đất ngoài trời! Ở ngoài và tránh xa tòa nhà!", detail: "Tránh biển hiệu, kính và dây điện; bảo vệ đầu cổ.", steps: ["Ở ngoài", "Tránh tòa nhà", "Bảo vệ đầu"] },
      transit: { attention: "Có thể rung lắc. Bám chắc và giữ tư thế thấp.", urgent: "Xe đang rung! Bám chắc và không chạy!", detail: "Không tự ý xuống xe; làm theo hướng dẫn của nhân viên.", steps: ["Bám chắc", "Giữ thấp", "Không xuống xe"] }
    }
  },
  "id-ID": {
    ready: "Pilih pengaturan\nuntuk memulai", attention: "Guncangan mungkin terjadi", urgent: "Gempa! Merunduk, berlindung, dan berpegangan!",
    info: "Terus lindungi kepala dan leher. Lihat langkah selanjutnya setelah guncangan berhenti.",
    drop: "Merunduk", cover: "Berlindung", hold: "Berpegangan", attentionStage: "PERINGATAN TINGKAT WASPADA", urgentStage: "PERINGATAN BERTINDAK SEKARANG",
    acknowledge: "Saya sudah melakukan tindakan perlindungan", stop: "Hentikan demo", finish: "Selesai", reaction: "Waktu respons", reactionHint: "Hanya data uji prototipe.",
    postButton: "Lihat panduan setelah guncangan", postStage: "PANDUAN SETELAH GUNCANGAN",
    publicStage: "MODE PERINGATAN RUANG PUBLIK", publicNote: "Pengeras suara + layar + lampu peringatan | Cadangan tanpa ponsel", disclaimer: "Prototipe mahasiswa | Suara demo asli, bukan peringatan resmi", close: "Tutup",
    scenes: {
      indoor: { attention: "Guncangan mungkin terjadi. Jauhi kaca dan benda gantung.", urgent: "Gempa di dalam ruangan! Merunduk, berlindung, dan berpegangan!", detail: "Jauhi kaca, jangan gunakan lift, dan lindungi kepala serta leher.", steps: ["Merunduk", "Berlindung", "Berpegangan"] },
      outdoor: { attention: "Guncangan mungkin terjadi. Jauhi bangunan, papan, dan kabel.", urgent: "Gempa di luar ruangan! Tetap di luar dan jauhi bangunan!", detail: "Hindari papan, kaca, dan kabel; lindungi kepala serta leher.", steps: ["Tetap di luar", "Jauhi bangunan", "Lindungi kepala"] },
      transit: { attention: "Guncangan mungkin terjadi. Berpegangan dan tetap merunduk.", urgent: "Kendaraan berguncang! Berpegangan dan jangan berlari!", detail: "Jangan turun sendiri; ikuti arahan petugas.", steps: ["Berpegangan", "Tetap rendah", "Jangan turun"] }
    }
  }
};

const guidance = {
  "zh-TW": {
    vision: "視障模式已開啟。警訊、確認保護動作、震後指引和收容資訊都會自動帶讀。",
    replay: "重聽目前指引",
    ackPrompt: "完成防護後，可選擇「我已採取保護動作」。",
    earthquakeReport: "模擬地震資訊。發震時間：上午九點四十一分。震央：臺灣東部海域。地震規模：6.2。",
    post: {
      indoor: ["室內｜查看出口與傷者", "留意玻璃碎片和掉落物。如需撤離，依現場人員指示走安全樓梯。請勿搭電梯。"],
      outdoor: ["室外｜留在開闊安全處", "避開受損建物、招牌、圍牆、掉落電線和破裂路面。留意餘震，並依現場指示移動。"],
      transit: ["車廂｜聽從廣播與人員指示", "車停後，請等駕駛或站務人員指示再下車。請勿自行開門或進入軌道。"]
    },
    shelter: {
      button: "查看附近避難收容處所", title: "中山大學西子灣校區｜附近收容示例",
      name: "鼓山國民小學", address: "高雄市鼓山區臨海二路 50 號",
      notice: "如需收容，先確認官方公告已開設，並依校方或現場人員指示選擇可通行路線。這是固定示例，沒有即時開設資訊。",
      directory: "查詢官方防災資訊", source: "查看高雄市避難收容處所名冊"
    }
  },
  "en-US": {
    vision: "Voice guidance is on. Alerts, post-shaking steps, and shelter details will be read aloud.",
    replay: "Replay current guidance",
    ackPrompt: "After taking protective action, select the confirmation button.",
    earthquakeReport: "Simulated earthquake report. Origin time: 9:41 a.m. Epicenter: off the east coast of Taiwan. Magnitude: 6.2.",
    post: {
      indoor: ["Indoors: Check exits and injuries", "Watch for debris and broken glass. If evacuation is needed, follow staff instructions and use safe stairs. Do not use elevators."],
      outdoor: ["Outdoors: Stay in a safe open area", "Keep away from damaged buildings, signs, walls, fallen power lines, and damaged roads. Watch for aftershocks and follow local instructions."],
      transit: ["On transit: Listen to announcements", "After the vehicle stops, wait for the driver or staff before exiting. Do not open doors yourself or enter the tracks."]
    },
    shelter: {
      button: "View a nearby evacuation shelter", title: "Shelter example near NSYSU Sizihwan campus",
      name: "Gushan Elementary School", address: "50 Linhai 2nd Road, Gushan District, Kaohsiung",
      notice: "If you need shelter, check official opening notices and follow campus or on-site staff for a passable route. This example does not show live opening status.",
      directory: "Check official disaster information", source: "View Kaohsiung's shelter directory"
    }
  },
  "vi-VN": {
    vision: "Đã bật hướng dẫn bằng giọng nói. Cảnh báo, hướng dẫn sau rung lắc và thông tin nơi trú ẩn sẽ được đọc.",
    replay: "Nghe lại hướng dẫn",
    ackPrompt: "Sau khi thực hiện biện pháp bảo vệ, hãy chọn nút xác nhận.",
    earthquakeReport: "Thông tin động đất mô phỏng. Thời điểm xảy ra: 9 giờ 41 phút sáng. Tâm chấn: vùng biển phía đông Đài Loan. Độ lớn: 6,2.",
    post: {
      indoor: ["Trong nhà: Kiểm tra lối ra và người bị thương", "Cẩn thận với mảnh kính và vật rơi. Nếu cần sơ tán, đi cầu thang an toàn theo hướng dẫn. Không dùng thang máy."],
      outdoor: ["Ngoài trời: Ở nơi thoáng và an toàn", "Tránh công trình hư hỏng, biển hiệu, tường, dây điện đứt và đường nứt. Đề phòng dư chấn và làm theo hướng dẫn tại chỗ."],
      transit: ["Trên xe: Nghe thông báo", "Sau khi xe dừng, chờ hướng dẫn của tài xế hoặc nhân viên mới xuống xe. Không tự mở cửa hoặc đi vào đường ray."]
    },
    shelter: {
      button: "Xem nơi trú ẩn gần đó", title: "Ví dụ gần cơ sở Sizihwan của NSYSU",
      name: "Trường Tiểu học Gushan", address: "Số 50, đường Linhai 2, quận Gushan, Cao Hùng",
      notice: "Nếu cần nơi trú ẩn, hãy kiểm tra thông báo mở cửa và đi theo hướng dẫn tại chỗ. Đây là ví dụ, không có trạng thái theo thời gian thực.",
      directory: "Tra cứu thông tin phòng chống thiên tai", source: "Xem danh sách nơi trú ẩn của Cao Hùng"
    }
  },
  "id-ID": {
    vision: "Panduan suara aktif. Peringatan, langkah setelah guncangan, dan informasi tempat pengungsian akan dibacakan.",
    replay: "Putar ulang panduan",
    ackPrompt: "Setelah mengambil tindakan perlindungan, pilih tombol konfirmasi.",
    earthquakeReport: "Laporan gempa simulasi. Waktu kejadian: pukul 09.41 pagi. Episentrum: lepas pantai timur Taiwan. Magnitudo: 6,2.",
    post: {
      indoor: ["Di dalam: Periksa pintu keluar dan korban", "Waspadai pecahan kaca dan benda jatuh. Jika perlu mengungsi, gunakan tangga aman sesuai arahan petugas. Jangan gunakan lift."],
      outdoor: ["Di luar: Tetap di ruang terbuka yang aman", "Jauhi bangunan rusak, papan, tembok, kabel jatuh, dan jalan rusak. Waspadai gempa susulan dan ikuti arahan petugas."],
      transit: ["Di kendaraan: Dengarkan pengumuman", "Setelah kendaraan berhenti, tunggu arahan pengemudi atau petugas sebelum turun. Jangan membuka pintu sendiri atau masuk ke rel."]
    },
    shelter: {
      button: "Lihat tempat pengungsian terdekat", title: "Contoh dekat kampus Sizihwan NSYSU",
      name: "Sekolah Dasar Gushan", address: "Jalan Linhai 2 No. 50, Distrik Gushan, Kaohsiung",
      notice: "Jika perlu mengungsi, periksa pengumuman pembukaan resmi dan ikuti arahan petugas. Contoh ini tidak menampilkan status langsung.",
      directory: "Periksa informasi bencana resmi", source: "Lihat daftar tempat pengungsian Kaohsiung"
    }
  }
};

const els = {
  screen: $("#phoneScreen"), pill: $("#statePill span"), primary: $("#primaryMessage"), secondary: $("#secondaryMessage"),
  kicker: $("#alertKicker"), steps: $("#actionSteps"), fill: $("#levelFill"), flash: $("#flashLayer"), public: $("#publicOverlay"),
  publicMessage: $("#publicMessage"), overlay: $("#alertOverlay"), overlayStage: $("#overlayStage"), overlayPrimary: $("#overlayPrimary"),
  overlaySecondary: $("#overlaySecondary"), overlayActions: $("#overlayActions"), ack: $("#ackActionBtn"), reaction: $("#reactionResult"), reactionTime: $("#reactionTime"),
  replay: $("#readAlertBtn"), shelter: $("#shelterInfo"), shelterButton: $("#shelterBtn")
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

function tone(level) {
  if (window.Audio) {
    const playback = new window.Audio(`audio/${level}.mp3`);
    playback.play().catch(() => playSynthTone(level));
  } else {
    void playSynthTone(level);
  }
}

async function playSynthTone(level) {
  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    const ctx = state.audio && state.audio.state !== "closed" ? state.audio : new AudioContext();
    state.audio = ctx;
    if (ctx.state !== "running") await ctx.resume();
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

function stopSpeech() {
  state.voicePlayback?.pause();
  state.voicePlayback = null;
  window.speechSynthesis?.cancel();
}

function speakWithBrowser(text, rate) {
  const synth = window.speechSynthesis;
  if (!synth || !window.SpeechSynthesisUtterance) return;
  const utterance = new window.SpeechSynthesisUtterance(text);
  utterance.lang = state.language;
  utterance.rate = rate;
  utterance.volume = 1;
  const voices = synth.getVoices?.() ?? [];
  const locale = state.language.toLowerCase();
  const voice = voices.find(item => item.lang.toLowerCase().replaceAll("_", "-") === locale)
    ?? voices.find(item => item.lang.toLowerCase().split(/[-_]/)[0] === locale.split("-")[0]);
  if (voice) utterance.voice = voice;
  synth.speak(utterance);
}

function speak(text, clip) {
  stopSpeech();
  const rate = $("#elderMode").checked ? .58 : .9;
  if (state.language !== "zh-TW" || !clip || !window.Audio) {
    speakWithBrowser(text, rate);
    return;
  }
  const playback = new window.Audio(`audio/zh-TW/${clip}.mp3`);
  playback.playbackRate = rate;
  state.voicePlayback = playback;
  playback.play().catch(() => {
    if (state.voicePlayback !== playback) return;
    state.voicePlayback = null;
    speakWithBrowser(text, rate);
  });
}

function announce(text, spoken = true, clip = "") {
  state.announcement = text;
  state.announcementClip = clip;
  if (spoken) speak(text, clip);
}

function setShelterOpen(open) {
  els.shelter.hidden = !open;
  els.shelterButton.setAttribute("aria-expanded", String(open));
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
  els.ack.hidden = level !== "urgent";
  els.reaction.hidden = true;
  $("#postEarthquakeInfo").hidden = true;
  els.replay.hidden = !$("#visionMode").checked;
  els.replay.textContent = guidance[state.language].replay;
  els.shelterButton.hidden = true;
  setShelterOpen(false);
  [els.overlay, els.public].forEach(panel => panel.lang = state.language);
  document.querySelectorAll("body > header, body > main, body > footer").forEach(region => region.inert = true);
  localizeOverlay(level);
  state.startedAt = performance.now();
  els.overlay.scrollTop = 0;
  requestAnimationFrame(() => els.overlayStage.focus());
}

function present(level) {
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
  const next = urgent && $("#visionMode").checked ? ` ${guidance[state.language].ackPrompt}` : "";
  announce(`${urgent ? scene.urgent : scene.attention} ${scene.detail}${next}`, true, `${state.scene}-${level}${next ? "-vision" : ""}`);
}

function acknowledgeAction() {
  const c = selectedCopy();
  const seconds = Math.max(0, (performance.now() - state.startedAt) / 1000).toFixed(1);
  navigator.vibrate?.(0);
  stopSpeech();
  els.ack.hidden = true;
  els.overlayActions.hidden = true;
  els.reaction.hidden = false;
  els.reactionTime.textContent = `${c.reaction} ${seconds}${state.language === "zh-TW" ? " 秒" : " s"}`;
  els.overlaySecondary.textContent = c.info;
  $("#postQuakeBtn").focus();
  announce(c.info, $("#visionMode").checked, "acknowledged");
}

function showPostQuake() {
  const c = selectedCopy();
  const details = guidance[state.language];
  const [heading, instruction] = details.post[state.scene];
  els.overlay.className = "alert-overlay post-overlay";
  els.overlayStage.textContent = c.postStage;
  els.overlayPrimary.textContent = heading;
  const report = $("#postEarthquakeInfo");
  report.textContent = details.earthquakeReport;
  report.hidden = false;
  els.overlaySecondary.textContent = instruction;
  els.overlayActions.hidden = true;
  els.ack.hidden = true;
  els.reaction.hidden = true;
  $("#stopAlertBtn").textContent = c.finish;
  els.shelterButton.hidden = false;
  els.shelterButton.textContent = details.shelter.button;
  els.overlay.scrollTop = 0;
  els.overlayStage.focus();
  const next = $("#visionMode").checked ? ` ${details.shelter.button}。` : "";
  announce(`${details.earthquakeReport} ${heading}。 ${instruction}${next}`, true, `${state.scene}-post${next ? "-vision" : ""}`);
}

function showShelter() {
  const shelter = guidance[state.language].shelter;
  $("#shelterTitle").textContent = shelter.title;
  $("#shelterName").textContent = shelter.name;
  $("#shelterAddress").textContent = shelter.address;
  $("#shelterNotice").textContent = shelter.notice;
  $("#shelterDirectory").textContent = shelter.directory;
  $("#shelterSource").textContent = shelter.source;
  setShelterOpen(true);
  $("#shelterTitle").focus();
  if ($("#visionMode").checked) speak(`${shelter.title}。 ${shelter.name}。 ${shelter.address}。 ${shelter.notice}`, "shelter");
}

function closeAlert() {
  els.overlay.hidden = true;
  document.querySelectorAll("body > header, body > main, body > footer").forEach(region => region.inert = false);
  reset();
  $(els.overlay.classList.contains("attention-overlay") ? "#attentionBtn" : "#urgentBtn").focus();
}

function reset() {
  stopSpeech();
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
$("#visionMode").addEventListener("change", (event) => {
  document.body.classList.toggle("vision-mode", event.target.checked);
  if (event.target.checked) speak(guidance[state.language].vision, "vision");
  else stopSpeech();
});
$("#attentionBtn").addEventListener("click", () => present("attention"));
$("#urgentBtn").addEventListener("click", () => present("urgent"));
$("#resetBtn").addEventListener("click", reset);
$("#flashTestBtn").addEventListener("click", () => screenFlash("attention", true));
$("#ackActionBtn").addEventListener("click", acknowledgeAction);
$("#postQuakeBtn").addEventListener("click", showPostQuake);
els.replay.addEventListener("click", () => {
  speak(els.shelter.hidden ? state.announcement : [
    $("#shelterTitle").textContent, $("#shelterName").textContent,
    $("#shelterAddress").textContent, $("#shelterNotice").textContent
  ].join("。 "), els.shelter.hidden ? state.announcementClip : "shelter");
});
els.shelterButton.addEventListener("click", () => {
  if (els.shelter.hidden) showShelter();
  else {
    setShelterOpen(false);
    if ($("#visionMode").checked) speak(state.announcement, state.announcementClip);
  }
});
els.overlay.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    event.preventDefault();
    closeAlert();
  }
});
$("#stopAlertBtn").addEventListener("click", closeAlert);
$("#publicModeBtn").addEventListener("click", () => {
  const scene = selectedSceneCopy();
  updatePublicMode();
  els.public.hidden = false;
  tone("urgent");
  speak(`${scene.urgent} ${scene.detail}`, `${state.scene}-urgent`);
  screenFlash("urgent");
});
$("#closePublicBtn").addEventListener("click", () => { els.public.hidden = true; stopSpeech(); });

if ("serviceWorker" in navigator) window.addEventListener("load", () => navigator.serviceWorker.register("sw.js"));
document.body.classList.toggle("elder-mode", $("#elderMode").checked);
document.body.classList.toggle("vision-mode", $("#visionMode").checked);
updatePublicMode();
reset();

