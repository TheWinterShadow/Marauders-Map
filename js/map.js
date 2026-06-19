/* MapModule — Leaflet map setup, markers, popups */
const MapModule = (function () {
  let map;

  const TILE_URL = 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';
  const TILE_ATTRIBUTION =
    '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank">OpenStreetMap</a> contributors';

  const TYPE_COLORS = {
    mountain: '#c0392b',
    park:     '#27ae60',
    river:    '#2980b9',
  };

  function createMarkerIcon(type) {
    const color = TYPE_COLORS[type] || '#888888';
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="36" viewBox="0 0 24 36">
      <path d="M12 0C5.373 0 0 5.373 0 12c0 9 12 24 12 24S24 21 24 12C24 5.373 18.627 0 12 0z"
            fill="${color}" stroke="rgba(255,255,255,0.5)" stroke-width="1"/>
      <circle cx="12" cy="12" r="5" fill="rgba(255,255,255,0.85)"/>
    </svg>`;
    return L.divIcon({
      html: svg,
      className: 'marker-icon marker-' + type,
      iconSize: [24, 36],
      iconAnchor: [12, 36],
      popupAnchor: [0, -38],
    });
  }

  function buildPopupHTML(place) {
    return (
      '<div class="popup-content">' +
        '<div class="popup-type popup-type--' + place.type + '">' + place.type + '</div>' +
        '<strong class="popup-name">' + place.name + '</strong>' +
        '<div class="popup-meta">' + (place.drivingDistance || '') + '</div>' +
        '<button class="popup-details-btn" data-id="' + place.id + '">Details →</button>' +
      '</div>'
    );
  }

  function init(places) {
    map = L.map('map', {
      center: [37.8, -79.5],
      zoom: 7,
      zoomControl: true,
    });

    L.tileLayer(TILE_URL, {
      attribution: TILE_ATTRIBUTION,
      maxZoom: 19,
    }).addTo(map);

    places.forEach(function (place) {
      const marker = L.marker(place.coordinates, {
        icon: createMarkerIcon(place.type),
        title: place.name,
      });

      marker.bindPopup(buildPopupHTML(place), {
        maxWidth: 240,
        className: 'custom-popup',
      });

      marker.on('popupopen', function () {
        const btn = document.querySelector('.popup-details-btn[data-id="' + place.id + '"]');
        if (btn) {
          btn.addEventListener('click', function () {
            marker.closePopup();
            PanelModule.open(place);
          });
        }
      });

      marker.addTo(map);
      App.markers[place.id] = marker;
    });
  }

  function setMarkerVisible(placeId, visible) {
    const marker = App.markers[placeId];
    if (!marker) return;
    if (visible) {
      if (!map.hasLayer(marker)) marker.addTo(map);
    } else {
      if (map.hasLayer(marker)) marker.remove();
    }
  }

  return { init: init, setMarkerVisible: setMarkerVisible };
})();
