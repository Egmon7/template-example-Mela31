// ============================================================
//  Bouteille 3D générée AUTOMATIQUEMENT à partir d'une photo PNG
//  (fond transparent, bouteille de face, verticale)
//
//  1. Forme   : on mesure la largeur de la bouteille sur chaque rangée
//               de pixels -> profil 2D -> THREE.LatheGeometry (tour de potier)
//  2. Couleur : on relève la couleur du verre rangée par rangée
//               (les zones d'étiquette sont ignorées et interpolées)
//  3. Photo   : la photo elle-même est plaquée sur l'avant
//               de la bouteille et tourne avec elle (fondu sur les côtés)
//               ; l'arrière montre le verre coloré.
//
//  Le showcase enchaîne plusieurs bouteilles : 2 s de face (étiquette),
//  un tour complet, puis la suivante.
// ============================================================
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const ALPHA_MIN = 128;       // seuil de transparence pour détecter la bouteille

// ---------- Analyse de l'image ----------
function analyseImage(img) {
  const W = img.naturalWidth, H = img.naturalHeight;
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const ctx = cv.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(img, 0, 0);
  const d = ctx.getImageData(0, 0, W, H).data;

  // bords gauche/droite de la bouteille sur chaque rangée
  const rows = [];
  for (let y = 0; y < H; y++) {
    let l = -1, r = -1;
    for (let x = 0; x < W; x++) if (d[(y * W + x) * 4 + 3] > ALPHA_MIN) { if (l < 0) l = x; r = x; }
    rows.push(l < 0 ? null : { l, r });
  }
  const top = rows.findIndex(Boolean);
  const bottom = rows.length - 1 - [...rows].reverse().findIndex(Boolean);
  const centers = rows.filter(Boolean).map((o) => (o.l + o.r) / 2).sort((a, b) => a - b);
  const cx = centers[centers.length >> 1];

  // rayon lissé (médiane sur 5 rangées) pour éviter les escaliers
  const rawR = rows.map((o) => (o ? (o.r - o.l + 1) / 2 : 0));
  const medR = rawR.map((_, y) => {
    const w = rawR.slice(Math.max(top, y - 4), Math.min(bottom, y + 4) + 1).sort((a, b) => a - b);
    return w[w.length >> 1] ?? 0;
  });
  const radius = medR.map((_, y) => {
    const w = medR.slice(Math.max(top, y - 4), Math.min(bottom, y + 4) + 1);
    return w.reduce((a, b) => a + b, 0) / w.length;
  });

  // couleur du verre : bande entre 55% et 88% du rayon, des deux côtés
  const med = (a) => a.sort((m, n) => m - n)[a.length >> 1];
  const rowColor = [];
  for (let y = 0; y < H; y++) {
    if (y < top || y > bottom || radius[y] < 3) { rowColor.push(null); continue; }
    const rs = [], gs = [], bs = [];
    for (const side of [-1, 1]) {
      for (let k = 0.55; k <= 0.88; k += 0.03) {
        const x = Math.round(cx + side * radius[y] * k), i = (y * W + x) * 4;
        if (d[i + 3] > 200) { rs.push(d[i]); gs.push(d[i + 1]); bs.push(d[i + 2]); }
      }
    }
    rowColor.push(rs.length ? [med(rs), med(gs), med(bs)] : null);
  }
  // couleur "typique" du verre = médiane globale
  const valid = rowColor.filter(Boolean);
  const glass = [0, 1, 2].map((c) => med(valid.map((v) => v[c])));
  // rangées trop différentes (étiquette, reflets) -> interpolées depuis les voisines
  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) / 255;
  const good = rowColor.map((c) => c && dist(c, glass) < 0.2);
  const fixed = rowColor.map((c, y) => {
    if (good[y]) return c;
    let a = y, b = y;
    while (a > top && !good[a]) a--;
    while (b < bottom && !good[b]) b++;
    const ca = good[a] ? rowColor[a] : glass, cb = good[b] ? rowColor[b] : glass;
    const t = b === a ? 0 : (y - a) / (b - a);
    return [0, 1, 2].map((k) => ca[k] + (cb[k] - ca[k]) * t);
  });
  // flou vertical fort (gouttes, reflets) : ~6% de la hauteur
  const blur = Math.max(8, Math.round((bottom - top) * 0.06));
  const colors = fixed.map((_, y) => {
    const win = fixed.slice(Math.max(top, y - blur), Math.min(bottom, y + blur) + 1).filter(Boolean);
    return win.length ? [0, 1, 2].map((k) => win.reduce((s, c) => s + c[k], 0) / win.length) : glass;
  });

  return { W, H, top, bottom, cx, radius, colors };
}

// ---------- Construction 3D ----------
function buildBottle(img, info, HEIGHT = 4.5) {
  const BOTTOM = -HEIGHT / 2; // la bouteille est centrée verticalement
  const { W, H, top, bottom, cx, radius, colors } = info;
  const S = HEIGHT / (bottom - top);                 // px -> unités
  const toY = (py) => (bottom - py) * S + BOTTOM;
  const toPy = (Y) => bottom - (Y - BOTTOM) / S;

  // profil : du fond vers le haut, une rangée sur 3
  const pts = [new THREE.Vector2(0, toY(bottom))];
  const step = Math.max(3, Math.round((bottom - top) / 70)); // ~70 points sur la hauteur
  for (let y = bottom; y >= top; y -= step) pts.push(new THREE.Vector2(radius[y] * S, toY(y)));
  pts.push(new THREE.Vector2(radius[top] * S, toY(top)), new THREE.Vector2(0, toY(top)));

  const group = new THREE.Group();

  // Corps : couleurs du verre de la photo (non affectées par l'éclairage)
  const bodyGeo = new THREE.LatheGeometry(pts, 72);
  const pos = bodyGeo.attributes.position;
  const col = new Float32Array(pos.count * 3);
  const tmp = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    const py = Math.min(bottom, Math.max(top, Math.round(toPy(pos.getY(i)))));
    const [r, g, b] = colors[py];
    tmp.setRGB(r / 255, g / 255, b / 255, THREE.SRGBColorSpace);
    col[i * 3] = tmp.r; col[i * 3 + 1] = tmp.g; col[i * 3 + 2] = tmp.b;
  }
  bodyGeo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const bodyMat = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false, transparent: true });
  group.add(new THREE.Mesh(bodyGeo, bodyMat));

  // Reflets brillants (mélange additif : n'ajoute que de la lumière)
  const glossMat = new THREE.MeshPhysicalMaterial({
    color: 0x000000, roughness: 0.08, clearcoat: 1, clearcoatRoughness: 0.05, envMapIntensity: 0.55,
    transparent: true, blending: THREE.AdditiveBlending, depthWrite: false,
  });
  const gloss = new THREE.Mesh(bodyGeo, glossMat);
  gloss.scale.setScalar(1.003);
  gloss.renderOrder = 4;
  group.add(gloss);

  // Photo plaquée sur la moitié avant (φ de -90° à +90°)
  // UV = position du pixel dans la photo => vue de face, c'est exactement la photo.
  const decalGeo = new THREE.LatheGeometry(pts, 72, -Math.PI / 2, Math.PI);
  // La photo tourne avec la bouteille : elle se fond doucement dans le verre
  // sur les côtés (alpha par sommet), et l'arrière montre le verre coloré.
  const dp = decalGeo.attributes.position, uv = decalGeo.attributes.uv;
  const rgba = new Float32Array(dp.count * 4);
  const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  for (let i = 0; i < dp.count; i++) {
    const x = dp.getX(i), z = dp.getZ(i);
    const px = cx + x / S;
    const py = toPy(dp.getY(i));
    uv.setXY(i, px / W, 1 - py / H);
    const phi = Math.abs(Math.atan2(x, z)); // 0 = face avant, π/2 = côté
    rgba.set([1, 1, 1, 1 - smooth(1.1, 1.5, phi)], i * 4);
  }
  uv.needsUpdate = true;
  decalGeo.setAttribute('color', new THREE.BufferAttribute(rgba, 4));
  const tex = new THREE.Texture(img);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  const decalMat = new THREE.MeshBasicMaterial({ map: tex, color: 0xdedede, vertexColors: true, transparent: true, toneMapped: false, depthWrite: false });
  const decal = new THREE.Mesh(decalGeo, decalMat);
  decal.scale.setScalar(1.002);
  decal.renderOrder = 3;
  group.add(decal);

  const maxR = Math.max(...radius) * S;
  // opacité globale (pour les transitions)
  const GLOSS = 0.4; // intensité des reflets blancs (0 = aucun, 1 = maximum)
  const setOpacity = (o) => { bodyMat.opacity = o; decalMat.opacity = o; glossMat.opacity = o * GLOSS; group.visible = o > 0.01; };
  return { group, decal, decalMat, maxR, bottom: BOTTOM, setOpacity };
}

// ---------- Showcase : balancement gauche-droite puis glissement vers la suivante ----------
const SWAY_TIME = 3.6;    // durée d'un balancement complet (gauche -> droite -> centre)
const SWAY_ANGLE = 0.42;  // amplitude (~24°) : l'étiquette reste toujours visible
const SLIDE_TIME = 1.1;   // durée du glissement vers la bouteille suivante
const SLIDE_X = 4.2;      // distance du glissement
const DRAG_MAX = 0.6;     // la souris peut tourner de ±34° au maximum (pas de dos)
const RESUME_AFTER = 2.5; // reprise de l'auto après une interaction

const easeInOut = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);

/**
 * @param {HTMLElement} container
 * @param {{ beers: {id:string,img:string,height?:number}[], startId?:string,
 *           getProgress?:()=>number, onChange?:(id:string)=>void }} opts
 */
export function createShowcase(container, { beers, startId, getProgress, onChange }) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  } catch {
    container.dataset.fallback = 'true';
    return null;
  }
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.035).texture;
  pmrem.dispose();

  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 50);
  camera.position.set(0, 0, 15);

  const stage = new THREE.Group(); scene.add(stage);

  // Texture d'ombre partagée
  const shCanvas = document.createElement('canvas');
  shCanvas.width = shCanvas.height = 128;
  const sc = shCanvas.getContext('2d');
  const grad = sc.createRadialGradient(64, 64, 0, 64, 64, 64);
  grad.addColorStop(0, 'rgba(0,0,0,0.45)'); grad.addColorStop(1, 'rgba(0,0,0,0)');
  sc.fillStyle = grad; sc.fillRect(0, 0, 128, 128);
  const shadowTex = new THREE.CanvasTexture(shCanvas);

  // Chaque bière = slot { holder (position/opacité) > model.group (rotation) + ombre }
  const slots = new Map();
  beers.forEach((b) => {
    const img = new Image();
    img.onload = () => {
      const model = buildBottle(img, analyseImage(img), b.height ?? 4.5);
      const holder = new THREE.Group();
      holder.add(model.group);
      const shMat = new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false });
      const shadow = new THREE.Mesh(new THREE.PlaneGeometry(2.4 * model.maxR / 0.6, 0.9), shMat);
      shadow.rotation.x = -Math.PI / 2; shadow.position.y = model.bottom - 0.02;
      holder.add(shadow);
      holder.visible = false;
      stage.add(holder);
      slots.set(b.id, {
        model, holder,
        show(x, opacity, rotY) {
          holder.visible = opacity > 0.01;
          holder.position.x = x;
          model.group.rotation.y = rotY;
          model.setOpacity(opacity);
          shMat.opacity = opacity;
        },
      });
    };
    img.src = b.img;
  });

  // Resize
  const resize = () => {
    const w = container.clientWidth, h = container.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.position.z = w / h < 0.8 ? 18 : 15; // plus loin = bouteille plus petite
    camera.updateProjectionMatrix();
  };
  const ro = new ResizeObserver(resize); ro.observe(container); resize();

  // Drag : rotation limitée (on ne voit jamais le dos)
  const el = renderer.domElement;
  let dragging = false, lastX = 0, dragRot = 0, sinceInteraction = Infinity;
  el.addEventListener('pointerdown', (e) => {
    dragging = true; lastX = e.clientX;
    el.style.cursor = 'grabbing'; el.setPointerCapture(e.pointerId);
  });
  addEventListener('pointermove', (e) => {
    if (!dragging) return;
    dragRot = Math.max(-DRAG_MAX, Math.min(DRAG_MAX, dragRot + (e.clientX - lastX) * 0.006));
    lastX = e.clientX;
  });
  addEventListener('pointerup', () => { dragging = false; el.style.cursor = 'grab'; });

  let mx = 0, my = 0;
  addEventListener('pointermove', (e) => { mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5; }, { passive: true });

  let visible = true;
  new IntersectionObserver(([en]) => { visible = en.isIntersecting; }).observe(container);

  // ---- États : 'sway' (balancement) -> 'slide' (glissement vers la suivante)
  let index = Math.max(0, beers.findIndex((b) => b.id === startId));
  let target = -1;          // index de la bouteille qui arrive pendant le slide
  let phase = 'sway', phaseT = 0, swayRot = 0;
  let pending = null;

  const startSlide = (toIndex) => {
    target = toIndex; phase = 'slide'; phaseT = 0;
    onChange?.(beers[target].id); // la page se met à jour dès le début du glissement
  };

  let last = performance.now(), tiltX = 0, tiltY = 0;

  const loop = (now) => {
    requestAnimationFrame(loop);
    if (!visible || document.hidden) { last = now; return; }
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    const t = now / 1000;
    const p = getProgress?.() ?? 0;

    const cur = slots.get(beers[index].id);
    if (!cur) { renderer.render(scene, camera); return; }

    sinceInteraction = dragging ? 0 : sinceInteraction + dt;
    if (!dragging) dragRot *= Math.exp(-dt * 3); // retour doux après le drag
    const autoOK = !reduced && sinceInteraction > (sinceInteraction === Infinity ? 0 : RESUME_AFTER);

    phaseT += dt;
    slots.forEach((s) => { if (s !== cur && (target < 0 || s !== slots.get(beers[target].id))) s.show(0, 0, 0); });

    if (phase === 'sway') {
      // balancement : gauche -> droite -> centre (une sinusoïde complète)
      if (autoOK) swayRot = Math.sin((phaseT / SWAY_TIME) * Math.PI * 2) * SWAY_ANGLE;
      else { swayRot *= Math.exp(-dt * 4); phaseT = Math.min(phaseT, 0.0001); }
      cur.show(0, 1, swayRot + dragRot);

      if (pending != null) {
        const i = beers.findIndex((b) => b.id === pending); pending = null;
        if (i !== index && slots.get(beers[i].id)) startSlide(i);
      } else if (autoOK && phaseT >= SWAY_TIME) {
        const n = (index + 1) % beers.length;
        if (slots.get(beers[n].id)) startSlide(n); else phaseT = 0; // image pas encore chargée
      }
    } else if (phase === 'slide') {
      const k = easeInOut(Math.min(1, phaseT / SLIDE_TIME));
      const nxt = slots.get(beers[target].id);
      // l'ancienne part à gauche en s'effaçant, la nouvelle arrive de la droite
      cur.show(-k * SLIDE_X, 1 - k, swayRot + dragRot - k * 0.5);
      nxt.show((1 - k) * SLIDE_X, k, (1 - k) * 0.5);
      if (phaseT >= SLIDE_TIME) {
        cur.show(0, 0, 0);
        index = target; target = -1;
        phase = 'sway'; phaseT = 0; swayRot = 0; dragRot = 0;
      }
    }

    // parallaxe souris + léger flottement + inclinaison au scroll
    tiltX += (my * 0.1 - tiltX) * 0.06;
    tiltY += (mx * 0.2 - tiltY) * 0.06;
    stage.rotation.x = tiltX + Math.sin(p * Math.PI) * 0.12;
    stage.rotation.y = tiltY;
    stage.position.y = reduced ? 0 : Math.sin(t * 1.1) * 0.05;

    renderer.render(scene, camera);
  };
  requestAnimationFrame(loop);

  return {
    /** Affiche une bière précise (clic sur une pastille) */
    select(id) {
      if (phase === 'sway' && beers[index].id === id) return;
      pending = id;
    },
  };
}
