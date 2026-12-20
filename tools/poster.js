// מצלם תמונת כרטיס לריקוד תלת-ממדי ושומר אותה דרך server.py.
// שימוש: http://127.0.0.1:8770/tools/poster.html?model=hiphop&t=2.2
import { createStage } from '../src/stage3d.js';
const q = new URLSearchParams(location.search), name = q.get('model');
const el = document.getElementById('box');
const s = createStage(el, '/docs/models/' + name + '.glb', {
  onReady: async () => {
    s.setTime(+q.get('t') || 2);
    await new Promise(r => setTimeout(r, 800));
    const blob = await (await fetch(s.snapshot('image/webp'))).blob();
    const res = await fetch('/save?name=' + name + '.webp', { method: 'POST', body: blob });
    document.getElementById('log').textContent = 'saved ' + res.status + ' ' + blob.size;
  }
});
