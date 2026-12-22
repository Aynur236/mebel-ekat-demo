/* Живой чертёж мебели: вид спереди с размерами */
(function () {
  const line = '#2a1f17';
  const color = (s, id) => CONFIG.steps.flatMap((x) => x.fields).find((f) => f.id === id).options.find((o) => o.id === s[id]).color;
  const rect = (x, y, w, h, fill, extra = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" stroke="${line}" stroke-width="1.2" ${extra}/>`;
  const path = (d, extra = '') => `<path d="${d}" fill="none" stroke="${line}" stroke-width="1.2" ${extra}/>`;
  const text = (x, y, t, extra = '') => `<text x="${x}" y="${y}" font-family="Golos Text, sans-serif" font-size="14" fill="${line}" text-anchor="middle" ${extra}>${t}</text>`;
  const m = (v) => v.toFixed(1).replace('.', ',') + ' м';
  const dimH = (x1, x2, y, label) => path(`M${x1} ${y}H${x2}M${x1} ${y - 6}v12M${x2} ${y - 6}v12`) + text((x1 + x2) / 2, y + 18, label);

  window.draw = function (s) {
    const fill = color(s, 'facade');
    const light = s.extras.includes('light');
    let g = '';
    if (s.type.startsWith('k_')) {
      const L = s.length;
      const W = Math.min(352, 180 + L * 34), x = (400 - W) / 2;
      const n = Math.max(3, Math.min(12, Math.round(L / 0.6)));
      const w = W / n, top = color(s, 'top');
      for (let i = 0; i < n; i++) {
        const cx = x + i * w;
        if (i === n - 1) { // колонна под технику
          g += rect(cx, 30, w, 208, fill) + rect(cx + 4, 98, w - 8, 44, '#3a332d') + path(`M${cx + w * .25} 156h${w * .5}`, 'stroke-width="2.5"');
          continue;
        }
        g += rect(cx, 30, w, 76, fill) + path(`M${cx + w * .3} 96h${w * .4}`);
        if (i === 1) g += rect(cx, 168, w, 70, fill) + rect(cx + 4, 176, w - 8, 52, '#3a332d');
        else g += rect(cx, 168, w, 70, fill) + path(`M${cx} 188h${w}M${cx + w * .3} 178h${w * .4}M${cx + w * .3} 198h${w * .4}`);
      }
      const end = x + W - w;
      if (light) g += `<rect x="${x}" y="106" width="${end - x}" height="16" fill="#f2b84b" opacity=".35"/><rect x="${x}" y="106" width="${end - x}" height="3" fill="#e0a02c"/>`;
      g += rect(x - 3, 160, end - x + 3, 8, top) + path(`M${x + w * 1.15} 160h${w * .7}`, 'stroke-width="3"');
      g += path(`M${x + w * 2.5} 160v-18q0-6 8-6t8 7`, 'stroke-width="2"');
      g += rect(x, 238, W, 10, '#6b5d50');
      // стыки стен у угловой и П-образной
      const corners = s.type === 'k_corner' ? [.5] : s.type === 'k_u' ? [.33, .66] : [];
      corners.forEach((c) => { const cx = x + Math.round(c * n) * w; g += path(`M${cx} 16V254`, 'stroke-dasharray="5 4"') + text(cx, 12, 'угол', 'font-size="11"'); });
      g += dimH(x, x + W, 266, m(L));
    } else {
      const { width: a, height: b } = s;
      const k = Math.min(320 / a, 220 / b);
      const W = Math.max(120, a * k), H = b * k, x = (400 - W) / 2 + 14, y = 250 - H;
      if (s.type === 'coupe') {
        const n = Math.max(2, Math.min(6, Math.round(a / 0.9)));
        const w = W / n;
        for (let i = 0; i < n; i++) {
          const cx = x + i * w, mirror = i === 1;
          g += rect(cx, y, w, H, mirror ? '#cfdadb' : fill);
          if (mirror) g += path(`M${cx + w * .2} ${y + H * .4}l${w * .4} ${-H * .2}M${cx + w * .3} ${y + H * .5}l${w * .4} ${-H * .2}`, 'opacity=".5"');
          g += path(`M${cx + (i % 2 ? 6 : w - 6)} ${y + H * .42}v${H * .16}`, 'stroke-width="3"');
        }
      } else {
        const n = Math.max(2, Math.min(7, Math.round(a / 0.8)));
        const w = W / n;
        g += rect(x, y, W, H, '#fbfaf7');
        for (let i = 0; i < n; i++) {
          const cx = x + i * w;
          g += rect(cx, y, 5, H, fill) + rect(cx, y + H * .14, w, 6, fill);
          if (i % 2) { // штанга с плечиками
            g += path(`M${cx + 6} ${y + H * .24}h${w - 8}`, 'stroke-width="2.5"');
            for (let j = 1; j < 4; j++) { const hx = cx + (w * j) / 4; g += path(`M${hx} ${y + H * .24}v8l-7 9h14l-7-9M${hx - 6} ${y + H * .24 + 17}v${H * .3}h12v${-H * .3}`, 'opacity=".75"'); }
            g += rect(cx + 5, y + H * .78, w - 5, H * .22, fill) + path(`M${cx + w * .35} ${y + H * .85}h${w * .3}`);
          } else {
            [.34, .52, .7, .86].forEach((p) => (g += rect(cx + 5, y + H * p, w - 5, 6, fill)));
          }
        }
        g += rect(x + W - 5, y, 5, H, fill);
      }
      if (light) g += `<rect x="${x}" y="${y - 7}" width="${W}" height="6" fill="#e0a02c"/><rect x="${x}" y="${y}" width="${W}" height="22" fill="#f2b84b" opacity=".3"/>`;
      g += dimH(x, x + W, 266, m(a));
      const dx = x - 18;
      g += path(`M${dx} ${y}V250M${dx - 6} ${y}h12M${dx - 6} 250h12`) + text(dx - 9, (y + 250) / 2, m(b), `transform="rotate(-90 ${dx - 9} ${(y + 250) / 2})"`);
    }
    return `<svg viewBox="0 0 400 290" role="img" aria-label="Схема мебели с размерами">${g}</svg>`;
  };
})();
