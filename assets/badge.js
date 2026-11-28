/* Nursing Citizen Developer badge maker.
   Everything runs in this browser. Nothing typed into the form is stored or sent anywhere:
   the only network requests are for this site's own font and logo files. */
(function () {
  'use strict';

  var ROLES = {
    rn: 'Registered Nurse',
    rna: 'Registered Nursing Associate',
    sn: 'Student Nurse',
    tna: 'Trainee Nursing Associate',
    hcsw: 'Healthcare Support Worker',
    edu: 'Nurse Educator',
    lead: 'Nurse Leader'
  };
  var FORMATS = {
    square: { w: 1080, h: 1080, label: 'square post' },
    landscape: { w: 1200, h: 627, label: 'landscape post' },
    banner: { w: 1584, h: 396, label: 'profile banner' }
  };
  var C = {
    navy: '#011B32', navy2: '#072A4A', tint: '#123E66', teal: '#01E4CD', blue: '#01ACFD',
    soft: '#7EF7E8', mist: '#C3D3E1', muted: '#96ACC0', white: '#FFFFFF'
  };
  var TITLE_A = 'Nursing Citizen';
  var TITLE_B = 'Developer';
  var EYEBROW = 'NURSING CITIZEN DEVELOPMENT';
  var TAGLINE = 'Question it · Use it safely · Help build it';
  var SITE = 'badge.nursingcitizendevelopment.com';
  var FONT = "Montserrat, 'Segoe UI', Arial, sans-serif";

  var $ = function (id) { return document.getElementById(id); };
  var form = $('badge-form');
  var preview = $('preview');
  var postText = $('post-text');
  var statusEl = $('status');
  var postEdited = false;
  var fontCss = '';
  var mark = null;
  var currentUrl = null;
  var measureCtx = document.createElement('canvas').getContext('2d');
  var month = new Date().toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });

  /* ---------- helpers ---------- */
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function clean(s) { return String(s || '').replace(/\s+/g, ' ').trim(); }
  function measure(text, weight, size, spacing) {
    measureCtx.font = weight + ' ' + size + 'px ' + FONT;
    return measureCtx.measureText(text).width + (spacing || 0) * text.length;
  }
  // Fit text into maxWidth: shrink from maxSize to minSize, then (if allowed) wrap to two lines,
  // then truncate with an ellipsis as a last resort.
  function fit(text, weight, maxSize, minSize, maxWidth, maxLines) {
    var size;
    for (size = maxSize; size >= minSize; size -= 2) {
      if (measure(text, weight, size) <= maxWidth) return { size: size, lines: [text] };
    }
    var words = text.split(' ');
    if (maxLines > 1 && words.length > 1) {
      for (size = maxSize; size >= minSize; size -= 2) {
        var best = null;
        for (var i = 1; i < words.length; i++) {
          var a = words.slice(0, i).join(' '), b = words.slice(i).join(' ');
          var wide = Math.max(measure(a, weight, size), measure(b, weight, size));
          if (wide <= maxWidth && (!best || wide < best.wide)) best = { wide: wide, lines: [a, b] };
        }
        if (best) return { size: size, lines: best.lines };
      }
    }
    var t = text;
    while (t.length > 1 && measure(t + '…', weight, minSize) > maxWidth) t = t.slice(0, -1);
    return { size: minSize, lines: [t.trim() + '…'] };
  }
  function text(x, y, str, o) {
    return '<text x="' + x + '" y="' + y + '" font-family="' + esc(FONT) + '" font-weight="' + (o.weight || 700) +
      '" font-size="' + o.size + '" fill="' + (o.fill || C.white) + '" text-anchor="' + (o.anchor || 'middle') + '"' +
      (o.spacing ? ' letter-spacing="' + o.spacing + '"' : '') + (o.opacity ? ' opacity="' + o.opacity + '"' : '') +
      '>' + esc(str) + '</text>';
  }
  function pulse(x0, x1, y, amp) {
    var d = 'M' + x0 + ' ' + y, span = x1 - x0;
    [0.28, 0.68].forEach(function (f) {
      var a = x0 + span * f;
      d += ' H' + a.toFixed(1) + ' l10 ' + (-amp * 0.3) + ' l10 ' + (amp * 0.5) + ' l12 ' + (-amp * 1.2) +
        ' l12 ' + (amp * 1.6) + ' l10 ' + (-amp * 0.6);
    });
    return '<path d="' + d + ' H' + x1 + '" fill="none" stroke="' + C.teal + '" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" opacity=".38"/>';
  }
  function seal(cx, cy, r) {
    var s = '<circle cx="' + cx + '" cy="' + cy + '" r="' + (r + 22) + '" fill="none" stroke="' + C.teal +
      '" stroke-width="2" stroke-dasharray="4 10" stroke-linecap="round" opacity=".55"/>' +
      '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="' + C.navy2 + '" stroke="url(#ring)" stroke-width="7"/>';
    if (mark) {
      var w = r * 1.28, h = w / mark.ratio;
      s += '<svg x="' + (cx - w / 2) + '" y="' + (cy - h / 2 - r * 0.02) + '" width="' + w + '" height="' + h +
        '" viewBox="' + mark.viewBox + '">' + mark.body + '</svg>';
    }
    return s;
  }
  // Two-tone title: "Nursing Citizen" in white, "Developer" in the teal-to-blue gradient.
  function titleOneLine(x, y, size, anchor) {
    var wa = measure(TITLE_A + ' ', 800, size), wb = measure(TITLE_B, 800, size);
    var start = anchor === 'end' ? x - wa - wb : anchor === 'middle' ? x - (wa + wb) / 2 : x;
    return gradient('tgrad', start + wa, start + wa + wb) +
      text(start, y, TITLE_A, { size: size, weight: 800, anchor: 'start' }) +
      text(start + wa, y, TITLE_B, { size: size, weight: 800, anchor: 'start', fill: 'url(#tgrad)' });
  }
  function gradient(id, x1, x2) {
    return '<linearGradient id="' + id + '" gradientUnits="userSpaceOnUse" x1="' + x1 + '" y1="0" x2="' + x2 +
      '" y2="0"><stop offset="0" stop-color="' + C.teal + '"/><stop offset="1" stop-color="' + C.blue + '"/></linearGradient>';
  }

  /* ---------- badge layouts ---------- */
  function details() {
    var fd = new FormData(form);
    var roleKey = fd.get('role');
    var role = roleKey === 'other' ? clean(fd.get('roleOther')) : ROLES[roleKey];
    return {
      name: clean(fd.get('name')),
      role: role || '',
      field: clean(fd.get('field')),
      org: clean(fd.get('org')),
      format: fd.get('format') || 'square'
    };
  }
  function roleLine(d) {
    return d.role + (d.field ? ' · ' + d.field : '');
  }

  function layoutSquare(d) {
    var W = 1080, s = '';
    s += '<rect x="28" y="28" width="1024" height="1024" rx="40" fill="none" stroke="' + C.teal + '" stroke-opacity=".35" stroke-width="2"/>';
    s += pulse(70, 1010, 300, 34);
    s += text(W / 2, 112, EYEBROW, { size: 25, weight: 700, fill: C.teal, spacing: 7 });
    s += seal(540, 300, 132);
    s += text(W / 2, 538, TITLE_A, { size: 80, weight: 800 });
    s += gradient('tgrad', 330, 750) + text(W / 2, 632, TITLE_B, { size: 94, weight: 800, fill: 'url(#tgrad)' });
    s += '<line x1="500" y1="676" x2="580" y2="676" stroke="' + C.teal + '" stroke-width="5" stroke-linecap="round"/>';
    var y = 750;
    var n = fit(d.name || 'Your Name', 700, 66, 40, 900, 2);
    n.lines.forEach(function (l, i) {
      s += text(W / 2, y + i * n.size * 1.12, l, { size: n.size, weight: 700, opacity: d.name ? null : '.55' });
    });
    y += (n.lines.length - 1) * n.size * 1.12;
    if (d.role) {
      var r = fit(roleLine(d), 600, 34, 22, 920, 1);
      y += 54; s += text(W / 2, y, r.lines[0], { size: r.size, weight: 600, fill: C.mist });
    }
    if (d.org) {
      var o = fit(d.org, 600, 28, 20, 920, 1);
      y += 46; s += text(W / 2, y, o.lines[0], { size: o.size, weight: 600, fill: C.muted });
    }
    s += text(W / 2, 972, TAGLINE, { size: 26, weight: 700, fill: C.teal });
    s += text(W / 2, 1016, 'Self-declared community badge · ' + month + ' · ' + SITE, { size: 19, weight: 600, fill: C.muted });
    return s;
  }

  function layoutLandscape(d) {
    var X = 470, MAXW = 670, s = '';
    s += '<rect x="22" y="22" width="1156" height="583" rx="32" fill="none" stroke="' + C.teal + '" stroke-opacity=".35" stroke-width="2"/>';
    s += pulse(50, 430, 300, 30);
    s += seal(245, 300, 142);
    s += text(X, 124, EYEBROW, { size: 21, weight: 700, fill: C.teal, spacing: 6, anchor: 'start' });
    s += text(X, 200, TITLE_A, { size: 64, weight: 800, anchor: 'start' });
    s += gradient('tgrad', X, X + 380) + text(X, 276, TITLE_B, { size: 74, weight: 800, fill: 'url(#tgrad)', anchor: 'start' });
    s += '<line x1="' + X + '" y1="312" x2="' + (X + 72) + '" y2="312" stroke="' + C.teal + '" stroke-width="5" stroke-linecap="round"/>';
    var y = 372;
    var n = fit(d.name || 'Your Name', 700, 50, 30, MAXW, 1);
    s += text(X, y, n.lines[0], { size: n.size, weight: 700, anchor: 'start', opacity: d.name ? null : '.55' });
    if (d.role) {
      var r = fit(roleLine(d), 600, 28, 18, MAXW, 1);
      y += 44; s += text(X, y, r.lines[0], { size: r.size, weight: 600, fill: C.mist, anchor: 'start' });
    }
    if (d.org) {
      var o = fit(d.org, 600, 24, 16, MAXW, 1);
      y += 38; s += text(X, y, o.lines[0], { size: o.size, weight: 600, fill: C.muted, anchor: 'start' });
    }
    s += text(X, 540, TAGLINE, { size: 22, weight: 700, fill: C.teal, anchor: 'start' });
    s += text(X, 576, 'Self-declared community badge · ' + month, { size: 16, weight: 600, fill: C.muted, anchor: 'start' });
    s += text(X, 598, SITE, { size: 16, weight: 600, fill: C.muted, anchor: 'start' });
    return s;
  }

  // LinkedIn places the profile photo over the lower left of a banner, so the content sits on the right.
  function layoutBanner(d) {
    var X = 1250, MAXW = 760, s = '';
    s += pulse(40, 440, 112, 26);
    s += seal(1420, 198, 116);
    s += text(X, 88, EYEBROW, { size: 20, weight: 700, fill: C.teal, spacing: 6, anchor: 'end' });
    var t = fit(TITLE_A + ' ' + TITLE_B, 800, 60, 40, MAXW, 1);
    s += titleOneLine(X, 156, t.size, 'end');
    var y = 218;
    var n = fit(d.name || 'Your Name', 700, 42, 24, MAXW, 1);
    s += text(X, y, n.lines[0], { size: n.size, weight: 700, anchor: 'end', opacity: d.name ? null : '.55' });
    var extra = [d.role ? roleLine(d) : '', d.org].filter(Boolean).join(' · ');
    if (extra) {
      var r = fit(extra, 600, 25, 16, MAXW, 1);
      y += 44; s += text(X, y, r.lines[0], { size: r.size, weight: 600, fill: C.mist, anchor: 'end' });
    }
    s += text(X, 330, TAGLINE, { size: 21, weight: 700, fill: C.teal, anchor: 'end' });
    s += text(X, 362, 'Self-declared community badge · ' + month + ' · ' + SITE, { size: 15, weight: 600, fill: C.muted, anchor: 'end' });
    return s;
  }

  function buildSvg(d) {
    var f = FORMATS[d.format];
    var body = d.format === 'banner' ? layoutBanner(d) : d.format === 'landscape' ? layoutLandscape(d) : layoutSquare(d);
    var who = d.name ? ' for ' + d.name : '';
    return '<svg xmlns="http://www.w3.org/2000/svg" width="' + f.w + '" height="' + f.h + '" viewBox="0 0 ' + f.w + ' ' + f.h + '" role="img">' +
      '<title>' + esc('Nursing Citizen Developer badge' + who) + '</title>' +
      '<desc>' + esc([d.name, roleLine(d), d.org, 'Self-declared community badge from Nursing Citizen Development, ' + month + '.'].filter(Boolean).join('. ')) + '</desc>' +
      '<defs>' + (fontCss ? '<style>' + fontCss + '</style>' : '') +
      '<radialGradient id="bg" cx="0.78" cy="0.18" r="0.95"><stop offset="0" stop-color="#0D4473"/><stop offset="0.45" stop-color="#03223E"/><stop offset="0.8" stop-color="' + C.navy + '"/></radialGradient>' +
      '<linearGradient id="ring" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + C.teal + '"/><stop offset="1" stop-color="' + C.blue + '"/></linearGradient>' +
      '<pattern id="dots" width="30" height="30" patternUnits="userSpaceOnUse"><circle cx="3" cy="3" r="1.6" fill="' + C.soft + '" opacity=".16"/></pattern>' +
      '</defs>' +
      '<rect width="100%" height="100%" fill="' + C.navy + '"/><rect width="100%" height="100%" fill="url(#bg)"/><rect width="100%" height="100%" fill="url(#dots)"/>' +
      body + '</svg>';
  }

  /* ---------- render, preview and downloads ---------- */
  var timer = null;
  function schedule() { clearTimeout(timer); timer = setTimeout(render, 90); }
  function render() {
    var d = details();
    var svg = buildSvg(d);
    var url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
    preview.onload = function () { if (currentUrl && currentUrl !== url) URL.revokeObjectURL(currentUrl); currentUrl = url; };
    preview.src = url;
    preview.width = FORMATS[d.format].w;
    preview.height = FORMATS[d.format].h;
    preview.alt = 'Preview: Nursing Citizen Developer badge' + (d.name ? ' for ' + d.name : '') + (d.role ? ', ' + roleLine(d) : '') + (d.org ? ', ' + d.org : '') + '.';
    $('format-label').textContent = FORMATS[d.format].label;
    $('alt-suggest').textContent = 'Nursing Citizen Developer badge for ' + (d.name || 'your name') + '. Self-declared community badge from Nursing Citizen Development.';
    if (!postEdited) postText.value = buildPost(d);
  }

  function article(word) { return /^[aeiou]/i.test(word) ? 'an' : 'a'; }
  function buildPost(d) {
    var who = d.role ? article(d.role) + ' ' + d.role + (d.field ? ' (' + d.field + ')' : '') + (d.org ? ' at ' + d.org : '') : '';
    return [
      "I'm proud to call myself a Nursing Citizen Developer.",
      '',
      'For me, that means understanding the technology in my practice well enough to question it, use it safely and help build it.',
      '',
      (who ? 'As ' + who + ", I'm committed to:" : "I'm committed to:"),
      '• questioning the AI tools I meet in practice',
      '• using AI safely: following local policy and keeping patient information confidential',
      '• helping to build tools that make care better',
      '',
      'Thank you to the Nursing Citizen Development community for the encouragement. If you are a nurse, nursing associate, student or support worker finding your way with AI, you can make your own free badge at https://' + SITE,
      '',
      '(A self-declared community badge, not a qualification.)',
      '',
      '#NursingCitizenDevelopment #NursesShapingSafeAI #DigitalNursing #AIinHealthcare #Nursing'
    ].join('\n');
  }

  function setError(input, errEl, on) {
    errEl.hidden = !on;
    if (input) {
      if (on) input.setAttribute('aria-invalid', 'true'); else input.removeAttribute('aria-invalid');
    }
    return on;
  }
  function validate() {
    var d = details(), first = null;
    if (setError($('name'), $('name-err'), !d.name)) first = first || $('name');
    var otherBad = form.role.value === 'other' && !d.role;
    if (setError($('role-other'), $('role-err'), otherBad)) first = first || $('role-other');
    if (setError($('agree'), $('agree-err'), !$('agree').checked)) first = first || $('agree');
    if (first) { first.focus(); say('Please check the highlighted fields before you download.'); }
    return !first;
  }
  function slug(s) { return (s || 'badge').toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'badge'; }
  function save(blob, name) {
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
  }
  function say(msg) { statusEl.textContent = ''; setTimeout(function () { statusEl.textContent = msg; }, 30); }

  function downloadSvg() {
    if (!validate()) return;
    var d = details();
    save(new Blob([buildSvg(d)], { type: 'image/svg+xml' }), 'nursing-citizen-developer-' + slug(d.name) + '-' + d.format + '.svg');
    say('Your SVG badge has downloaded.');
  }
  function downloadPng() {
    if (!validate()) return;
    var d = details(), f = FORMATS[d.format];
    var url = URL.createObjectURL(new Blob([buildSvg(d)], { type: 'image/svg+xml' }));
    var img = new Image();
    img.onload = function () {
      var canvas = document.createElement('canvas');
      canvas.width = f.w; canvas.height = f.h;
      var ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, f.w, f.h);
      URL.revokeObjectURL(url);
      canvas.toBlob(function (blob) {
        save(blob, 'nursing-citizen-developer-' + slug(d.name) + '-' + d.format + '.png');
        say('Your PNG badge has downloaded.');
      }, 'image/png');
    };
    img.onerror = function () { URL.revokeObjectURL(url); say('Sorry, the PNG could not be made in this browser. Try the SVG download instead.'); };
    img.src = url;
  }
  function copyPost() {
    var done = function () { say('Post text copied. Paste it into LinkedIn.'); };
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(postText.value).then(done, fallback);
    } else fallback();
    function fallback() {
      postText.select();
      try { document.execCommand('copy'); done(); } catch (e) { say('Select the text and copy it with Ctrl+C (or Cmd+C).'); }
    }
  }

  /* ---------- load the site's own font and logo files, then start ---------- */
  function toDataUrl(blob) {
    return new Promise(function (resolve, reject) {
      var r = new FileReader();
      r.onload = function () { resolve(r.result); };
      r.onerror = reject;
      r.readAsDataURL(blob);
    });
  }
  function loadFonts() {
    var files = [[600, 'SemiBold'], [700, 'Bold'], [800, 'ExtraBold']];
    return Promise.all(files.map(function (f) {
      return fetch('assets/fonts/Montserrat-' + f[1] + '.woff2').then(function (r) { return r.blob(); }).then(toDataUrl).then(function (data) {
        return "@font-face{font-family:'Montserrat';font-weight:" + f[0] + ";src:url(" + data.replace(/^data:[^;]*;/, 'data:font/woff2;') + ") format('woff2');}";
      });
    })).then(function (rules) { fontCss = rules.join(''); });
  }
  function loadMark() {
    return fetch('assets/ncd-mark.svg').then(function (r) { return r.text(); }).then(function (t) {
      var doc = new DOMParser().parseFromString(t, 'image/svg+xml');
      var root = doc.documentElement;
      var vb = root.getAttribute('viewBox').split(/[\s,]+/).map(Number);
      var ser = new XMLSerializer(), body = '';
      [].forEach.call(root.childNodes, function (n) { body += ser.serializeToString(n); });
      mark = { viewBox: vb.join(' '), ratio: vb[2] / vb[3], body: body.replace(/ xmlns="[^"]*"/g, '') };
    });
  }
  var pageFonts = document.fonts ? Promise.all(['600', '700', '800'].map(function (w) { return document.fonts.load(w + ' 40px Montserrat'); })) : Promise.resolve();

  function swallow(p) { return p.catch(function () { /* keep going with fallbacks */ }); }
  Promise.all([swallow(loadFonts()), swallow(loadMark()), swallow(pageFonts)]).then(render);

  /* ---------- events ---------- */
  form.addEventListener('input', function (e) {
    if (e.target.id === 'name' && e.target.value.trim()) setError(e.target, $('name-err'), false);
    if (e.target.id === 'role-other' && e.target.value.trim()) setError(e.target, $('role-err'), false);
    schedule();
  });
  form.addEventListener('change', function (e) {
    if (e.target.id === 'role') {
      var other = e.target.value === 'other';
      $('role-other-wrap').hidden = !other;
      $('role-other').required = other;
      if (!other) setError($('role-other'), $('role-err'), false);
    }
    if (e.target.id === 'agree' && e.target.checked) setError(e.target, $('agree-err'), false);
    schedule();
  });
  form.addEventListener('submit', function (e) { e.preventDefault(); downloadPng(); });
  postText.addEventListener('input', function () { postEdited = true; });
  $('dl-png').addEventListener('click', downloadPng);
  $('dl-svg').addEventListener('click', downloadSvg);
  $('copy-post').addEventListener('click', copyPost);
  $('reset-post').addEventListener('click', function () {
    postEdited = false;
    postText.value = buildPost(details());
    say('Post text rewritten from your details.');
  });
})();
