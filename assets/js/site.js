/* ==========================================================================
   ART507 Digital Art — site.js
   · 홈(data-page="home", data-base=".") : 상단 바 노출, 가격 표기(data/site.json),
     최신 매거진 미리보기(data/articles.json), 작품 라이트박스
   · 매거진(data-page="magazine", data-base="..") : 글 목록·본문 읽기 (?slug=)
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
    if (!nodes.length && !noteNodes.length) return;
    fetchJson(resolve('data/site.json')).then(function (site) {
      var mode = site.pricingMode || 'custom';
      var label = site.pricingLabel || '맞춤 견적 문의';
      var prices = site.prices || {};
      Array.prototype.forEach.call(nodes, function (el) {
        var key = el.getAttribute('data-price-for');
        var value = (mode === 'public' && prices[key]) ? String(prices[key]).trim() : '';
        el.textContent = value || label;
      });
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
     홈 — 매거진 최신 글 미리보기
     --------------------------------------------------------------------- */
  function initLatestArticles() {
    var host = document.getElementById('latestArticles');
    if (!host) return;
    var limit = parseInt(host.getAttribute('data-limit') || '3', 10);
    fetchJson(resolve('data/articles.json')).then(function (data) {
      var list = (Array.isArray(data) ? data.slice() : []).sort(function (a, b) {
        return String(b.date || '').localeCompare(String(a.date || ''));
      }).slice(0, limit);
      if (!list.length) return;
      host.innerHTML = list.map(function (a) {
        var href = 'magazine/index.html?slug=' + encodeURIComponent(a.slug);
        return '<article class="post-card">' +
          '<a href="' + href + '">' +
            '<span class="post-card__thumb"><img src="' + escapeHtml(resolve(a.cover)) + '" alt="' + escapeHtml(a.coverAlt || '') + '" loading="lazy" decoding="async"></span>' +
            '<span class="post-card__meta"><span class="post-card__kicker">' + escapeHtml(a.kicker || '') + '</span>' +
              '<time datetime="' + escapeHtml(a.date || '') + '">' + escapeHtml(formatDate(a.date)) + '</time>' +
              '<span>' + escapeHtml(a.readMinutes ? a.readMinutes + '분' : '') + '</span></span>' +
            '<h3 class="post-card__title">' + escapeHtml(a.title) + '</h3>' +
            '<p class="post-card__dek">' + escapeHtml(a.dek || '') + '</p>' +
          '</a>' +
        '</article>';
      }).join('');
    }).catch(function () { /* 기본 안내 문구 유지 */ });
  }

  /* ---------------------------------------------------------------------
     매거진 — 목록 · 본문 읽기 (?slug=)
     --------------------------------------------------------------------- */
  function initMagazine() {
    var listEl = document.getElementById('magList');
    var artEl = document.getElementById('magArticle');
    if (!listEl || !artEl) return;
    var articles = [];
    var defaultTitle = document.title;
    if (getSlugForInit()) body.classList.add('is-article');

    function getSlugForInit() {
      try {
        var sp = new URLSearchParams(window.location.search);
        return sp.get('slug') || (window.location.hash ? window.location.hash.slice(1) : '');
      } catch (err) { return ''; }
    }

    function getSlug() {
      var params = new URLSearchParams(window.location.search);
      var slug = params.get('slug');
      if (!slug && window.location.hash) slug = window.location.hash.slice(1);
      return slug ? decodeURIComponent(slug) : '';
    }

    function renderList() {
      document.title = defaultTitle;
      body.classList.remove('is-article');
      artEl.hidden = true;
      artEl.innerHTML = '';
      listEl.hidden = false;
      if (!articles.length) {
        listEl.innerHTML = '<p class="mag-msg">아직 발행된 글이 없습니다.</p>';
        return;
      }
      listEl.innerHTML = articles.map(function (a, i) {
        var no = ('0' + (i + 1)).slice(-2);
        return '<a class="post" href="?slug=' + encodeURIComponent(a.slug) + '">' +
            '<span class="post__no">' + no + '</span>' +
            '<span class="post__thumb"><img src="' + escapeHtml(resolve(a.cover)) + '" alt="" loading="lazy" decoding="async"></span>' +
            '<span class="post__body">' +
              '<span class="post__meta"><span class="post__kicker">' + escapeHtml(a.kicker || '') + '</span>' +
                '<time datetime="' + escapeHtml(a.date || '') + '">' + escapeHtml(formatDate(a.date)) + '</time>' +
                '<span>' + escapeHtml(a.author || '') + '</span>' +
                '<span>' + escapeHtml(a.readMinutes ? a.readMinutes + '분 읽기' : '') + '</span></span>' +
              '<span class="post__title">' + escapeHtml(a.title) + '</span>' +
              '<span class="post__dek">' + escapeHtml(a.dek || '') + '</span>' +
            '</span>' +
            '<span class="post__arrow" aria-hidden="true">→</span>' +
          '</a>';
      }).join('');
    }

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
      artEl.innerHTML =
        '<nav class="article__back" aria-label="매거진 목록">' +
          '<a href="./">← 매거진 목록</a>' +
          '<span>' + escapeHtml(a.kicker || '') + '</span>' +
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
          '<a class="btn" href="./">매거진 목록으로</a>' +
        '</footer>';
      listEl.hidden = true;
      artEl.hidden = false;
      body.classList.add('is-article');
      document.title = a.title + ' — ART507 Digital Art 매거진';
      var meta = document.querySelector('meta[name="description"]');
      if (meta && a.dek) meta.setAttribute('content', a.dek);
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    }

    function render() {
      var slug = getSlug();
      var found = null;
      for (var i = 0; i < articles.length; i++) {
        if (articles[i].slug === slug) { found = articles[i]; break; }
      }
      if (found) renderArticle(found);
      else renderList();
    }

    fetchJson(resolve('data/articles.json')).then(function (data) {
      articles = (Array.isArray(data) ? data.slice() : []).sort(function (a, b) {
        return String(b.date || '').localeCompare(String(a.date || ''));
      });
      render();
      window.addEventListener('popstate', render);
      window.addEventListener('hashchange', render);
    }).catch(function () {
      listEl.innerHTML = '<p class="mag-msg">글 목록을 불러오지 못했습니다. 잠시 후 새로고침해 주세요.</p>';
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    initTopbar();
    initSiteData();
    initLightbox();
    if (page === 'home') initLatestArticles();
    if (page === 'magazine') initMagazine();
  });
})();
