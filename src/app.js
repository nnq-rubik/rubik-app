// ---------- App ----------
const $ = id => document.getElementById(id);
function setSub(t) { $('sub').textContent = t; $('sub2f').textContent = t; if (mode !== 'learn') $('sub2').textContent = t; }
const COLORS = { W: 0xf4f6f8, Y: 0xffd21f, G: 0x19b24b, B: 0x1f6fe0, R: 0xe3262f, O: 0xff8a1a };
const GREY = 0x3a4152;
const store = {
  get(k, d) { try { const v = localStorage.getItem('rubikvn_' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('rubikvn_' + k, JSON.stringify(v)); } catch (e) { } },
};

let N = store.get('size', 3), mode = 'learn', speed = 1, voiceOn = store.get('voice', true);
let logic, meshes = [], root, pivotAnim = null;
let mi = 0, si = 0, runId = 0, started = false;

// ---------- Three.js setup ----------
const stage = $('stage'), cv = $('cv');
const renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
const scene3 = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
scene3.add(new THREE.HemisphereLight(0xffffff, 0x445577, 0.75));
const key = new THREE.DirectionalLight(0xffffff, 0.55); key.position.set(4, 8, 6); scene3.add(key);
const AZ0 = 0.62, EL0 = 0.52;
let az = AZ0, el = EL0;

function rr(w, h, r) {
  const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s;
}
const stickerGeo = new THREE.ShapeGeometry(rr(0.84, 0.84, 0.15), 6);
const bodyGeo = new THREE.BoxGeometry(0.97, 0.97, 0.97);
const bodyMat = new THREE.MeshStandardMaterial({ color: 0x0c0e14, roughness: 0.7 });
const Z = new THREE.Vector3(0, 0, 1);

function buildCube(n) {
  finishAnim();
  if (root) scene3.remove(root);
  pivotAnim = null;
  root = new THREE.Group(); scene3.add(root);
  logic = makeCube(n); meshes = [];
  for (const c of logic.cubies) {
    c.top = c.home[1] === logic.m; c.bot = c.home[1] === -logic.m;
    c.has = {}; c.colors.forEach(k => c.has[k] = true);
    const g = new THREE.Group(); g.add(new THREE.Mesh(bodyGeo, bodyMat));
    g.userData.st = [];
    for (const s of c.st) {
      const mat = new THREE.MeshStandardMaterial({ color: COLORS[s.c], roughness: 0.38 });
      const p = new THREE.Mesh(stickerGeo, mat);
      const nv = new THREE.Vector3(...s.n);
      p.position.copy(nv).multiplyScalar(0.488);
      p.quaternion.setFromUnitVectors(Z, nv);
      g.add(p); g.userData.st.push({ mat, c: s.c });
    }
    root.add(g); meshes.push(g);
  }
  syncAll(); fitCam(); buildFrame();
}
function syncMesh(c) { const g = meshes[c.id]; g.position.set(c.pos[0] / 2, c.pos[1] / 2, c.pos[2] / 2); g.quaternion.set(...c.q); }
function syncAll() { logic.cubies.forEach(syncMesh); }
function resetLogic() {
  finishAnim();
  const fresh = makeCube(N);
  logic.cubies.forEach((c, i) => { c.pos = fresh.cubies[i].pos; c.st = fresh.cubies[i].st; c.q = [0, 0, 0, 1]; });
  syncAll();
}
function applyMask(fn) {
  const f = MASKS[fn] || MASKS.all;
  logic.cubies.forEach(c => meshes[c.id].userData.st.forEach(s => s.mat.color.setHex(f(c, s.c) ? COLORS[s.c] : GREY)));
}

function fitCam() {
  const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return;
  renderer.setSize(w, h, false); camera.aspect = w / h;
  const r = N * 0.9 + 0.2, fv = camera.fov * Math.PI / 180;
  const fh = 2 * Math.atan(Math.tan(fv / 2) * camera.aspect);
  const d = r / Math.sin(Math.min(fv, fh) / 2) * (w < 900 ? 1.3 : 1.12);
  camera.position.set(d * Math.cos(el) * Math.sin(az), d * Math.sin(el), d * Math.cos(el) * Math.cos(az));
  camera.lookAt(0, w < 900 ? 0.24 * N : -0.32 * N / 3, 0); camera.updateProjectionMatrix();
}
const ro = new ResizeObserver(fitCam); ro.observe(stage);

// ---------- move animation ----------
const AXI = { x: 0, y: 1, z: 2 };
// ---------- mũi tên chỉ chiều xoay ----------
const arrowMat = new THREE.MeshBasicMaterial({ color: 0xff2d95, side: THREE.DoubleSide, depthTest: false, transparent: true, opacity: 0.95 });
const arrowEdge = new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide, depthTest: false, transparent: true, opacity: 0.95 });
let arrows = [];
function arrowShape(L, w, hw, hl, dbl) {
  const s = new THREE.Shape(), x0 = -L / 2, x1 = L / 2 - hl;
  s.moveTo(x0, -w / 2); s.lineTo(x1, -w / 2); s.lineTo(x1, -hw / 2); s.lineTo(L / 2, 0); s.lineTo(x1, hw / 2); s.lineTo(x1, w / 2); s.lineTo(x0, w / 2); s.lineTo(x0, -w / 2);
  const shapes = [s];
  if (dbl) { const h = new THREE.Shape(), c = -hl * 0.2; h.moveTo(c - hl, -hw / 2); h.lineTo(c, 0); h.lineTo(c - hl, hw / 2); h.lineTo(c - hl, -hw / 2); shapes.push(h); }
  return shapes;
}
function clearArrows() { arrows.forEach(m => { root.remove(m); m.geometry.dispose(); }); arrows = []; }
function showArrows(mv) {
  clearArrows();
  const ax = AXI[mv.axis], A = [0, 0, 0]; A[ax] = 1;
  const sgn = Math.sign(mv.q), half = N / 2, c = mv.layers.reduce((s, v) => s + v, 0) / mv.layers.length / 2;
  const cam = camera.position.clone().normalize();
  const faces = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]
    .filter(n => n[ax] === 0).map(n => ({ n, d: n[0] * cam.x + n[1] * cam.y + n[2] * cam.z })).filter(o => o.d > 0.15)
    .sort((p, q) => q.d - p.d).slice(0, 2);
  const isRot = mv.rot, L = N * (isRot ? 0.85 : 0.78), w = 0.17, hw = 0.55, hl = 0.42;
  for (const { n } of faces) {
    const nv = new THREE.Vector3(...n), av = new THREE.Vector3(...A);
    const v = new THREE.Vector3().crossVectors(av.clone().multiplyScalar(sgn), nv).normalize();
    const y = new THREE.Vector3().crossVectors(nv, v);
    const m4 = new THREE.Matrix4().makeBasis(v, y, nv);
    const pos = av.clone().multiplyScalar(isRot ? 0 : c).add(nv.clone().multiplyScalar(half + 0.04));
    const geo = new THREE.ShapeGeometry(arrowShape(L, w, hw, hl, Math.abs(mv.q) === 2));
    const edge = new THREE.Mesh(geo, arrowEdge), fill = new THREE.Mesh(geo, arrowMat);
    edge.scale.set(1.08, 1.35, 1); edge.renderOrder = 10; fill.renderOrder = 11;
    for (const mesh of [edge, fill]) { mesh.quaternion.setFromRotationMatrix(m4); mesh.position.copy(pos); root.add(mesh); arrows.push(mesh); }
  }
}
function animMove(tok, ms, pre = 0) {
  return new Promise(res => {
    finishAnim();
    const mv = parseMove(logic, tok);
    const sel = logic.cubies.filter(c => mv.layers.includes(c.pos[AXI[mv.axis]]));
    const pivot = new THREE.Group(); root.add(pivot);
    sel.forEach(c => pivot.add(meshes[c.id]));
    if (pre > 0) showArrows(mv); else clearArrows();
    pivotAnim = { mv, sel, pivot, t0: performance.now() + pre, ms, res, target: mv.q * Math.PI / 2 };
  });
}
function finishAnim() {
  const a = pivotAnim; if (!a) return; pivotAnim = null;
  applyMove(logic, a.mv);
  a.sel.forEach(c => { root.add(meshes[c.id]); syncMesh(c); });
  root.remove(a.pivot); clearArrows(); a.res();
}
function tick(t) {
  const a = pivotAnim;
  if (a) {
    const p = Math.max(0, Math.min(1, (t - a.t0) / a.ms)), e = p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
    a.pivot.rotation.set(0, 0, 0); a.pivot.rotation[a.mv.axis] = a.target * e;
    if (p >= 1) finishAnim();
  }
  if (root) root.position.y = Math.sin(t / 900) * 0.06;
  placeLabels();
  renderer.render(scene3, camera); requestAnimationFrame(tick);
}
// ---------- nhãn các mặt (cố định theo hướng nhìn) ----------
// ---------- chỉ hướng: khung mặt trước + nhãn lớn có chữ cái ký hiệu ----------
const EYE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5C6.5 5 2.7 9.2 1.5 12c1.2 2.8 5 7 10.5 7s9.3-4.2 10.5-7C21.3 9.2 17.5 5 12 5zm0 11a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm0-2.2a1.8 1.8 0 1 0 0-3.6 1.8 1.8 0 0 0 0 3.6z" fill="currentColor"/></svg>';
const FACE_LBL = [
  ['F', [0, 0, 1], 'Mặt TRƯỚC', 'hướng về bạn'], ['R', [1, 0, 0], 'Mặt PHẢI', ''], ['U', [0, 1, 0], 'Mặt TRÊN', ''],
  ['L', [-1, 0, 0], 'Mặt TRÁI', ''], ['B', [0, 0, -1], 'Mặt SAU', ''], ['D', [0, -1, 0], 'Mặt DƯỚI', '']];
const lblEls = FACE_LBL.map(([k, , name, sub]) => {
  const d = document.createElement('div'); d.className = 'flbl f' + k;
  d.innerHTML = `<b>${k}</b><span>${k === 'F' ? EYE : ''}${name}${sub ? `<small>${sub}</small>` : ''}</span>`;
  return d; // nhãn chữ đã bỏ theo yêu cầu, chỉ giữ khung mặt trước
});
// khung hồng phát sáng quanh mặt trước
const frameMat = new THREE.MeshBasicMaterial({ color: 0xff2d95, depthTest: false, transparent: true, opacity: 0.95 });
let frame = null;
function buildFrame() {
  if (frame) { root.remove(frame); frame.children.forEach(m => m.geometry.dispose()); }
  frame = new THREE.Group(); const h = N / 2 + 0.06, t = 0.09, z = N / 2 + 0.03;
  const bars = [[0, h, 2 * h + t, t], [0, -h, 2 * h + t, t], [h, 0, t, 2 * h + t], [-h, 0, t, 2 * h + t]];
  for (const [x, y, w, hh] of bars) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, hh), frameMat); m.position.set(x, y, z); m.renderOrder = 9; frame.add(m); }
  root.add(frame); frame.visible = showLabels;
}
const tmpV = new THREE.Vector3(), tmpC = new THREE.Vector3();
function placeLabels() {
  if (!root) return;
  if (frame) frame.visible = showLabels;
  const w = stage.clientWidth, h = stage.clientHeight, half = N / 2, cam = camera.position.clone().normalize();
  tmpC.set(0, root.position.y, 0).project(camera);
  const cx = (tmpC.x * 0.5 + 0.5) * w, cy = (-tmpC.y * 0.5 + 0.5) * h;
  FACE_LBL.forEach(([k, n], i) => {
    const node = lblEls[i], vis = false && n[0] * cam.x + n[1] * cam.y + n[2] * cam.z > 0.25 && !(k === 'U' && w < 600);
    if (!vis) { node.style.display = 'none'; return; }
    // đặt nhãn ngoài khối, theo hướng của mặt trên màn hình
    tmpV.set(n[0] * half, n[1] * half + root.position.y, n[2] * half).project(camera);
    let x = (tmpV.x * 0.5 + 0.5) * w, y = (-tmpV.y * 0.5 + 0.5) * h;
    let dx = x - cx, dy = y - cy; const len = Math.hypot(dx, dy) || 1; dx /= len; dy /= len;
    const push = Math.min(w, h) * (k === 'U' ? 0.2 : 0.24) + N * 4;
    x = cx + dx * (len + push); y = cy + dy * (len + push);
    node.style.display = 'flex';
    const bw = node.offsetWidth, bh = node.offsetHeight;
    x = Math.max(bw / 2 + 6, Math.min(w - bw / 2 - 6, x)); y = Math.max(bh / 2 + 54, Math.min(h - bh / 2 - 6, y));
    node.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%)`;
  });
  $('viewReset').hidden = Math.abs(az - AZ0) < 0.02 && Math.abs(el - EL0) < 0.02;
}
let showLabels = store.get('labels', true);
requestAnimationFrame(tick);
function moveMs(tok, fast) {
  if (fast) return 170 / speed;
  let ms = 520; if (/2/.test(tok)) ms *= 1.45; if (/^[xyz]/.test(tok)) ms *= 1.25;
  return ms / speed;
}

// ---------- orbit drag ----------
let drag = null;
stage.addEventListener('pointerdown', e => { if (e.target.closest('button')) return; drag = { x: e.clientX, y: e.clientY }; stage.setPointerCapture(e.pointerId); });
stage.addEventListener('pointermove', e => {
  if (!drag) return;
  az -= (e.clientX - drag.x) * 0.008; el = Math.max(-1.25, Math.min(1.35, el + (e.clientY - drag.y) * 0.006));
  drag = { x: e.clientX, y: e.clientY }; fitCam();
});
stage.addEventListener('pointerup', () => drag = null);
stage.addEventListener('pointercancel', () => drag = null);
stage.addEventListener('dblclick', () => { az = AZ0; el = EL0; fitCam(); });

// ---------- speech ----------
let viVoice = null;
const NATIVE = typeof window.AndroidTTS !== 'undefined';
function pickVoice() {
  if (NATIVE) { try { viVoice = AndroidTTS.hasVietnamese() ? { lang: 'vi-VN', native: true } : null; } catch (e) { viVoice = null; } return; }
  try { const vs = speechSynthesis.getVoices(); viVoice = vs.find(v => /^vi/i.test(v.lang) && /google/i.test(v.name)) || vs.find(v => /^vi/i.test(v.lang)) || null; } catch (e) { }
}
try { pickVoice(); if (!NATIVE) speechSynthesis.onvoiceschanged = pickVoice; } catch (e) { }
try { if (NATIVE) { $('ttsSet').hidden = false; $('ttsSet').onclick = () => { try { AndroidTTS.openSettings(); } catch (e) { } }; } } catch (e) { }
function noVoiceMsg() { if (NATIVE) return 'Điện thoại chưa có giọng tiếng Việt. Xem mục “Cách bật giọng đọc” bên dưới.'; return ('speechSynthesis' in window) ? 'Máy chưa có giọng đọc tiếng Việt, đang hiện phụ đề. Xem mục “Cách bật giọng đọc” bên dưới.' : 'Trình xem này không hỗ trợ giọng đọc. Hãy mở link bằng Chrome hoặc Safari.'; }
function stopSpeech() { try { if (NATIVE) AndroidTTS.stop(); else speechSynthesis.cancel(); } catch (e) { } }
let ttsSeq = 0; const ttsWait = {}; window.__ttsDone = k => { const f = ttsWait[k]; if (f) { delete ttsWait[k]; f(); } };
const sleep = ms => new Promise(r => setTimeout(r, ms));
function say(text, id, shown) {
  setSub(shown || text);
  const readMs = Math.max(1400, Math.min(10000, text.length * 50)) / speed;
  if (!voiceOn || !viVoice) return sleep(readMs);
  return new Promise(res => {
    let done = false; const fin = () => { if (!done) { done = true; res(); } };
    try {
      stopSpeech();
      if (viVoice.native) { const k = 'u' + (++ttsSeq); ttsWait[k] = fin; AndroidTTS.speak(text, Math.min(1.5, 0.95 * speed), k); }
      else {
      const u = new SpeechSynthesisUtterance(text); u.voice = viVoice; u.lang = viVoice.lang; u.rate = Math.min(1.5, 0.95 * speed);
      u.onend = fin; u.onerror = fin; speechSynthesis.speak(u);
      }
    } catch (e) { fin(); }
    setTimeout(fin, text.length * 110 / Math.min(1.5, speed) + 2500);
    const chk = setInterval(() => { if (id !== runId) { clearInterval(chk); fin(); } else if (done) clearInterval(chk); }, 200);
  });
}
function toast(t, ms = 4000) { $('toast').textContent = t; setTimeout(() => { if ($('toast').textContent === t) $('toast').textContent = ''; }, ms); }

// ---------- move descriptions ----------
const DESC = {
  R: ['Mặt PHẢI', 'xoay LÊN ↑', 'xoay XUỐNG ↓'], L: ['Mặt TRÁI', 'xoay XUỐNG ↓', 'xoay LÊN ↑'],
  U: ['Mặt TRÊN', 'gạt sang TRÁI ←', 'gạt sang PHẢI →'], D: ['Mặt DƯỚI', 'gạt sang PHẢI →', 'gạt sang TRÁI ←'],
  F: ['Mặt TRƯỚC', 'xoay THUẬN chiều kim đồng hồ', 'xoay NGƯỢC chiều kim đồng hồ'],
  B: ['Mặt SAU', 'xoay thuận (nhìn từ phía sau)', 'xoay ngược (nhìn từ phía sau)'],
  x: ['CẢ KHỐI', 'lật lên (theo R)', 'lật xuống'], y: ['CẢ KHỐI', 'xoay sang TRÁI', 'xoay sang PHẢI'], z: ['CẢ KHỐI', 'nghiêng sang PHẢI (theo F)', 'nghiêng sang TRÁI'],
};
const SIDE = { R: 'phải', L: 'trái', U: 'trên', D: 'dưới', F: 'trước', B: 'sau' };
function describe(tok) {
  let t = tok, dbl = /2/.test(t), prime = /'/.test(t); t = t.replace(/[2']/g, '');
  let f = t[0], wide = t[1] === 'w', inner = !wide && /[rludfb]/.test(f);
  const F = f.toUpperCase(); const d = DESC[/[xyz]/.test(f) ? f : F];
  let name = d[0];
  if (wide) name = '2 lớp ' + SIDE[F].toUpperCase(); else if (inner) name = 'Lớp TRONG bên ' + SIDE[F];
  if (dbl) return /[xyz]/.test(f) ? 'Xoay CẢ KHỐI nửa vòng' : name + ' xoay 2 lần';
  return name + ' ' + (prime ? d[2] : d[1]);
}

// ---------- lesson player ----------
const L = () => METHODS[N][mi];
const siKey = () => 'si' + N + '_' + mi;
function renderMethods() {
  const ms = METHODS[N];
  $('methods').innerHTML = ms.map((m, i) => `<button type="button" data-i="${i}" aria-pressed="${i === mi}">${m.method}</button>`).join('');
}
function segList(s) { return s.segs || []; }
function fullAlg(segs) { const out = []; for (const g of segs) for (let k = 0; k < (g.n || 1); k++) out.push(g.a); return out.join(' '); }
let gi = 0, status = 'ready', autoNext = store.get('autoNext', false);
const ICON = {
  play: '<path d="M7 4v16l13-8z"/>', pause: '<path d="M6 4h4v16H6zM14 4h4v16h-4z"/>',
  next: '<path d="M4 5v14l9-7zM13 5v14l9-7z"/>', again: '<path d="M12 5V1L7 6l5 5V7a5 5 0 1 1-5 5H5a7 7 0 1 0 7-7z"/>',
};
function isLastUnit() { const sc = L().scenes; return si === sc.length - 1 && gi >= Math.max(1, segList(sc[si]).length) - 1; }
function renderPlay() {
  const map = {
    ready: ['play', 'Phát bước này'], playing: ['pause', 'Tạm dừng'], paused: ['play', 'Chạy tiếp'],
    done: isLastUnit() ? ['again', 'Xem lại'] : ['next', 'Sang bước tiếp'],
  }[status];
  $('playIco').innerHTML = ICON[map[0]]; $('play').setAttribute('aria-label', map[1]); $('playLbl').textContent = map[1];
}
function setPlayIcon() { renderPlay(); }
function renderPills(step) {
  const steps = L().steps;
  $('pills').innerHTML = steps.map((n, i) => `<button type="button" data-k="${i + 1}" title="${n}" class="${i + 1 < step ? 'done' : i + 1 === step ? 'cur' : ''}">${i + 1}</button>`).join('');
}
function renderChips(seg, rep, cur) {
  const toks = seg ? tokens(seg.a) : [];
  $('chips').innerHTML = toks.length ? toks.map((t, j) => `<span class="${j < cur ? 'done' : j === cur ? 'cur' : ''}">${t}</span>`).join('') : '<em>Không cần công thức ở bước này</em>';
  $('rep').textContent = seg && seg.n > 1 ? `Lần ${rep}/${seg.n}` : '';
}
function segLabel(g) { return g.t || g.note || g.cap || tokens(g.a).join(' '); }
function speakAlg(alg) {
  return tokens(alg).map(t => {
    let s = t.replace(/[2']/g, ''), out = s[0];
    if (s[1] === 'w') out += ' w'; else if (/[rludfb]/.test(s[0])) out += ' lớp trong';
    if (/'/.test(t)) out += ' phẩy'; if (/2/.test(t)) out += ' hai';
    return out;
  }).join(', ');
}
function fill(txt, g, spoken) { return (txt || '').replace('[[ALG]]', g ? (spoken ? speakAlg(g.a) : '\u0001' + g.a + '\u0002') : ''); }
function esc(s) { return s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }
function richAlg(s) { return esc(s).replace(/\u0001(.*?)\u0002/g, '<code>$1</code>'); }
function renderStep(s, g, k, done) {
  const segs = segList(s);
  if (!g || !g.t) { $('stepCard').hidden = true; return; }
  $('stepCard').hidden = false;
  $('stTitle').textContent = (segs.length > 1 ? `Bước nhỏ ${k + 1}/${segs.length}: ` : '') + g.t;
  $('stSee').innerHTML = richAlg(fill(g.see, g)); $('stAct').innerHTML = richAlg(fill(g.act, g));
  $('stRes').innerHTML = richAlg(fill(g.res, g));
  $('stepCard').classList.toggle('done', !!done);
}
function renderSubs(doneCur) {
  const s = L().scenes[si], segs = segList(s);
  if (segs.length < 2) { $('subs').hidden = true; return; }
  $('subs').hidden = false;
  $('subsN').textContent = `${gi + 1}/${segs.length}`;
  $('subsList').innerHTML = segs.map((g, k) => {
    const cls = k < gi || (k === gi && doneCur) ? 'done' : k === gi ? 'cur' : '';
    return `<li class="${cls}"><button type="button" data-g="${k}"><i>${k < gi || (k === gi && doneCur) ? '✓' : k + 1}</i><span></span></button></li>`;
  }).join('');
  [...$('subsList').querySelectorAll('span')].forEach((sp, k) => sp.textContent = segLabel(segs[k]));
}
function renderNotes(s) {
  let h = '';
  (s.notes || []).forEach(n => h += `<div class="note">${n}</div>`);
  if (s.summary) h += '<div class="card"><ol class="sum">' + L().summary.map(([a, b]) => `<li><b>${a}</b><code>${b}</code></li>`).join('') + '</ol></div>';
  $('notes').innerHTML = h;
}
function setMove(tok) { $('mvTok').textContent = tok || ''; $('mvDesc').textContent = tok ? describe(tok) : ''; $('mv').classList.toggle('on', !!tok); }
function capFor(s, g, k) {
  const parts = [];
  if (k === 0 && s.cap) parts.push(s.cap);
  if (g && g.t) { parts.push(fill(g.see, g, true)); parts.push(fill(g.act, g, true)); }
  else if (g && g.cap) parts.push(g.cap);
  if (!parts.length && g && g.note) parts.push(g.note + '.');
  return parts.filter(Boolean).join(' ');
}
function subFor(s, g, k) { // phụ đề hiển thị (không đọc tên nước bằng chữ)
  const parts = [];
  if (k === 0 && s.cap) parts.push(s.cap);
  if (g && g.t) parts.push(fill(g.act, g).replace(/[\u0001\u0002]/g, ''));
  else if (g && g.cap) parts.push(g.cap);
  return parts.filter(Boolean).join(' ');
}

function enterUnit(i, k, auto) {
  const sc = L().scenes; i = Math.max(0, Math.min(sc.length - 1, i));
  const s = sc[i], segs = segList(s); k = Math.max(0, Math.min(Math.max(segs.length, 1) - 1, k));
  si = i; gi = k; store.set(siKey(), si); runId++; stopSpeech();
  resetLogic();
  runAlg(logic, s.setup !== undefined ? s.setup : invertAlg(fullAlg(segs)));
  runAlg(logic, fullAlg(segs.slice(0, k))); syncAll();
  applyMask(s.mask);
  $('badge').textContent = s.badge; $('badge').className = 'badge' + (s.step > 0 && !s.summary ? ' step' : '');
  $('title').textContent = s.title;
  const g = segs[k];
  renderPills(s.step); renderChips(g, 1, -1); renderNotes(s); renderSubs(false); renderStep(s, g, k, false); setMove(null);
  setSub(subFor(s, g, k)); $('sub2').textContent = k === 0 || !(g && g.t) ? s.cap : '';
  $('progT').textContent = `Cảnh ${i + 1}/${sc.length}` + (segs.length > 1 ? ` · bước nhỏ ${k + 1}/${segs.length}` : '');
  $('progS').textContent = s.step > 0 && s.step <= L().steps.length ? `Bước ${s.step}: ${L().steps[s.step - 1]}` : (s.summary ? 'Tổng kết' : 'Làm quen');
  $('progB').style.width = ((i + (k + 1) / Math.max(1, segs.length)) / sc.length * 100) + '%';
  $('prev').disabled = i === 0 && k === 0; $('next').disabled = isLastUnit();
  status = 'ready'; renderPlay();
  if (auto) playUnit();
}
function unitNext() { const segs = segList(L().scenes[si]); return gi + 1 < segs.length ? [si, gi + 1] : [si + 1, 0]; }
function unitPrev() {
  if (gi > 0) return [si, gi - 1];
  if (si === 0) return [0, 0];
  const p = L().scenes[si - 1]; return [si - 1, Math.max(1, segList(p).length) - 1];
}
async function waitResume(id) { while (status === 'paused' && id === runId) await sleep(100); return id === runId; }
async function playUnit() {
  const id = runId, s = L().scenes[si], g = segList(s)[gi], cap = capFor(s, g, gi);
  status = 'playing'; renderPlay();
  // đọc lời hướng dẫn; nếu bấm dừng giữa chừng thì đọc lại khi chạy tiếp
  while (cap) {
    await say(cap, id, subFor(s, g, gi)); if (id !== runId) return;
    if (status === 'paused') { if (!await waitResume(id)) return; continue; }
    break;
  }
  if (g) {
    const toks = tokens(g.a), n = g.n || 1;
    for (let r = 1; r <= n; r++) {
      for (let j = 0; j < toks.length; j++) {
        if (!await waitResume(id)) return;
        renderChips(g, r, j); setMove(toks[j]);
        await animMove(toks[j], moveMs(toks[j], g.fast), g.fast ? 0 : 420 / speed);
        if (id !== runId) return;
        if (!g.fast) await sleep(140 / speed);
      }
      renderChips(g, r, toks.length);
      if (r < n) await sleep(450 / speed);
    }
    setMove(null);
  }
  if (!await waitResume(id)) return;
  status = 'done'; renderSubs(true); renderStep(s, g, gi, true); renderPlay();
  if (g && g.res) { setSub('Kết quả: ' + fill(g.res, g).replace(/[\u0001\u0002]/g, '')); if (voiceOn && viVoice) say('Kết quả: ' + fill(g.res, g, true), id, 'Kết quả: ' + fill(g.res, g).replace(/[\u0001\u0002]/g, '')); }
  try { (window.__rlog = window.__rlog || []).push({ N, si, gi, last: gi >= Math.max(1, segList(s).length) - 1, solved: isSolved(logic) }); } catch (e) { }
  if (isLastUnit()) { toast('Hết bài! Chọn cách giải khác ở trên, hoặc thử chế độ Tự xoay.'); return; }
  if (autoNext) {
    await sleep(1500 / speed);
    if (id === runId && status === 'done') { const [a, b] = unitNext(); enterUnit(a, b, true); }
  }
}

// ---------- controls ----------
function start() {
  if (!started) {
    started = true; $('start').hidden = true;
    try { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; speechSynthesis.speak(u); } catch (e) { }
    pickVoice();
    if (voiceOn) setTimeout(() => { pickVoice(); if (!viVoice) toast(noVoiceMsg(), 7000); }, 900);
  }
}
$('startBtn').onclick = () => { start(); enterUnit(si, gi, true); };
$('play').onclick = () => {
  start();
  if (status === 'ready') playUnit();
  else if (status === 'playing') { status = 'paused'; stopSpeech(); renderPlay(); }
  else if (status === 'paused') { status = 'playing'; renderPlay(); }
  else if (status === 'done') { if (isLastUnit()) enterUnit(si, gi, true); else { const [a, b] = unitNext(); enterUnit(a, b, true); } }
};
$('prev').onclick = () => { start(); const [a, b] = unitPrev(); enterUnit(a, b, true); };
$('next').onclick = () => { start(); if (isLastUnit()) return; const [a, b] = unitNext(); enterUnit(a, b, true); };
$('replay').onclick = () => { start(); enterUnit(si, gi, true); };
$('subsList').onclick = e => { const b = e.target.closest('button'); if (!b) return; start(); enterUnit(si, +b.dataset.g, true); };
$('pills').onclick = e => {
  const b = e.target.closest('button'); if (!b || mode !== 'learn') return; start();
  const k = +b.dataset.k, i = L().scenes.findIndex(s => s.step === k); if (i >= 0) enterUnit(i, 0, true);
};
function setLblBtn() { $('lblTg').setAttribute('aria-pressed', showLabels); $('lblTg').textContent = showLabels ? 'Khung mặt trước: Bật' : 'Khung mặt trước: Tắt'; }
$('lblTg').onclick = () => { showLabels = !showLabels; store.set('labels', showLabels); setLblBtn(); };
$('viewReset').onclick = () => { az = AZ0; el = EL0; fitCam(); };
function setAutoBtn() { $('auto').setAttribute('aria-pressed', autoNext); $('auto').textContent = autoNext ? 'Tự sang bước: Bật' : 'Tự sang bước: Tắt'; }
$('auto').onclick = () => { autoNext = !autoNext; store.set('autoNext', autoNext); setAutoBtn(); };
$('speed').onclick = e => { const b = e.target.closest('button'); if (!b) return; speed = +b.dataset.s; [...$('speed').children].forEach(x => x.setAttribute('aria-pressed', x === b)); };
function setVoiceBtn() { $('voice').setAttribute('aria-pressed', voiceOn); $('voice').textContent = voiceOn ? 'Giọng đọc: Bật' : 'Giọng đọc: Tắt'; }
$('voice').onclick = () => { voiceOn = !voiceOn; store.set('voice', voiceOn); setVoiceBtn(); if (!voiceOn) stopSpeech(); else if (!viVoice) toast(noVoiceMsg(), 7000); };

function setSize(n) {
  N = n; store.set('size', n);
  [...$('sizes').children].forEach(b => b.setAttribute('aria-pressed', +b.dataset.n === n));
  runId++; stopSpeech(); buildCube(n);
  mi = Math.min(store.get('m' + n, 0), METHODS[n].length - 1); renderMethods();
  if (mode === 'learn') { si = Math.min(store.get(siKey(), 0), L().scenes.length - 1); enterUnit(si, 0, false); }
  else freeEnter();
}
$('methods').onclick = e => {
  const b = e.target.closest('button'); if (!b || +b.dataset.i === mi) return;
  mi = +b.dataset.i; store.set('m' + N, mi); renderMethods(); runId++; stopSpeech();
  si = Math.min(store.get(siKey(), 0), L().scenes.length - 1); enterUnit(si, 0, false);
};
$('sizes').onclick = e => { const b = e.target.closest('button'); if (b && +b.dataset.n !== N) setSize(+b.dataset.n); };
$('modes').onclick = e => {
  const b = e.target.closest('button'); if (!b || b.dataset.m === mode) return;
  mode = b.dataset.m; [...$('modes').children].forEach(x => x.setAttribute('aria-pressed', x === b));
  $('learn').hidden = mode !== 'learn'; $('free').hidden = mode === 'learn';
  if (mode === 'free') { runId++; status = 'ready'; renderPlay(); stopSpeech(); $('start').hidden = true; freeEnter(); }
  else { $('pills').hidden = false; enterUnit(si, 0, false); }
};

// ---------- free practice ----------
let hist = [], chain = Promise.resolve(), primeOn = false;
function padMoves() {
  const base = ['R', 'L', 'U', 'D', 'F', 'B'];
  return N === 4 ? base.concat(['Rw', 'Lw', 'Uw', 'r', 'l', 'u'], ['x', 'y', 'z']) : base.concat(['x', 'y', 'z']);
}
function renderPad() {
  $('pad').innerHTML = padMoves().map(m => `<button type="button" data-m="${m}" class="${/w|[a-z]/.test(m) ? 'wide' : ''}">${m}${primeOn ? "'" : ''}</button>`).join('');
}
function renderHist() {
  $('cnt').textContent = hist.length;
  $('hist').textContent = hist.length ? hist.slice(-40).join(' ') + (hist.length > 40 ? ' …' : '') : 'Chưa xoay nước nào';
}
function freeEnter() {
  runId++; resetLogic(); applyMask('all'); hist = []; renderHist(); renderPad();
  $('badge').textContent = 'Tự xoay'; $('badge').className = 'badge'; $('title').textContent = L().name + ' · luyện tập';
  $('pills').innerHTML = ''; setSub('Chạm các nút bên dưới để xoay, hoặc bấm Xáo trộn rồi tự giải.'); setMove(null);
}
function queue(tok, fast, record = true) {
  const id = runId;
  chain = chain.then(async () => {
    if (id !== runId) return;
    setSub(tok + ' — ' + describe(tok));
    await animMove(tok, fast ? 150 / speed : 330 / speed, fast ? 0 : 180 / speed);
    if (record) { hist.push(tok); renderHist(); }
  });
  return chain;
}
$('pad').onclick = e => { const b = e.target.closest('button'); if (b) queue(b.dataset.m + (primeOn ? "'" : '')); };
$('prime').onclick = () => { primeOn = !primeOn; $('prime').setAttribute('aria-pressed', primeOn); renderPad(); };
function scramble() {
  const faces = N === 4 ? ['R', 'L', 'U', 'D', 'F', 'B', 'Rw', 'Uw', 'Fw'] : ['R', 'L', 'U', 'D', 'F', 'B'];
  const len = N === 2 ? 11 : N === 3 ? 20 : 32, out = []; let last = '';
  while (out.length < len) {
    const f = faces[Math.floor(Math.random() * faces.length)]; if (f[0] === last) continue; last = f[0];
    out.push(f + ['', "'", '2'][Math.floor(Math.random() * 3)]);
  }
  return out;
}
$('scr').onclick = () => { scramble().forEach(t => queue(t, true)); };
$('undo').onclick = () => { chain = chain.then(() => { const t = hist.pop(); renderHist(); if (t) return animMove(invertAlg(t), 260 / speed); }); };
$('rewind').onclick = () => {
  chain = chain.then(async () => {
    const id = runId;
    while (hist.length && id === runId) { const t = hist.pop(); renderHist(); await animMove(invertAlg(t), 130 / speed); }
    setSub('Đã tua về trạng thái ban đầu.');
  });
};
$('reset').onclick = () => { chain = Promise.resolve(); freeEnter(); };

document.addEventListener('keydown', e => {
  if (e.target.closest && e.target.closest('input,textarea')) return;
  if (mode === 'learn') {
    if (e.key === ' ') { e.preventDefault(); $('play').click(); }
    else if (e.key === 'ArrowRight') $('next').click(); else if (e.key === 'ArrowLeft') $('prev').click();
    return;
  }
  const k = e.key.toUpperCase();
  if ('RLUDFB'.includes(k) && k.length === 1 && !e.ctrlKey && !e.metaKey) queue(k + (e.shiftKey ? "'" : ''));
});

// ---------- boot ----------
setVoiceBtn();
[...$('sizes').children].forEach(b => b.setAttribute('aria-pressed', +b.dataset.n === N));
buildCube(N);
mi = Math.min(store.get('m' + N, 0), METHODS[N].length - 1); renderMethods();
si = Math.min(store.get(siKey(), 0), L().scenes.length - 1);
setAutoBtn(); setLblBtn();
enterUnit(si, 0, false);

// test hook (harmless for users)
try {
  window.__rubik = {
    state: () => ({ N, mi, si, gi, mode, status, playing: status === 'playing', active: status === 'playing' || status === 'paused', animating: !!pivotAnim, solved: isSolved(logic), scenes: L().scenes.length, hist: hist.length }),
    setSpeed: v => { speed = v; },
    consistent: () => {
      if (pivotAnim) return 'animating';
      for (const c of logic.cubies) {
        const g = meshes[c.id];
        if (g.parent !== root) return 'mesh ' + c.id + ' not in root';
        const p = g.position;
        if (Math.abs(p.x - c.pos[0] / 2) + Math.abs(p.y - c.pos[1] / 2) + Math.abs(p.z - c.pos[2] / 2) > 1e-6) return 'pos mismatch ' + c.id;
      }
      if (meshes.length !== logic.cubies.length) return 'count';
      if (root.children.filter(c => c !== frame).length !== logic.cubies.length) return 'extra children ' + root.children.length;
      return 'ok';
    },
  };
} catch (e) { }
