// מצלם תמונות כרטיס לריקודים ושומר אותן דרך server.py בתיקייה tools/out.
// שימוש: http://127.0.0.1:8770/tools/poster.html  (הרשימה בהמשך: מזהה ריקוד, קטע, שנייה)
import { createStage } from '../src/stage3d.js';
const LIST = [['hh3d', 'hiphop1', 2.2], ['hh-groove', 'hiphop3', 4], ['hh-snake', 'snake', 5], ['pop-silly', 'silly2', 2], ['pop-twist', 'twist', 3],
  ['pop-mara', 'maraschino', 1.5], ['sal-basic', 'salsa3', 1.2], ['sal-rumba', 'salsa4', 4], ['tt-arms', 'arms', 6], ['tt-twerk', 'twerk', 4], ['tt-shuffle', 'runningman', 3]];
const log = m => { document.getElementById('log').textContent += m + '\n'; };
const el = document.getElementById('box');
for (const [id, clip, at] of LIST) {
  await new Promise(done => {
    const s = createStage(el, { model: '/docs/models/michelle.glb', clips: ['/docs/models/anims/' + clip + '.json'], pieces: [{ c: 0, from: 0, to: 999, start: 0 }] }, {
      onReady: async () => {
        s.setTime(at);
        await new Promise(r => setTimeout(r, 700));
        const blob = await (await fetch(s.snapshot('image/webp'))).blob();
        const res = await fetch('/save?name=' + id + '.webp', { method: 'POST', body: blob });
        log(id + ' ' + res.status + ' ' + blob.size);
        s.dispose(); done();
      },
      onError: e => { log(id + ' ERROR ' + e); s.dispose(); done(); }
    });
  });
}
log('done');
