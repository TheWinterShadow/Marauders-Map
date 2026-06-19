/* PanelModule — side panel (map page) and detail page rendering */
const PanelModule = (function () {

  function stars(rating, max) {
    if (typeof rating !== 'number') return '—';
    return '★'.repeat(rating) + '☆'.repeat(max - rating);
  }

  function seasonPills(seasons) {
    if (!seasons || !seasons.length) return '';
    return seasons.map(function (s) {
      return '<span class="season-pill season-' + s + '">' + s + '</span>';
    }).join('');
  }

  function attrTags(place) {
    const tags = [];
    if (place.dogFriendly)  tags.push('<span class="attr-tag">🐕 Dog-Friendly</span>');
    if (place.driveUpViews) tags.push('<span class="attr-tag">🚗 Drive-Up Views</span>');
    if (place.drivable)     tags.push('<span class="attr-tag">🚙 Drivable Road</span>');
    return tags.join('');
  }

  function photoStrip(photos) {
    if (!photos || !photos.length) return '';
    const imgs = photos.slice(0, 3).map(function (src) {
      return '<img src="' + src + '" alt="" loading="lazy">';
    }).join('');
    return '<div class="panel-photo-strip">' + imgs + '</div>';
  }

  /* ── Side panel (index.html) ──────────────────────────────── */

  function renderPanel(place) {
    const panelBody = document.getElementById('panel-body');
    if (!panelBody) return;

    panelBody.innerHTML =
      '<div class="panel-type-badge type-' + place.type + '">' + place.type + '</div>' +
      '<h2 class="panel-name">' + place.name + '</h2>' +
      '<div class="panel-meta-grid">' +
        '<div class="meta-row"><span class="meta-label">Hike</span><span class="meta-value stars">' + stars(place.hikeRating, 5) + '</span></div>' +
        '<div class="meta-row"><span class="meta-label">Views</span><span class="meta-value stars">' + stars(place.viewRating, 5) + '</span></div>' +
        '<div class="meta-row"><span class="meta-label">Fee</span><span class="meta-value">' + (place.entranceFee || '—') + '</span></div>' +
        '<div class="meta-row"><span class="meta-label">Drive</span><span class="meta-value">' + (place.drivingDistance || '—') + '</span></div>' +
      '</div>' +
      '<div class="panel-attrs">' + attrTags(place) + '</div>' +
      '<div class="panel-seasons"><span class="seasons-label">Best:</span>' + seasonPills(place.bestSeason) + '</div>' +
      photoStrip(place.photos) +
      '<p class="panel-description">' + (place.description || '') + '</p>' +
      '<a class="btn-details" href="place.html?id=' + place.id + '">Full Page →</a>';
  }

  function open(place) {
    App.currentPlaceId = place.id;
    renderPanel(place);
    const panel = document.getElementById('side-panel');
    if (panel) {
      panel.classList.add('panel-open');
      panel.setAttribute('aria-hidden', 'false');
    }
  }

  function close() {
    App.currentPlaceId = null;
    const panel = document.getElementById('side-panel');
    if (panel) {
      panel.classList.remove('panel-open');
      panel.setAttribute('aria-hidden', 'true');
    }
  }

  function initPanelControls() {
    const closeBtn = document.getElementById('panel-close');
    if (closeBtn) {
      closeBtn.addEventListener('click', close);
    }
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') close();
    });
  }

  /* ── Detail page (place.html) ─────────────────────────────── */

  function attrPills(place) {
    const pills = [];
    if (place.dogFriendly)  pills.push('<span class="attr-pill">🐕 Dog-Friendly</span>');
    if (place.driveUpViews) pills.push('<span class="attr-pill">🚗 Drive-Up Views</span>');
    if (place.drivable)     pills.push('<span class="attr-pill">🚙 Drivable Road</span>');
    return pills.join('');
  }

  function galleryHTML(photos, name) {
    if (!photos || !photos.length) return '';
    const imgs = photos.map(function (src, i) {
      return '<img class="gallery-thumb" src="' + src + '" alt="' + name + ' photo ' + (i + 1) + '" data-full="' + src + '" loading="lazy">';
    }).join('');
    return '<section class="detail-gallery">' + imgs + '</section>';
  }

  function openLightbox(src, alt) {
    const lb    = document.getElementById('lightbox');
    const lbImg = document.getElementById('lightbox-img');
    if (!lb || !lbImg) return;
    lbImg.src = src;
    lbImg.alt = alt || '';
    lb.classList.remove('lightbox-closed');

    document.getElementById('lightbox-close').onclick = closeLightbox;
    lb.onclick = function (e) {
      if (e.target === lb || e.target === lbImg) closeLightbox();
    };
  }

  function closeLightbox() {
    const lb = document.getElementById('lightbox');
    if (lb) lb.classList.add('lightbox-closed');
  }

  function renderDetailPage(place) {
    document.title = place.name + ' | Marauder\'s Map';

    const root = document.getElementById('detail-root');
    if (!root) return;

    const heroContent = place.photos && place.photos[0]
      ? '<img class="hero-photo" src="' + place.photos[0] + '" alt="' + place.name + '">'
      : '<div class="hero-placeholder"></div>';

    const websiteLink = place.website
      ? '<a class="btn-external" href="' + place.website + '" target="_blank" rel="noopener noreferrer">Official Website ↗</a>'
      : '';

    const notesBlock = place.notes
      ? '<p class="detail-notes">' + place.notes + '</p>'
      : '';

    root.innerHTML =
      '<div class="detail-hero">' +
        heroContent +
        '<div class="hero-overlay">' +
          '<span class="type-badge type-' + place.type + '">' + place.type + '</span>' +
          '<h1 class="place-name">' + place.name + '</h1>' +
        '</div>' +
      '</div>' +
      '<div class="detail-body">' +
        '<section class="detail-stats">' +
          '<div class="stat-card"><div class="stat-label">Hike</div><div class="stat-value stars">' + stars(place.hikeRating, 5) + '</div></div>' +
          '<div class="stat-card"><div class="stat-label">Views</div><div class="stat-value stars">' + stars(place.viewRating, 5) + '</div></div>' +
          '<div class="stat-card"><div class="stat-label">Fee</div><div class="stat-value">' + (place.entranceFee || '—') + '</div></div>' +
          '<div class="stat-card"><div class="stat-label">Distance</div><div class="stat-value">' + (place.drivingDistance || '—') + '</div></div>' +
        '</section>' +
        '<section class="detail-attrs">' + attrPills(place) + '</section>' +
        '<section class="detail-seasons">' +
          '<span class="section-label">Best Seasons</span>' +
          seasonPills(place.bestSeason) +
        '</section>' +
        '<section class="detail-description">' +
          '<p>' + (place.description || '') + '</p>' +
          notesBlock +
        '</section>' +
        galleryHTML(place.photos, place.name) +
        '<div class="detail-links">' + websiteLink + '</div>' +
      '</div>';

    root.querySelectorAll('.gallery-thumb').forEach(function (img) {
      img.addEventListener('click', function () {
        openLightbox(img.dataset.full, place.name);
      });
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeLightbox();
    });
  }

  function init() {
    initPanelControls();
  }

  return {
    init:             init,
    open:             open,
    close:            close,
    renderDetailPage: renderDetailPage,
  };
})();
