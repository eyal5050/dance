// במה תלת-ממדית: טוענת דמות מ-Mixamo (קובץ GLB) ומציגה אותה רוקדת.
// הזמן נשלט מבחוץ (setTime), כך שהמהירות והלופ של הנגן עובדים גם כאן.
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

export function createStage(el, url, { onReady, onProgress, onError } = {}) {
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
  scene.add(sun);
  const rim = new THREE.DirectionalLight(0xffd23f, 1.2);
  rim.position.set(-200, 160, -200);
  scene.add(rim);

  // רצפת במה: עיגול רך וצל
  const floor = new THREE.Mesh(new THREE.CircleGeometry(110, 64), new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.35, roughness: 1 }));
  floor.rotation.x = -Math.PI / 2;
  scene.add(floor);
  const shade = new THREE.Mesh(new THREE.CircleGeometry(110, 64), new THREE.ShadowMaterial({ opacity: 0.28 }));
  shade.rotation.x = -Math.PI / 2;
  shade.position.y = 0.3;
  shade.receiveShadow = true;
  scene.add(shade);

  const controls = new OrbitControls(cam, cv);
  Object.assign(controls, { enablePan: false, enableDamping: true, minPolarAngle: 0.3, maxPolarAngle: 1.62 });

  let mixer = null, hips = null, t = 0, raf = 0, dead = false;
  const hp = new THREE.Vector3();

  new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).load(url, g => {
    if (dead) return;
    const model = g.scene;
    model.traverse(o => { if (o.isMesh) { o.castShadow = true; o.frustumCulled = false; } });
    scene.add(model);
    hips = model.getObjectByName('mixamorigHips') || null;
    mixer = new THREE.AnimationMixer(model);
    const clip = g.animations[0];
    mixer.clipAction(clip).play();
    mixer.setTime(0);
    const box = new THREE.Box3().setFromObject(model);
    const h = box.max.y - box.min.y, c = box.getCenter(new THREE.Vector3());
    floor.position.y = box.min.y; shade.position.y = box.min.y + 0.3;
    controls.target.set(c.x, box.min.y + h * 0.5, c.z);
    cam.position.set(c.x, box.min.y + h * 0.6, c.z + h * 2.35);
    controls.minDistance = h * 1.2; controls.maxDistance = h * 5;
    controls.update();
    mixer.setTime(t);
    onReady && onReady(clip.duration);
  }, x => { if (onProgress && x.total) onProgress(x.loaded / x.total); }, e => onError && onError(e));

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

  // המצלמה עוקבת בעדינות אחרי האגן, כך שהרקדנית נשארת במרכז גם כשהיא זזה לצדדים
  const follow = k => {
    if (!hips) return;
    hips.getWorldPosition(hp);
    const dx = (hp.x - controls.target.x) * k, dz = (hp.z - controls.target.z) * k;
    controls.target.x += dx; controls.target.z += dz;
    cam.position.x += dx; cam.position.z += dz;
  };
  const loop = () => { follow(0.06); controls.update(); renderer.render(scene, cam); raf = requestAnimationFrame(loop); };
  loop();

  return {
    setTime(x) { t = x; if (mixer) mixer.setTime(x); },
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
