// במה תלת-ממדית: מישל (קובץ GLB) רוקדת רצף של קטעי תנועה מ-Mixamo (קבצי JSON).
// הזמן נשלט מבחוץ (setTime), כך שהמהירות והלופ של הנגן עובדים גם כאן.
// pieces: [{c: מספר הקטע, from, to: זמנים בתוך הקטע, start: זמן ברצף}]
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

const FADE = 0.3; // שניות של מעבר רך בין קטעים

export function createStage(el, { model, clips, pieces }, { onReady, onProgress, onError } = {}) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const cv = renderer.domElement;
  cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;touch-action:none';
  el.appendChild(cv);

  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(32, 1, 1, 5000);
  scene.add(new THREE.HemisphereLight(0xfff4f8, 0xff9ab8, 2.0));
  const sun = new THREE.DirectionalLight(0xffffff, 2.4);
  sun.position.set(120, 320, 220);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -150, right: 150, top: 150, bottom: -150, near: 10, far: 900 });
  scene.add(sun, sun.target);
  const rim = new THREE.DirectionalLight(0xffd23f, 1.2);
  rim.position.set(-200, 160, -200);
  scene.add(rim);

  // רצפת במה: עיגול רך וצל
  const floor = new THREE.Mesh(new THREE.CircleGeometry(130, 64), new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.35, roughness: 1 }));
  floor.rotation.x = -Math.PI / 2;
  const shade = new THREE.Mesh(new THREE.CircleGeometry(130, 64), new THREE.ShadowMaterial({ opacity: 0.28 }));
  shade.rotation.x = -Math.PI / 2;
  shade.receiveShadow = true;
  scene.add(floor, shade);

  const controls = new OrbitControls(cam, cv);
  Object.assign(controls, { enablePan: false, enableDamping: true, minPolarAngle: 0.3, maxPolarAngle: 1.62 });

  let mixer = null, actions = [], hips = null, t = 0, raf = 0, dead = false;
  const hp = new THREE.Vector3();

  const apply = () => {
    if (!mixer) return;
    let i = pieces.findIndex(p => t < p.start + (p.to - p.from));
    if (i < 0) i = pieces.length - 1;
    const p = pieces[i], q = pieces[i - 1];
    const local = Math.min(p.to, p.from + Math.max(0, t - p.start));
    const since = t - p.start;
    const blend = q && since < FADE && !(q.c === p.c && q.to === p.from);
    actions.forEach(a => { a.enabled = false; a.setEffectiveWeight(0); });
    const cur = actions[p.c];
    cur.enabled = true; cur.time = local; cur.setEffectiveWeight(blend ? since / FADE : 1);
    if (blend) {
      const prev = q.c === p.c ? null : actions[q.c];
      if (prev) { prev.enabled = true; prev.time = q.to; prev.setEffectiveWeight(1 - since / FADE); }
      else cur.setEffectiveWeight(1);
    }
    mixer.update(0);
  };

  const loaded = [0, 0];
  const progress = () => onProgress && onProgress((loaded[0] + loaded[1]) / 2);
  Promise.all([
    new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(model, x => { if (x.total) { loaded[0] = x.loaded / x.total; progress(); } }),
    Promise.all(clips.map(u => fetch(u).then(r => { if (!r.ok) throw new Error(u); return r.json(); })
      .then(j => { loaded[1] += 1 / clips.length; progress(); const c = THREE.AnimationClip.parse(j); c.uuid = THREE.MathUtils.generateUUID(); return c; })))  // לכל קטע מזהה משלו, אחרת המיקסר מחזיר את אותה תנועה לכולם
  ]).then(([g, parsed]) => {
    if (dead) return;
    const m = g.scene;
    m.traverse(o => { if (o.isMesh) { o.castShadow = true; o.frustumCulled = false; } });
    scene.add(m);
    hips = m.getObjectByName('mixamorigHips') || null;
    mixer = new THREE.AnimationMixer(m);
    actions = parsed.map(c => { const a = mixer.clipAction(c); a.setLoop(THREE.LoopOnce); a.clampWhenFinished = true; a.play(); return a; });
    t = 0; apply();
    const box = new THREE.Box3().setFromObject(m);
    const h = box.max.y - box.min.y, c = box.getCenter(new THREE.Vector3());
    floor.position.y = box.min.y; shade.position.y = box.min.y + 0.3;
    controls.target.set(c.x, box.min.y + h * 0.5, c.z);
    cam.position.set(c.x, box.min.y + h * 0.6, c.z + h * 2.35);
    controls.minDistance = h * 1.2; controls.maxDistance = h * 5;
    controls.update();
    onReady && onReady();
  }).catch(e => onError && onError(e));

  const size = () => {
    const w = el.clientWidth, h = el.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    cam.aspect = w / h;
    cam.updateProjectionMatrix();
  };
  const ro = new ResizeObserver(size);
  ro.observe(el);
  size();

  // המצלמה, האור והרצפה עוקבים בעדינות אחרי האגן, כך שהרקדנית נשארת במרכז גם כשהיא זזה
  const follow = k => {
    if (!hips) return;
    hips.getWorldPosition(hp);
    const dx = (hp.x - controls.target.x) * k, dz = (hp.z - controls.target.z) * k;
    controls.target.x += dx; controls.target.z += dz;
    cam.position.x += dx; cam.position.z += dz;
    floor.position.x = shade.position.x = controls.target.x;
    floor.position.z = shade.position.z = controls.target.z;
    sun.position.set(controls.target.x + 120, 320, controls.target.z + 220);
    sun.target.position.copy(controls.target);
  };
  const loop = () => { follow(0.06); controls.update(); renderer.render(scene, cam); raf = requestAnimationFrame(loop); };
  loop();

  return {
    setTime(x) { t = x; apply(); },
    snapshot(type = 'image/webp') { follow(1); controls.update(); renderer.render(scene, cam); return cv.toDataURL(type, 0.85); },
    dispose() {
      dead = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      controls.dispose();
      renderer.dispose();
      cv.remove();
    }
  };
}
