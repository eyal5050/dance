// ממיר קובץ FBX של Mixamo לקובץ GLB קל, ושומר אותו דרך server.py.
// שימוש: http://127.0.0.1:8770/tools/convert.html?src=mixamo/Hip%20Hop%20Dancing.fbx&out=hiphop
import * as THREE from 'three';
import { FBXLoader } from 'three/examples/jsm/loaders/FBXLoader.js';
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';

const q = new URLSearchParams(location.search);
const log = m => { document.getElementById('log').textContent += m + '\n'; };

new FBXLoader().load('/' + q.get('src'), async fbx => {
  fbx.animations.forEach(a => log(`clip ${a.name}: ${a.duration.toFixed(2)}s, ${a.tracks.length} tracks`));
  const clip = fbx.animations.reduce((a, b) => (b.duration > a.duration ? b : a));
  clip.name = q.get('out');
  log(`loaded: ${fbx.animations.length} clips, ${clip.duration.toFixed(2)}s`);
  // wait for embedded textures to decode
  await new Promise(r => setTimeout(r, 1500));
  const glb = await new GLTFExporter().parseAsync(fbx, { binary: true, animations: [clip], maxTextureSize: 1024, onlyVisible: true });
  const res = await fetch('/save?name=' + encodeURIComponent(q.get('out') + '.glb'), { method: 'POST', body: glb });
  log('saved: ' + res.status + ' ' + glb.byteLength + ' bytes');
}, null, e => log('error: ' + e));
