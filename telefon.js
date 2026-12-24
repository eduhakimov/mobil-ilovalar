/* Telefon simulyatori: Android layout XML'ini brauzerda chizadi va tekshiradi.
   <div class="w-xml" data-title data-desc data-bar="Ilova nomi"> ichida:
     script.kod (XML), script.talablar (JSON [{t,x,m}]: x — ifoda, m — nega xato), script.yechim (XML), script.res (JSON {string:{},color:{}})
   Talab ifodasida: v('id') -> {tag,a,el,x,y,w,h} (dp), hammasi('Button'), ildiz, matn.
   Chizilgach 'xml' hodisasi keladi: e.detail = {v, hammasi, toast}. */
(function () {
  'use strict';
  var EN = 360, BOY = 640, NS = 'http://schemas.android.com/apk/res/android', APP = 'http://schemas.android.com/apk/res-auto';
  var esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); };
  var RASM = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="2"/><path d="M4 18l6-5 4 3 3-3 3 3"/></svg>';

  /* --- rang berish --- */
  function xmlRang(s) {
    return s.replace(/(<!--[\s\S]*?(?:-->|$))|(<\/?[\w.:-]+|\/?>|\?>|<\?xml)|([\w:]+)(\s*=\s*)("[^"]*"?|'[^']*'?)|([<&>])/g, function (m, c, t, a, b, q) {
      if (c) return '<span class="xc">' + esc(c) + '</span>';
      if (t) return '<span class="xt">' + esc(t) + '</span>';
      if (a) return '<span class="xa">' + a + '</span>' + b + '<span class="xs">' + esc(q) + '</span>';
      return esc(m);
    });
  }
  var KW = 'abstract|boolean|break|case|catch|class|continue|default|do|double|else|enum|extends|final|finally|float|for|if|implements|import|instanceof|int|interface|long|new|null|package|private|protected|public|return|static|super|switch|this|throw|throws|true|false|try|void|while|val|var|fun|def|async|await|const|function|let|from|export|Widget|override';
  var JR = new RegExp('(\\/\\/[^\\n]*|\\/\\*[\\s\\S]*?\\*\\/|(?:^|\\n)\\s*#[^\\n]*)|("(?:\\\\.|[^"\\\\\\n])*"|\'(?:\\\\.|[^\'\\\\\\n])*\')|(@\\w+)|\\b(' + KW + ')\\b|\\b(\\d[\\d_.]*[fFL]?)\\b|([<&>])', 'g');
  function javaRang(s) {
    return s.replace(JR, function (m, c, q, an, k, n) {
      if (c) return '<span class="xc">' + esc(c) + '</span>';
      if (q) return '<span class="xs">' + esc(q) + '</span>';
      if (an) return '<span class="xt">' + an + '</span>';
      if (k) return '<span class="xk">' + k + '</span>';
      if (n) return '<span class="xn">' + n + '</span>';
      return esc(m);
    });
  }

  /* --- ruxsat etilgan teg va atributlar --- */
  var LAY = { LinearLayout: 1, RelativeLayout: 1, FrameLayout: 1, ScrollView: 1, RadioGroup: 1, 'androidx.constraintlayout.widget.ConstraintLayout': 1, 'androidx.cardview.widget.CardView': 1, 'com.google.android.material.card.MaterialCardView': 1 };
  var VID = { TextView: 1, Button: 1, EditText: 1, CheckBox: 1, RadioButton: 1, Switch: 1, ImageView: 1, View: 1, ProgressBar: 1, SeekBar: 1, ImageButton: 1, Space: 1 };
  var UM = 'id layout_width layout_height layout_margin layout_marginStart layout_marginEnd layout_marginLeft layout_marginRight layout_marginTop layout_marginBottom layout_marginHorizontal layout_marginVertical layout_weight layout_gravity padding paddingStart paddingEnd paddingLeft paddingRight paddingTop paddingBottom paddingHorizontal paddingVertical background backgroundTint visibility enabled alpha elevation minHeight minWidth onClick contentDescription clickable focusable tag rotation gravity orientation weightSum fillViewport checkedButton'.split(' ');
  var MT = 'text textSize textColor textStyle fontFamily hint textColorHint inputType maxLines minLines lines maxLength ellipsize textAllCaps textAlignment lineSpacingExtra letterSpacing checked imeOptions autofillHints ems singleLine src scaleType tint progress max indeterminate textIsSelectable importantForAccessibility labelFor'.split(' ');
  var RL = 'below above toEndOf toStartOf toRightOf toLeftOf alignStart alignEnd alignLeft alignRight alignTop alignBottom alignBaseline alignParentTop alignParentBottom alignParentStart alignParentEnd alignParentLeft alignParentRight centerInParent centerHorizontal centerVertical'.split(' ').map(function (a) { return 'layout_' + a; });
  var BOR = {}; UM.concat(MT, RL).forEach(function (a) { BOR[a] = 1; });
  function yaqin(s, L) {
    function d(a, b) { var p = [], i, j; for (i = 0; i <= a.length; i++) { p[i] = [i]; for (j = 1; j <= b.length; j++) p[i][j] = i ? Math.min(p[i - 1][j] + 1, p[i][j - 1] + 1, p[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)) : j; } return p[a.length][b.length]; }
    var e = null, m = 4; L.forEach(function (x) { var q = d(s.toLowerCase(), x.toLowerCase()); if (q < m) { m = q; e = x; } }); return e;
  }
  function Xato(inglizcha, izoh, qator) { this.en = inglizcha; this.uz = izoh; this.q = qator; }
  function qatorTop(src, s) { var i = src.indexOf(s); return i < 0 ? 0 : src.slice(0, i).split('\n').length; }

  function oqi(src, res) {
    if (!src.trim()) throw new Xato('Premature end of file.', 'Fayl bo‘sh. Ildiz element yozing, masalan LinearLayout.', 1);
    if (/\bandroid:/.test(src) && !/xmlns:android\s*=/.test(src)) throw new Xato('The prefix "android" is not bound.', 'Ildiz elementga xmlns:android="' + NS + '" qatorini qo‘shing.', 1);
    if (/\bapp:/.test(src) && !/xmlns:app\s*=/.test(src)) throw new Xato('The prefix "app" is not bound.', 'Ildiz elementga xmlns:app="' + APP + '" qatorini qo‘shing.', 1);
    var toza = src.replace(/^\s+/, function (b) { bosh = b.split('\n').length - 1; return ''; }), bosh = bosh || 0;
    var d = new DOMParser().parseFromString(toza, 'application/xml'), pe = d.querySelector('parsererror');
    if (pe) {
      var t = pe.textContent, q = +(t.match(/line (\d+)/i) || t.match(/(\d+)/) || [0, 0])[1] + bosh, iz = 'XML yozilishi buzilgan. Shu qator va undan oldingisini tekshiring.';
      if (/mismatch/i.test(t)) { var mm = t.match(/mismatch:\s*([\w.]+).*?and\s+([\w.]+)/i); iz = mm ? '<' + mm[1] + '> ochilgan, lekin </' + mm[2] + '> bilan yopilgan. Har teg o‘z nomi bilan yopiladi.' : 'Ochilgan teg yopilmagan yoki boshqa nom bilan yopilgan.'; }
      else if (/AttValue|quote/i.test(t)) iz = 'Qiymat qo‘shtirnoq ichida bo‘lishi kerak: android:text="Salom".';
      else if (/Premature end|unclosed|end of/i.test(t)) iz = 'Teg yopilmay qolgan. Oxirida /> yoki </Teg> borligini tekshiring.';
      else if (/redefined/i.test(t)) iz = 'Bir atribut ikki marta yozilgan.';
      else if (/Extra content/i.test(t)) iz = 'Ildiz element bitta bo‘ladi. Hammasini bitta layout ichiga oling.';
      else if (/whitespace|attributes construct|Couldn/i.test(t)) iz = 'Atributlar orasida bo‘sh joy yoki tegda > belgisi yetishmayapti.';
      throw new Xato('XML parse error' + (q ? ', line ' + q : ''), iz, q);
    }
    var idlar = {};
    function o(e) {
      var tg = e.tagName, a = {}, ro = [], i, q = qatorTop(src, '<' + tg);
      if (!LAY[tg] && !VID[tg]) {
        var y = yaqin(tg, Object.keys(VID).concat(Object.keys(LAY)));
        if (tg === 'ConstraintLayout' || tg === 'CardView') y = Object.keys(LAY).filter(function (z) { return z.slice(-tg.length) === tg; })[0];
        throw new Xato('ClassNotFoundException: ' + tg, 'Bunday element yo‘q.' + (y ? ' <' + y + '> demoqchimisiz? Katta-kichik harf ham muhim.' : ''), q);
      }
      for (i = 0; i < e.attributes.length; i++) {
        var t = e.attributes[i], n = t.name, k = n.replace(/^(android|app|tools):/, '');
        if (/^xmlns/.test(n) || /^tools:/.test(n)) continue;
        if (n.indexOf(':') < 0 && n !== 'style') throw new Xato('attribute ' + n + ' not found', 'Atribut oldiga android: qo‘shing: android:' + n + '.', qatorTop(src, n + '='));
        if (/^android:/.test(n) && !BOR[k]) { var ya = yaqin(k, Object.keys(BOR)); throw new Xato('error: attribute android:' + k + ' not found.', ya ? 'android:' + ya + ' demoqchimisiz?' : 'Bunday atribut yo‘q.', qatorTop(src, n)); }
        var v = t.value, r = v.match(/^@(string|color|dimen)\/(\w+)$/);
        if (r) { if (!res[r[1]] || res[r[1]][r[2]] == null) throw new Xato('error: resource ' + r[1] + '/' + r[2] + ' not found.', 'Bu nom ' + r[1] + 's.xml faylida yo‘q.', qatorTop(src, v)); v = res[r[1]][r[2]]; }
        if (/^(layout_(width|height|margin\w*)|padding\w*|textSize|elevation|min(Height|Width))$/.test(k) && !/^(match_parent|wrap_content|fill_parent)$/.test(v) && !/^-?\d*\.?\d+(dp|sp|px|dip)$/.test(v))
          throw new Xato("error: '" + v + "' is incompatible with attribute " + k + ' (attr) dimension.', /^\d+$/.test(v) ? 'O‘lchov birligi yo‘q: ' + v + (k === 'textSize' ? 'sp' : 'dp') + ' deb yozing.' : 'Qiymat 16dp ko‘rinishida' + (/width|height/.test(k) ? ', match_parent yoki wrap_content' : '') + ' bo‘ladi.', qatorTop(src, n + '="' + t.value));
        if (/[cC]olor|^background/.test(k) && /^#/.test(v) && !/^#([\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})$/i.test(v)) throw new Xato("error: '" + v + "' is incompatible with attribute " + k + ' (attr) color.', 'Rang #RRGGBB ko‘rinishida: 0–9 va A–F belgilaridan 6 ta.', qatorTop(src, v));
        a[k] = v; if (r) a['@' + k] = t.value;
      }
      ['layout_width', 'layout_height'].forEach(function (z) { if (!a[z]) throw new Xato("<" + tg + "> element is missing the '" + z + "' attribute", 'Har elementda android:layout_width va android:layout_height bo‘lishi shart.', q); });
      if (a.id) { if (!/^@\+?id\/\w+$/.test(a.id)) throw new Xato('error: invalid id ' + a.id, 'id shunday yoziladi: android:id="@+id/tugma".', qatorTop(src, a.id)); a.nom = a.id.replace(/^@\+?id\//, ''); idlar[a.nom] = 1; }
      for (i = 0; i < e.children.length; i++) ro.push(o(e.children[i]));
      if (VID[tg] && ro.length) throw new Xato(tg + ' cannot be cast to ViewGroup', tg + ' ichiga boshqa element qo‘yib bo‘lmaydi. Uni layout bilan o‘rang.', q);
      if ((tg === 'ScrollView') && ro.length > 1) throw new Xato('ScrollView can host only one direct child', 'ScrollView ichida bitta bola bo‘ladi. Hammasini LinearLayout’ga oling.', q);
      return { tag: tg.split('.').pop(), a: a, bola: ro, q: q };
    }
    var il = o(d.documentElement);
    (function t(n) { Object.keys(n.a).forEach(function (k) { if ((RL.indexOf(k) >= 0 || /^layout_constraint.*_to/.test(k)) && /^@/.test(n.a[k])) { var i = n.a[k].replace(/^@\+?id\//, ''); if (!idlar[i]) throw new Xato('error: resource id/' + i + ' not found.', k + ' ko‘rsatgan «' + i + '» id’li element yo‘q.', qatorTop(src, n.a[k])); } }); n.bola.forEach(t); })(il);
    return il;
  }

  /* --- chizish --- */
  function rang(v) {
    if (!v) return null; var t = { white: '#fff', black: '#000', transparent: 'transparent', holo_red_light: '#FF4444', holo_blue_light: '#33B5E5', holo_green_light: '#99CC00', darker_gray: '#AAAAAA' }, m = v.match(/^@android:color\/(\w+)$/);
    if (m) return t[m[1]] || '#888'; if (/^#[\da-f]{8}$/i.test(v)) return '#' + v.slice(3) + v.slice(1, 3); return /^#/.test(v) ? v : null;
  }
  function chiz(ek, il, og, S) {
    var P = function (v) { return parseFloat(v || 0) * (/px$/.test(v || '') ? 1 / 2.625 : 1) * S; }, KN = [], HAM = [];
    function chek(a, asos) { var f = function (q) { return a[asos + q]; }, u = a[asos] || 0, h = f('Horizontal') || u, v = f('Vertical') || u; return [P(f('Top') || v), P(f('End') || f('Right') || h), P(f('Bottom') || v), P(f('Start') || f('Left') || h)]; }
    function gr(g) { g = g || ''; return { x: /center_horizontal|\bcenter\b(?!_)/.test(g) ? 'center' : /end|right/.test(g) ? 'flex-end' : 'flex-start', y: /center_vertical|\bcenter\b(?!_)/.test(g) ? 'center' : /bottom/.test(g) ? 'flex-end' : 'flex-start', bx: /center|end|right|start|left/.test(g), by: /center|top|bottom/.test(g) }; }
    function yarat(n, ota) {
      var a = n.a, T = n.tag, e, s, g = gr(a.gravity), kon = /Layout|ScrollView|RadioGroup|CardView/.test(T), i;
      if (T === 'EditText') { e = document.createElement(/textMultiLine/.test(a.inputType || '') ? 'textarea' : 'input'); if (e.tagName === 'INPUT') e.type = /assword/.test(a.inputType || '') ? 'password' : 'text'; if (/number|phone/.test(a.inputType || '')) e.inputMode = 'numeric'; e.value = a.text || ''; e.placeholder = a.hint || ''; e.setAttribute('aria-label', a.hint || a.nom || 'EditText'); e.autocomplete = 'off'; if (a.maxLength) e.maxLength = +a.maxLength; }
      else if (T === 'Button' || T === 'ImageButton') { e = document.createElement('button'); e.type = 'button'; }
      else e = document.createElement('div');
      e.className = 'av'; s = e.style; n.el = e; HAM.push(n); if (a.nom) e.dataset.id = a.nom;
      var pd = chek(a, 'padding'), mg = chek(a, 'layout_margin'), ts = a.textSize ? P(a.textSize) : 0; n.pd = pd; n.mg = mg;
      s.padding = pd.map(function (z) { return z + 'px'; }).join(' ');
      var r = rang(a.background); if (r) s.background = r; else if (/^@drawable/.test(a.background || '')) { s.background = 'linear-gradient(135deg,#3DDC84,#4285F4)'; s.borderRadius = 14 * S + 'px'; }
      if (a.alpha) s.opacity = a.alpha; if (a.rotation) s.transform = 'rotate(' + parseFloat(a.rotation) + 'deg)';
      if (a.visibility === 'gone') s.display = 'none'; else if (a.visibility === 'invisible') s.visibility = 'hidden';
      if (a.elevation) s.boxShadow = '0 ' + P(a.elevation) / 2 + 'px ' + P(a.elevation) * 1.5 + 'px rgba(0,0,0,.22)';
      if (!kon) {
        s.fontSize = (ts || (T === 'EditText' ? 18 : /Box|Radio|Text|Button|Switch/.test(T) ? 14 : 14) * S) + 'px';
        s.color = rang(a.textColor) || ''; if (/bold/.test(a.textStyle || '')) s.fontWeight = 700; if (/italic/.test(a.textStyle || '')) s.fontStyle = 'italic';
        if (a.textAllCaps === 'true') s.textTransform = 'uppercase';
      }
      if (T === 'TextView') { s.whiteSpace = 'pre-wrap'; s.overflowWrap = 'break-word'; s.display = a.visibility === 'gone' ? 'none' : 'flex'; s.flexDirection = 'column'; s.justifyContent = g.y; s.textAlign = a.textAlignment === 'center' ? 'center' : { center: 'center', 'flex-end': 'right', 'flex-start': 'left' }[g.x]; var sp = document.createElement('span'); sp.textContent = (a.text || '').replace(/\\n/g, '\n'); if (a.maxLines) { sp.style.cssText = 'display:-webkit-box;-webkit-box-orient:vertical;overflow:hidden;-webkit-line-clamp:' + a.maxLines; } e.appendChild(sp); }
      else if (T === 'Button') { e.classList.add('btn2'); e.textContent = a.text || ''; s.minHeight = 48 * S + 'px'; s.minWidth = 88 * S + 'px'; if (!pd.some(Boolean)) s.padding = '0 ' + 24 * S + 'px'; r = rang(a.backgroundTint); if (r) s.background = r; if (a.enabled === 'false') { e.disabled = true; s.opacity = .4; } }
      else if (T === 'EditText') { e.classList.add('inp'); s.minHeight = 45 * S + 'px'; if (!pd.some(Boolean)) s.padding = 8 * S + 'px ' + 4 * S + 'px'; if (g.x === 'center') s.textAlign = 'center'; if (a.background && rang(a.background)) s.borderBottomWidth = 0; }
      else if (/^(CheckBox|RadioButton|Switch)$/.test(T)) {
        e.classList.add('bel'); if (T === 'RadioButton') e.classList.add('rb'); if (T === 'Switch') e.classList.add('sw');
        s.minHeight = 48 * S + 'px'; s.gap = 10 * S + 'px'; var ic = document.createElement('i'), w = T === 'Switch' ? 44 : 20; ic.style.cssText = 'width:' + w * S + 'px;height:' + (T === 'Switch' ? 25 : 20) * S + 'px;font-size:' + 13 * S + 'px;border-radius:' + (T === 'CheckBox' ? 3 * S + 'px' : ''); var tx = document.createElement('span'); tx.textContent = a.text || '';
        if (T === 'Switch') { tx.style.flex = '1'; e.appendChild(tx); e.appendChild(ic); } else { e.appendChild(ic); e.appendChild(tx); }
        var qoy = function (h) { e.classList.toggle('on', h); if (T === 'CheckBox') ic.textContent = h ? '✓' : ''; e.setAttribute('aria-checked', h); }; n.qoy = qoy; e.setAttribute('role', T === 'RadioButton' ? 'radio' : T === 'Switch' ? 'switch' : 'checkbox'); e.tabIndex = 0; qoy(a.checked === 'true');
        var bos = function () { if (T === 'RadioButton') { if (ota && ota.tag === 'RadioGroup') ota.bola.forEach(function (b) { if (b.qoy) b.qoy(b === n); }); else qoy(true); } else qoy(!e.classList.contains('on')); };
        e.addEventListener('click', bos); e.addEventListener('keydown', function (q) { if (q.key === ' ' || q.key === 'Enter') { q.preventDefault(); e.click(); } });
      }
      else if (/^Image/.test(T)) { e.classList.add('img'); e.innerHTML = RASM; e.setAttribute('aria-label', a.contentDescription || 'rasm'); if (a.layout_width === 'wrap_content') s.minWidth = 48 * S + 'px'; if (a.layout_height === 'wrap_content') s.minHeight = 48 * S + 'px'; if (r) s.background = r; if (rang(a.tint)) s.color = rang(a.tint); }
      else if (T === 'ProgressBar' || T === 'SeekBar') { var f = 100 * (+(a.progress || 0)) / (+(a.max || 100)); s.minHeight = 24 * S + 'px'; s.background = 'linear-gradient(90deg,#6750A4 ' + f + '%,#E7E0EC ' + f + '%) center/100% ' + 4 * S + 'px no-repeat'; if (a.layout_width === 'wrap_content') s.minWidth = 120 * S + 'px'; }
      if (kon) {
        if (T === 'CardView' || T === 'MaterialCardView') { s.background = rang(a.cardBackgroundColor) || r || '#fff'; s.borderRadius = P(a.cardCornerRadius || '12dp') + 'px'; s.boxShadow = '0 1px ' + (3 + P(a.cardElevation || '2dp')) + 'px rgba(0,0,0,.28)'; s.overflow = 'hidden'; }
        if (T === 'LinearLayout' || T === 'RadioGroup') { var gz = (a.orientation || (T === 'RadioGroup' ? 'vertical' : 'horizontal')) !== 'vertical'; n.gz = gz; s.display = 'flex'; s.flexDirection = gz ? 'row' : 'column'; s.alignItems = gz ? g.y : g.x; s.justifyContent = gz ? g.x : g.y; }
        else if (T === 'RelativeLayout' || T === 'ConstraintLayout') { s.position = 'relative'; s.overflow = 'hidden'; KN.push(n); }
        else { s.display = 'grid'; s.gridTemplateColumns = 'minmax(0,1fr)'; if (T === 'ScrollView') s.overflowY = 'auto'; }
        if (a.visibility === 'gone') s.display = 'none';
        for (i = 0; i < n.bola.length; i++) e.appendChild(yarat(n.bola[i], n));
      }
      /* o'lcham va joy: ota turiga qarab */
      var W = a.layout_width, H = a.layout_height, lg = gr(a.layout_gravity), ot = ota ? ota.tag : 'ildiz';
      if (ot !== 'RelativeLayout' && ot !== 'ConstraintLayout') s.margin = mg.map(function (z) { return z + 'px'; }).join(' ');
      var m2 = function (v) { return /^(match|fill)_parent$/.test(v); }, tb = 'calc(100% - ' + (mg[1] + mg[3]) + 'px)', tv = 'calc(100% - ' + (mg[0] + mg[2]) + 'px)';
      if (ot === 'RelativeLayout' || ot === 'ConstraintLayout') s.position = 'absolute';
      if (/\d/.test(W)) s.width = P(W) + 'px'; else if (m2(W)) s.width = tb; else { s.width = 'max-content'; s.maxWidth = tb; }
      if (/\d/.test(H)) s.height = P(H) + 'px'; else if (m2(H)) s.height = tv;
      if (ot === 'LinearLayout' || ot === 'RadioGroup') {
        s.flexShrink = 0; var wt = parseFloat(a.layout_weight || 0);
        if (wt) { s.flexGrow = wt; if (ota.gz && P(W) === 0 && /\d/.test(W)) { s.width = '0'; s.flexBasis = '0'; } if (!ota.gz && P(H) === 0 && /\d/.test(H)) { s.height = '0'; s.flexBasis = '0'; } if (m2(ota.gz ? W : H)) s.flexShrink = 1; }
        if (ota.gz ? lg.by : lg.bx) s.alignSelf = ota.gz ? lg.y : lg.x;
      } else if (/Frame|Card|Scroll/.test(ot)) { s.gridArea = '1/1'; s.justifySelf = lg.x.replace('flex-', ''); s.alignSelf = lg.y.replace('flex-', ''); }
      return e;
    }
    ek.innerHTML = ''; ek.appendChild(yarat(il, null));

    /* RelativeLayout va ConstraintLayout: langarlar bo'yicha joylash */
    function joyla(n) {
      var e = n.el, pd = n.pd, kb = {}, k, i, cl = n.tag === 'ConstraintLayout'; n.bola.forEach(function (b) { if (b.a.nom) kb[b.a.nom] = b; });
      function yur(W, H) {
        for (k = 0; k < n.bola.length + 2; k++) n.bola.forEach(function (b) {
          var a = b.a, s = b.el.style, R = function (v) { v = (v || '').replace(/^@\+?id\//, ''); var q = kb[v]; return q ? { l: q.X || 0, t: q.Y || 0, r: (q.X || 0) + q.el.offsetWidth, b: (q.Y || 0) + q.el.offsetHeight } : null; };
          function oq(gz) {
            var L = null, O = null, c = false, bi = .5, m1 = b.mg[gz ? 3 : 0], m2 = b.mg[gz ? 1 : 2], T = gz ? W : H, q, bos = gz ? 'l' : 't', ox = gz ? 'r' : 'b';
            if (cl) {
              var p = gz ? [['Start_toStartOf', 'Left_toLeftOf'], ['Start_toEndOf', 'Left_toRightOf'], ['End_toEndOf', 'Right_toRightOf'], ['End_toStartOf', 'Right_toLeftOf']] : [['Top_toTopOf'], ['Top_toBottomOf'], ['Bottom_toBottomOf'], ['Bottom_toTopOf']];
              var o = p.map(function (z) { for (var y = 0; y < z.length; y++) if (a['layout_constraint' + z[y]]) return a['layout_constraint' + z[y]]; });
              if (o[0]) L = o[0] === 'parent' ? 0 : R(o[0])[bos]; if (o[1]) L = o[1] === 'parent' ? T : R(o[1])[ox]; if (o[2]) O = o[2] === 'parent' ? T : R(o[2])[ox]; if (o[3]) O = o[3] === 'parent' ? 0 : R(o[3])[bos];
              q = a['layout_constraint' + (gz ? 'Horizontal' : 'Vertical') + '_bias']; if (q) bi = +q; b['og' + (gz ? 'x' : 'y')] = L == null && O == null;
            } else {
              var y = function (z) { return a['layout_' + z]; }, h = function (z) { return y(z) === 'true'; };
              if (gz) { if (h('alignParentStart') || h('alignParentLeft')) L = 0; if (h('alignParentEnd') || h('alignParentRight')) O = W; if (q = R(y('toEndOf') || y('toRightOf'))) L = q.r; if (q = R(y('toStartOf') || y('toLeftOf'))) O = q.l; if (q = R(y('alignStart') || y('alignLeft'))) L = q.l; if (q = R(y('alignEnd') || y('alignRight'))) O = q.r; c = h('centerHorizontal') || h('centerInParent'); }
              else { if (h('alignParentTop')) L = 0; if (h('alignParentBottom')) O = H; if (q = R(y('below'))) L = q.b; if (q = R(y('above'))) O = q.t; if (q = R(y('alignTop'))) L = q.t; if (q = R(y('alignBaseline'))) L = q.t + (q.b - q.t - b.el.offsetHeight) / 2; if (q = R(y('alignBottom'))) O = q.b; c = h('centerVertical') || h('centerInParent'); }
              if (c && L == null && O == null) { L = 0; O = T; } else if (L != null && O != null) c = null;
            }
            var D = a[gz ? 'layout_width' : 'layout_height'], nol = /^0(dp|dip|px)?$/.test(D), ol = gz ? 'width' : 'height', of = gz ? 'offsetWidth' : 'offsetHeight';
            if (L != null && O != null && (nol || c === null)) { s[ol] = Math.max(0, O - L - m1 - m2) + 'px'; return L + m1; }
            if (/^(match|fill)_parent$/.test(D)) { s[ol] = Math.max(0, T - m1 - m2 - (!cl && L || 0)) + 'px'; return m1 + (!cl && L || 0); }
            if (!/\d/.test(D) && gz) s.maxWidth = Math.max(0, T - m1 - m2) + 'px';
            var z = b.el[of];
            if (L != null && O != null) return L + m1 + (O - L - m1 - m2 - z) * bi;
            if (O != null) return O - m2 - z;
            return (L || 0) + (cl && L == null ? 0 : m1);
          }
          b.X = oq(true); s.left = pd[3] + b.X + 'px'; b.Y = oq(false); s.top = pd[0] + b.Y + 'px';
        });
      }
      var W = e.clientWidth - pd[1] - pd[3], wr = n.a.layout_height === 'wrap_content', wx = n.a.layout_width === 'wrap_content';
      if (wx) { W = (e.parentNode.clientWidth || EN * S) - pd[1] - pd[3]; }
      yur(W, wr ? 0 : e.clientHeight - pd[0] - pd[2]);
      if (wr || wx) { var mh = 0, mw = 0; n.bola.forEach(function (b) { mh = Math.max(mh, b.Y + b.el.offsetHeight + b.mg[2]); mw = Math.max(mw, b.X + b.el.offsetWidth + b.mg[1]); }); if (wr) e.style.height = mh + pd[0] + pd[2] + 'px'; if (wx) e.style.width = (W = mw) + pd[1] + pd[3] + 'px'; yur(W, wr ? mh : e.clientHeight - pd[0] - pd[2]); }
      if (cl) n.bola.forEach(function (b) { if (b.ogx || b.ogy) og.push([b, b.ogx && b.ogy ? 'constraint yo‘q: element chap yuqori burchakka tushib qoldi' : (b.ogx ? 'gorizontal' : 'vertikal') + ' constraint yo‘q: shu yo‘nalishda 0 nuqtaga tushdi']); });
    }
    KN.slice().reverse().forEach(joyla); og.length = 0; KN.forEach(joyla);
    var eb = ek.getBoundingClientRect();
    HAM.forEach(function (n) { var b = n.el.getBoundingClientRect(); n.x = Math.round((b.left - eb.left) / S); n.y = Math.round((b.top - eb.top) / S); n.w = Math.round(b.width / S); n.h = Math.round(b.height / S); });
    return HAM;
  }

  function telefon(joy, sarl) {
    var t = document.createElement('div'); t.className = 'tel';
    t.innerHTML = '<div class="tel-ek"><div class="tel-hol"><span>9:41</span><span>87%</span></div>' + (sarl ? '<div class="tel-bar"></div>' : '') + '<div class="tel-ich"></div></div>';
    joy.appendChild(t); var ek = t.querySelector('.tel-ek'), ich = t.querySelector('.tel-ich'), bar = t.querySelector('.tel-bar'), S = 1;
    function ol() { S = Math.max(.6, (t.clientWidth - 18) / EN); var h = 28, bh = sarl ? 52 * S : 0; ek.style.height = BOY * S + 'px'; ich.style.height = BOY * S - h - bh + 'px'; if (bar) { bar.style.cssText = 'height:' + bh + 'px;padding:0 ' + 16 * S + 'px;font-size:' + 20 * S + 'px'; bar.textContent = sarl; } return S; }
    ol();
    return { tel: t, ek: ek, ich: ich, olcham: ol, toast: function (m) { var e = ek.querySelector('.toast'); if (e) e.remove(); e = document.createElement('div'); e.className = 'toast'; e.setAttribute('role', 'status'); e.textContent = m; ek.appendChild(e); setTimeout(function () { e.remove(); }, 2400); } };
  }

  function boglash(H) { return { v: function (i) { return H.filter(function (n) { return n.a.nom === i; })[0] || { a: {}, bola: [], yoq: 1 }; }, hammasi: function (t) { return H.filter(function (n) { return n.tag === t; }); } }; }

  function vidjet(w, tartib) {
    var ol = function (c) { var s = w.querySelector('script.' + c); return s ? s.textContent.replace(/^\n+|\s+$/g, '').replace(/&lt;\/script/g, '</script') : ''; };
    var asl = ol('kod'), ye = ol('yechim'), tl = JSON.parse(ol('talablar') || '[]'), res = JSON.parse(ol('res') || '{}'), kalit = 'mbi26:xml:' + location.pathname.split('/').pop() + ':' + (w.id || tartib);
    w.innerHTML = ''; w.classList.add('widget', 'pyw', 'xw');
    w.innerHTML = '<div class="w-head"><span class="w-tag">XML</span> <span class="w-title"></span></div><p class="w-desc"></p><div class="xw-ich"><div><div class="pe-wrap"><div class="pe-gut" aria-hidden="true"></div><div class="pe-box"><pre class="pe-hl" aria-hidden="true"></pre><textarea class="pe-ta" spellcheck="false" autocapitalize="off" autocomplete="off" aria-label="XML kodi"></textarea></div></div><div class="xw-xab" role="status" hidden></div><div class="pe-bar">' + (tl.length ? '<button type="button" class="btn primary xw-tek">Tekshirish</button>' : '') + '<button type="button" class="btn xw-chz">Chegaralar</button>' + (ye ? '<button type="button" class="btn xw-ye">Yechim</button>' : '') + '<button type="button" class="btn xw-asl">Asl holat</button></div><div class="pe-tests"></div></div><div class="xw-tel"></div></div>';
    var $ = function (s) { return w.querySelector(s); }; $('.w-title').textContent = w.dataset.title || ''; $('.w-desc').textContent = w.dataset.desc || ''; if (!w.dataset.desc) $('.w-desc').remove();
    var ta = $('.pe-ta'), hl = $('.pe-hl'), gut = $('.pe-gut'), wr = $('.pe-wrap'), xab = $('.xw-xab'), nt = $('.pe-tests'), T = telefon($('.xw-tel'), w.dataset.bar), H = [], xato = null, chz = false;
    function rangla() { var n = ta.value.split('\n').length; hl.innerHTML = xmlRang(ta.value) + '\n'; gut.innerHTML = Array.apply(0, Array(n)).map(function (_, i) { return '<span>' + (i + 1) + '</span>'; }).join(''); wr.style.height = Math.min(620, Math.max(220, n * parseFloat(getComputedStyle(ta).lineHeight) + 34)) + 'px'; }
    function yangila() {
      rangla(); xato = null; xab.hidden = true; xab.classList.remove('ogoh'); var og = [], S = T.olcham();
      try {
        var il = oqi(ta.value, res); H = chiz(T.ich, il, og, S); var B = boglash(H); if (chz) H.forEach(function (n) { n.el.classList.add('chz'); });
        if (og.length) { xab.hidden = false; xab.classList.add('ogoh'); xab.innerHTML = og.map(function (o) { return esc('Ogohlantirish: ' + o[0].tag + (o[0].a.nom ? ' (' + o[0].a.nom + ')' : '') + ' — ' + o[1]); }).join('<br>'); }
        w.dispatchEvent(new CustomEvent('xml', { detail: { v: B.v, hammasi: B.hammasi, toast: T.toast } }));
      } catch (e) { if (!(e instanceof Xato)) throw e; xato = e; xab.hidden = false; xab.innerHTML = esc((e.q ? e.q + '-qator: ' : '') + e.en) + '<b>' + esc(e.uz) + '</b>'; }
    }
    function qoy(v) { ta.value = v; ta.scrollTop = 0; nt.innerHTML = ''; yangila(); }
    function saqla() { try { localStorage.setItem(kalit, ta.value); } catch (e) { } }
    var to; ta.addEventListener('input', function () { rangla(); clearTimeout(to); to = setTimeout(function () { yangila(); saqla(); }, 350); });
    ta.addEventListener('scroll', function () { hl.scrollTop = ta.scrollTop; hl.scrollLeft = ta.scrollLeft; gut.scrollTop = ta.scrollTop; });
    ta.addEventListener('keydown', function (e) { if (e.key === 'Tab' && !e.shiftKey) { e.preventDefault(); ta.setRangeText('    ', ta.selectionStart, ta.selectionEnd, 'end'); ta.dispatchEvent(new Event('input')); } if (e.key === 'Escape') ta.blur(); });
    $('.xw-chz').addEventListener('click', function () { chz = !chz; this.classList.toggle('on', chz); H.forEach(function (n) { n.el.classList.toggle('chz', chz); }); });
    $('.xw-asl').addEventListener('click', function () { if (ta.value !== asl && !confirm('Kodingiz o‘chib, asl kod qaytariladi. Davom etasizmi?')) return; qoy(asl); try { localStorage.removeItem(kalit); } catch (e) { } });
    if (ye) $('.xw-ye').addEventListener('click', function () { if (!confirm('Avval o‘zingiz urinib ko‘rdingizmi? Yechim kodingiz o‘rniga qo‘yiladi.')) return; qoy(ye); saqla(); });
    w.__tekshir = function () {
      clearTimeout(to); yangila();
      if (xato) { nt.innerHTML = '<div class="pe-tsum no">Avval XML xatosini tuzating.</div>'; return false; }
      var B = boglash(H), ok = 0, h = tl.map(function (q) { var r = false; try { r = !!new Function('v', 'hammasi', 'ildiz', 'matn', 'return (' + q.x + ')')(B.v, B.hammasi, H[0], ta.value); } catch (e) { } ok += r; return '<div class="xw-t ' + (r ? 'ok' : 'no') + '">' + (r ? '✓ ' : '✕ ') + esc(q.t) + (!r && q.m ? '<br><small>' + esc(q.m) + '</small>' : '') + '</div>'; }).join('');
      nt.innerHTML = '<div class="pe-tsum ' + (ok === tl.length ? 'ok' : 'no') + '">' + (ok === tl.length ? 'Hammasi to‘g‘ri: ' : 'Bajarildi: ') + ok + ' / ' + tl.length + '</div>' + h; return ok === tl.length;
    };
    if (tl.length) $('.xw-tek').addEventListener('click', w.__tekshir);
    w.__yechim = function () { ta.value = ye; }; w.__kod = function (v) { qoy(v); };
    var sq = null; try { sq = localStorage.getItem(kalit); } catch (e) { } ta.value = sq || asl; yangila();
    var en = innerWidth, rt; addEventListener('resize', function () { if (innerWidth === en) return; en = innerWidth; clearTimeout(rt); rt = setTimeout(yangila, 200); });
  }

  window.Telefon = { yarat: telefon, oqi: oqi, chiz: chiz, xmlRang: xmlRang, javaRang: javaRang };
  function boshla() {
    document.querySelectorAll('pre.java').forEach(function (p) { p.innerHTML = javaRang(p.textContent); });
    document.querySelectorAll('pre.xml').forEach(function (p) { p.innerHTML = xmlRang(p.textContent); });
    document.querySelectorAll('.w-xml').forEach(vidjet);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boshla); else boshla();
})();
