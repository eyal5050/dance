var _a, _b, _c, _d, _e;
{
  let movePose2 = function(m, b) {
    const p = { ...BASE, la: [...BASE.la], ra: [...BASE.ra], ll: [...BASE.ll], rl: [...BASE.rl] };
    const d = Math.abs(S(P * b)), k = 1 - d, bk = 0.28 * Math.abs(C(P * b));
    p.ll = [0.1, bk];
    p.rl = [0.1, bk];
    if (m === "bounce") {
      p.la = [0.35 + 0.2 * k, 0.5];
      p.ra = [0.35 + 0.2 * k, 0.5];
      p.head = 0.05 * S(P * b);
    } else if (m === "side") {
      const ph = S(P * b / 2), c = Math.abs(C(P * b));
      p.bx = 0.1 * ph;
      p.ll = [0.1 + 0.18 * Math.max(0, ph), bk * 0.5];
      p.rl = [0.1 + 0.18 * Math.max(0, -ph), bk * 0.5];
      p.la = [L(0.9, -0.25, c), L(0.3, -1.5, c)];
      p.ra = [L(0.9, -0.25, c), L(0.3, -1.5, c)];
    } else if (m === "wave") {
      const w = 2 * P * b / 2;
      p.la = [1.55, 0.7 * S(w)];
      p.ra = [1.55, 0.7 * S(w - 1.4)];
      p.tilt = 0.08 * S(w - 0.7);
    } else if (m === "rock") {
      p.tilt = 0.2 * S(P * b);
      p.la = [0.45, 2.1];
      p.ra = [0.45, 2.1];
      p.ll = [0.16, 0.35];
      p.rl = [0.16, 0.35];
      p.head = -0.1 * S(P * b);
    } else if (m === "roof") {
      const q = d;
      p.la = [1.45 + 0.45 * q, 1.45 - 0.25 * q];
      p.ra = [1.45 + 0.45 * q, 1.45 - 0.25 * q];
      p.head = 0.08 * q;
    } else if (m === "shimmy") {
      const q = S(4 * P * b);
      p.tilt = 0.07 * q;
      p.la = [0.45 + 0.15 * q, 2];
      p.ra = [0.45 - 0.15 * q, 2];
      p.ll = [0.14, 0.22];
      p.rl = [0.14, 0.22];
    } else if (m === "heart") {
      p.la = [2.6, 1.25];
      p.ra = [2.6, 1.25];
      p.tilt = 0.06 * S(P * b);
      p.head = 0.06 * S(P * b);
    } else if (m === "point") {
      const f = b % 2, up = f < 1 ? sm(Math.min(1, f * 2)) : 1 - sm(Math.min(1, (f - 1) * 2));
      p.ra = [L(0.7, 2.55, up), 0.15];
      p.la = [0.65, -2.2];
      p.tilt = L(-0.08, 0.1, up);
      p.rl = [0.12 + 0.1 * up, 0.1];
      p.head = L(0.1, -0.15, up);
    } else if (m === "salsa") {
      const q = b % 4, st = q < 3 ? S(P * q) : 0;
      p.bx = 0.05 * S(P * b / 2);
      p.tilt = 0.06 * S(P * b);
      p.la = [1, 1.1];
      p.ra = [1, 1.1];
      p.ll = [0.08, 0.32 * Math.max(0, st)];
      p.rl = [0.08, 0.32 * Math.max(0, -st) + (q >= 3 ? 0.1 : 0)];
    } else if (m === "spin") {
      const c = C(P * b / 2);
      p.sx = Math.sign(c || 1) * Math.max(0.15, Math.abs(c));
      p.la = [1.4, 0.3];
      p.ra = [1.4, 0.3];
    } else if (m === "hit") {
      const h = Math.min(1, b % 8 / 1.2), e = sm(h);
      p.ra = [L(0.3, 2.8, e), 0];
      p.la = [L(0.3, 0.65, e), L(0.2, -2.2, e)];
      p.ll = [L(0.1, 0.26, e), 0];
      p.rl = [L(0.1, 0.26, e), 0];
      p.tilt = L(0, -0.1, e);
      p.head = L(0, 0.15, e);
    }
    return p;
  }, poseAt2 = function(dance, t) {
    const b = t * dance.bpm / 60, st = dance.steps, i = Math.max(0, st.findIndex((s2) => t < s2.end)), s = st[i < 0 ? st.length - 1 : i];
    const cur = movePose2(s.m, b);
    const k = (t - s.start) / 0.45;
    if (i > 0 && k < 1) return mixPose(movePose2(st[i - 1].m, b), cur, sm(Math.max(0, k)));
    return cur;
  }, drawDancer2 = function(ctx, w, h, dance, t, flip) {
    ctx.clearRect(0, 0, w, h);
    const H = Math.min(h * 0.78, w * 1.25), g = h * 0.93, p = poseAt2(dance, t), lk = dance.look, b = t * dance.bpm / 60;
    const T = 0.3 * H, UA = 0.15 * H, FA = 0.14 * H, TH = 0.23 * H, SH = 0.23 * H, HR = 0.095 * H;
    const leg = (dir, [a, kn]) => {
      const a1 = a + kn, hx = dir * 0.05 * H;
      const kx = hx + dir * S(a1) * TH, ky = C(a1) * TH;
      const a2 = a1 - 2 * kn;
      return [hx, 0, kx, ky, kx + dir * S(a2) * SH, ky + C(a2) * SH];
    };
    const Lg = leg(-1, p.ll), Rg = leg(1, p.rl), low = Math.max(Lg[5], Rg[5]);
    const cx = w / 2 + p.bx * H, hy = g - low - 0.03 * H;
    const pulse = 1 - b % 1;
    ctx.save();
    ctx.translate(cx, g);
    ctx.fillStyle = `rgba(226,54,116,${0.18 + 0.15 * pulse})`;
    ctx.beginPath();
    ctx.ellipse(0, 0, H * (0.32 + 0.04 * pulse), H * 0.055, 0, 0, 2 * P);
    ctx.fill();
    ctx.restore();
    ctx.save();
    ctx.translate(cx, hy);
    if (flip) ctx.scale(-1, 1);
    ctx.scale(p.sx, 1);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    const sx0 = S(p.tilt) * T, sy0 = -C(p.tilt) * T;
    const nx = sx0 + S(p.tilt + p.head) * (0.06 * H), ny = sy0 - C(p.tilt + p.head) * (0.06 * H) - HR * 0.9;
    const sw = 0.35 * S(2 * P * b / 2);
    ctx.strokeStyle = lk.hair;
    ctx.lineWidth = HR * 0.55;
    ctx.beginPath();
    ctx.moveTo(nx + HR * 0.6, ny - HR * 0.5);
    ctx.quadraticCurveTo(nx + HR * 1.6, ny + HR * 0.2, nx + HR * (1.2 + sw), ny + HR * 1.6);
    ctx.stroke();
    for (const G of [Lg, Rg]) {
      ctx.strokeStyle = lk.pants;
      ctx.lineWidth = 0.075 * H;
      ctx.beginPath();
      ctx.moveTo(G[0], G[1]);
      ctx.lineTo(G[2], G[3]);
      ctx.lineTo(G[4], G[5]);
      ctx.stroke();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.ellipse(G[4] + (G[0] < 0 ? -1 : 1) * 0.025 * H, G[5] + 0.01 * H, 0.05 * H, 0.028 * H, 0, 0, 2 * P);
      ctx.fill();
      ctx.strokeStyle = "#e23674";
      ctx.lineWidth = 8e-3 * H;
      ctx.stroke();
    }
    ctx.strokeStyle = lk.top;
    ctx.lineWidth = 0.17 * H;
    ctx.beginPath();
    ctx.moveTo(0, -0.02 * H);
    ctx.lineTo(sx0 * 0.92, sy0 * 0.92);
    ctx.stroke();
    ctx.fillStyle = lk.pants;
    ctx.beginPath();
    ctx.moveTo(-0.1 * H, 0.03 * H);
    ctx.lineTo(0.1 * H, 0.03 * H);
    ctx.lineTo(0.085 * H, -0.06 * H);
    ctx.lineTo(-0.085 * H, -0.06 * H);
    ctx.closePath();
    ctx.fill();
    const px = C(p.tilt) * 0.085 * H, py = S(p.tilt) * 0.085 * H;
    const arm = (dir, [a1, a2]) => {
      const ox = sx0 + dir * px, oy = sy0 + dir * py;
      const ex = ox + dir * S(a1) * UA, ey = oy + C(a1) * UA, a = a1 + a2, hx = ex + dir * S(a) * FA, hy2 = ey + C(a) * FA;
      ctx.strokeStyle = lk.top;
      ctx.lineWidth = 0.07 * H;
      ctx.beginPath();
      ctx.moveTo(ox, oy);
      ctx.lineTo(L(ox, ex, 0.55), L(oy, ey, 0.55));
      ctx.stroke();
      ctx.strokeStyle = "#f1b48f";
      ctx.lineWidth = 0.05 * H;
      ctx.beginPath();
      ctx.moveTo(L(ox, ex, 0.5), L(oy, ey, 0.5));
      ctx.lineTo(ex, ey);
      ctx.lineTo(hx, hy2);
      ctx.stroke();
      ctx.fillStyle = "#f1b48f";
      ctx.beginPath();
      ctx.arc(hx, hy2, 0.032 * H, 0, 2 * P);
      ctx.fill();
    };
    arm(-1, p.la);
    arm(1, p.ra);
    ctx.strokeStyle = "#f1b48f";
    ctx.lineWidth = 0.05 * H;
    ctx.beginPath();
    ctx.moveTo(sx0, sy0);
    ctx.lineTo(nx, ny + HR * 0.8);
    ctx.stroke();
    ctx.fillStyle = "#f6c3a1";
    ctx.beginPath();
    ctx.arc(nx, ny, HR, 0, 2 * P);
    ctx.fill();
    ctx.fillStyle = lk.hair;
    ctx.beginPath();
    ctx.arc(nx, ny, HR * 1.04, P * 1.02, P * 1.98);
    ctx.quadraticCurveTo(nx + HR * 0.4, ny - HR * 0.35, nx - HR * 0.2, ny - HR * 0.55);
    ctx.quadraticCurveTo(nx - HR * 0.7, ny - HR * 0.4, nx - HR * 1.02, ny - HR * 0.05);
    ctx.fill();
    if (p.sx > 0) {
      ctx.fillStyle = "#2b0f1e";
      ctx.beginPath();
      ctx.arc(nx - HR * 0.36, ny + HR * 0.08, HR * 0.1, 0, 2 * P);
      ctx.arc(nx + HR * 0.36, ny + HR * 0.08, HR * 0.1, 0, 2 * P);
      ctx.fill();
      ctx.strokeStyle = "#c2245e";
      ctx.lineWidth = HR * 0.12;
      ctx.beginPath();
      ctx.arc(nx, ny + HR * 0.3, HR * 0.32, 0.2 * P, 0.8 * P);
      ctx.stroke();
      ctx.fillStyle = "rgba(255,79,139,.35)";
      ctx.beginPath();
      ctx.arc(nx - HR * 0.62, ny + HR * 0.38, HR * 0.16, 0, 2 * P);
      ctx.arc(nx + HR * 0.62, ny + HR * 0.38, HR * 0.16, 0, 2 * P);
      ctx.fill();
    } else {
      ctx.fillStyle = lk.hair;
      ctx.beginPath();
      ctx.arc(nx, ny, HR * 1.02, 0, 2 * P);
      ctx.fill();
    }
    ctx.restore();
  }, Dancer2 = function({ dance, t, flip, still }) {
    const cv = useRef(null), sz = useRef([0, 0]);
    const paint = useCallback(() => {
      const c = cv.current;
      if (!c) return;
      const [w, h] = sz.current;
      if (!w) return;
      const ctx = c.getContext("2d");
      ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
      drawDancer2(ctx, w, h, dance, t, flip);
    }, [dance, t, flip]);
    useEffect(() => {
      const c = cv.current;
      const ro = new ResizeObserver(() => {
        const r = c.getBoundingClientRect();
        sz.current = [r.width, r.height];
        c.width = r.width * devicePixelRatio;
        c.height = r.height * devicePixelRatio;
        paint();
      });
      ro.observe(c);
      return () => ro.disconnect();
    }, [paint]);
    useEffect(paint, [paint]);
    return /* @__PURE__ */ React.createElement("canvas", { ref: cv, className: "absolute inset-0 w-full h-full", "aria-label": still ? "" : "הדמות המדריכה רוקדת" });
  }, Butterfly2 = function({ c, c2, s, f }) {
    return /* @__PURE__ */ React.createElement("svg", { viewBox: "0 0 50 40", width: s, height: s * 0.8, "aria-hidden": "true" }, /* @__PURE__ */ React.createElement("g", { className: "wing", style: { "--f": f } }, /* @__PURE__ */ React.createElement("path", { d: "M25 20C19 6 4 2 3 12c-1 7 10 10 22 8z", fill: c }), /* @__PURE__ */ React.createElement("path", { d: "M25 20c-6 3-15 9-12 15 3 4 9-4 12-15z", fill: c2 }), /* @__PURE__ */ React.createElement("path", { d: "M25 20C31 6 46 2 47 12c1 7-10 10-22 8z", fill: c }), /* @__PURE__ */ React.createElement("path", { d: "M25 20c6 3 15 9 12 15-3 4-9-4-12-15z", fill: c2 })), /* @__PURE__ */ React.createElement("ellipse", { cx: "25", cy: "21", rx: "1.8", ry: "9", fill: "#2b0f1e" }), /* @__PURE__ */ React.createElement("path", { d: "M25 12q-3-6-6-7M25 12q3-6 6-7", stroke: "#2b0f1e", strokeWidth: "1", fill: "none" }));
  }, WeekStrip2 = function({ days }) {
    const names = ["א", "ב", "ג", "ד", "ה", "ו", "ש"];
    return /* @__PURE__ */ React.createElement("div", { className: "grid grid-cols-7 gap-1.5 mt-4" }, [6, 5, 4, 3, 2, 1, 0].map((n) => {
      const d = /* @__PURE__ */ new Date();
      d.setDate(d.getDate() - n);
      const ok = (days[dk(d)] || 0) >= 60;
      return /* @__PURE__ */ React.createElement("div", { key: n, className: `flex flex-col items-center rounded-2xl py-2 ${n === 0 ? "bg-blush ring-2 ring-rose" : "bg-blush/60"}` }, /* @__PURE__ */ React.createElement("span", { className: "text-[13px] font-bold text-ink/60" }, names[d.getDay()]), /* @__PURE__ */ React.createElement("span", { className: `mt-1 grid place-items-center w-8 h-8 rounded-full ${ok ? "bg-rose" : "bg-white border-2 border-dashed border-rose/40"}` }, ok ? /* @__PURE__ */ React.createElement(Butterfly2, { c: "#ffd23f", c2: "#fff", s: 24, f: "0s" }) : null));
    }));
  }, DanceCard2 = function({ d, done, onOpen }) {
    const g = GRAD[d.style];
    return /* @__PURE__ */ React.createElement("button", { onClick: () => onOpen(d.id), className: "text-right bg-white rounded-3xl overflow-hidden shadow-lg shadow-rose-deep/30 active:scale-[.98] transition" }, /* @__PURE__ */ React.createElement("div", { className: "relative h-36", style: { background: `linear-gradient(160deg,${g[0]},${g[1]})` } }, /* @__PURE__ */ React.createElement(Dancer2, { dance: d, t: d.steps[Math.min(2, d.steps.length - 1)].start + 0.6, still: true }), /* @__PURE__ */ React.createElement("span", { className: "absolute top-2 right-2 bg-white/90 text-ink text-[13px] font-bold rounded-full px-2.5 py-0.5" }, STYLES.find((s) => s.id === d.style).n), done && /* @__PURE__ */ React.createElement("span", { className: "absolute top-2 left-2 bg-mint text-white rounded-full w-8 h-8 grid place-items-center", title: "למדת" }, /* @__PURE__ */ React.createElement(Ic, { n: "check", c: "w-5 h-5" }))), /* @__PURE__ */ React.createElement("div", { className: "p-3" }, /* @__PURE__ */ React.createElement("div", { className: "font-t text-lg leading-tight text-ink" }, d.title), /* @__PURE__ */ React.createElement("div", { className: "flex items-center gap-2 mt-1 text-[13px] text-ink/70" }, /* @__PURE__ */ React.createElement("span", { className: "flex gap-0.5", "aria-label": "רמה " + LEVELS[d.level] }, [1, 2, 3].map((i) => /* @__PURE__ */ React.createElement("i", { key: i, className: `block w-2 h-2 rounded-full ${i <= d.level ? "bg-rose" : "bg-rose/20"}` }))), LEVELS[d.level], " · דקה אחת · ", d.steps.length, " צעדים")));
  }, Home2 = function({ st, onOpen }) {
    const [sty, setSty] = useState("all"), [lv, setLv] = useState(0);
    const list = DANCES.filter((d) => (sty === "all" || d.style === sty) && (!lv || d.level === lv));
    const todaySec = st.days[today()] || 0, streak = streakOf(st.days), pct = Math.min(100, todaySec / 60 * 100);
    const next = DANCES.find((d) => !st.done[d.id]) || DANCES[0];
    return /* @__PURE__ */ React.createElement("div", { className: "max-w-3xl mx-auto px-4 pt-[max(20px,env(safe-area-inset-top))] pb" }, /* @__PURE__ */ React.createElement("header", { className: "flex items-center justify-between text-white" }, /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("p", { className: "text-white/85 font-medium" }, "היי רקדנית"), /* @__PURE__ */ React.createElement("h1", { className: "font-t text-[40px] leading-[1.05]" }, "בואי נרקוד")), /* @__PURE__ */ React.createElement("div", { className: "flex items-center gap-1.5 bg-white/20 rounded-full px-3 py-1.5 font-bold" }, /* @__PURE__ */ React.createElement(Ic, { n: "flame", c: "w-5 h-5 text-sun" }), streak, " ימים")), /* @__PURE__ */ React.createElement("section", { className: "mt-5 bg-white rounded-[28px] p-4 shadow-xl shadow-rose-deep/30" }, /* @__PURE__ */ React.createElement("div", { className: "flex items-start gap-3" }, /* @__PURE__ */ React.createElement("div", { className: "flex-1" }, /* @__PURE__ */ React.createElement("h2", { className: "font-t text-2xl leading-tight" }, "אתגר דקה ביום"), /* @__PURE__ */ React.createElement("p", { className: "text-ink/70 text-[15px]" }, todaySec >= 60 ? "הושלם להיום! הרצף שלך ממשיך." : `עוד ${Math.ceil(60 - todaySec)} שניות של ריקוד היום כדי לשמור על הרצף`)), /* @__PURE__ */ React.createElement("div", { className: "text-center" }, /* @__PURE__ */ React.createElement("div", { className: "font-t text-[44px] leading-none text-rose" }, streak), /* @__PURE__ */ React.createElement("div", { className: "text-[13px] font-bold text-ink/60" }, "ימי רצף"))), /* @__PURE__ */ React.createElement("div", { className: "mt-3 h-3 rounded-full bg-blush overflow-hidden" }, /* @__PURE__ */ React.createElement("div", { className: "h-full rounded-full bg-gradient-to-l from-rose to-sun transition-all", style: { width: pct + "%" } })), /* @__PURE__ */ React.createElement(WeekStrip2, { days: st.days }), /* @__PURE__ */ React.createElement("button", { onClick: () => onOpen(next.id), className: "mt-4 w-full min-h-[52px] rounded-2xl bg-rose text-white font-bold text-lg flex items-center justify-center gap-2 shadow-lg shadow-rose/40 active:scale-[.98] transition" }, /* @__PURE__ */ React.createElement(Ic, { n: "play" }), todaySec >= 60 ? "עוד ריקוד בשביל הכיף" : "לרקוד את הדקה של היום", " · ", next.title), st.sample && /* @__PURE__ */ React.createElement("p", { className: "mt-2 text-[13px] text-ink/50" }, "הרצף ההתחלתי הוא נתוני דוגמה. אפשר לאפס אותו במסך ההתקדמות.")), /* @__PURE__ */ React.createElement("h2", { className: "font-t text-2xl text-white mt-7" }, "בחרי ריקוד"), /* @__PURE__ */ React.createElement("div", { className: "flex gap-2 overflow-x-auto nobar mt-2 -mx-4 px-4 pb-1", role: "tablist", "aria-label": "סגנון" }, STYLES.map((s) => /* @__PURE__ */ React.createElement("button", { key: s.id, role: "tab", "aria-selected": sty === s.id, onClick: () => setSty(s.id), className: `shrink-0 min-h-[44px] px-4 rounded-full font-bold transition ${sty === s.id ? "bg-white text-rose shadow" : "bg-white/20 text-white"}` }, s.n))), /* @__PURE__ */ React.createElement("div", { className: "flex gap-2 mt-2", "aria-label": "רמת קושי" }, [0, 1, 2, 3].map((l) => /* @__PURE__ */ React.createElement("button", { key: l, onClick: () => setLv(l), "aria-pressed": lv === l, className: `min-h-[40px] px-3 rounded-full text-[15px] font-medium border-2 transition ${lv === l ? "bg-sun border-sun text-ink" : "border-white/50 text-white"}` }, l ? LEVELS[l] : "כל הרמות"))), /* @__PURE__ */ React.createElement("div", { className: "grid grid-cols-2 sm:grid-cols-3 gap-3 mt-4" }, list.map((d) => /* @__PURE__ */ React.createElement(DanceCard2, { key: d.id, d, done: !!st.done[d.id], onOpen })), !list.length && /* @__PURE__ */ React.createElement("p", { className: "col-span-full text-white text-center py-8" }, "אין עדיין ריקוד בשילוב הזה. נסי רמה אחרת.")));
  }, Progress2 = function({ st, setSt }) {
    const [ask, setAsk] = useState(false);
    const learned = DANCES.filter((d) => st.done[d.id]), streak = streakOf(st.days);
    const total = Object.values(st.days).reduce((a, b) => a + b, 0);
    const best = (() => {
      let b = 0, c = 0;
      for (let i = 60; i >= 0; i--) {
        if ((st.days[daysAgo(i)] || 0) >= 60) {
          c++;
          b = Math.max(b, c);
        } else c = 0;
      }
      return b;
    })();
    return /* @__PURE__ */ React.createElement("div", { className: "max-w-3xl mx-auto px-4 pt-[max(20px,env(safe-area-inset-top))] pb text-white" }, /* @__PURE__ */ React.createElement("h1", { className: "font-t text-[40px] leading-[1.05]" }, "ההתקדמות שלי"), /* @__PURE__ */ React.createElement("div", { className: "grid grid-cols-3 gap-2 mt-4" }, [[streak, "ימי רצף"], [best, "הרצף הכי ארוך"], [Math.round(total / 60), "דקות ריקוד"]].map(([v, l]) => /* @__PURE__ */ React.createElement("div", { key: l, className: "bg-white rounded-3xl p-3 text-center text-ink" }, /* @__PURE__ */ React.createElement("div", { className: "font-t text-4xl text-rose leading-none" }, v), /* @__PURE__ */ React.createElement("div", { className: "text-[13px] font-bold text-ink/60 mt-1" }, l)))), /* @__PURE__ */ React.createElement("section", { className: "bg-white rounded-[28px] p-4 mt-4 text-ink" }, /* @__PURE__ */ React.createElement("h2", { className: "font-t text-xl" }, "ארבעה שבועות אחרונים"), /* @__PURE__ */ React.createElement("p", { className: "text-[14px] text-ink/60" }, "כל פרפר הוא יום שבו רקדת לפחות דקה"), /* @__PURE__ */ React.createElement("div", { className: "grid grid-cols-7 gap-1.5 mt-3" }, Array.from({ length: 28 }, (_, i) => 27 - i).map((n) => {
      const s = st.days[daysAgo(n)] || 0;
      return /* @__PURE__ */ React.createElement("div", { key: n, title: daysAgo(n), className: `aspect-square rounded-xl grid place-items-center ${s >= 60 ? "bg-rose" : s > 0 ? "bg-rose/25" : "bg-blush"} ${n === 0 ? "ring-2 ring-sun" : ""}` }, s >= 60 && /* @__PURE__ */ React.createElement(Butterfly2, { c: "#ffd23f", c2: "#fff", s: 26, f: "0s" }));
    }))), /* @__PURE__ */ React.createElement("section", { className: "bg-white rounded-[28px] p-4 mt-4 text-ink" }, /* @__PURE__ */ React.createElement("h2", { className: "font-t text-xl" }, "ריקודים שלמדתי · ", learned.length, " מתוך ", DANCES.length), /* @__PURE__ */ React.createElement("div", { className: "mt-2 h-3 rounded-full bg-blush overflow-hidden" }, /* @__PURE__ */ React.createElement("div", { className: "h-full bg-mint rounded-full", style: { width: learned.length / DANCES.length * 100 + "%" } })), /* @__PURE__ */ React.createElement("ul", { className: "mt-3 divide-y divide-blush" }, DANCES.map((d) => /* @__PURE__ */ React.createElement("li", { key: d.id, className: "flex items-center gap-3 py-2.5" }, /* @__PURE__ */ React.createElement("span", { className: `w-8 h-8 rounded-full grid place-items-center ${st.done[d.id] ? "bg-mint text-white" : "bg-blush text-ink/30"}` }, /* @__PURE__ */ React.createElement(Ic, { n: "check", c: "w-5 h-5" })), /* @__PURE__ */ React.createElement("span", { className: "flex-1 font-medium" }, d.title), /* @__PURE__ */ React.createElement("span", { className: "text-[13px] text-ink/60" }, STYLES.find((s) => s.id === d.style).n, " · ", LEVELS[d.level]))))), /* @__PURE__ */ React.createElement("div", { className: "mt-5 text-center" }, !ask ? /* @__PURE__ */ React.createElement("button", { onClick: () => setAsk(true), className: "min-h-[44px] px-5 rounded-full border-2 border-white/60 font-bold" }, "איפוס כל ההתקדמות") : /* @__PURE__ */ React.createElement("div", { className: "bg-white text-ink rounded-3xl p-4 pop" }, /* @__PURE__ */ React.createElement("p", { className: "font-bold" }, "לאפס את הרצף ואת הריקודים שסימנת? אי אפשר לבטל."), /* @__PURE__ */ React.createElement("div", { className: "flex gap-2 justify-center mt-3" }, /* @__PURE__ */ React.createElement("button", { onClick: () => {
      setSt({ v: 1, done: {}, days: {} });
      setAsk(false);
    }, className: "min-h-[44px] px-5 rounded-full bg-rose text-white font-bold" }, "כן, לאפס"), /* @__PURE__ */ React.createElement("button", { onClick: () => setAsk(false), className: "min-h-[44px] px-5 rounded-full bg-blush font-bold" }, "ביטול")))));
  }, Player2 = function({ dance, st, setSt, onBack, toast }) {
    const [playing, setPlaying] = useState(false), [rate, setRate] = useState(1), [t, setT] = useState(0);
    const [A, setA] = useState(null), [B, setB] = useState(null), [loop, setLoop] = useState(false);
    const [flip, setFlip] = useState(false), [mirror, setMirror] = useState(false), [cam, setCam] = useState("off");
    const [own, setOwn] = useState(dance.video || null), [ownDur, setOwnDur] = useState(60), [selfVid, setSelfVid] = useState(null), [ended, setEnded] = useState(false);
    const tR = useRef(0), vid = useRef(null), camV = useRef(null), stream = useRef(null), selfV = useRef(null), bar = useRef(null), live = useRef({});
    const dur = own ? ownDur : dance.dur;
    const steps = own ? Array.from({ length: Math.ceil(ownDur / 8) }, (_, i) => ({ m: "", start: i * 8, end: Math.min(ownDur, i * 8 + 8), n: "קטע " + (i + 1), tip: "קטע של 8 שניות מהסרטון שלך" })) : dance.steps;
    const cur = steps.find((s) => t < s.end) || steps[steps.length - 1];
    const count = Math.floor(t * dance.bpm / 60) % 8 + 1;
    const addPractice = (sec) => setSt((s) => ({ ...s, days: { ...s.days, [today()]: (s.days[today()] || 0) + sec } }));
    live.current = { playing, rate, loop, A, B, dur, own, addPractice, onEnd: () => {
      setPlaying(false);
      setEnded(true);
    } };
    useEffect(() => {
      let raf, last = performance.now(), acc = 0;
      const step = (now) => {
        const dt = Math.min(0.1, (now - last) / 1e3);
        last = now;
        const Lv = live.current;
        let tt = tR.current;
        if (Lv.playing) {
          const v = vid.current;
          if (Lv.own && v) tt = v.currentTime;
          else tt += dt * Lv.rate;
          if (Lv.loop && Lv.A != null && Lv.B != null && tt >= Lv.B) {
            tt = Lv.A;
            if (Lv.own && v) v.currentTime = tt;
          }
          if (tt >= Lv.dur) {
            tt = Lv.dur;
            Lv.onEnd();
          }
          acc += dt;
          if (acc >= 1) {
            Lv.addPractice(acc);
            acc = 0;
          }
        }
        if (tt !== tR.current) {
          tR.current = tt;
          setT(tt);
        }
        raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
      return () => cancelAnimationFrame(raf);
    }, []);
    useEffect(() => {
      const v = vid.current;
      if (own && v) {
        v.playbackRate = rate;
        playing ? v.play().catch(() => {
        }) : v.pause();
      }
      const s = selfV.current;
      if (s) {
        s.playbackRate = rate;
        playing ? s.play().catch(() => {
        }) : s.pause();
      }
    }, [playing, rate, own, selfVid]);
    useEffect(() => {
      if (cam === "on" && camV.current && stream.current) {
        camV.current.srcObject = stream.current;
        camV.current.play().catch(() => {
        });
      }
    }, [cam, mirror]);
    useEffect(() => () => {
      stream.current && stream.current.getTracks().forEach((x) => x.stop());
    }, []);
    const seek = (x) => {
      x = Math.max(0, Math.min(dur, x));
      tR.current = x;
      setT(x);
      if (own && vid.current) vid.current.currentTime = x;
      setEnded(false);
    };
    const toggle = () => {
      if (!playing && tR.current >= dur - 0.05) seek(loop && A != null ? A : 0);
      setEnded(false);
      setPlaying((p) => !p);
    };
    const loop5 = () => {
      const a = tR.current, b = Math.min(dur, a + 5);
      setA(a);
      setB(b);
      setLoop(true);
      toast("לופ של 5 שניות מ-" + fmt(a));
    };
    const loopStep = (s) => {
      setA(s.start);
      setB(s.end);
      setLoop(true);
      seek(s.start);
      setPlaying(true);
    };
    const markA = () => {
      const a = tR.current;
      setA(a);
      if (B != null && B <= a + 0.5) setB(null);
    };
    const markB = () => {
      const b = tR.current;
      if (A == null || b <= A + 0.5) {
        toast("סמני קודם A, ואז נקודה מאוחרת יותר כ-B");
        return;
      }
      setB(b);
      setLoop(true);
    };
    const clearLoop = () => {
      setA(null);
      setB(null);
      setLoop(false);
    };
    const scrub = (e) => {
      const r = bar.current.getBoundingClientRect();
      seek((r.right - e.clientX) / r.width * dur);
    };
    async function toggleMirror() {
      if (mirror) {
        stream.current && stream.current.getTracks().forEach((x) => x.stop());
        stream.current = null;
        setMirror(false);
        setCam("off");
        return;
      }
      setMirror(true);
      setCam("loading");
      try {
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) throw 0;
        stream.current = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user" }, audio: false });
        setCam("on");
      } catch (e) {
        setCam("blocked");
      }
    }
    const learned = !!st.done[dance.id];
    const setLearned = (v) => {
      setSt((s) => ({ ...s, done: { ...s.done, [dance.id]: v } }));
      if (v) toast('איזה יופי! "' + dance.title + '" סומן כנלמד');
    };
    const g = GRAD[dance.style];
    const pct = (x) => x / dur * 100;
    return /* @__PURE__ */ React.createElement("div", { className: "max-w-3xl mx-auto px-4 pt-[max(14px,env(safe-area-inset-top))] pb-[calc(24px+env(safe-area-inset-bottom,0px))]" }, /* @__PURE__ */ React.createElement("header", { className: "flex items-center gap-2 text-white" }, /* @__PURE__ */ React.createElement("button", { onClick: onBack, className: "w-11 h-11 rounded-full bg-white/20 grid place-items-center", "aria-label": "חזרה" }, /* @__PURE__ */ React.createElement(Ic, { n: "back" })), /* @__PURE__ */ React.createElement("div", { className: "flex-1" }, /* @__PURE__ */ React.createElement("h1", { className: "font-t text-2xl leading-tight" }, dance.title), /* @__PURE__ */ React.createElement("p", { className: "text-[14px] text-white/85" }, STYLES.find((s) => s.id === dance.style).n, " · ", LEVELS[dance.level], " · ", dance.bpm, " BPM")), learned && /* @__PURE__ */ React.createElement("span", { className: "bg-mint text-white rounded-full px-3 py-1 text-[14px] font-bold flex items-center gap-1" }, /* @__PURE__ */ React.createElement(Ic, { n: "check", c: "w-4 h-4" }), "למדת")), /* @__PURE__ */ React.createElement("div", { className: `mt-3 grid gap-2 ${mirror ? "grid-cols-2" : "grid-cols-1"}` }, /* @__PURE__ */ React.createElement("div", { className: "relative rounded-[28px] overflow-hidden h-[46vh] min-h-[300px] max-h-[520px]", style: own ? { background: "#000" } : { background: `linear-gradient(180deg,${g[0]},${g[1]})` }, onClick: toggle }, own ? /* @__PURE__ */ React.createElement("video", { ref: vid, src: own, playsInline: true, muted: false, className: "absolute inset-0 w-full h-full object-contain", style: { transform: flip ? "scaleX(-1)" : "" }, onLoadedMetadata: (e) => {
      setOwnDur(e.target.duration || 60);
      seek(0);
    } }) : /* @__PURE__ */ React.createElement(Dancer2, { dance, t, flip }), !own && /* @__PURE__ */ React.createElement("div", { className: "absolute top-3 right-3 bg-white/90 rounded-2xl px-3 py-1 text-ink font-t text-2xl leading-none min-w-[48px] text-center", "aria-label": "ספירה" }, count), /* @__PURE__ */ React.createElement("div", { className: "absolute top-3 left-3 bg-ink/60 text-white rounded-full px-2.5 py-0.5 text-[13px] font-bold" }, rate, "x", loop && A != null && B != null ? " · לופ" : "", flip ? " · הפוך" : ""), !playing && /* @__PURE__ */ React.createElement("div", { className: "absolute inset-0 grid place-items-center" }, /* @__PURE__ */ React.createElement("span", { className: "w-20 h-20 rounded-full bg-white/90 text-rose grid place-items-center shadow-xl" }, /* @__PURE__ */ React.createElement(Ic, { n: "play", c: "w-10 h-10" })))), mirror && /* @__PURE__ */ React.createElement("div", { className: "relative rounded-[28px] overflow-hidden h-[46vh] min-h-[300px] max-h-[520px] bg-ink" }, cam === "on" && /* @__PURE__ */ React.createElement("video", { ref: camV, playsInline: true, muted: true, autoPlay: true, className: "absolute inset-0 w-full h-full object-cover", style: { transform: "scaleX(-1)" } }), selfVid && cam !== "on" && /* @__PURE__ */ React.createElement("video", { ref: selfV, src: selfVid, playsInline: true, muted: true, className: "absolute inset-0 w-full h-full object-cover", style: { transform: "scaleX(-1)" } }), cam === "loading" && /* @__PURE__ */ React.createElement("p", { className: "absolute inset-0 grid place-items-center text-white text-center p-3" }, "מבקשת גישה למצלמה…"), cam === "blocked" && !selfVid && /* @__PURE__ */ React.createElement("div", { className: "absolute inset-0 flex flex-col items-center justify-center gap-3 text-white text-center p-3" }, /* @__PURE__ */ React.createElement(Ic, { n: "cam", c: "w-10 h-10 text-sun" }), /* @__PURE__ */ React.createElement("p", { className: "text-[14px] leading-snug" }, "אין גישה למצלמה. אפשר לאשר אותה בהגדרות הדפדפן, או לצלם את עצמך ולצפות לצד ההדרכה."), /* @__PURE__ */ React.createElement("label", { className: "min-h-[44px] px-3 rounded-full bg-white text-ink font-bold text-[14px] flex items-center gap-1 cursor-pointer" }, /* @__PURE__ */ React.createElement(Ic, { n: "upload", c: "w-4 h-4" }), "צלמי את עצמך", /* @__PURE__ */ React.createElement("input", { type: "file", accept: "video/*", capture: "user", className: "sr-only", onChange: (e) => {
      const f = e.target.files[0];
      if (f) {
        setSelfVid(URL.createObjectURL(f));
        seek(0);
      }
    } }))), /* @__PURE__ */ React.createElement("span", { className: "absolute bottom-2 right-2 bg-white/90 text-ink text-[13px] font-bold rounded-full px-2.5 py-0.5" }, "את"))), /* @__PURE__ */ React.createElement("div", { className: "mt-3 bg-white rounded-[28px] p-4 shadow-xl shadow-rose-deep/30" }, /* @__PURE__ */ React.createElement("div", { className: "flex items-baseline justify-between gap-2" }, /* @__PURE__ */ React.createElement("h2", { className: "font-t text-xl text-ink" }, cur.n), /* @__PURE__ */ React.createElement("span", { className: "text-[14px] text-ink/60 tabular-nums", dir: "ltr" }, fmt(t), " / ", fmt(dur))), /* @__PURE__ */ React.createElement("p", { className: "text-ink/70 text-[15px] leading-snug" }, cur.tip), /* @__PURE__ */ React.createElement("div", { ref: bar, className: "relative h-11 mt-2 cursor-pointer touch-none", onPointerDown: (e) => {
      e.currentTarget.setPointerCapture(e.pointerId);
      scrub(e);
    }, onPointerMove: (e) => e.buttons && scrub(e), role: "slider", "aria-label": "מיקום בסרטון", "aria-valuemin": 0, "aria-valuemax": Math.round(dur), "aria-valuenow": Math.round(t), tabIndex: 0, onKeyDown: (e) => {
      if (e.key === "ArrowLeft") seek(t + 2);
      if (e.key === "ArrowRight") seek(t - 2);
    } }, /* @__PURE__ */ React.createElement("div", { className: "absolute inset-x-0 top-1/2 -translate-y-1/2 h-3 rounded-full bg-blush overflow-hidden" }, A != null && B != null && /* @__PURE__ */ React.createElement("div", { className: "absolute inset-y-0 bg-sun", style: { right: pct(A) + "%", width: pct(B - A) + "%" } }), /* @__PURE__ */ React.createElement("div", { className: "absolute inset-y-0 right-0 bg-rose/70 rounded-full", style: { width: pct(t) + "%" } })), steps.slice(1).map((s) => /* @__PURE__ */ React.createElement("i", { key: s.start, className: "absolute top-1/2 -translate-y-1/2 w-0.5 h-3 bg-white", style: { right: pct(s.start) + "%" } })), A != null && /* @__PURE__ */ React.createElement("span", { className: "absolute -top-0.5 text-[12px] font-bold text-ink translate-x-1/2", style: { right: pct(A) + "%" } }, "A"), B != null && /* @__PURE__ */ React.createElement("span", { className: "absolute -top-0.5 text-[12px] font-bold text-ink translate-x-1/2", style: { right: pct(B) + "%" } }, "B"), /* @__PURE__ */ React.createElement("span", { className: "absolute top-1/2 -translate-y-1/2 translate-x-1/2 w-5 h-5 rounded-full bg-rose border-[3px] border-white shadow", style: { right: pct(t) + "%" } })), /* @__PURE__ */ React.createElement("div", { className: "flex items-center justify-center gap-4 mt-1" }, /* @__PURE__ */ React.createElement("button", { onClick: () => seek(t - 5), className: "w-12 h-12 rounded-full bg-blush text-ink font-bold", "aria-label": "5 שניות אחורה" }, "5-"), /* @__PURE__ */ React.createElement("button", { onClick: toggle, className: "w-16 h-16 rounded-full bg-rose text-white grid place-items-center shadow-lg shadow-rose/40", "aria-label": playing ? "השהיה" : "ניגון" }, /* @__PURE__ */ React.createElement(Ic, { n: playing ? "pause" : "play", c: "w-8 h-8" })), /* @__PURE__ */ React.createElement("button", { onClick: loop5, className: "w-12 h-12 rounded-full bg-sun text-ink grid place-items-center", "aria-label": "לופ 5 שניות מכאן" }, /* @__PURE__ */ React.createElement(Ic, { n: "loop" }))), /* @__PURE__ */ React.createElement("div", { className: "mt-4" }, /* @__PURE__ */ React.createElement("div", { className: "text-[14px] font-bold text-ink/60 mb-1" }, "מהירות"), /* @__PURE__ */ React.createElement("div", { className: "grid grid-cols-3 gap-1 bg-blush rounded-2xl p-1", role: "radiogroup", "aria-label": "מהירות ניגון" }, [0.5, 0.75, 1].map((r) => /* @__PURE__ */ React.createElement("button", { key: r, role: "radio", "aria-checked": rate === r, onClick: () => setRate(r), className: `min-h-[44px] rounded-xl font-bold transition ${rate === r ? "bg-white text-rose shadow" : "text-ink/70"}`, dir: "ltr" }, r, "x")))), /* @__PURE__ */ React.createElement("div", { className: "mt-4" }, /* @__PURE__ */ React.createElement("div", { className: "text-[14px] font-bold text-ink/60 mb-1" }, "לופ A-B ", A != null && /* @__PURE__ */ React.createElement("span", { className: "font-normal", dir: "ltr" }, "(", fmt(A), B != null ? " – " + fmt(B) : "", ")")), /* @__PURE__ */ React.createElement("div", { className: "grid grid-cols-4 gap-2" }, /* @__PURE__ */ React.createElement("button", { onClick: markA, className: "min-h-[44px] rounded-xl bg-blush font-bold text-ink" }, "סמני A"), /* @__PURE__ */ React.createElement("button", { onClick: markB, className: "min-h-[44px] rounded-xl bg-blush font-bold text-ink" }, "סמני B"), /* @__PURE__ */ React.createElement("button", { onClick: () => A != null && B != null ? setLoop((l) => !l) : toast("סמני A ו-B, או לחצי על צעד ברשימה"), "aria-pressed": loop, className: `min-h-[44px] rounded-xl font-bold ${loop ? "bg-sun text-ink" : "bg-blush text-ink/70"}` }, loop ? "לופ פעיל" : "לופ כבוי"), /* @__PURE__ */ React.createElement("button", { onClick: clearLoop, className: "min-h-[44px] rounded-xl bg-blush font-bold text-ink/70" }, "ניקוי"))), /* @__PURE__ */ React.createElement("div", { className: "grid grid-cols-2 gap-2 mt-4" }, /* @__PURE__ */ React.createElement("button", { onClick: toggleMirror, "aria-pressed": mirror, className: `min-h-[52px] rounded-2xl font-bold flex items-center justify-center gap-2 ${mirror ? "bg-ink text-white" : "bg-blush text-ink"}` }, /* @__PURE__ */ React.createElement(Ic, { n: "cam", c: "w-5 h-5" }), "מצב מראה"), /* @__PURE__ */ React.createElement("button", { onClick: () => setFlip((f) => !f), "aria-pressed": flip, className: `min-h-[52px] rounded-2xl font-bold flex items-center justify-center gap-2 ${flip ? "bg-ink text-white" : "bg-blush text-ink"}` }, /* @__PURE__ */ React.createElement(Ic, { n: "flip", c: "w-5 h-5" }), "היפוך ימין-שמאל"))), /* @__PURE__ */ React.createElement("section", { className: "mt-3 bg-white rounded-[28px] p-4 shadow-xl shadow-rose-deep/30" }, /* @__PURE__ */ React.createElement("h2", { className: "font-t text-xl text-ink" }, "הצעדים"), /* @__PURE__ */ React.createElement("p", { className: "text-[14px] text-ink/60" }, "לחיצה על צעד מנגנת אותו בלופ, עד שהוא יושב"), /* @__PURE__ */ React.createElement("ol", { className: "mt-2 grid gap-1.5" }, steps.map((s, i) => {
      const on = s === cur, lp = loop && A === s.start && B === s.end;
      return /* @__PURE__ */ React.createElement("li", { key: s.start }, /* @__PURE__ */ React.createElement("button", { onClick: () => loopStep(s), className: `w-full min-h-[48px] rounded-2xl px-3 flex items-center gap-3 text-right transition ${on ? "bg-rose text-white" : "bg-blush text-ink"}` }, /* @__PURE__ */ React.createElement("span", { className: `w-7 h-7 rounded-full grid place-items-center text-[14px] font-bold ${on ? "bg-white text-rose" : "bg-white text-ink/60"}` }, i + 1), /* @__PURE__ */ React.createElement("span", { className: "flex-1 font-medium" }, s.n), lp && /* @__PURE__ */ React.createElement(Ic, { n: "loop", c: "w-5 h-5" }), /* @__PURE__ */ React.createElement("span", { className: "text-[13px] opacity-75 tabular-nums", dir: "ltr" }, fmt(s.start))));
    })), /* @__PURE__ */ React.createElement("label", { className: "mt-3 min-h-[44px] rounded-2xl border-2 border-dashed border-rose/40 text-ink/70 text-[15px] font-medium flex items-center justify-center gap-2 cursor-pointer" }, /* @__PURE__ */ React.createElement(Ic, { n: "upload", c: "w-5 h-5 text-rose" }), own ? "להחליף סרטון" : "לנסות עם סרטון הדרכה משלך", /* @__PURE__ */ React.createElement("input", { type: "file", accept: "video/*", className: "sr-only", onChange: (e) => {
      const f = e.target.files[0];
      if (f) {
        setPlaying(false);
        clearLoop();
        setOwn(URL.createObjectURL(f));
      }
    } })), own && /* @__PURE__ */ React.createElement("button", { onClick: () => {
      setPlaying(false);
      clearLoop();
      setOwn(null);
      seek(0);
    }, className: "mt-2 w-full min-h-[44px] text-rose font-bold" }, "חזרה לדמות המונפשת")), /* @__PURE__ */ React.createElement("button", { onClick: () => setLearned(!learned), className: `mt-3 w-full min-h-[56px] rounded-2xl font-bold text-lg flex items-center justify-center gap-2 ${learned ? "bg-white/25 text-white" : "bg-mint text-white shadow-lg"}` }, /* @__PURE__ */ React.createElement(Ic, { n: "check" }), learned ? "סומן כנלמד · לבטל" : "למדתי את הריקוד!"), ended && /* @__PURE__ */ React.createElement("div", { className: "fixed inset-0 z-30 grid place-items-center bg-ink/50 p-4", onClick: () => setEnded(false) }, /* @__PURE__ */ React.createElement("div", { className: "bg-white rounded-[32px] p-6 text-center max-w-sm w-full pop", onClick: (e) => e.stopPropagation() }, /* @__PURE__ */ React.createElement(Butterfly2, { c: "#ff4f8b", c2: "#ffd23f", s: 72, f: ".4s" }), /* @__PURE__ */ React.createElement("h2", { className: "font-t text-3xl mt-2" }, "רקדת דקה שלמה!"), /* @__PURE__ */ React.createElement("p", { className: "text-ink/70 mt-1" }, "יצא לך כמו שצריך?"), /* @__PURE__ */ React.createElement("div", { className: "grid gap-2 mt-4" }, !learned && /* @__PURE__ */ React.createElement("button", { onClick: () => {
      setLearned(true);
      setEnded(false);
    }, className: "min-h-[52px] rounded-2xl bg-mint text-white font-bold text-lg" }, "כן! סמני שלמדתי"), /* @__PURE__ */ React.createElement("button", { onClick: () => {
      setEnded(false);
      seek(0);
      setPlaying(true);
    }, className: "min-h-[48px] rounded-2xl bg-blush font-bold" }, "עוד פעם מההתחלה"), /* @__PURE__ */ React.createElement("button", { onClick: onBack, className: "min-h-[44px] font-bold text-rose" }, "לריקוד הבא")))));
  }, App2 = function({ boot }) {
    const [st, setSt] = useState(load);
    const [tab, setTab] = useState(boot.tab || "home"), [open, setOpen] = useState(boot.open || null), [msg, setMsg] = useState(null);
    const prevToday = useRef(st.days[today()] || 0), tm = useRef();
    const toast = useCallback((m) => {
      setMsg(m);
      clearTimeout(tm.current);
      tm.current = setTimeout(() => setMsg(null), 2600);
    }, []);
    const setS = setSt;
    useEffect(() => save(st), [st]);
    useEffect(() => {
      const v = st.days[today()] || 0;
      if (prevToday.current < 60 && v >= 60) toast(`אתגר הדקה הושלם! רצף של ${streakOf(st.days)} ימים`);
      prevToday.current = v;
    }, [st]);
    useEffect(() => {
      var _a2, _b2, _c2;
      (_c2 = (_b2 = (_a2 = window.claude) == null ? void 0 : _a2.hot) == null ? void 0 : _b2.snapshot) == null ? void 0 : _c2.call(_b2, () => ({ tab, open }));
    }, [tab, open]);
    const dance = DANCES.find((d) => d.id === open);
    return /* @__PURE__ */ React.createElement("div", { className: "sky min-h-full relative" }, /* @__PURE__ */ React.createElement(Sky, null), /* @__PURE__ */ React.createElement("main", { className: "relative" }, dance ? /* @__PURE__ */ React.createElement(Player2, { key: dance.id, dance, st, setSt: setS, onBack: () => setOpen(null), toast }) : tab === "home" ? /* @__PURE__ */ React.createElement(Home2, { st, onOpen: setOpen }) : /* @__PURE__ */ React.createElement(Progress2, { st, setSt: setS })), !dance && /* @__PURE__ */ React.createElement("nav", { className: "fixed bottom-0 inset-x-0 z-20 bg-white/95 backdrop-blur border-t border-rose/10 pb-[env(safe-area-inset-bottom,0px)]" }, /* @__PURE__ */ React.createElement("div", { className: "max-w-3xl mx-auto grid grid-cols-2" }, [["home", "home", "ריקודים"], ["progress", "chart", "ההתקדמות שלי"]].map(([id, ic, n]) => /* @__PURE__ */ React.createElement("button", { key: id, onClick: () => setTab(id), "aria-current": tab === id, className: `min-h-[64px] flex flex-col items-center justify-center gap-0.5 font-bold text-[14px] ${tab === id ? "text-rose" : "text-ink/50"}` }, /* @__PURE__ */ React.createElement(Ic, { n: ic }), n)))), msg && /* @__PURE__ */ React.createElement("div", { role: "status", className: "fixed z-40 top-[max(16px,env(safe-area-inset-top))] inset-x-4 mx-auto max-w-sm bg-ink text-white rounded-2xl px-4 py-3 text-center font-bold shadow-2xl pop" }, msg));
  };
  var movePose = movePose2, poseAt = poseAt2, drawDancer = drawDancer2, Dancer = Dancer2, Butterfly = Butterfly2, WeekStrip = WeekStrip2, DanceCard = DanceCard2, Home = Home2, Progress = Progress2, Player = Player2, App = App2;
  const { useState, useEffect, useRef, useMemo, useCallback } = React;
  const STYLES = [{ id: "all", n: "הכל" }, { id: "hiphop", n: "היפ-הופ" }, { id: "pop", n: "פופ" }, { id: "salsa", n: "סלסה" }, { id: "tiktok", n: "טרנדים של טיקטוק" }];
  const LEVELS = ["", "קל", "בינוני", "מאתגר"];
  const GRAD = { hiphop: ["#13b5a6", "#4fd8c6"], pop: ["#ff6fa3", "#ffa08a"], salsa: ["#ff8a3d", "#ffc94d"], tiktok: ["#2fa8ff", "#6fdcff"] };
  const MOVES = {
    bounce: { n: "באונס חימום", tip: "כופפי ברכיים קלות על כל פעימה, הכתפיים רפויות" },
    side: { n: "סטפ-טאץ׳ עם מחיאה", tip: "צעד לצד, הצמדת הרגל השנייה ומחיאת כף" },
    wave: { n: "גל ידיים", tip: "הגל עובר מכף היד, דרך הכתפיים, אל היד השנייה" },
    rock: { n: "רוק גוף", tip: "הטי את פלג הגוף מצד לצד, אגרופים ליד החזה" },
    roof: { n: "תרימי את התקרה", tip: "מרפקים בגובה הכתפיים, דחיפה למעלה על כל פעימה" },
    shimmy: { n: "שימי כתפיים", tip: "כתף קדימה, כתף אחורה, מהר ובקטן" },
    heart: { n: "לב מעל הראש", tip: "הידיים נפגשות ללב, הברכיים ממשיכות לקפוץ" },
    point: { n: "פוינט דיסקו", tip: "יד אחת למעלה באלכסון, השנייה על המותן" },
    salsa: { n: "צעד בסיס", tip: "1-2-3 הפסקה, 5-6-7 הפסקה. משקל עובר מרגל לרגל" },
    spin: { n: "סיבוב", tip: "סיבוב שלם ב-4 פעימות, המבט חוזר קדימה ראשון" },
    hit: { n: "פוזת סיום", tip: "עצרי בדיוק על ה-8 ותחזיקי — זה הרגע שלך" }
  };
  const mk = (id, title, style, level, bpm, look, segs) => {
    let s = 0;
    const steps = segs.map(([m, d, n]) => {
      const o = { m, start: s, end: s + d, n: n || MOVES[m].n, tip: MOVES[m].tip };
      s += d;
      return o;
    });
    return { id, title, style, level, bpm, look, steps, dur: s };
  };
  const DANCES = [
    mk("hh1", "גלים ובאונס", "hiphop", 1, 96, { top: "#16c2b0", pants: "#2b0f1e", hair: "#4a230b" }, [["bounce", 8], ["side", 12], ["wave", 12], ["rock", 12], ["wave", 8, "גל גדול"], ["hit", 8]]),
    mk("hh2", "תרימי את התקרה", "hiphop", 2, 100, { top: "#ffd23f", pants: "#3b1630", hair: "#1f1010" }, [["bounce", 6], ["roof", 14], ["rock", 10], ["shimmy", 10], ["roof", 12, "תקרה — פעם שנייה"], ["hit", 8]]),
    mk("pop1", "פופ זוהר", "pop", 1, 112, { top: "#ff4f8b", pants: "#ffffff", hair: "#7a3b12" }, [["bounce", 8], ["side", 14], ["heart", 10], ["side", 12, "סטפ-טאץ׳ מהיר"], ["heart", 8], ["hit", 8]]),
    mk("pop2", "כוכבת דיסקו", "pop", 2, 118, { top: "#c0f0ff", pants: "#ff4f8b", hair: "#e0a43a" }, [["bounce", 6], ["point", 16], ["side", 10], ["point", 12, "פוינט כפול"], ["spin", 8], ["hit", 8]]),
    mk("sal1", "סלסה בסיסית", "salsa", 1, 100, { top: "#ff3b3b", pants: "#2b0f1e", hair: "#2a1408" }, [["salsa", 16], ["salsa", 14, "בסיס עם מסגרת ידיים"], ["side", 10, "צעד צד"], ["salsa", 12, "בסיס — בקצב"], ["hit", 8]]),
    mk("sal2", "סיבוב קובני", "salsa", 3, 104, { top: "#ffb000", pants: "#7a1340", hair: "#1a0c06" }, [["salsa", 10], ["spin", 10], ["salsa", 10, "בסיס ויציאה"], ["shimmy", 10, "שימי קובני"], ["spin", 12, "סיבוב כפול"], ["hit", 8]]),
    mk("tt1", "טרנד הלב", "tiktok", 1, 120, { top: "#ffffff", pants: "#2fa8ff", hair: "#5a2d0c" }, [["bounce", 6], ["heart", 12], ["shimmy", 12], ["point", 12], ["heart", 10, "לב לסיום"], ["hit", 8]]),
    mk("tt2", "קומבו ויראלי", "tiktok", 3, 124, { top: "#16c2b0", pants: "#ffd23f", hair: "#2a1408" }, [["rock", 8], ["roof", 10], ["shimmy", 10], ["point", 10], ["spin", 10], ["wave", 6], ["hit", 6]])
  ];
  const dk = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const today = () => dk(/* @__PURE__ */ new Date());
  const daysAgo = (n) => {
    const d = /* @__PURE__ */ new Date();
    d.setDate(d.getDate() - n);
    return dk(d);
  };
  const KEY = "dance-app-v1";
  const seed = () => ({ v: 1, sample: true, done: { pop1: true }, days: { [daysAgo(1)]: 75, [daysAgo(2)]: 64, [daysAgo(3)]: 90 } });
  const load = () => {
    try {
      const s = JSON.parse(localStorage.getItem(KEY));
      if (s && s.v === 1) return s;
    } catch (e) {
    }
    return seed();
  };
  const save = (s) => {
    try {
      localStorage.setItem(KEY, JSON.stringify(s));
    } catch (e) {
    }
  };
  const streakOf = (days) => {
    let n = 0, i = (days[today()] || 0) >= 60 ? 0 : 1;
    while ((days[daysAgo(i)] || 0) >= 60) {
      n++;
      i++;
    }
    return n;
  };
  const fmt = (s) => {
    s = Math.max(0, Math.floor(s));
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
  };
  const L = (a, b, k) => a + (b - a) * k, sm = (x) => x * x * (3 - 2 * x), S = Math.sin, C = Math.cos, P = Math.PI;
  const BASE = { bx: 0, tilt: 0, sx: 1, la: [0.25, 0.2], ra: [0.25, 0.2], ll: [0.08, 0], rl: [0.08, 0], head: 0 };
  const mixPose = (a, b, k) => ({ bx: L(a.bx, b.bx, k), tilt: L(a.tilt, b.tilt, k), sx: L(a.sx, b.sx, k), head: L(a.head, b.head, k), la: a.la.map((v, i) => L(v, b.la[i], k)), ra: a.ra.map((v, i) => L(v, b.ra[i], k)), ll: a.ll.map((v, i) => L(v, b.ll[i], k)), rl: a.rl.map((v, i) => L(v, b.rl[i], k)) });
  const PATHS = {
    play: "M8 5v14l11-7z",
    pause: "M6 5h4v14H6zM14 5h4v14h-4z",
    back: "M9.3 5.3 8 6.6 13.4 12 8 17.4l1.3 1.3L16 12z",
    loop: "M7 7h10v3l4-4-4-4v3H5v6h2zm10 10H7v-3l-4 4 4 4v-3h12v-6h-2z",
    cam: "M17 10.5V7a1 1 0 0 0-1-1H4a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-3.5l4 4v-11z",
    flip: "M11 1h2v22h-2zM3 5a2 2 0 0 1 2-2h4v2H5v14h4v2H5a2 2 0 0 1-2-2zm12-2h2v2h-2zm4 0a2 2 0 0 1 2 2h-2zm0 4h2v2h-2zm0 4h2v2h-2zm0 4h2v2h-2zm0 4h2a2 2 0 0 1-2 2zm-4 0h2v2h-2z",
    check: "M9 16.2 4.8 12l-1.4 1.4L9 19 21 7l-1.4-1.4z",
    flame: "M13.5.7s.7 2.6.7 4.8c0 2-1.3 3.7-3.4 3.7S7.3 7.5 7.3 5.5v-.4C5.3 7.6 4 10.8 4 14.3 4 18.6 7.6 22 12 22s8-3.4 8-7.7C20 9 17.5 4.3 13.5.7z",
    home: "M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z",
    chart: "M5 9.2h3V19H5zM10.6 5h2.8v14h-2.8zm5.6 8H19v6h-2.8z",
    upload: "M9 16h6v-6h4l-7-7-7 7h4zm-4 2h14v2H5z"
  };
  const Ic = ({ n, c = "w-6 h-6" }) => /* @__PURE__ */ React.createElement("svg", { viewBox: "0 0 24 24", className: c, fill: "currentColor", "aria-hidden": "true" }, /* @__PURE__ */ React.createElement("path", { d: PATHS[n] }));
  const FLIES = [[8, 12, 46, "#ffd23f", "#fff3b0", 14, 0, ".45s"], [78, 8, 34, "#ffffff", "#ffd1e1", 18, -4, ".38s"], [62, 38, 28, "#16c2b0", "#b6f3eb", 16, -8, ".5s"], [12, 52, 38, "#fff", "#ffd23f", 20, -2, ".42s"], [85, 64, 44, "#ffd23f", "#ff9fc1", 15, -6, ".47s"], [30, 80, 30, "#b6f3eb", "#fff", 17, -10, ".4s"], [50, 6, 24, "#ffe680", "#fff", 19, -3, ".36s"], [70, 88, 36, "#fff", "#16c2b0", 22, -7, ".44s"]];
  const Sky = () => /* @__PURE__ */ React.createElement("div", { className: "fixed inset-0 pointer-events-none overflow-hidden opacity-40", "aria-hidden": "true" }, FLIES.map(([x, y, s, c, c2, d, dl, f], i) => /* @__PURE__ */ React.createElement("div", { key: i, className: "bf", style: { left: x + "%", top: y + "%", "--d": d + "s", "--dl": dl + "s" } }, /* @__PURE__ */ React.createElement(Butterfly2, { c, c2, s, f }))));
  const start = (data) => ReactDOM.createRoot(document.getElementById("root")).render(/* @__PURE__ */ React.createElement(App2, { boot: data || {} }));
  ((_b = (_a = window.claude) == null ? void 0 : _a.hot) == null ? void 0 : _b.ready) ? window.claude.hot.ready(start) : start((_e = (_d = (_c = window.claude) == null ? void 0 : _c.hot) == null ? void 0 : _d.data) != null ? _e : {});
}
