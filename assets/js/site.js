/* ==========================================================================
   ART507 Digital Art — site.js (v2.0)
   · 홈(data-page="home", data-base=".") : 상단 바 노출, 가격 표기(data/site.json),
     작품 라이트박스
   · 매거진(data-page="magazine", data-base="..") : 잡지형 앞지면 + 본문 읽기 (?slug=)
     — 모든 기사·섹션·슬롯·인터뷰는 data/magazine.json 하나에서 읽는다.
   외부 라이브러리 없이 동작한다.
   ========================================================================== */
(function () {
  'use strict';

  var body = document.body;
  var page = body.getAttribute('data-page') || 'home';
  var base = body.getAttribute('data-base') || '.';
  var baseClean = base.replace(/\/+$/, '');

  function resolve(path) {
    if (!path) return '';
    if (/^(https?:)?\/\//.test(path) || path.charAt(0) === '/') return path;
    return baseClean + '/' + path.replace(/^\.?\//, '');
  }

  function escapeHtml(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatDate(iso, sep) {
    if (!iso) return '';
    var parts = String(iso).split('-');
    if (parts.length < 3) return iso;
    return parts[0] + (sep || '.') + parts[1] + (sep || '.') + parts[2];
  }

  function fetchJson(path) {
    return fetch(path, { cache: 'no-cache' }).then(function (res) {
      if (!res.ok) throw new Error('HTTP ' + res.status + ' ' + path);
      return res.json();
    });
  }

  /* ---------------------------------------------------------------------
     상단 바 · 높이 측정
     --------------------------------------------------------------------- */
  var topbar = document.getElementById('topbar');
  var hero = document.getElementById('hero');

  function measureTopbar() {
    if (!topbar) return;
    var h = topbar.offsetHeight;
    if (h > 0) document.documentElement.style.setProperty('--bar-h', h + 'px');
  }

  function updateTopbar() {
    if (!topbar || page !== 'home' || !hero) return;
    var bottom = hero.getBoundingClientRect().bottom;
    var limit = topbar.offsetHeight + 12;
    topbar.classList.toggle('is-visible', bottom <= limit);
  }

  function initTopbar() {
    measureTopbar();
    if (page === 'home' && hero && topbar) {
      updateTopbar();
      window.addEventListener('scroll', updateTopbar, { passive: true });
      window.addEventListener('resize', function () { measureTopbar(); updateTopbar(); });
    } else {
      window.addEventListener('resize', measureTopbar);
    }
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(function () { measureTopbar(); updateTopbar(); });
    }
    window.addEventListener('load', function () { measureTopbar(); updateTopbar(); });
  }

  /* ---------------------------------------------------------------------
     가격 표기 — data/site.json
     pricingMode: "custom"  → pricingLabel (기본: 맞춤 견적 문의)
     pricingMode: "public"  → prices[key] 값이 있으면 그 값을, 없으면 label
     --------------------------------------------------------------------- */
  function initSiteData() {
    var nodes = document.querySelectorAll('[data-price-for]');
    var noteNodes = document.querySelectorAll('[data-pricing-note]');
    var labelNodes = document.querySelectorAll('[data-pricing-label]');
    if (!nodes.length && !noteNodes.length && !labelNodes.length) return;
    fetchJson(resolve('data/site.json')).then(function (site) {
      var mode = site.pricingMode || 'custom';
      var label = site.pricingLabel || '맞춤 견적 문의';
      var prices = site.prices || {};
      Array.prototype.forEach.call(nodes, function (el) {
        var key = el.getAttribute('data-price-for');
        var value = (mode === 'public' && prices[key]) ? String(prices[key]).trim() : '';
        el.textContent = value || label;
      });
      Array.prototype.forEach.call(labelNodes, function (el) { el.textContent = label; });
      if (site.pricingNote) {
        Array.prototype.forEach.call(noteNodes, function (el) { el.textContent = site.pricingNote; });
      }
    }).catch(function () { /* 실패 시 HTML에 적힌 기본 문구 유지 */ });
  }

  /* ---------------------------------------------------------------------
     작품 라이트박스
     --------------------------------------------------------------------- */
  function initLightbox() {
    var dialog = document.getElementById('lightbox');
    if (!dialog || typeof dialog.showModal !== 'function') return;
    var img = dialog.querySelector('.lightbox__img');
    var cap = dialog.querySelector('.lightbox__cap');
    var closeBtn = dialog.querySelector('.lightbox__close');

    Array.prototype.forEach.call(document.querySelectorAll('[data-lightbox]'), function (btn) {
      btn.addEventListener('click', function () {
        img.src = btn.getAttribute('data-lightbox');
        img.alt = btn.getAttribute('data-lightbox-alt') || '';
        cap.innerHTML = btn.getAttribute('data-lightbox-caption') || '';
        dialog.showModal();
      });
    });
    if (closeBtn) closeBtn.addEventListener('click', function () { dialog.close(); });
    dialog.addEventListener('click', function (ev) {
      if (ev.target === dialog) dialog.close();
    });
    dialog.addEventListener('close', function () {
      img.removeAttribute('src');
    });
  }

  /* ---------------------------------------------------------------------
     매거진 — 잡지형 앞지면 · 본문 읽기 (?slug=)
     데이터: data/magazine.json
       { journal, featured, sections[], interview, articles[] }
     --------------------------------------------------------------------- */
  function initMagazine() {
    var frontEl = document.getElementById('magFront');
    var artEl = document.getElementById('magArticle');
    if (!frontEl || !artEl) return;

    var mag = null;
    var articles = [];
    var defaultTitle = document.title;

    function getSlug() {
      var slug = '';
      try {
        var params = new URLSearchParams(window.location.search);
        slug = params.get('slug') || '';
      } catch (err) { slug = ''; }
      if (!slug && window.location.hash) slug = window.location.hash.slice(1);
      if (!slug) return '';
      try { return decodeURIComponent(slug); } catch (err) { return slug; }
    }

    function findArticle(slug) {
      if (!slug) return null;
      for (var i = 0; i < articles.length; i++) {
        if (articles[i].slug === slug) return articles[i];
      }
      return null;
    }

    function applyJournal(j) {
      if (!j) return;
      var t = document.getElementById('mastTitle');
      var s = document.getElementById('mastSub');
      var i = document.getElementById('mastIssue');
      if (t && j.title) t.textContent = j.title;
      if (s && j.subtitle) s.textContent = j.subtitle;
      if (i) i.textContent = [j.issue, j.published].filter(Boolean).join(' · ');
    }

    /* 커버 스토리 ------------------------------------------------ */
    function coverStory(a) {
      var href = '?slug=' + encodeURIComponent(a.slug);
      return '<section class="cover-story" aria-label="커버 스토리">' +
        '<a class="cover-story__link" href="' + href + '">' +
          '<span class="cover-story__flag">COVER STORY</span>' +
          '<span class="cover-story__figure"><img src="' + escapeHtml(resolve(a.cover)) + '" alt="' + escapeHtml(a.coverAlt || '') + '" decoding="async"></span>' +
          '<span class="cover-story__text">' +
            '<span class="cover-story__kicker">' + escapeHtml(a.kicker || '') + '</span>' +
            '<h2 class="cover-story__title">' + escapeHtml(a.title) + '</h2>' +
            '<span class="cover-story__dek">' + escapeHtml(a.dek || '') + '</span>' +
            '<span class="cover-story__meta">' +
              '<time datetime="' + escapeHtml(a.date || '') + '">' + escapeHtml(formatDate(a.date)) + '</time>' +
              (a.readMinutes ? '<span>' + escapeHtml(a.readMinutes) + '분 읽기</span>' : '') +
              '<span class="cover-story__more">읽기 →</span>' +
            '</span>' +
          '</span>' +
        '</a>' +
      '</section>';
    }

    /* 01 CURATION 같은 기사 카드 ---------------------------------- */
    function storyCard(a) {
      var href = '?slug=' + encodeURIComponent(a.slug);
      return '<a class="story" href="' + href + '">' +
          '<span class="story__thumb"><img src="' + escapeHtml(resolve(a.cover)) + '" alt="' + escapeHtml(a.coverAlt || '') + '" loading="lazy" decoding="async"></span>' +
          '<span class="story__meta">' +
            '<span class="story__kicker">' + escapeHtml(a.kicker || '') + '</span>' +
            '<time datetime="' + escapeHtml(a.date || '') + '">' + escapeHtml(formatDate(a.date)) + '</time>' +
            (a.readMinutes ? '<span>' + escapeHtml(a.readMinutes) + '분 읽기</span>' : '') +
          '</span>' +
          '<h3 class="story__title">' + escapeHtml(a.title) + '</h3>' +
          '<p class="story__dek">' + escapeHtml(a.dek || '') + '</p>' +
          '<span class="story__more" aria-hidden="true">읽기 →</span>' +
        '</a>';
    }

    /* [등록 예정] / [큐레이션 예정] / [소식 예정] 빈칸 슬롯 ------------- */
    function slotCard(s) {
      return '<article class="slot">' +
          '<p class="slot__tag">[' + escapeHtml(s.status || '예정') + ']</p>' +
          '<h3 class="slot__title">' + escapeHtml(s.title || '') + '</h3>' +
          '<p class="slot__hint">' + escapeHtml(s.hint || '') + '</p>' +
        '</article>';
    }

    /* 섹션 (01 ~ 04) --------------------------------------------- */
    function sectionHtml(sec, idx) {
      var no = sec.no || ('0' + (idx + 1));
      var titleId = 'magsec-' + escapeHtml(no);
      var body = '';
      if (sec.type === 'stories') {
        var items = (sec.slugs || []).map(findArticle).filter(Boolean);
        body = items.length
          ? '<div class="cards">' + items.map(storyCard).join('') + '</div>'
          : '<p class="mag-msg">이 섹션에 연결된 글이 아직 없습니다.</p>';
      } else {
        var slots = sec.slots || [];
        body = '<div class="cards cards--slots">' + slots.map(slotCard).join('') + '</div>';
      }
      return '<section class="magsec" id="sec-' + escapeHtml(no) + '" aria-labelledby="' + titleId + '">' +
          '<header class="magsec__head">' +
            '<span class="magsec__no" aria-hidden="true">' + escapeHtml(no) + '</span>' +
            '<div class="magsec__titles">' +
              '<p class="magsec__key">' + escapeHtml(sec.key || '') + '</p>' +
              '<h2 class="magsec__title" id="' + titleId + '">' + escapeHtml(sec.title || '') + '</h2>' +
            '</div>' +
            (sec.note ? '<p class="magsec__note">' + escapeHtml(sec.note) + '</p>' : '') +
          '</header>' +
          '<div class="magsec__body">' + body + '</div>' +
        '</section>';
    }

    /* 05 INTERVIEW [빈칸 템플릿] ------------------------------------ */
    function interviewHtml(iv) {
      var no = iv.no || '05';
      var titleId = 'magsec-' + escapeHtml(no);
      var qas = (iv.questions || []).map(function (q) {
        return '<li class="qa">' +
            '<p class="qa__q"><span class="qa__no">' + escapeHtml(q.label || '') + '</span>' + escapeHtml(q.q || '') + '</p>' +
            '<p class="qa__a">' + escapeHtml(q.a || '[답변 예정]') + '</p>' +
          '</li>';
      }).join('');
      return '<section class="magsec magsec--iv" id="sec-' + escapeHtml(no) + '" aria-labelledby="' + titleId + '">' +
          '<header class="magsec__head">' +
            '<span class="magsec__no" aria-hidden="true">' + escapeHtml(no) + '</span>' +
            '<div class="magsec__titles">' +
              '<p class="magsec__key">' + escapeHtml(iv.key || 'INTERVIEW') + '</p>' +
              '<h2 class="magsec__title" id="' + titleId + '">' + escapeHtml(iv.title || '인터뷰') + '</h2>' +
            '</div>' +
            (iv.status ? '<p class="magsec__note"><span class="slot__tag">[' + escapeHtml(iv.status) + ']</span></p>' : '') +
          '</header>' +
          '<div class="iv">' +
            '<aside class="iv__aside">' +
              '<p class="iv__label">INTERVIEWEE</p>' +
              '<p class="iv__who">' + escapeHtml(iv.interviewee || '') + '</p>' +
              (iv.lead ? '<p class="iv__lead">' + escapeHtml(iv.lead) + '</p>' : '') +
            '</aside>' +
            '<ol class="iv__list">' + qas + '</ol>' +
          '</div>' +
        '</section>';
    }

    function renderFront() {
      document.title = defaultTitle;
      body.classList.remove('is-article');
      artEl.hidden = true;
      artEl.innerHTML = '';
      frontEl.hidden = false;
      if (!mag) return;

      var html = '';
      var featured = findArticle(mag.featured) || articles[0];
      if (featured) html += coverStory(featured);
      (mag.sections || []).forEach(function (sec, i) {
        html += sectionHtml(sec, i);
      });
      if (mag.interview) html += interviewHtml(mag.interview);
      frontEl.innerHTML = html;
    }

    /* 본문 읽기 --------------------------------------------------- */
    function renderBody(blocks) {
      return (blocks || []).map(function (b) {
        switch (b.type) {
          case 'lead':
            return '<p class="lead">' + escapeHtml(b.text) + '</p>';
          case 'h2':
            return '<h2>' + escapeHtml(b.text) + '</h2>';
          case 'list':
            return '<ul>' + (b.items || []).map(function (it) {
              return '<li>' + escapeHtml(it) + '</li>';
            }).join('') + '</ul>';
          case 'quote':
            return '<blockquote><p>“' + escapeHtml(b.text) + '”</p>' +
              (b.cite ? '<cite>' + escapeHtml(b.cite) + '</cite>' : '') + '</blockquote>';
          case 'figure':
            return '<figure><img src="' + escapeHtml(resolve(b.src)) + '" alt="' + escapeHtml(b.alt || '') + '" loading="lazy" decoding="async">' +
              (b.caption ? '<figcaption>' + escapeHtml(b.caption) + '</figcaption>' : '') + '</figure>';
          case 'note':
            return '<p class="note">' + escapeHtml(b.text) + '</p>';
          case 'cta':
            return '<p class="cta-row"><a class="btn btn--solid" href="' + escapeHtml(b.href || '#') + '">' + escapeHtml(b.label || '') + '</a></p>';
          case 'p':
          default:
            return '<p>' + escapeHtml(b.text || '') + '</p>';
        }
      }).join('');
    }

    function renderArticle(a) {
      var idx = articles.indexOf(a);
      var newer = idx > 0 ? articles[idx - 1] : null;
      var older = idx < articles.length - 1 ? articles[idx + 1] : null;
      var pager = '';
      if (newer || older) {
        pager = '<nav class="article__pager" aria-label="이전·다음 글">' +
          (newer
            ? '<a class="is-prev" href="?slug=' + encodeURIComponent(newer.slug) + '"><span class="pager__label">Newer · 최신 글</span><span class="pager__title">' + escapeHtml(newer.title) + '</span></a>'
            : '<span></span>') +
          (older
            ? '<a class="is-next" href="?slug=' + encodeURIComponent(older.slug) + '"><span class="pager__label">Older · 이전 글</span><span class="pager__title">' + escapeHtml(older.title) + '</span></a>'
            : '<span></span>') +
          '</nav>';
      }
      var tags = (a.tags && a.tags.length)
        ? '<div class="article__tags">' + a.tags.map(function (t) { return '<span>' + escapeHtml(t) + '</span>'; }).join('') + '</div>'
        : '';
      var vol = (mag && mag.journal && mag.journal.issue) ? mag.journal.issue : 'Vol. 001';

      artEl.innerHTML =
        '<nav class="article__back" aria-label="매거진 목록">' +
          '<a href="./">← MAGAZINE</a>' +
          '<span>' + escapeHtml(vol) + ' · ' + escapeHtml(a.kicker || '') + '</span>' +
        '</nav>' +
        '<header class="article__head">' +
          '<p class="article__meta">' +
            '<time datetime="' + escapeHtml(a.date || '') + '">' + escapeHtml(formatDate(a.date)) + '</time>' +
            '<span>' + escapeHtml(a.author || '') + '</span>' +
            '<span>' + escapeHtml(a.readMinutes ? a.readMinutes + '분 읽기' : '') + '</span>' +
          '</p>' +
          '<h1 class="article__title">' + escapeHtml(a.title) + '</h1>' +
          '<p class="article__dek">' + escapeHtml(a.dek || '') + '</p>' +
        '</header>' +
        (a.cover
          ? '<figure class="article__cover"><img src="' + escapeHtml(resolve(a.cover)) + '" alt="' + escapeHtml(a.coverAlt || '') + '"></figure>'
          : '') +
        '<div class="article__body">' + renderBody(a.body) + '</div>' +
        '<footer class="article__foot">' + tags + pager +
          '<a class="btn" href="./">MAGAZINE 목록으로</a>' +
        '</footer>';

      frontEl.hidden = true;
      artEl.hidden = false;
      body.classList.add('is-article');
      document.title = a.title + ' — ART507 Digital Art Journal';
      var meta = document.querySelector('meta[name="description"]');
      if (meta && a.dek) meta.setAttribute('content', a.dek);
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    }

    function render() {
      var found = findArticle(getSlug());
      if (found) renderArticle(found);
      else renderFront();
    }

    fetchJson(resolve('data/magazine.json')).then(function (data) {
      mag = data || {};
      articles = (Array.isArray(mag.articles) ? mag.articles.slice() : []).sort(function (a, b) {
        return String(b.date || '').localeCompare(String(a.date || ''));
      });
      applyJournal(mag.journal);
      render();
      window.addEventListener('popstate', render);
      window.addEventListener('hashchange', render);
    }).catch(function () {
      frontEl.innerHTML = '<p class="mag-msg">매거진을 불러오지 못했습니다. 잠시 후 새로고침해 주세요.</p>';
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    initTopbar();
    initSiteData();
    initLightbox();
    if (page === 'magazine') initMagazine();
  });
})();
