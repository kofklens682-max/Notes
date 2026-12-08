'use strict';
/* Wiki: loads, cleans and highlights Wikipedia articles (CC BY-SA 4.0). Global: Wiki */
(function (root) {
  var MAX_WORDS = 1800;
  var MAX_CACHED = 12;
  var LS_PREFIX = 'focus2-wiki:';
  var LS_INDEX = 'focus2-wiki-index';
  var ERR = 'Could not load the page. Check the internet.';
  var mem = {};

  var DROP_SEL = [
    'table', 'figure', 'img', 'style', 'script', 'sup.reference', '.reflist', '.references',
    '.navbox', '.hatnote', '.mw-editsection', '.infobox', '.sidebar', '.thumb', '.gallery',
    '.metadata', '.ambox', '.noprint', '.mw-empty-elt', '.shortdescription', 'sup', 'audio', 'video',
    '.mw-references-wrap', '.reference', '.error', '.portal', '.side-box', 'link', 'meta'
  ].join(',');

  var STOP_HEADINGS = ['see also', 'references', 'external links', 'further reading', 'notes',
    'footnotes', 'sources', 'bibliography', 'citations'];
  var KEEP = { B: 'b', I: 'i', STRONG: 'strong', EM: 'em' };

  function fail() { return new Error(ERR); }

  function esc(s) {
    return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function cleanText(s) {
    return s.replace(/\[\s*(?:\d+|[a-z]|note\s*\d+|citation needed|edit|clarification needed|when\?|who\?)\s*\]/gi, '')
            .replace(/ /g, ' ');
  }

  // Rebuild a node's content keeping only allowed inline tags; links are unwrapped.
  function inline(node) {
    var out = '';
    for (var n = node.firstChild; n; n = n.nextSibling) {
      if (n.nodeType === 3) out += esc(cleanText(n.nodeValue));
      else if (n.nodeType === 1) {
        var tag = n.tagName;
        if (KEEP[tag]) { var inner = inline(n); if (inner.trim()) out += '<' + KEEP[tag] + '>' + inner + '</' + KEEP[tag] + '>'; }
        else if (tag === 'BR') out += ' ';
        else if (tag === 'UL' || tag === 'OL') { /* nested list inside li handled by list() */ }
        else out += inline(n);
      }
    }
    return out;
  }

  function plain(node) { return (node.textContent || '').replace(/\s+/g, ' ').trim(); }

  function list(el) {
    var tag = el.tagName.toLowerCase();
    var items = '';
    for (var c = el.firstElementChild; c; c = c.nextElementSibling) {
      if (c.tagName !== 'LI') continue;
      var txt = inline(c).replace(/\s+/g, ' ').trim();
      var sub = '';
      for (var k = c.firstElementChild; k; k = k.nextElementSibling) {
        if (k.tagName === 'UL' || k.tagName === 'OL') sub += list(k);
      }
      if (txt || sub) items += '<li>' + txt + sub + '</li>';
    }
    return items ? '<' + tag + '>' + items + '</' + tag + '>' : '';
  }

  function countWords(s) {
    var m = s.match(/[A-Za-z0-9À-ɏ]+(?:['’-][A-Za-z0-9À-ɏ]+)*/g);
    return m ? m.length : 0;
  }

  function clean(rawHtml) {
    var doc = new DOMParser().parseFromString(rawHtml, 'text/html');
    var rootEl = doc.querySelector('.mw-parser-output') || doc.body;
    var drops = rootEl.querySelectorAll(DROP_SEL);
    for (var i = 0; i < drops.length; i++) if (drops[i].parentNode) drops[i].parentNode.removeChild(drops[i]);

    var blocks = rootEl.querySelectorAll('p,h2,h3,ul,ol,blockquote');
    var picked = [];
    var stopped = false;
    for (i = 0; i < blocks.length && !stopped; i++) {
      var el = blocks[i];
      // skip blocks nested inside another picked block (e.g. p inside li/blockquote)
      var p = el.parentNode, nested = false;
      while (p && p !== rootEl) {
        if (p.tagName === 'LI' || p.tagName === 'BLOCKQUOTE' || p.tagName === 'UL' || p.tagName === 'OL') { nested = true; break; }
        p = p.parentNode;
      }
      if (nested) continue;
      var t = el.tagName;
      if (t === 'H2') {
        var h = plain(el).replace(/\[.*?\]/g, '').trim().toLowerCase();
        if (STOP_HEADINGS.indexOf(h) !== -1) { stopped = true; break; }
      }
      picked.push(el);
    }

    var parts = [], words = 0;
    for (i = 0; i < picked.length; i++) {
      el = picked[i]; t = el.tagName;
      var html = '', w = 0;
      if (t === 'P') {
        var s = inline(el).replace(/\s+/g, ' ').trim();
        if (!s || !plain(el).replace(/\[.*?\]/g, '').trim()) continue;
        html = '<p>' + s + '</p>'; w = countWords(plain(el));
      } else if (t === 'H2' || t === 'H3') {
        var ht = cleanText(plain(el)).trim();
        if (!ht) continue;
        html = '<' + t.toLowerCase() + '>' + esc(ht) + '</' + t.toLowerCase() + '>'; w = 0;
      } else if (t === 'BLOCKQUOTE') {
        var bq = inline(el).replace(/\s+/g, ' ').trim();
        if (!bq) continue;
        html = '<blockquote>' + bq + '</blockquote>'; w = countWords(plain(el));
      } else {
        html = list(el); if (!html) continue; w = countWords(plain(el));
      }
      if (words >= MAX_WORDS && t !== 'H2' && t !== 'H3') break;
      if (words + w > MAX_WORDS && words > 0 && (t === 'P' || t === 'UL' || t === 'OL' || t === 'BLOCKQUOTE') && words + w - MAX_WORDS > 150) break;
      parts.push({ html: html, w: w, head: t === 'H2' || t === 'H3' });
      words += w;
      if (words >= MAX_WORDS) break;
    }
    // drop trailing headings with no body
    while (parts.length && parts[parts.length - 1].head) parts.pop();
    // recount after trimming
    words = 0;
    var out = '';
    for (i = 0; i < parts.length; i++) { out += parts[i].html; words += parts[i].w; }
    return { html: out, words: words };
  }

  function readLS(page) {
    try { var v = root.localStorage.getItem(LS_PREFIX + page); return v ? JSON.parse(v) : null; } catch (e) { return null; }
  }

  function writeLS(page, data) {
    try {
      var ls = root.localStorage;
      var idx = [];
      try { idx = JSON.parse(ls.getItem(LS_INDEX) || '[]'); } catch (e) { idx = []; }
      idx = idx.filter(function (p) { return p !== page; });
      idx.push(page);
      while (idx.length > MAX_CACHED) { var old = idx.shift(); ls.removeItem(LS_PREFIX + old); }
      try {
        ls.setItem(LS_PREFIX + page, JSON.stringify(data));
      } catch (e) {
        // quota: drop oldest until it fits
        while (idx.length > 1) {
          ls.removeItem(LS_PREFIX + idx.shift());
          try { ls.setItem(LS_PREFIX + page, JSON.stringify(data)); break; } catch (e2) { /* keep trying */ }
        }
      }
      ls.setItem(LS_INDEX, JSON.stringify(idx));
    } catch (e) { /* storage unavailable */ }
  }

  function load(page) {
    page = String(page || '').trim();
    if (!page) return Promise.reject(fail());
    if (mem[page]) return Promise.resolve(mem[page]);
    var cached = readLS(page);
    if (cached && cached.html) { mem[page] = cached; return Promise.resolve(cached); }

    var url = 'https://en.wikipedia.org/w/api.php?action=parse&page=' + encodeURIComponent(page) +
      '&prop=text%7Cdisplaytitle&format=json&formatversion=2&origin=*&redirects=1&disableeditsection=1&disabletoc=1';
    return root.fetch(url).then(function (r) {
      if (!r.ok) throw fail();
      return r.json();
    }).then(function (j) {
      if (!j || j.error || !j.parse || !j.parse.text) throw fail();
      var c = clean(j.parse.text);
      if (!c.html) throw fail();
      var title = String(j.parse.displaytitle || j.parse.title || page).replace(/<[^>]*>/g, '');
      var res = {
        title: title,
        html: c.html,
        url: 'https://en.wikipedia.org/wiki/' + encodeURIComponent(String(j.parse.title || page).replace(/ /g, '_')),
        words: c.words
      };
      mem[page] = res;
      writeLS(page, res);
      return res;
    }).catch(function () { throw fail(); });
  }

  function reEsc(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }

  function mark(html, phrases) {
    var list = (phrases || []).map(function (s) { return String(s || '').trim(); })
      .filter(Boolean).sort(function (a, b) { return b.length - a.length; });
    if (!list.length || !html) return html;
    var re = new RegExp('(^|[^A-Za-z0-9À-ɏ_])(' + list.map(reEsc).join('|') + ')(?![A-Za-z0-9À-ɏ_])', 'gi');
    var doc = new DOMParser().parseFromString('<body>' + html + '</body>', 'text/html');
    var walker = doc.createTreeWalker(doc.body, 4 /* SHOW_TEXT */, null);
    var nodes = [], n;
    while ((n = walker.nextNode())) nodes.push(n);
    nodes.forEach(function (tn) {
      var text = tn.nodeValue;
      re.lastIndex = 0;
      var m, last = 0, frag = null;
      while ((m = re.exec(text))) {
        var start = m.index + m[1].length;
        if (!frag) frag = doc.createDocumentFragment();
        if (start > last) frag.appendChild(doc.createTextNode(text.slice(last, start)));
        var mk = doc.createElement('mark');
        mk.className = 'wk-m';
        mk.textContent = m[2];
        frag.appendChild(mk);
        last = start + m[2].length;
        re.lastIndex = last;
      }
      if (frag) {
        if (last < text.length) frag.appendChild(doc.createTextNode(text.slice(last)));
        tn.parentNode.replaceChild(frag, tn);
      }
    });
    return doc.body.innerHTML;
  }

  function attribution(url) {
    return '<div class="wk-src">Text from Wikipedia, CC BY-SA 4.0 · <a href="' +
      String(url || '').replace(/"/g, '&quot;') + '" target="_blank" rel="noopener">open original</a></div>';
  }

  var css =
    '.wk{font-size:17.5px;line-height:1.6;color:#1C1C1E;word-wrap:break-word;overflow-wrap:anywhere}' +
    '.wk h2{font-size:21px;font-weight:700;line-height:1.3;margin:26px 0 10px}' +
    '.wk h3{font-size:18px;font-weight:700;line-height:1.3;margin:20px 0 8px}' +
    '.wk p{margin:0 0 12px}' +
    '.wk ul,.wk ol{margin:0 0 12px;padding-left:24px}' +
    '.wk li{margin:0 0 6px}' +
    '.wk blockquote{margin:0 0 12px;padding:2px 0 2px 14px;border-left:3px solid #D1D1D6;color:#3A3A3C}' +
    '.wk mark.wk-m{background:rgba(255,204,0,.35);color:inherit;padding:0 2px;border-radius:4px}' +
    '.wk-src{font-size:12.5px;line-height:1.4;color:#8E8E93;margin:16px 0}' +
    '.wk-src a{color:#8E8E93;text-decoration:underline}';

  root.Wiki = { load: load, mark: mark, css: css, attribution: attribution };
})(typeof window !== 'undefined' ? window : globalThis);
