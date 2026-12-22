/* Движок сайта: читает window.CONFIG и window.draw. Для новой фирмы его править не нужно. */
(function () {
  const C = window.CONFIG;
  const $ = (s) => document.querySelector(s);
  const esc = (v) => String(v).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const money = (n) => n.toLocaleString('ru-RU');
  const num = (n) => String(n).replace('.', ',');

  /* ---------- Состояние калькулятора ---------- */
  const state = {};
  const fields = C.steps.flatMap((s) => s.fields);
  fields.forEach((f) => {
    state[f.id] = f.type === 'multi' ? [...(f.value || [])] : f.value;
  });
  const visible = (f) => !f.showIf || f.showIf(state);
  const option = (id) => fields.find((f) => f.id === id).options.find((o) => o.id === state[id]);

  /* ---------- Тексты из конфига ---------- */
  document.title = `${C.name}, ${C.city}: ${C.seoTitle}`;
  $('meta[name="description"]').content = `${C.name}, ${C.city}. ${C.tagline}`;
  document.querySelectorAll('[data-text]').forEach((el) => {
    el.textContent = el.dataset.text.split('.').reduce((o, k) => o[k], C);
  });
  const waBase = `https://wa.me/${C.whatsapp}`;
  document.querySelectorAll('[data-wa]').forEach((a) => {
    a.href = `${waBase}?text=${encodeURIComponent(C.form.hello)}`;
  });

  const ld = document.createElement('script');
  ld.type = 'application/ld+json';
  ld.textContent = JSON.stringify({
    '@context': 'https://schema.org', '@type': 'LocalBusiness',
    name: C.name, description: C.tagline, telephone: '+' + C.whatsapp,
    address: { '@type': 'PostalAddress', addressLocality: C.city, addressCountry: 'RU' },
  });
  document.head.appendChild(ld);

  $('#works-list').innerHTML = C.works.map((w, i) => `
    <figure class="work work-${i + 1}">
      ${w.photo
        ? `<img src="${esc(w.photo)}" alt="${esc(w.title)}" loading="lazy">`
        : `<div class="work-empty" role="img" aria-label="Место для фото: ${esc(w.title)}"><span>Здесь будет фото</span></div>`}
      <figcaption><b>${esc(w.title)}</b><span>${esc(w.note)}</span></figcaption>
    </figure>`).join('');

  $('#stages-list').innerHTML = C.stages.map((s) => `
    <li><h3>${esc(s.title)}</h3><p>${esc(s.text)}</p></li>`).join('');

  /* ---------- Отрисовка шагов ---------- */
  const total = C.steps.length;
  let step = 0; // total = экран результата

  function fieldHTML(f) {
    if (!visible(f)) return '';
    if (f.type === 'number') {
      return `<div class="field">
        <label class="field-name" for="n-${f.id}">${f.label}</label>
        <div class="stepper">
          <button type="button" data-dec="${f.id}" aria-label="Меньше">&minus;</button>
          <span><input id="n-${f.id}" data-num="${f.id}" type="number" inputmode="decimal" min="${f.min}" max="${f.max}" step="${f.step}" value="${state[f.id]}"><i>${f.unit}</i></span>
          <button type="button" data-inc="${f.id}" aria-label="Больше">+</button>
        </div>
        <input class="range" data-range="${f.id}" type="range" min="${f.min}" max="${f.max}" step="${f.step}" value="${state[f.id]}" aria-label="${f.label}">
        ${f.hint ? `<p class="hint">${f.hint}</p>` : ''}
      </div>`;
    }
    const multi = f.type === 'multi';
    return `<fieldset class="field">
      <legend class="field-name">${f.label}</legend>
      <div class="options ${f.swatches ? 'options-swatch' : ''}">
      ${f.options.map((o) => `
        <label class="option">
          <input type="${multi ? 'checkbox' : 'radio'}" name="${f.id}" value="${o.id}"
            ${(multi ? state[f.id].includes(o.id) : state[f.id] === o.id) ? 'checked' : ''}>
          ${o.swatch ? `<span class="swatch" style="background:${o.swatch}"></span>` : ''}
          ${o.icon ? `<svg class="icon" viewBox="0 0 32 32" aria-hidden="true"><path d="${o.icon}"/></svg>` : ''}
          <span class="option-text"><b>${o.label}</b>${o.note ? `<small>${o.note}</small>` : ''}</span>
          <span class="mark ${multi ? 'mark-box' : ''}" aria-hidden="true"></span>
        </label>`).join('')}
      </div></fieldset>`;
  }

  function drawScheme() {
    const svg = window.draw(state, false);
    $('#scheme').innerHTML = svg;
  }

  function render(focus) {
    const done = step === total;
    $('#progress-bar').style.transform = `scaleX(${done ? 1 : (step + 1) / total})`;
    $('#progress-text').textContent = done ? 'Расчёт готов' : `Шаг ${step + 1} из ${total}`;
    $('#wizard').hidden = done;
    $('#result').hidden = !done;
    if (done) renderResult();
    else {
      const s = C.steps[step];
      $('#step-title').textContent = s.title;
      $('#step-fields').innerHTML = s.fields.map(fieldHTML).join('');
      $('#back').hidden = step === 0;
      $('#next').textContent = step === total - 1 ? 'Показать цену' : 'Дальше';
    }
    drawScheme();
    if (focus) {
      const h = done ? $('#result-title') : $('#step-title');
      h.focus({ preventScroll: true });
      $('#calc').scrollIntoView({ block: 'start' });
    }
  }

  function renderResult() {
    const r = C.calculate(state, option);
    state._result = r;
    $('#price-low').textContent = money(r.low);
    $('#price-high').textContent = money(r.high);
    $('#breakdown').innerHTML = r.lines
      .map(([name, sum]) => `<div><dt>${esc(name)}</dt><dd>${money(Math.round(sum / 100) * 100)} ₽</dd></div>`).join('');
  }

  function setNumber(id, v) {
    const f = fields.find((x) => x.id === id);
    v = Math.min(f.max, Math.max(f.min, Number.isFinite(v) ? v : f.value));
    state[id] = Math.round(v * 100) / 100;
    const a = document.querySelector(`[data-num="${id}"]`);
    const b = document.querySelector(`[data-range="${id}"]`);
    if (a) a.value = state[id];
    if (b) b.value = state[id];
    drawScheme();
  }

  const box = $('#step-fields');
  box.addEventListener('input', (e) => {
    const t = e.target;
    if (t.dataset.range) setNumber(t.dataset.range, +t.value);
  });
  box.addEventListener('change', (e) => {
    const t = e.target;
    if (t.dataset.num) return setNumber(t.dataset.num, parseFloat(t.value));
    if (t.type === 'radio') state[t.name] = t.value;
    else if (t.type === 'checkbox') {
      state[t.name] = [...box.querySelectorAll(`input[name="${t.name}"]:checked`)].map((i) => i.value);
    } else return;
    // перерисовываем поля только если от выбора зависит их набор
    const before = C.steps[step].fields.filter(visible).length;
    if (box.querySelectorAll('.field').length !== before) {
      box.innerHTML = C.steps[step].fields.map(fieldHTML).join('');
      box.querySelector(`input[name="${t.name}"][value="${t.value}"]`).focus();
    }
    drawScheme();
  });
  box.addEventListener('click', (e) => {
    const b = e.target.closest('[data-dec],[data-inc]');
    if (!b) return;
    const id = b.dataset.dec || b.dataset.inc;
    const f = fields.find((x) => x.id === id);
    setNumber(id, state[id] + (b.dataset.inc ? f.step : -f.step));
  });
  $('#wizard').addEventListener('submit', (e) => { e.preventDefault(); step++; render(true); });
  $('#back').addEventListener('click', () => { step--; render(true); });
  $('#edit').addEventListener('click', () => { step = 0; $('#sent').hidden = true; render(true); });

  /* ---------- Заявка в WhatsApp ---------- */
  function summary() {
    return C.steps.flatMap((s) => s.fields).filter(visible).map((f) => {
      let v;
      if (f.type === 'number') v = `${num(state[f.id])} ${f.unit}`;
      else if (f.type === 'multi') v = f.options.filter((o) => state[f.id].includes(o.id)).map((o) => o.label).join(', ') || 'нет';
      else v = option(f.id).label;
      return `${f.label}: ${v}`;
    });
  }

  const form = $('#lead');
  const rules = {
    name: (v) => (v.trim().length >= 2 ? '' : 'Напишите, как к вам обращаться'),
    contact: (v) => {
      const s = v.trim();
      const digits = s.replace(/\D/g, '').length;
      const phone = /^[+\d\s()-]+$/.test(s) && digits >= 10 && digits <= 15;
      return phone || /^@[a-zA-Z]\w{4,31}$/.test(s) ? '' : 'Телефон из 10–11 цифр или ник в Telegram вида @ivanov';
    },
    agree: (v, el) => (el.checked ? '' : 'Без согласия мы не сможем принять заявку'),
  };
  function check(name) {
    const el = form.elements[name];
    const msg = rules[name](el.value, el);
    $(`#err-${name}`).textContent = msg;
    el.setAttribute('aria-invalid', msg ? 'true' : 'false');
    return !msg;
  }
  form.addEventListener('change', (e) => {
    if (e.target.getAttribute('aria-invalid') === 'true') check(e.target.name);
  });
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const bad = Object.keys(rules).filter((n) => !check(n));
    if (bad.length) return form.elements[bad[0]].focus();
    const r = state._result;
    const text = [
      `Здравствуйте! Хочу заявку на расчёт (${C.name}).`, '',
      ...summary(), '',
      `Вилка с сайта: от ${money(r.low)} до ${money(r.high)} ₽`, '',
      `Имя: ${form.elements.name.value.trim()}`,
      `Связь: ${form.elements.contact.value.trim()}`,
    ].join('\n');
    const url = `${waBase}?text=${encodeURIComponent(text)}`;
    $('#sent-link').href = url;
    $('#sent').hidden = false;
    const w = window.open(url, '_blank');
    if (w) w.opener = null;
  });

  /* ---------- Липкая кнопка: прячем, когда калькулятор на экране ---------- */
  const sticky = $('#sticky');
  const seen = new Set();
  const io = new IntersectionObserver((list) => {
    list.forEach((x) => (x.isIntersecting ? seen.add(x.target) : seen.delete(x.target)));
    sticky.classList.toggle('off', seen.size > 0);
  });
  io.observe($('#calc'));
  io.observe($('#hero-cta'));

  $('#hero-scheme').innerHTML = window.draw(state, true);
  render(false);
})();
