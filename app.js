(function () {
  'use strict';
  var C = window.SORIEN || {};
  var P = C.estGelato || 50;
  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  var fmt = function (n) { return Number(n).toLocaleString('en-US'); };
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 右下角：回到最上方
  var toTop = document.getElementById('toTop');
  if (toTop) {
    var onScroll = function () { toTop.classList.toggle('show', (window.scrollY || window.pageYOffset) > 640); };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    toTop.addEventListener('click', function (e) {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
      if (history.replaceState) history.replaceState(null, '', location.pathname + location.search);
    });
  }

  var form = document.getElementById('pre');
  if (!form) return;
  var est = $('#estimate'), msg = $('#formMsg'), btn = $('#submitBtn');
  var sorbetBox = $('.sorbet-qty', form);

  function num(name) {
    var el = form.elements[name];
    var v = parseInt(String(el.value).replace(/[^\d]/g, ''), 10);
    return isNaN(v) ? 0 : Math.max(0, Math.min(5000, v));
  }
  function wantSorbet() {
    var r = form.querySelector('input[name=wantSorbet]:checked');
    return r ? r.value : '';
  }
  function clean(v) { return String(v || '').trim(); }

  // 杯數快選
  function syncChips() {
    $$('.chips', form).forEach(function (box) {
      var v = String(num(box.getAttribute('data-target')));
      $$('button', box).forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-v') === v); });
    });
  }
  $$('.chips button', form).forEach(function (b) {
    b.addEventListener('click', function () {
      var t = b.parentNode.getAttribute('data-target');
      form.elements[t].value = b.getAttribute('data-v');
      form.elements[t].classList.remove('bad');
      update();
    });
  });
  $$('.stepper button', form).forEach(function (b) {
    b.addEventListener('click', function () {
      var t = b.getAttribute('data-target');
      var v = num(t) + parseInt(b.getAttribute('data-step'), 10);
      form.elements[t].value = Math.max(0, v);
      update();
    });
  });
  form.addEventListener('input', update);
  form.addEventListener('change', function (e) {
    if (e.target.name === 'wantSorbet') sorbetBox.hidden = wantSorbet() !== 'yes';
    update();
  });

  function update() {
    syncChips();
    var g = num('gelato');
    var s = wantSorbet() === 'yes' ? num('sorbet') : 0;
    if (!g && !s) { est.innerHTML = ''; return; }
    var lines = [];
    if (g) lines.push('芒果 Gelato ' + g + ' 杯 × 約 ' + P + ' ＝ 約 NT$ <b>' + fmt(g * P) + '</b>');
    if (s) lines.push('芒果雪酪 ' + s + ' 杯（價格開做時通知）');
    est.innerHTML = lines.join('<br>') +
      '<span class="est-sub">成本價預估，不含運費。實際金額開賣時再跟你確認，現在不用付款。</span>';
  }

  // 用 LINE 預購：打開 Sorien 的 LINE 聊天室並帶入預購格式（表單填了什麼就一起帶過去）
  function lineText() {
    var g = num('gelato'), ws = wantSorbet(), s = ws === 'yes' ? num('sorbet') : 0;
    var ship = (form.querySelector('input[name=ship]:checked') || {}).value || '';
    return [
      '【Sorien 預購】',
      '姓名：' + clean(form.elements.name.value),
      '手機：' + clean(form.elements.phone.value),
      'Gelato 杯數：' + (g || ''),
      '雪酪杯數（想吃再填）：' + (s || ''),
      '收件方式（7-11／宅配／還不確定）：' + ship,
      '想說的話：' + clean(form.elements.note.value)
    ].join('\n');
  }
  function lineHref() {
    return 'https://line.me/R/oaMessage/' + encodeURIComponent(C.lineId || '@688lywnv') + '/?' + encodeURIComponent(lineText());
  }
  // 電腦打不開 LINE 聊天室：電腦版藏按鈕、改顯示 QR
  var isMobile = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && /Macintosh/.test(navigator.userAgent));
  document.documentElement.classList.toggle('is-desk', !isMobile);
  $$('.line-pre').forEach(function (a) {
    a.href = lineHref();
    a.addEventListener('click', function (e) {
      if (!isMobile) {
        e.preventDefault();
        var q = $('.line-desk');
        if (q) q.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
        return;
      }
      a.href = lineHref();
    });
  });

  // 隱私告知連結：打開那一段
  $$('.open-privacy').forEach(function (a) {
    a.addEventListener('click', function () { var d = document.getElementById('privacy'); if (d) d.open = true; });
  });

  // LINE 官方帳號加好友按鈕
  if (C.lineUrl) {
    $$('.line-cta').forEach(function (el) { el.hidden = false; });
    ['lineBtn', 'lineBtn2'].forEach(function (id) { var a = document.getElementById(id); if (a) a.href = C.lineUrl; });
  }

  function fail(text, el) {
    msg.textContent = text;
    if (el) { el.classList.add('bad'); el.focus({ preventScroll: false }); }
    return false;
  }

  function validate(d) {
    $$('.bad', form).forEach(function (el) { el.classList.remove('bad'); });
    msg.textContent = '';
    if (!d.name) return fail('請填姓名。', form.elements.name);
    if (!/^(?:\+?886|0)\d{8,9}$/.test(d.phone)) return fail('手機號碼格式看起來不對，例：0912345678。', form.elements.phone);
    if (d.email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(d.email)) return fail('Email 格式看起來不對。', form.elements.email);
    if (!d.wantSorbet) return fail('請選擇要不要再吃到芒果雪酪。', form.querySelector('input[name=wantSorbet]'));
    if (d.gelato + d.sorbet < (C.minCups || 1)) return fail('請填想要的杯數。', form.elements.gelato);
    if (!d.consent) return fail('請勾選同意個人資料蒐集告知。', form.elements.consent);
    return true;
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var ws = wantSorbet();
    var d = {
      name: clean(form.elements.name.value),
      phone: clean(form.elements.phone.value).replace(/[\s\-()]/g, ''),
      email: clean(form.elements.email.value),
      line: clean(form.elements.line.value),
      gelato: num('gelato'),
      wantSorbet: ws,
      sorbet: ws === 'yes' ? num('sorbet') : 0,
      ship: (form.querySelector('input[name=ship]:checked') || {}).value || '',
      note: clean(form.elements.note.value),
      consent: form.elements.consent.checked,
      website: clean(form.elements.website.value),
      page: location.pathname + location.search,
      v: 2
    };
    if (!validate(d)) return;
    if (!C.endpoint) { fail('登記系統還在準備中，請直接來電 ' + C.phone + ' 或來信 ' + C.email + '。'); return; }

    btn.disabled = true; btn.textContent = '送出中…';
    var ctrl = window.AbortController ? new AbortController() : null;
    var timer = setTimeout(function () { if (ctrl) ctrl.abort(); }, 25000);
    fetch(C.endpoint, { method: 'POST', body: JSON.stringify(d), signal: ctrl ? ctrl.signal : undefined, redirect: 'follow' })
      .then(function (r) { return r.json(); })
      .then(function (res) {
        clearTimeout(timer);
        if (res && res.ok) return showDone(res, d);
        var map = {
          rate: '短時間內送出太多次了，請稍後再試，或直接來電 ' + C.phone + '。',
          phone: '手機號碼格式看起來不對，例：0912345678。',
          email: 'Email 格式看起來不對。',
          qty: '請填想要的杯數。',
          busy: '登記的人有點多，請再按一次送出。'
        };
        fail(map[res && res.error] || ('送出時出了點問題，請再按一次。還是不行的話，直接來電 ' + C.phone + ' 或改用 LINE 預購。'));
      })
      .catch(function () {
        clearTimeout(timer);
        fail('網路好像不太穩，沒有送出去。請再按一次；還是不行的話，直接來電 ' + C.phone + ' 或改用 LINE 預購。');
      })
      .then(function () { btn.disabled = false; btn.textContent = '送出預購登記（不用付款）'; });
  });

  function showDone(res, d) {
    var parts = [];
    if (d.gelato) parts.push('芒果 Gelato ' + d.gelato + ' 杯');
    parts.push(d.wantSorbet === 'yes' ? ('想再吃雪酪' + (d.sorbet ? ' ' + d.sorbet + ' 杯' : '')) : '雪酪這次先不用');
    var g = d.gelato ? '預估約 NT$' + fmt(res.est != null ? res.est : d.gelato * P) + '（成本價，不含運費，開賣時確認）' : '';
    $('#doneNo').textContent = res.no || '';
    $('#doneSummary').textContent = d.name + '：' + parts.join('、') + (g ? '。' + g : '') + (d.ship ? '。收件：' + d.ship : '');
    form.hidden = true;
    $('#done').hidden = false;
    try { localStorage.setItem('sorien_pre_no', res.no || ''); } catch (_) {}
    document.getElementById('form').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  }

  $('#againBtn').addEventListener('click', function () {
    form.reset();
    sorbetBox.hidden = true;
    est.innerHTML = '';
    msg.textContent = '';
    $('#done').hidden = true;
    form.hidden = false;
    syncChips();
    form.elements.name.focus();
  });

  // 這台手機登記過的話，給個提醒
  try {
    var prev = localStorage.getItem('sorien_pre_no');
    if (prev) {
      var p = document.createElement('p');
      p.className = 'small';
      p.textContent = '這支手機登記過了（編號 ' + prev + '）。再送一次的話，以最後一次為準。';
      $('.form-title', form).insertAdjacentElement('afterend', p);
    }
  } catch (_) {}

  update();
})();