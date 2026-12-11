/* صيد مصر — أداة تصوير السمكة ومعرفة نوعها
   ------------------------------------------------------------------
   الإعداد الوحيد اللي محتاج تعدّله:
   حط مفتاح Gemini API في apiKey تحت. المفتاح مجاني من
   https://aistudio.google.com/apikey  (بيحتاج حساب جوجل، ومفيش دفع).
   لو سبتها فاضية، الزرار بيشتغل بالطريقة اليدوية: ٥ أسئلة بسيطة
   بتوصلك لأقرب نوع من قاعدة الأسماك اللي في fish-data.js.
   ------------------------------------------------------------------
   خد بالك: أي مفتاح في صفحة ويب مكشوف لأي حد يفتح كود الصفحة.
   لو الموقع بقى عليه زوار كتير، الأفضل تحط المفتاح في سيرفر صغير
   (مثل Cloudflare Worker) والصفحة تكلم السيرفر بدل ما تكلم جوجل. */

const FISH_AI = {
  apiKey: '',                                   // ← حط المفتاح هنا بين العلامتين
  models: ['gemini-3.8-flash', 'gemini-2.5-flash'], // أول موديل شغال بيستخدم، والباقي احتياطي
  maxSize: 900                                 // أقصى عرض للصورة قبل ما تتبعت (بكسل)
};

(function () {
  'use strict';

  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));

  let state = {
    photo: null,        // DataURL للصورة المصغّرة
    answers: {},
    step: 'pick'
  };

  /* ---------- فتح وقفل الشاشة ---------- */
  function openSheet() {
    const sheet = $('#fishSheet');
    if (!sheet) return;
    sheet.classList.add('open');
    document.body.style.overflow = 'hidden';
    goStep(state.photo ? 'analyze' : 'pick');
    const close = $('#fishClose');
    if (close) close.focus();
  }
  function closeSheet() {
    const sheet = $('#fishSheet');
    if (!sheet) return;
    sheet.classList.remove('open');
    document.body.style.overflow = '';
    const fab = $('#fabFish');
    if (fab) fab.focus();
  }

  function goStep(name) {
    state.step = name;
    $$('.step').forEach((el) => el.classList.toggle('active', el.dataset.step === name));
    const panel = $('.sheet-panel');
    if (panel) panel.scrollTop = 0;
    if (name === 'analyze') runAnalyze();
  }

  /* ---------- تجهيز الصورة ---------- */
  function readFile(file) {
    return new Promise((resolve, reject) => {
      const fr = new FileReader();
      fr.onload = () => resolve(fr.result);
      fr.onerror = reject;
      fr.readAsDataURL(file);
    });
  }

  function shrink(dataUrl, max) {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, max / Math.max(img.width, img.height));
        const w = Math.round(img.width * scale);
        const h = Math.round(img.height * scale);
        const c = document.createElement('canvas');
        c.width = w; c.height = h;
        c.getContext('2d').drawImage(img, 0, 0, w, h);
        resolve(c.toDataURL('image/jpeg', 0.82));
      };
      img.onerror = () => resolve(dataUrl);
      img.src = dataUrl;
    });
  }

  async function onPick(input) {
    const file = input.files && input.files[0];
    if (!file) return;
    const raw = await readFile(file);
    state.photo = await shrink(raw, FISH_AI.maxSize);
    const prev = $('#fishPreview');
    if (prev) { prev.src = state.photo; prev.hidden = false; }
    goStep('analyze');
  }

  /* ---------- التحليل ---------- */
  async function runAnalyze() {
    const status = $('#analyzeStatus');
    if (status) status.textContent = 'بندوّر على الشكل والمعلومة…';

    if (!FISH_AI.apiKey) {
      // مفيش مفتاح: بنروح على الطريقة اليدوية على طول
      setTimeout(() => startWizard('التعرف بالذكاء الاصطناعي مش مفعّل على الموقع ده. خلينا نعرفها بالطريقة اليدوية — خمس أسئلة بس.'), 400);
      return;
    }

    try {
      const result = await askGemini(state.photo);
      if (result) {
        showAIResult(result);
      } else {
        startWizard('التعرف بالذكاء الاصطناعي مش عارف يحدد النوع من الصورة دي. جرّب صورة أوضح، أو عرفها بالطريقة اليدوية.');
      }
    } catch (err) {
      const msg = (err && err.message) ? err.message : 'حصل خطأ في الاتصال';
      startWizard('التعرف بالذكاء الاصطناعي مش متاح دلوقتي (' + msg + '). الطريقة اليدوية بتشتغل من غير نت.');
    }
  }

  async function askGemini(dataUrl) {
    const b64 = dataUrl.split(',')[1];
    const prompt = 'أنت خبير في أسماك مصر (النيل والبحر المتوسط والبحر الأحمر والبحيرات). ' +
      'حدد نوع السمكة أو الكائن البحري في الصورة، واستخدم الأسماء المصرية الدارجة في السوق. ' +
      'ارجع JSON فقط بالشكل ده: {"name_ar":"","name_en":"","latin":"","confidence":0-100,' +
      '"habitat":"","season":"","price_band":"","facts":["","",""],"edible":"نعم/لا/مش متأكد","warning":""}. ' +
      'لو الصورة مش واضحة أو مش فيها سمكة، خلي name_ar فاضي واكتب السبب في warning. متخترعش معلومة.';

    const body = {
      contents: [{
        parts: [
          { inline_data: { mime_type: 'image/jpeg', data: b64 } },
          { text: prompt }
        ]
      }],
      generationConfig: { temperature: 0.2, responseMimeType: 'application/json' }
    };

    let lastErr = '';
    for (const model of FISH_AI.models) {
      const url = 'https://generativelanguage.googleapis.com/v1beta/models/' +
        encodeURIComponent(model) + ':generateContent?key=' + encodeURIComponent(FISH_AI.apiKey);
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });
      if (!res.ok) {
        lastErr = 'HTTP ' + res.status;
        if (res.status === 404 || res.status === 400) continue; // موديل مش موجود، نجرب اللي بعده
        throw new Error(lastErr);
      }
      const json = await res.json();
      const text = (json.candidates && json.candidates[0] &&
        json.candidates[0].content && json.candidates[0].content.parts || [])
        .map((p) => p.text || '').join('');
      if (!text) { lastErr = 'رد فاضي'; continue; }
      try {
        return JSON.parse(text.replace(/```json|```/g, '').trim());
      } catch (e) {
        lastErr = 'رد غير مفهوم';
      }
    }
    throw new Error(lastErr || 'مفيش رد');
  }

  function findLocal(name) {
    if (!name) return null;
    const n = String(name).trim();
    return FISH_DATA.find((f) =>
      n.includes(f.ar.split(' / ')[0]) || f.ar.includes(n) ||
      (f.en && n.toLowerCase() === f.en.toLowerCase())
    ) || null;
  }

  function showAIResult(r) {
    const box = $('#aiResult');
    if (!box) return;
    if (!r.name_ar) {
      startWizard('مش قادر أحدد النوع من الصورة دي' + (r.warning ? ' (' + r.warning + ')' : '') + '. جرّب صورة تانية، أو عرفها بالطريقة اليدوية.');
      return;
    }
    const local = findLocal(r.name_ar) || findLocal(r.latin);
    const facts = (r.facts || []).filter(Boolean);
    const other = $('#wizardResult');
    if (other) other.innerHTML = '';
    box.innerHTML = `
      <div class="result-card">
        <h3>${esc(r.name_ar)}</h3>
        <div class="latin">${esc(r.name_en || '')}${r.latin ? ' · ' + esc(r.latin) : ''}</div>
        <dl class="kv">
          ${r.confidence ? `<dt>درجة التأكد</dt><dd>${esc(String(r.confidence))}%</dd>` : ''}
          <dt>الموطن</dt><dd>${esc(r.habitat || (local ? habitatLabel(local.hab) : '—'))}</dd>
          <dt>الموسم</dt><dd>${esc(r.season || (local ? local.season : '—'))}</dd>
          <dt>السعر</dt><dd>${esc(r.price_band || (local ? local.price : '—'))}</dd>
          <dt>الأكل</dt><dd>${esc(r.edible || 'نعم')}</dd>
        </dl>
        ${facts.length ? `<ul class="mini-list">${facts.map((f) => `<li>${esc(f)}</li>`).join('')}</ul>` : ''}
        ${r.warning ? `<div class="note warn" style="margin-top:12px">${esc(r.warning)}</div>` : ''}
        ${local ? `<div class="note" style="margin-top:12px"><b>ملاحظة:</b> الأسعار في القائمة من سوق العبور للجملة، والسعر في التجزئة أعلى.</div>` : ''}
      </div>
      <div class="pick-actions">
        <button class="btn btn-primary" type="button" data-again>صورة تانية</button>
        <button class="btn btn-ghost" type="button" data-manual>عرفها بالطريقة اليدوية</button>
      </div>`;
    goStep('result');
  }

  function habitatLabel(hab) {
    const map = { nile: 'نهر النيل والترع', lake: 'البحيرات', med: 'البحر المتوسط', red: 'البحر الأحمر' };
    return (hab || []).map((h) => map[h] || h).join(' · ');
  }

  /* ---------- الطريقة اليدوية ---------- */
  function startWizard(msg) {
    state.answers = {};
    const note = $('#wizardNote');
    if (note) note.textContent = msg || '';
    renderQuestions();
    goStep('wizard');
  }

  function renderQuestions() {
    const wrap = $('#wizardQuestions');
    if (!wrap) return;
    wrap.innerHTML = FISH_QUESTIONS.map((q) => `
      <div class="q">
        <h3>${esc(q.q)}</h3>
        <div class="opts">
          ${q.opts.map((o) => `<button class="opt" type="button" data-q="${q.id}" data-v="${o.v}" aria-pressed="false">${esc(o.l)}</button>`).join('')}
        </div>
      </div>`).join('');
    updateProgress();
  }

  function updateProgress() {
    const answered = Object.keys(state.answers).length;
    const bar = $('#wizardBar');
    if (bar) bar.style.width = Math.round((answered / FISH_QUESTIONS.length) * 100) + '%';
    const submit = $('#wizardSubmit');
    if (submit) submit.disabled = answered < 2;
  }

  function onWizardClick(btn) {
    const q = btn.dataset.q, v = btn.dataset.v;
    if (state.answers[q] === v) {
      delete state.answers[q];
      btn.setAttribute('aria-pressed', 'false');
    } else {
      state.answers[q] = v;
      $$(`[data-q="${q}"]`).forEach((b) => b.setAttribute('aria-pressed', 'false'));
      btn.setAttribute('aria-pressed', 'true');
    }
    updateProgress();
  }

  function score() {
    const a = state.answers;
    const answered = Object.keys(a).filter((k) => !(k === 'hab' && a[k] === 'any'));
    const out = FISH_DATA.map((f) => {
      let hit = 0, tot = 0;
      answered.forEach((k) => {
        tot++;
        const v = a[k];
        const list = k === 'shape' ? [f.shape] : (f[k] || []);
        if (list.indexOf(v) !== -1) hit++;
      });
      return { f, pct: tot ? Math.round((hit / tot) * 100) : 0, hit };
    }).filter((x) => x.hit > 0);
    out.sort((x, y) => y.pct - x.pct);
    return out.slice(0, 3);
  }

  function showWizardResult() {
    const box = $('#wizardResult');
    const ai = $('#aiResult');
    if (ai) ai.innerHTML = '';
    const best = score();
    if (!best.length) {
      box.innerHTML = `<div class="note warn">مش لاقي تطابق. جرّب تقلل الإجابات أو تختار "مش متأكد" في المكان، أو اكتب الاسم في البحث تحت.</div>`;
    } else {
      box.innerHTML = best.map(({ f, pct }, i) => `
        <div class="result-card">
          <h3>${i === 0 ? 'الأقرب: ' : ''}${esc(f.ar)}</h3>
          <div class="latin">${esc(f.en)}${f.latin ? ' · ' + esc(f.latin) : ''}</div>
          <dl class="kv">
            <dt>درجة التشابه</dt><dd>${pct}%</dd>
            <dt>الموطن</dt><dd>${esc(habitatLabel(f.hab))}</dd>
            <dt>الموسم</dt><dd>${esc(f.season)}</dd>
            <dt>السعر</dt><dd>${esc(f.price)}</dd>
          </dl>
          <ul class="mini-list">${f.facts.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
        </div>`).join('');
    }
    goStep('result');
  }

  /* ---------- البحث بالاسم ---------- */
  function renderList(filter) {
    const box = $('#fishList');
    if (!box) return;
    const q = (filter || '').trim();
    const items = FISH_DATA.filter((f) =>
      !q || f.ar.includes(q) || (f.en || '').toLowerCase().includes(q.toLowerCase()) || (f.latin || '').toLowerCase().includes(q.toLowerCase())
    );
    box.innerHTML = items.length
      ? items.map((f) => `<button class="list-item" type="button" data-name="${esc(f.ar)}"><b>${esc(f.ar)}</b><span>${esc(f.en)} · ${esc(f.season)}</span></button>`).join('')
      : `<p class="muted">مفيش نتيجة بالاسم ده. جرّب اسم تاني زي «بلطي» أو «قاروص».</p>`;
  }

  function showOne(name) {
    const f = FISH_DATA.find((x) => x.ar === name);
    if (!f) return;
    const aiBox = $('#aiResult');
    if (aiBox) aiBox.innerHTML = '';
    $('#wizardResult').innerHTML = `
      <div class="result-card">
        <h3>${esc(f.ar)}</h3>
        <div class="latin">${esc(f.en)}${f.latin ? ' · ' + esc(f.latin) : ''}</div>
        <dl class="kv">
          <dt>الموطن</dt><dd>${esc(habitatLabel(f.hab))}</dd>
          <dt>الموسم</dt><dd>${esc(f.season)}</dd>
          <dt>السعر</dt><dd>${esc(f.price)}</dd>
        </dl>
        <ul class="mini-list">${f.facts.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
      </div>`;
    goStep('result');
  }

  /* ---------- أدوات ---------- */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  /* ---------- الأحداث ---------- */
  document.addEventListener('DOMContentLoaded', () => {
    $$('[data-open-fish]').forEach((b) => b.addEventListener('click', openSheet));
    const close = $('#fishClose');
    if (close) close.addEventListener('click', closeSheet);
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeSheet(); });

    ['#fishCamera', '#fishGallery', '#fishCamera2'].forEach((sel) => {
      const el = $(sel);
      if (el) el.addEventListener('change', (e) => onPick(e.target));
    });

    document.addEventListener('click', (e) => {
      const t = e.target.closest('[data-q]');
      if (t) { onWizardClick(t); return; }
      if (e.target.closest('#wizardSubmit')) { showWizardResult(); return; }
      if (e.target.closest('[data-again]')) { state.photo = null; const p = $('#fishPreview'); if (p) p.hidden = true; goStep('pick'); return; }
      if (e.target.closest('[data-manual]')) { startWizard(''); return; }
      if (e.target.closest('[data-browse]')) { renderList($('#fishSearch') ? $('#fishSearch').value : ''); goStep('browse'); return; }
      const li = e.target.closest('[data-name]');
      if (li) { showOne(li.dataset.name); }
    });

    const search = $('#fishSearch');
    if (search) search.addEventListener('input', () => renderList(search.value));

    if (state.photo === null) renderList('');
  });

  // للاختبار من بره
  window.FishID = { open: openSheet, close: closeSheet, data: FISH_DATA };
})();
