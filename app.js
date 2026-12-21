(function () {
  'use strict';
  var C = window.SORIEN || {};
  var tiers = (C.tiers || []).slice().sort(function (a, b) { return b.min - a.min; });
  var form = document.getElementById('pre');
  if (!form) return;
  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  var fmt = function (n) { return Number(n).toLocaleString('en-US'); };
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
  function tierFor(total) {
    for (var i = 0; i < tiers.length; i++) if (total >= tiers[i].min) return tiers[i];
    return null;
  }
  function shipText(total) {
    if (total > 24) return '寄同一個地點：7-11 冷凍取貨免運；宅配免第一箱運費，超過約 24 杯分箱的部分每箱 ' + C.ship.home;
    if (total >= 18) return '寄同一個地點：7-11 冷凍取貨、宅配都免運';
    if (total >= 12) return '寄同一個地點：7-11 冷凍取貨免運（宅配運費 ' + C.ship.home + '）';
    return '運費另計（7-11 冷凍取貨 ' + C.ship.store + '、宅配 ' + C.ship.home + '）';
  }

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
    var total = g + s;
    if (!total) { est.innerHTML = ''; return; }
    if (total < C.minCups) {
      est.innerHTML = '目前 ' + total + ' 杯。早鳥登記 Gelato＋雪酪合計 ' + C.minCups + ' 杯起。';
      return;
    }
    var t = tierFor(total);
    var lines = [];
    if (g) lines.push('Gelato ' + g + ' 杯 × ' + t.gelato + ' ＝ ' + fmt(g * t.gelato));
    if (s) lines.push('雪酪 ' + s + ' 杯 × ' + t.sorbet + ' ＝ ' + fmt(s * t.sorbet));
    var sum = g * t.gelato + s * t.sorbet;
    est.innerHTML = lines.join('<br>') +
      '<br>預估 NT$ <b>' + fmt(sum) + '</b>' +
      '<span class="est-sub">' + shipText(total) + '。實際金額開賣時再跟你確認，現在不用付款。</span>';
  }

  // 隱私告知連結：打開那一段
  $$('.open-privacy').forEach(function (a) {
    a.addEventListener('click', function () { var d = document.getElementById('privacy'); if (d) d.open = true; });
  });

  // LINE 官方帳號（有填網址才出現）
  if (C.lineUrl) {
    $$('.line-cta').forEach(function (el) { el.hidden = false; });
    ['lineBtn', 'lineBtn2'].forEach(function (id) { var a = document.getElementById(id); if (a) a.href = C.lineUrl; });
    $$('.line-link').forEach(function (a) { a.href = C.lineUrl; });
  }

  function fail(text, el) {
    msg.textContent = text;
    if (el) { el.classList.add('bad'); el.focus({ preventScroll: false }); }
    return false;
  }
  function clean(v) { return String(v || '').trim(); }

  function validate(d) {
    $$('.bad', form).forEach(function (el) { el.classList.remove('bad'); });
    msg.textContent = '';
    if (!d.name) return fail('請填姓名。', form.elements.name);
    if (!/^(?:\+?886|0)\d{8,9}$/.test(d.phone)) return fail('手機號碼格式看起來不對，例：0912345678。', form.elements.phone);
    if (d.email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(d.email)) return fail('Email 格式看起來不對。', form.elements.email);
    if (!d.wantSorbet) return fail('請選擇要不要再吃到芒果雪酪。', form.querySelector('input[name=wantSorbet]'));
    if (d.gelato + d.sorbet < C.minCups) return fail('Gelato＋雪酪合計至少 ' + C.minCups + ' 杯。', form.elements.gelato);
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
      v: 1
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
          qty: 'Gelato＋雪酪合計至少 ' + C.minCups + ' 杯。',
          busy: '登記的人有點多，請再按一次送出。'
        };
        fail(map[res && res.error] || ('送出時出了點問題，請再按一次。還是不行的話，直接來電 ' + C.phone + ' 或來信 ' + C.email + '。'));
      })
      .catch(function () {
        clearTimeout(timer);
        fail('網路好像不太穩，沒有送出去。請再按一次；還是不行的話，直接來電 ' + C.phone + ' 或來信 ' + C.email + '。');
      })
      .then(function () { btn.disabled = false; btn.textContent = '送出預購登記（不用付款）'; });
  });

  function showDone(res, d) {
    var parts = [];
    if (d.gelato) parts.push('芒果 Gelato ' + d.gelato + ' 杯');
    parts.push(d.wantSorbet === 'yes' ? ('想再吃雪酪' + (d.sorbet ? ' ' + d.sorbet + ' 杯' : '')) : '雪酪這次先不用');
    var sum = 'est' in res ? '預估 NT$' + fmt(res.est) + '（開賣時確認）' : '';
    $('#doneNo').textContent = res.no || '';
    $('#doneSummary').textContent = d.name + '：' + parts.join('、') + (sum ? '。' + sum : '') + (d.ship ? '。收件：' + d.ship : '');
    form.hidden = true;
    $('#done').hidden = false;
    try { localStorage.setItem('sorien_pre_no', res.no || ''); } catch (_) {}
    document.getElementById('form').scrollIntoView({ behavior: 'smooth', block: 'start' });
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
