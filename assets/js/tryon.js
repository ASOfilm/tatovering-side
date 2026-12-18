// 3D-prøving: en underarm der kunden plasserer motiver med DecalGeometry.
import {
  Scene, PerspectiveCamera, WebGLRenderer, Mesh, MeshStandardMaterial, MeshPhysicalMaterial,
  LatheGeometry, Vector2, Vector3, Euler, HemisphereLight, DirectionalLight, Raycaster,
  CanvasTexture, SRGBColorSpace, ACESFilmicToneMapping, Group, Matrix4, MathUtils
} from './vendor/three-bundle.min.js';
import { DecalGeometry } from './vendor/three-bundle.min.js';
import { MOTIFS, motifSVG } from './motifs.js';

const stage = document.querySelector('.tryon-stage');
const canvas = stage.querySelector('.tryon-canvas');
const controls = document.querySelector('.tryon-controls');
const list = controls.querySelector('[data-motif-list]');
const useLink = controls.querySelector('[data-use-motif]');

const state = { motif: MOTIFS[0], ink: '#1E2430', size: 1 };
const textureCache = new Map();

function webglAvailable() {
  try {
    const c = document.createElement('canvas');
    return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')));
  } catch (e) { return false; }
}

// Tegner SVG-motivet til en tekstur
function motifTexture(motif, ink) {
  const key = motif.id + ink;
  if (textureCache.has(key)) return textureCache.get(key);
  const size = 512;
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const tex = new CanvasTexture(c);
  tex.colorSpace = SRGBColorSpace;
  tex.anisotropy = 4;
  const img = new Image();
  const ready = new Promise((resolve) => {
    img.onload = () => {
      c.getContext('2d').drawImage(img, 0, 0, size, size);
      tex.needsUpdate = true;
      resolve(tex);
    };
  });
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(motifSVG(motif, ink, 3.2));
  const entry = { tex, ready };
  textureCache.set(key, entry);
  return entry;
}

function buildPicker() {
  MOTIFS.forEach((m, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'motif-btn';
    b.setAttribute('aria-pressed', i === 0 ? 'true' : 'false');
    b.innerHTML = motifSVG(m, 'currentColor', 4) + '<span>' + m.name + '</span>';
    b.querySelector('svg').setAttribute('aria-hidden', 'true');
    b.addEventListener('click', () => {
      state.motif = m;
      list.querySelectorAll('.motif-btn').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      useLink.dataset.motifName = m.name.toLowerCase();
    });
    list.appendChild(b);
  });
  useLink.dataset.motifName = MOTIFS[0].name.toLowerCase();
}

export function init({ reduceMotion }) {
  buildPicker();
  controls.addEventListener('change', (e) => {
    if (e.target.name === 'ink') state.ink = e.target.value;
    if (e.target.name === 'size') state.size = parseFloat(e.target.value);
  });
  controls.querySelector('[name="size"]').addEventListener('input', (e) => { state.size = parseFloat(e.target.value); });

  if (!webglAvailable()) {
    stage.querySelector('.tryon-error').hidden = false;
    controls.querySelectorAll('.tryon-buttons button').forEach((b) => { b.disabled = true; });
    return;
  }

  let renderer;
  try {
    renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' });
  } catch (e) {
    stage.querySelector('.tryon-error').hidden = false;
    return;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = SRGBColorSpace;

  const scene = new Scene();
  const camera = new PerspectiveCamera(28, 2, 0.1, 50);
  camera.position.set(0, 0.3, 7.2);
  camera.lookAt(0, 0, 0);

  scene.add(new HemisphereLight(0xf4e6d4, 0x1a2230, 1.1));
  const key = new DirectionalLight(0xfff1dc, 2.2);
  key.position.set(-3, 4, 5);
  scene.add(key);
  const rim = new DirectionalLight(0xc9a14a, 2.4);
  rim.position.set(4, -1.5, -4);
  scene.add(rim);

  // Underarm: profil fra håndledd til albue, dreid rundt aksen og flatet litt ut
  const profile = [];
  const steps = 120;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;                 // 0 = håndledd, 1 = albue (begge utenfor bildet)
    const y = -6 + t * 12;
    const ease = t * t * (3 - 2 * t);
    const belly = Math.exp(-Math.pow((t - 0.66) / 0.2, 2)) * 0.16;
    const r = 0.6 + ease * 0.26 + belly;
    profile.push(new Vector2(r, y));
  }
  const armGeo = new LatheGeometry(profile, 160);
  armGeo.computeVertexNormals();
  const skin = new MeshPhysicalMaterial({
    color: 0xd8b49a, roughness: 0.52, metalness: 0, sheen: 0.6, sheenRoughness: 0.5, sheenColor: 0xffd9c0,
    clearcoat: 0.08, clearcoatRoughness: 0.6
  });
  const arm = new Mesh(armGeo, skin);
  arm.scale.set(1, 1, 0.84);

  const armGroup = new Group();
  armGroup.add(arm);
  armGroup.rotation.z = Math.PI / 2;  // ligg vannrett: håndledd til høyre
  const pivot = new Group();          // brukes til å snu armen rundt sin egen akse
  pivot.add(armGroup);
  scene.add(pivot);

  let roll = 0.25, targetRoll = 0.25, tilt = 0, targetTilt = 0;
  const decals = [];

  function resize() {
    const w = stage.clientWidth, h = stage.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // Smale skjermer: flytt kameraet bakover så armen får plass
    camera.position.z = w / h < 1.6 ? 6.6 : 7.2;
    camera.updateProjectionMatrix();
    requestRender();
  }

  const raycaster = new Raycaster();
  const pointer = new Vector2();
  const helper = new Group();

  async function placeAt(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    pointer.set(((clientX - rect.left) / rect.width) * 2 - 1, -((clientY - rect.top) / rect.height) * 2 + 1);
    raycaster.setFromCamera(pointer, camera);
    camera.updateMatrixWorld();
    scene.updateMatrixWorld(true);
    const hit = raycaster.intersectObject(arm, false)[0];
    if (!hit) return;
    await placeDecal(hit.point, hit.face.normal.clone().transformDirection(arm.matrixWorld));
  }

  async function placeDecal(point, normal) {
    const { tex, ready } = motifTexture(state.motif, state.ink);
    await ready;
    // Motivets «opp» går rundt armen, vinkelrett på armens akse, så det står oppreist sett forfra
    const axis = new Vector3(0, 1, 0).transformDirection(armGroup.matrixWorld);
    helper.up.crossVectors(axis, normal).normalize();
    helper.position.copy(point);
    helper.lookAt(point.clone().add(normal));
    const orientation = new Euler().copy(helper.rotation);
    const s = 1.35 * state.size;
    const geo = new DecalGeometry(arm, point, orientation, new Vector3(s, s, s));
    // DecalGeometry gir verdenskoordinater; gjør dem lokale for armen så motivet følger med når armen snus
    geo.applyMatrix4(new Matrix4().copy(armGroup.matrixWorld).invert());
    const mat = new MeshStandardMaterial({
      map: tex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4,
      roughness: 0.6, metalness: 0
    });
    const m = new Mesh(geo, mat);
    armGroup.add(m);
    decals.push(m);
    requestRender();
  }

  function removeDecal(m) {
    armGroup.remove(m);
    m.geometry.dispose();
    m.material.dispose();
  }

  // Interaksjon: kort trykk plasserer, dra snur armen
  let down = null;
  canvas.addEventListener('pointerdown', (e) => {
    down = { x: e.clientX, y: e.clientY, roll: targetRoll, tilt: targetTilt, moved: false, type: e.pointerType };
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!down) return;
    const dx = e.clientX - down.x, dy = e.clientY - down.y;
    if (Math.hypot(dx, dy) > 6) down.moved = true;
    if (!down.moved) return;
    if (down.type === 'mouse') {
      targetRoll = down.roll + dy * 0.012;
      targetTilt = MathUtils.clamp(down.tilt + dx * 0.004, -0.6, 0.6);
    } else {
      targetRoll = down.roll + dx * 0.014;
    }
    requestRender();
  });
  const end = (e) => {
    if (down && !down.moved && e.type === 'pointerup') placeAt(e.clientX, e.clientY);
    down = null;
  };
  canvas.addEventListener('pointerup', end);
  canvas.addEventListener('pointercancel', end);

  // Tastatur: piltaster snur, Enter plasserer motivet midt på
  canvas.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') { targetRoll -= 0.3; e.preventDefault(); }
    else if (e.key === 'ArrowDown' || e.key === 'ArrowRight') { targetRoll += 0.3; e.preventDefault(); }
    else if (e.key === 'Enter' || e.key === ' ') {
      const r = canvas.getBoundingClientRect();
      placeAt(r.left + r.width / 2, r.top + r.height / 2);
      e.preventDefault();
    } else return;
    requestRender();
  });

  controls.addEventListener('click', (e) => {
    const b = e.target.closest('[data-action]');
    if (!b) return;
    const a = b.dataset.action;
    if (a === 'rotate-left') targetRoll -= 0.6;
    if (a === 'rotate-right') targetRoll += 0.6;
    if (a === 'undo' && decals.length) removeDecal(decals.pop());
    if (a === 'clear') while (decals.length) removeDecal(decals.pop());
    requestRender();
  });

  // Tegn bare når noe endrer seg og seksjonen er synlig
  let visible = true, frame = 0, idle = !reduceMotion;
  function requestRender() {
    if (!frame && visible) frame = requestAnimationFrame(tick);
  }
  function tick() {
    frame = 0;
    if (idle && !down) targetRoll += 0.0025;
    roll += (targetRoll - roll) * (reduceMotion ? 1 : 0.12);
    tilt += (targetTilt - tilt) * (reduceMotion ? 1 : 0.12);
    pivot.rotation.set(roll, tilt, 0);
    renderer.render(scene, camera);
    if (idle || Math.abs(targetRoll - roll) > 0.0005 || Math.abs(targetTilt - tilt) > 0.0005) requestRender();
  }
  // Den rolige rotasjonen stopper så snart kunden tar i armen
  canvas.addEventListener('pointerdown', () => { idle = false; }, { once: true });
  controls.addEventListener('click', () => { idle = false; }, { once: true });

  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) requestRender(); }).observe(stage);
  new ResizeObserver(resize).observe(stage);
  resize();

  // Start med en svale midt på armen så visningen ikke er tom
  pivot.rotation.set(roll, 0, 0);
  camera.updateMatrixWorld();
  scene.updateMatrixWorld(true);
  raycaster.setFromCamera(new Vector2(0.08, 0.02), camera);
  const startHit = raycaster.intersectObject(arm, false)[0];
  const first = startHit
    ? placeDecal(startHit.point, startHit.face.normal.clone().transformDirection(arm.matrixWorld))
    : Promise.resolve();
  first.then(() => {
    renderer.render(scene, camera);
    stage.dataset.state = 'ready';
    requestRender();
  });
}
