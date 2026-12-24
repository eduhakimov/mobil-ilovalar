/* w-studio: dastur oynasi maketida «qayerni bosaman?» mashqi.
   <div class="w-studio" data-title><script type="application/json">[{"o":"oyna sarlavhasi","s":"topshiriq","q":["[Tugma] matn [Tugma]"],"t":"to‘g‘ri tugma","x":"izoh"}]</script></div> */
(function () {
  var css = '.w-studio{margin:18px 0;padding:18px;border-radius:20px;border:1px solid rgba(61,220,132,.28);background:linear-gradient(150deg,rgba(61,220,132,.09),rgba(110,168,255,.07))}.w-studio .st-bosh{display:flex;justify-content:space-between;gap:12px;align-items:center;font-weight:800}.w-studio .st-yol{height:8px;border-radius:8px;background:rgba(130,150,140,.28);margin:12px 0;overflow:hidden}.w-studio .st-yol i{display:block;height:100%;border-radius:8px;background:linear-gradient(90deg,#3DDC84,#6EA8FF);transition:width .3s}.w-studio .st-sav{font-size:1.08rem;font-weight:700;margin:0 0 4px}.w-studio .oyna .qat{flex-wrap:wrap;align-items:center;gap:8px 10px}.w-studio .oyna button{min-height:44px;padding:8px 14px;border-radius:10px;border:1px solid rgba(214,240,226,.3);background:#25262E;color:#ECEAE6;font:600 15px var(--f-body);cursor:pointer;text-align:left}.w-studio .oyna button:hover{border-color:#3DDC84}.w-studio .oyna button.ok{background:linear-gradient(135deg,#3DDC84,#7CF0B0);color:#14100C;border-color:transparent}.w-studio .oyna button.yoq{border-color:#FF7C93;color:#FFB3C0}.w-studio .st-izoh{min-height:3em;margin:12px 0 0}.w-studio .st-tug{display:flex;gap:10px;flex-wrap:wrap;margin-top:12px}@media(max-width:640px){.w-studio{padding:14px}}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  function el(t, k, m) { var e = document.createElement(t); if (k) e.className = k; if (m !== undefined) e.textContent = m; return e; }
  [].forEach.call(document.querySelectorAll('.w-studio'), function (w, n) {
    var Q; try { Q = JSON.parse(w.querySelector('script').textContent); } catch (x) { return; }
    var kalit = 'mbi26:studio:' + location.pathname.split('/').pop() + ':' + n, i = 0, xato = 0;
    try { i = Math.min(+localStorage.getItem(kalit) || 0, Q.length); } catch (x) {}
    var bosh = el('div', 'st-bosh'), son = el('span'), yol = el('div', 'st-yol'), chiziq = el('i'), sav = el('p', 'st-sav'), oy = el('div', 'oyna'), iz = el('div', 'st-izoh'), tug = el('div', 'st-tug');
    bosh.appendChild(el('span', '', w.dataset.title || 'Qayerni bosasiz?')); bosh.appendChild(son); yol.appendChild(chiziq); iz.setAttribute('aria-live', 'polite');
    [bosh, yol, sav, oy, iz, tug].forEach(function (e) { w.appendChild(e); });
    function tugma(m, f) { var b = el('button', 'btn', m); b.type = 'button'; b.addEventListener('click', f); tug.appendChild(b); return b; }
    function saqla() { try { localStorage.setItem(kalit, i); } catch (x) {} }
    function chiz() {
      var q = Q[i]; son.textContent = Math.min(i + 1, Q.length) + ' / ' + Q.length; chiziq.style.width = 100 * i / Q.length + '%'; oy.textContent = ''; tug.textContent = ''; iz.textContent = '';
      if (!q) { sav.textContent = 'Barcha qadam bajarildi.'; oy.hidden = true; iz.textContent = 'Endi xuddi shu yo‘lni haqiqiy dasturda takrorlang.'; tugma('Boshidan', function () { i = 0; saqla(); chiz(); }); return; }
      oy.hidden = false; sav.textContent = q.s; oy.appendChild(el('div', 'och', q.o)); var ic = el('div', 'oic'); oy.appendChild(ic); var bitdi = false; xato = 0;
      q.q.forEach(function (r) {
        var d = el('div', 'qat'); ic.appendChild(d);
        r.split(/(\[[^\]]+\])/).forEach(function (p) {
          if (!p.trim()) return; if (p.charAt(0) !== '[') { d.appendChild(el('span', '', p.trim())); return; }
          var nom = p.slice(1, -1), b = el('button', '', nom); b.type = 'button'; b.dataset.nom = nom; d.appendChild(b);
          b.addEventListener('click', function () {
            if (bitdi) return;
            if (nom === q.t) { bitdi = true; b.className = 'ok'; iz.textContent = 'To‘g‘ri. ' + q.x; i++; saqla(); chiziq.style.width = 100 * i / Q.length + '%'; tugma(i < Q.length ? 'Keyingi qadam' : 'Yakunlash', chiz); }
            else { b.className = 'yoq'; xato++; iz.textContent = '«' + nom + '» emas. ' + (xato > 1 ? 'Kerakli joy: «' + q.t + '».' : 'Topshiriqni yana o‘qib, boshqa joyni bosing.'); }
          });
        });
      });
      if (i) tugma('Oldingi qadam', function () { i--; saqla(); chiz(); });
    }
    chiz();
  });
})();
