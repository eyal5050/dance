// ממיר קבצי FBX של Mixamo "Without Skin" לקבצי תנועה קלים (JSON) שמישל יכולה לרקוד.
// הרשימה נקראת מ-tools/anim-list.json: [["קובץ.fbx","שם-יציאה"], ...]
import * as THREE from 'three';
import { FBXLoader } from 'three/examples/jsm/loaders/FBXLoader.js';

const log = m => { document.getElementById('log').textContent += m + '\n'; };
const round = a => Array.from(a, v => Math.round(v * 1e4) / 1e4);
const list = await (await fetch('/tools/anim-list.json')).json();
const loader = new FBXLoader();
for (const [file, out] of list) {
  try {
    const fbx = await loader.loadAsync('/mixamo/' + encodeURIComponent(file));
    const clip = fbx.animations.reduce((a, b) => (b.duration > a.duration ? b : a));
    // רק סיבובים, ומיקום של האגן בלבד (שאר המיקומים קבועים ומבזבזים מקום)
    const tracks = clip.tracks.filter(t => t.name.endsWith('.quaternion') || t.name === 'mixamorigHips.position');
    const json = { name: out, duration: clip.duration, tracks: tracks.map(t => ({ name: t.name, type: t.ValueTypeName, times: round(t.times), values: round(t.values) })) };
    const body = JSON.stringify(json);
    const res = await fetch('/save?name=' + out + '.json', { method: 'POST', body });
    const hips = clip.tracks.find(t => t.name === 'mixamorigHips.position');
    log(`${out}: ${clip.duration.toFixed(2)}s, ${tracks.length} tracks, ${(body.length / 1024).toFixed(0)}KB, hipsY0=${hips ? hips.values[1].toFixed(1) : '-'} ${res.status}`);
  } catch (e) { log(`${out}: ERROR ${e}`); }
}
log('done');
