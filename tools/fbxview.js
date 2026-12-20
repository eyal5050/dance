// בדיקה: מציג את קובץ ה-FBX המקורי, כדי להשוות לקובץ המומר.
import * as THREE from 'three';
import { FBXLoader } from 'three/examples/jsm/loaders/FBXLoader.js';
const r = new THREE.WebGLRenderer({ antialias: true }); r.setSize(480, 400); r.outputColorSpace = THREE.SRGBColorSpace;
document.body.appendChild(r.domElement);
const sc = new THREE.Scene(); sc.background = new THREE.Color(0x13b5a6);
sc.add(new THREE.HemisphereLight(0xfff4f8, 0xff9ab8, 2.0));
const d = new THREE.DirectionalLight(0xffffff, 2.4); d.position.set(120, 320, 220); sc.add(d);
const cam = new THREE.PerspectiveCamera(32, 1.2, 1, 5000);
new FBXLoader().load('/mixamo/' + new URLSearchParams(location.search).get('f'), f => {
  sc.add(f); const m = new THREE.AnimationMixer(f); m.clipAction(f.animations.find(a => a.duration > 1)).play(); m.setTime(2.2);
  const b = new THREE.Box3().setFromObject(f), c = b.getCenter(new THREE.Vector3()), h = b.max.y - b.min.y;
  cam.position.set(c.x, b.min.y + h * 0.85, c.z + h * 0.9); cam.lookAt(c.x, b.min.y + h * 0.85, c.z);
  const mats = new Set(); f.traverse(o => o.isMesh && [].concat(o.material).forEach(x => mats.add(x.name + ':' + x.type + ':' + (x.map ? 'map' : '-') + ':op' + x.opacity + ':tr' + x.transparent)));
  document.getElementById('log').textContent = [...mats].join('\n');
  setTimeout(() => r.render(sc, cam), 1500);
});
