/* FiltersModule — filter state, AND-logic evaluation, marker visibility */
const FiltersModule = (function () {

  function placePassesAttr(place, attr) {
    switch (attr) {
      case 'dogFriendly':  return place.dogFriendly === true;
      case 'driveUpViews': return place.driveUpViews === true;
      case 'isFree':       return typeof place.entranceFee === 'string' &&
                                  place.entranceFee.toLowerCase().trim() === 'free';
      case 'goodHike':     return typeof place.hikeRating === 'number' && place.hikeRating >= 4;
      default:             return true;
    }
  }

  function placeIsVisible(place) {
    if (!App.activeTypes.has(place.type)) return false;
    for (const attr of App.activeAttrs) {
      if (!placePassesAttr(place, attr)) return false;
    }
    return true;
  }

  function applyFilters() {
    App.places.forEach(function (place) {
      MapModule.setMarkerVisible(place.id, placeIsVisible(place));
    });

    // Close panel if the currently displayed place is now filtered out
    if (App.currentPlaceId) {
      const current = App.places.find(function (p) { return p.id === App.currentPlaceId; });
      if (current && !placeIsVisible(current)) {
        PanelModule.close();
      }
    }
  }

  function init() {
    document.querySelectorAll('.type-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const type = btn.dataset.type;
        if (App.activeTypes.has(type)) {
          // Keep at least one type active
          if (App.activeTypes.size > 1) {
            App.activeTypes.delete(type);
            btn.classList.remove('active');
            btn.setAttribute('aria-pressed', 'false');
          }
        } else {
          App.activeTypes.add(type);
          btn.classList.add('active');
          btn.setAttribute('aria-pressed', 'true');
        }
        applyFilters();
      });
    });

    document.querySelectorAll('.attr-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const attr = btn.dataset.attr;
        if (App.activeAttrs.has(attr)) {
          App.activeAttrs.delete(attr);
          btn.classList.remove('active');
          btn.setAttribute('aria-pressed', 'false');
        } else {
          App.activeAttrs.add(attr);
          btn.classList.add('active');
          btn.setAttribute('aria-pressed', 'true');
        }
        applyFilters();
      });
    });
  }

  return { init: init, applyFilters: applyFilters };
})();
