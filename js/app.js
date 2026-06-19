/* app.js — orchestrator; initializes global state and wires modules */
(function () {
  window.App = {
    places:          [],
    markers:         {},
    activeTypes:     new Set(['mountain', 'park', 'river']),
    activeAttrs:     new Set(),
    currentPlaceId:  null,
  };

  const IS_DETAIL_PAGE = !!document.getElementById('detail-root');

  function getQueryParam(name) {
    return new URLSearchParams(window.location.search).get(name);
  }

  function loadPlaces() {
    return fetch('data/places.json')
      .then(function (res) {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.json();
      })
      .then(function (data) {
        return data.places || [];
      });
  }

  function initMap() {
    return loadPlaces().then(function (places) {
      App.places = places;
      MapModule.init(places);
      FiltersModule.init();
      PanelModule.init();
    });
  }

  function initDetailPage() {
    const id = getQueryParam('id');
    const root = document.getElementById('detail-root');

    if (!id) {
      root.innerHTML = '<div class="error-msg"><p>No place ID specified.</p><a href="index.html">← Back to map</a></div>';
      return Promise.resolve();
    }

    return loadPlaces().then(function (places) {
      App.places = places;
      const place = places.find(function (p) { return p.id === id; });
      if (!place) {
        root.innerHTML = '<div class="error-msg"><p>Place &ldquo;' + id + '&rdquo; not found.</p><a href="index.html">← Back to map</a></div>';
        return;
      }
      PanelModule.renderDetailPage(place);
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    const task = IS_DETAIL_PAGE ? initDetailPage() : initMap();
    task.catch(function (err) {
      console.error('Marauder\'s Map init error:', err);
    });
  });
})();
