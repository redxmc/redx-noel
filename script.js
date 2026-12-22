/* =====================================================================
   THIỆP NOEL – script.js
   Phần 1: Màn hình khóa (mật khẩu 4 số)
   Phần 2: Tuyết cho màn hình khóa
   Phần 3: Scene Giáng Sinh (canvas) + tấm thiệp
   ===================================================================== */
(() => {
  "use strict";

  /* ---------- PHẦN 1: MẬT KHẨU ---------- */
  const PASSWORD = "2602"; // cố định, chỉ so sánh đúng chuỗi
  const LEN = 4;

  const $ = (id) => document.getElementById(id);
  const lock = $("lock"),
    panel = $("panel"),
    dotsEl = $("dots"),
    dots = [...dotsEl.children],
    msg = $("msg"),
    app = $("app");

  let input = "";
  let busy = false; // đang hiển thị kết quả -> không nhận phím
  let unlocked = false;

  function say(text, cls = "") {
    msg.textContent = text || " ";
    msg.className = "msg " + cls;
  }
  function render() {
    dots.forEach((d, i) => d.classList.toggle("on", i < input.length));
  }

  function press(k) {
    if (busy || unlocked) return;
    if (k === "del") {
      input = input.slice(0, -1);
      say("");
      render();
      return;
    }
    if (!/^[0-9]$/.test(k) || input.length >= LEN) return; // chặn ký tự lạ & quá 4 số
    input += k;
    render();
    if (input.length === LEN) setTimeout(check, 180); // đủ 4 số -> tự kiểm tra
  }

  function check() {
    busy = true;
    panel.classList.add("busy");
    if (input === PASSWORD) return success();
    // Sai: rung + đỏ, báo lỗi, 800ms sau xóa sạch
    dotsEl.classList.add("error");
    say("Sai mật khẩu, thử lại nha!", "bad");
    setTimeout(() => {
      dotsEl.classList.remove("error");
      input = "";
      render();
      say("");
      busy = false;
      panel.classList.remove("busy");
    }, 800);
  }

  function success() {
    unlocked = true;
    dotsEl.classList.add("ok");
    panel.classList.add("glow");
    say("Đang mở món quà Giáng Sinh...", "good");
    setTimeout(() => {
      lock.classList.add("out"); // khóa fade-out
      app.classList.add("show"); // web chính fade-in + zoom nhẹ
      app.setAttribute("aria-hidden", "false");
      const bgm = document.getElementById("bgm");
      bgm.volume = 0.6; // 0 → 1, chỉnh to nhỏ ở đây
      bgm.play().catch(() => {}); // nếu bị chặn thì bỏ qua, không báo lỗi
      startScene();
      setTimeout(() => {
        lock.style.display = "none";
        stopLockSnow();
      }, 1200);
    }, 1100);
  }

  // Bấm phím trên màn hình (chuột / cảm ứng)
  $("pad").addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (b) press(b.dataset.k);
  });
  // Bàn phím vật lý: chỉ 0-9 và Backspace
  document.addEventListener("keydown", (e) => {
    if (unlocked) return;
    if (/^[0-9]$/.test(e.key)) {
      e.preventDefault();
      press(e.key);
      flash(e.key);
    } else if (e.key === "Backspace") {
      e.preventDefault();
      press("del");
      flash("del");
    }
  });
  function flash(k) {
    const b = document.querySelector(`.pad [data-k="${k}"]`);
    if (!b) return;
    b.classList.add("press");
    setTimeout(() => b.classList.remove("press"), 110);
  }

  /* ---------- PHẦN 2: TUYẾT MÀN KHÓA ---------- */
  const sc = $("lockSnow"),
    sx = sc.getContext("2d");
  let sw = 0,
    sh = 0,
    flakes = [],
    sparks = [],
    snowRAF = 0,
    snowOn = true;

  function sizeSnow() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    sw = innerWidth;
    sh = innerHeight;
    sc.width = sw * dpr;
    sc.height = sh * dpr;
    sx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.round(Math.min(130, (sw * sh) / 9000));
    flakes = Array.from({ length: n }, () => ({
      x: Math.random() * sw,
      y: Math.random() * sh,
      r: 1 + Math.random() * 2.6,
      v: 25 + Math.random() * 55,
      ph: Math.random() * 6.28,
      dr: 8 + Math.random() * 16,
    }));
    sparks = Array.from({ length: 22 }, () => ({
      x: Math.random() * sw,
      y: Math.random() * sh,
      ph: Math.random() * 6.28,
      sp: 0.6 + Math.random() * 1.2,
      r: 1 + Math.random() * 1.8,
      c: Math.random() < 0.5 ? "255,255,255" : "170,210,255",
    }));
  }
  let lastT = performance.now();
  function snowLoop(now) {
    if (!snowOn) return;
    const dt = Math.min(0.05, (now - lastT) / 1000);
    lastT = now;
    sx.clearRect(0, 0, sw, sh);
    sx.fillStyle = "rgba(255,255,255,.9)";
    for (const f of flakes) {
      f.y += f.v * dt;
      f.ph += dt;
      f.x += Math.sin(f.ph) * f.dr * dt;
      if (f.y > sh + 5) {
        f.y = -5;
        f.x = Math.random() * sw;
      }
      sx.beginPath();
      sx.arc(f.x, f.y, f.r, 0, 6.283);
      sx.fill();
    }
    // đốm sáng nhấp nháy ngẫu nhiên
    for (const s of sparks) {
      s.ph += dt * s.sp;
      const a = Math.max(0, Math.sin(s.ph)) ** 3;
      if (a < 0.01 && Math.sin(s.ph) < -0.98) {
        s.x = Math.random() * sw;
        s.y = Math.random() * sh * 0.85;
      }
      sx.fillStyle = `rgba(${s.c},${a * 0.85})`;
      sx.shadowColor = `rgba(${s.c},1)`;
      sx.shadowBlur = 8;
      sx.beginPath();
      sx.arc(s.x, s.y, s.r, 0, 6.283);
      sx.fill();
    }
    sx.shadowBlur = 0;
    snowRAF = requestAnimationFrame(snowLoop);
  }
  function stopLockSnow() {
    snowOn = false;
    cancelAnimationFrame(snowRAF);
  }
  sizeSnow();
  snowRAF = requestAnimationFrame(snowLoop);

  /* ---------- PHẦN 3: SCENE GIÁNG SINH ---------- */
  const cvs = $("scene"),
    ctx = cvs.getContext("2d");
  const VW = 1000,
    VH = 500; // hệ tọa độ ảo của scene
  let scale = 1,
    ox = 0,
    ow = 0,
    oh = 0,
    dpr = 1;
  let started = false,
    t0 = 0,
    prev = 0,
    rafId = 0;
  let cardStarted = false;
  const CARD_AT = 21; // giây hiện thiệp

  function sizeScene() {
    dpr = Math.min(devicePixelRatio || 1, 2);
    ow = innerWidth;
    oh = innerHeight;
    cvs.width = ow * dpr;
    cvs.height = oh * dpr;
    scale = Math.min(ow / VW, oh / VH) * (ow < 700 ? 1.0 : 0.96);
    ox = (ow - VW * scale) / 2;
  }
  addEventListener("resize", () => {
    sizeSnow();
    sizeScene();
  });
  sizeScene();

  const rnd = (a, b) => a + Math.random() * (b - a);
  const ease = (x) => (x < 0 ? 0 : x > 1 ? 1 : 1 - Math.pow(1 - x, 3));
  const prog = (t, at, d = 0.9) => ease((t - at) / d);
  const FLOOR = 440;

  // tuyết rơi trong phòng
  const snow = Array.from({ length: 70 }, () => ({
    x: rnd(0, VW),
    y: rnd(0, VH),
    r: rnd(0.8, 2),
    v: rnd(10, 30),
    ph: rnd(0, 6),
  }));
  // tuyết nhỏ rơi sau cửa sổ
  const wsnow = Array.from({ length: 22 }, () => ({
    x: rnd(0, 1),
    y: rnd(0, 1),
    v: rnd(0.04, 0.1),
    r: rnd(0.8, 1.6),
  }));

  /* ---- các hàm vẽ từng vật ---- */
  function rect(x, y, w, h, c) {
    ctx.fillStyle = c;
    ctx.fillRect(x, y, w, h);
  }

  function drawWall(t) {
    rect(0, 0, VW, VH, "#0c0609");
    // sọc đỏ đậm dọc tường
    for (let x = 0; x < VW; x += 12)
      rect(x, 0, 5, FLOOR, "rgba(120,20,35,.28)");
    rect(0, FLOOR, VW, VH - FLOOR, "#0a0507");
    rect(0, FLOOR, VW, 2, "rgba(160,40,50,.35)");
  }

  function drawWindow(t) {
    const p = prog(t, 3.2);
    if (p <= 0) return;
    ctx.globalAlpha = p;
    const x = 170,
      y = 120,
      w = 140,
      h = 190;
    rect(x, y, w, h, "#9a1e2e"); // khung đỏ
    rect(x - 4, y - 6, w + 8, 10, "#b72a3c");
    rect(x + 12, y + 14, w - 24, h - 28, "#0d1a44"); // kính
    const g = ctx.createLinearGradient(0, y, 0, y + h);
    g.addColorStop(0, "#0a1233");
    g.addColorStop(1, "#14275c");
    rect(x + 12, y + 14, w - 24, h - 28, g);
    ctx.fillStyle = "#fff"; // tuyết sau kính
    for (const s of wsnow) {
      const yy = (s.y + t * s.v) % 1;
      ctx.beginPath();
      ctx.arc(x + 12 + s.x * (w - 24), y + 14 + yy * (h - 28), s.r, 0, 6.283);
      ctx.fill();
    }
    rect(x + w / 2 - 3, y + 14, 6, h - 28, "#9a1e2e"); // nan cửa
    rect(x + 12, y + h * 0.45, w - 24, 6, "#9a1e2e");
    rect(x - 6, y + h - 8, w + 12, 12, "#7c1623"); // bệ cửa
    ctx.globalAlpha = 1;
  }

  function drawRug(t) {
    const p = prog(t, 5.6);
    if (p <= 0) return;
    ctx.globalAlpha = p;
    ctx.fillStyle = "#7d1220";
    ctx.beginPath();
    ctx.ellipse(480, 452, 150 * p, 22, 0, 0, 6.283);
    ctx.fill();
    ctx.strokeStyle = "#f0b64a";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(480, 452, 150 * p, 22, 0, 0, 6.283);
    ctx.stroke();
    ctx.strokeStyle = "rgba(240,182,74,.4)";
    ctx.beginPath();
    ctx.ellipse(480, 452, 128 * p, 17, 0, 0, 6.283);
    ctx.stroke();
    ctx.globalAlpha = 1;
  }

  function drawFireplace(t) {
    const p = prog(t, 7.4, 1.1);
    if (p <= 0) return;
    ctx.globalAlpha = p;
    // thân gạch
    rect(395, 265, 170, 150, "#6b2a22");
    ctx.save();
    ctx.beginPath();
    ctx.rect(395, 265, 170, 150);
    ctx.clip();
    for (let r = 0; r < 10; r++)
      for (let c = -1; c < 9; c++) {
        ctx.fillStyle = (r + c) % 2 ? "#7c3329" : "#8a3b2e";
        ctx.fillRect(397 + c * 21 + (r % 2) * 10, 267 + r * 15, 19, 12);
      }
    ctx.restore();
    rect(425, 292, 110, 123, "#150a0a"); // lòng lò
    rect(388, 410, 184, 14, "#5a2018");
    rect(380, 422, 200, 8, "#4a1a14");
    // lửa nhấp nháy
    const fl = 1 + Math.sin(t * 9) * 0.06 + Math.sin(t * 13.3) * 0.05;
    const cx = 480,
      by = 412;
    const gr = ctx.createRadialGradient(cx, by - 20, 4, cx, by - 30, 70 * fl);
    gr.addColorStop(0, "#fff2a0");
    gr.addColorStop(0.35, "#ffb21e");
    gr.addColorStop(0.7, "#e8461a");
    gr.addColorStop(1, "rgba(160,20,10,0)");
    ctx.fillStyle = gr;
    const tongue = (dx, w, h, ph) => {
      const hh = h * (1 + Math.sin(t * 9 + ph) * 0.1);
      ctx.beginPath();
      ctx.moveTo(cx + dx - w, by);
      ctx.quadraticCurveTo(
        cx + dx - w * 0.9,
        by - hh * 0.55,
        cx + dx + Math.sin(t * 6 + ph) * 4,
        by - hh,
      );
      ctx.quadraticCurveTo(cx + dx + w * 0.9, by - hh * 0.5, cx + dx + w, by);
      ctx.closePath();
      ctx.fill();
    };
    tongue(-26, 24, 62, 0);
    tongue(26, 24, 56, 2);
    tongue(0, 34, 92, 1);
    // ánh sáng hắt ra sàn
    const gl = ctx.createRadialGradient(cx, 440, 5, cx, 440, 170);
    gl.addColorStop(0, `rgba(255,140,40,${0.22 * fl})`);
    gl.addColorStop(1, "rgba(255,140,40,0)");
    ctx.fillStyle = gl;
    ctx.fillRect(cx - 180, 380, 360, 90);
    ctx.globalAlpha = 1;
  }

  function drawMantel(t) {
    const p = prog(t, 9.4);
    if (p <= 0) return;
    ctx.globalAlpha = p;
    rect(370, 250, 220, 16, "#e9c46a"); // mặt bàn
    rect(370, 266, 220, 8, "#3f8a3a"); // cành thông
    for (let x = 372; x < 590; x += 14) {
      ctx.fillStyle = "#2e7a35";
      ctx.beginPath();
      ctx.arc(x, 274, 7, 0, 6.283);
      ctx.fill();
    }
    ctx.fillStyle = "#ff4040";
    for (let x = 380; x < 590; x += 42) {
      ctx.beginPath();
      ctx.arc(x, 270, 3, 0, 6.283);
      ctx.fill();
    }
    // nến
    for (const cx of [405, 555]) {
      rect(cx - 4, 222, 8, 28, "#f4efe6");
      const f = 1 + Math.sin(t * 12 + cx) * 0.15;
      ctx.fillStyle = "#ffcf4a";
      ctx.shadowColor = "#ffb020";
      ctx.shadowBlur = 14;
      ctx.beginPath();
      ctx.ellipse(cx, 216, 3.2, 7 * f, 0, 0, 6.283);
      ctx.fill();
      ctx.shadowBlur = 0;
    }
    // tất treo
    const socks = [
      [425, "#c8283a"],
      [458, "#2f8f48"],
      [505, "#c8283a"],
      [540, "#2b5fc2"],
    ];
    for (const [x, c] of socks) {
      const sw2 = Math.sin(t * 1.5 + x) * 1.5;
      rect(x - 9, 280, 18, 22, c);
      rect(x - 9, 296 + sw2 * 0, 26, 12, c);
      rect(x - 10, 280, 20, 6, "#f4efe6");
    }
    ctx.globalAlpha = 1;
  }

  function drawWreath(t) {
    const p = prog(t, 11.4);
    if (p <= 0) return;
    ctx.globalAlpha = p;
    const cx = 480,
      cy = 190,
      R = 36;
    ctx.lineWidth = 16;
    ctx.strokeStyle = "#1f6b34";
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, 6.283);
    ctx.stroke();
    ctx.lineWidth = 5;
    ctx.strokeStyle = "#37a352";
    ctx.setLineDash([4, 5]);
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, 6.283);
    ctx.stroke();
    ctx.setLineDash([]);
    const L = ["#ff4040", "#ffd24a", "#58b4ff"];
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * 6.283;
      ctx.fillStyle = L[i % 3];
      ctx.globalAlpha = p * (0.65 + 0.35 * Math.sin(t * 3 + i));
      ctx.beginPath();
      ctx.arc(cx + Math.cos(a) * R, cy + Math.sin(a) * R, 2.6, 0, 6.283);
      ctx.fill();
    }
    ctx.globalAlpha = p;
    // nơ đỏ
    ctx.fillStyle = "#c8283a";
    ctx.beginPath();
    ctx.moveTo(cx, cy + R);
    ctx.lineTo(cx - 22, cy + R - 12);
    ctx.lineTo(cx - 22, cy + R + 12);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(cx, cy + R);
    ctx.lineTo(cx + 22, cy + R - 12);
    ctx.lineTo(cx + 22, cy + R + 12);
    ctx.closePath();
    ctx.fill();
    rect(cx - 12, cy + R + 4, 8, 28, "#c8283a");
    rect(cx + 4, cy + R + 4, 8, 28, "#c8283a");
    ctx.globalAlpha = 1;
  }

  function drawTree(t) {
    const p = prog(t, 13.6, 1.3);
    if (p <= 0) return;
    ctx.globalAlpha = p;
    const cx = 800,
      base = 412;
    rect(cx - 12, base - 8, 24, 22, "#5a3418");
    const tiers = [
      [250, 120, 215],
      [215, 95, 170],
      [180, 72, 130],
      [145, 50, 95],
    ];
    // 4 tầng lá
    const tw = [
      [168, 62],
      [128, 50],
      [92, 38],
      [60, 26],
    ];
    const ys = [
      [base - 6, base - 90],
      [base - 80, base - 160],
      [base - 150, base - 220],
      [base - 205, base - 262],
    ];
    for (let i = 0; i < 4; i++) {
      const [w] = tw[i],
        [yb, yt] = ys[i];
      const g = ctx.createLinearGradient(cx - w, 0, cx + w, 0);
      g.addColorStop(0, "#1d6a35");
      g.addColorStop(0.5, "#2fa04e");
      g.addColorStop(1, "#1b5f31");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(cx, yt);
      ctx.lineTo(cx + w, yb);
      ctx.lineTo(cx - w, yb);
      ctx.closePath();
      ctx.fill();
    }
    // dây ruy băng đỏ
    ctx.strokeStyle = "#d8283a";
    ctx.lineWidth = 4;
    [
      [-1, 60, 140],
      [1, 50, 100],
      [-1, 30, 60],
    ].forEach(([d, w2, y]) => {
      ctx.beginPath();
      ctx.moveTo(cx - w2, base - y);
      ctx.quadraticCurveTo(cx, base - y + 22, cx + w2, base - y - 6);
      ctx.stroke();
    });
    ctx.beginPath();
    ctx.moveTo(cx - 70, base - 15);
    ctx.quadraticCurveTo(cx, base + 10, cx + 72, base - 28);
    ctx.stroke();
    // đèn nhấp nháy
    const C = ["#ff4a4a", "#ffd34a", "#59b6ff", "#c06aff"];
    for (let i = 0; i < 18; i++) {
      const yy = base - 30 - ((i * 13.5) % 210),
        w = (base - yy - 8) * 0.35;
      const xx = cx + Math.sin(i * 2.4) * w;
      ctx.globalAlpha = p * (0.55 + 0.45 * Math.sin(t * 4 + i * 1.7));
      ctx.fillStyle = C[i % 4];
      ctx.beginPath();
      ctx.arc(xx, yy, 3.2, 0, 6.283);
      ctx.fill();
    }
    ctx.globalAlpha = p;
    // sao + quầng sáng
    const sy = base - 272,
      pulse = 1 + Math.sin(t * 3) * 0.12;
    const hg = ctx.createRadialGradient(cx, sy, 2, cx, sy, 34 * pulse);
    hg.addColorStop(0, "rgba(255,220,100,.85)");
    hg.addColorStop(1, "rgba(255,200,60,0)");
    ctx.fillStyle = hg;
    ctx.beginPath();
    ctx.arc(cx, sy, 34 * pulse, 0, 6.283);
    ctx.fill();
    star(cx, sy, 5, 14, 6, "#ffd24a");
    ctx.globalAlpha = 1;
  }

  function star(x, y, n, R, r, c) {
    ctx.fillStyle = c;
    ctx.beginPath();
    for (let i = 0; i < n * 2; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / n,
        rr = i % 2 ? r : R;
      ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
    }
    ctx.closePath();
    ctx.fill();
  }

  function drawGifts(t) {
    const p = prog(t, 16.2, 0.9);
    if (p <= 0) return;
    ctx.globalAlpha = p;
    const boxes = [
      [705, 28, 26, "#c8283a", "#ffd24a"],
      [738, 30, 24, "#1f9d8a", "#ffffff"],
      [776, 38, 36, "#2b5fc2", "#ffd24a"],
      [820, 30, 28, "#e6781f", "#ffffff"],
      [855, 30, 30, "#7b4fc2", "#ffd24a"],
    ];
    for (const [x, w, h, c, r] of boxes) {
      const y = 438 - h * p;
      rect(x, y, w, h, c);
      rect(x + w / 2 - 2, y, 4, h, r);
      rect(x, y + h / 2 - 2, w, 4, r);
    }
    ctx.globalAlpha = 1;
  }

  // chữ "Merry Christmas" được viết bằng sao chổi (clip theo chiều ngang)
  const TXT = { x: 500, y: 78, w: 380 };
  function measureTxt() {
    ctx.save();
    ctx.font = 'italic 700 64px "Itim","Brush Script MT",cursive';
    TXT.w = ctx.measureText("Merry Christmas").width + 10;
    ctx.restore();
  }
  const TXT_AT = 17.2,
    TXT_DUR = 3.2;
  function drawText(t) {
    if (t < TXT_AT) return;
    if (!TXT.m) {
      measureTxt();
      TXT.m = 1;
    }
    const k = Math.min(1, (t - TXT_AT) / TXT_DUR);
    const x0 = TXT.x - TXT.w / 2;
    ctx.save();
    ctx.beginPath();
    ctx.rect(x0 - 20, 0, (TXT.w + 40) * k, 160);
    ctx.clip();
    ctx.font = 'italic 700 64px "Itim","Brush Script MT",cursive';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.shadowColor = "rgba(255,190,40,.95)";
    ctx.shadowBlur = 18 + Math.sin(t * 4) * 4;
    ctx.lineWidth = 2;
    ctx.strokeStyle = "#ffe9a0";
    ctx.strokeText("Merry Christmas", TXT.x, TXT.y);
    ctx.fillStyle = "#ffc233";
    ctx.fillText("Merry Christmas", TXT.x, TXT.y);
    ctx.restore();
  }

  /* ---- sao chổi bay tới từng vật thể rồi vật thể hiện ra ---- */
  const path = [
    [3.2, 240, 215],
    [5.6, 480, 452],
    [7.4, 480, 340],
    [9.4, 480, 262],
    [11.4, 480, 190],
    [13.6, 800, 150],
    [16.2, 790, 425],
  ];
  let trail = [];
  function cometPos(t) {
    if (t >= TXT_AT && t <= TXT_AT + TXT_DUR) {
      // viết chữ
      const k = (t - TXT_AT) / TXT_DUR;
      return [TXT.x - TXT.w / 2 + TXT.w * k, TXT.y + Math.sin(k * 22) * 14];
    }
    if (t > TXT_AT + TXT_DUR) {
      const k = (t - TXT_AT - TXT_DUR) / 1.2;
      return k > 1 ? null : [TXT.x + TXT.w / 2 + k * 200, TXT.y - k * 70];
    }
    let from = [-30, 160];
    for (let i = 0; i < path.length; i++) {
      const [at, tx, ty] = path[i],
        s = at - 1.4;
      if (t >= s && t <= at) {
        const k = ease((t - s) / 1.4);
        return [
          from[0] + (tx - from[0]) * k,
          from[1] + (ty - from[1]) * k - Math.sin(k * Math.PI) * 60,
        ];
      }
      from = [tx, ty];
    }
    return null;
  }
  function drawComet(t, dt) {
    const pos = cometPos(t);
    if (pos) trail.push({ x: pos[0], y: pos[1], a: 1 });
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    for (const p of trail) {
      p.a -= dt * 1.6;
      if (p.a <= 0) continue;
      ctx.fillStyle = `rgba(255,205,90,${p.a * 0.7})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 2 + p.a * 4, 0, 6.283);
      ctx.fill();
    }
    trail = trail.filter((p) => p.a > 0);
    if (pos) {
      const g = ctx.createRadialGradient(pos[0], pos[1], 0, pos[0], pos[1], 22);
      g.addColorStop(0, "rgba(255,250,200,1)");
      g.addColorStop(0.4, "rgba(255,200,70,.7)");
      g.addColorStop(1, "rgba(255,170,30,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(pos[0], pos[1], 22, 0, 6.283);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawSnow(dt) {
    ctx.fillStyle = "rgba(255,255,255,.85)";
    for (const s of snow) {
      s.y += s.v * dt;
      s.ph += dt;
      s.x += Math.sin(s.ph) * 6 * dt;
      if (s.y > VH) {
        s.y = -4;
        s.x = rnd(0, VW);
      }
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, 6.283);
      ctx.fill();
    }
  }

  /* ---- vòng lặp chính ---- */
  function frame(now) {
    const t = (now - t0) / 1000,
      dt = Math.min(0.05, (now - prev) / 1000);
    prev = now;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = "#07050a";
    ctx.fillRect(0, 0, ow, oh);
    ctx.setTransform(
      dpr * scale,
      0,
      0,
      dpr * scale,
      dpr * ox,
      (dpr * (oh - VH * scale)) / 2,
    );

    drawWall(t);
    drawWindow(t);
    drawRug(t);
    drawFireplace(t);
    drawMantel(t);
    drawWreath(t);
    drawTree(t);
    drawGifts(t);
    drawText(t);
    drawSnow(dt);
    drawComet(t, dt);

    // tới giờ thì hiện thiệp
    if (t >= CARD_AT && !cardStarted) showCard();
    rafId = requestAnimationFrame(frame);
  }

  /* ---- tấm thiệp + hiệu ứng gõ chữ ---- */
  const card = $("card");
  const TEXT = [
    "Sắp đến ngày lễ giáng sinh, trời đã bắt đầu lạnh rùi em nhớ mặc áo ấm vào nhaaaaa ♡!",
    "Gửi tới em một vài lời chúc nho nhỏ. Chúc em có một giáng sinh an lành, ấm áp, ngập tràn những yêu thương và cùng những điều hạnh phúc nhất. Mong em sẽ luôn nở nụ cười xinh trên môi, và mong rằng những điều tốt đẹp sẽ đến bên em nha.",
    "GIÁNG SINH VUI VẺ NHÉ REDX",
  ];
  const outs = ["t1", "t2", "t3"].map($);
  let typeTimer = 0;

  function showCard() {
    cardStarted = true;
    card.classList.add("show");
    card.setAttribute("aria-hidden", "false");
    outs.forEach((o) => (o.textContent = ""));
    let line = 0,
      i = 0;
    clearInterval(typeTimer);
    typeTimer = setInterval(() => {
      if (line >= TEXT.length) {
        clearInterval(typeTimer);
        return;
      }
      outs[line].textContent = TEXT[line].slice(0, ++i);
      if (i >= TEXT[line].length) {
        line++;
        i = 0;
      }
    }, 38);
  }

  function resetScene() {
    clearInterval(typeTimer);
    card.classList.remove("show");
    card.setAttribute("aria-hidden", "true");
    outs.forEach((o) => (o.textContent = ""));
    cardStarted = false;
    trail = [];
    t0 = performance.now();
    prev = t0;
  }

  // chạm/click vào cảnh -> chạy lại (sau khi thiệp hiện)
  app.addEventListener("click", () => {
    if (cardStarted) resetScene();
  });

  function startScene() {
    if (started) return;
    started = true;
    sizeScene();
    t0 = performance.now();
    prev = t0;
    rafId = requestAnimationFrame(frame);
  }

  // tiết kiệm pin khi chuyển tab
  document.addEventListener("visibilitychange", () => {
    if (!started) return;
    if (document.hidden) cancelAnimationFrame(rafId);
    else {
      prev = performance.now();
      rafId = requestAnimationFrame(frame);
    }
  });
})();
