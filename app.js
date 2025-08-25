// Simple interactive map for GitHub Pages
const state = {
  profiles: null,
  provincesLayer: null,
  hubs: [],
  metric: null,
  minMax: [0, 100]
};

// White to dark-green
function valueToColor(v, vmin, vmax) {
  if (v === null || v === undefined || isNaN(v)) return '#f5f5f5';
  const t = Math.max(0, Math.min(1, (v - vmin) / (vmax - vmin || 1)));
  // interpolate between white (255,255,255) and dark green (11,107,43)
  const r = Math.round(255 + t * (11 - 255));
  const g = Math.round(255 + t * (107 - 255));
  const b = Math.round(255 + t * (43 - 255));
  return `rgb(${r},${g},${b})`;
}

function computeMinMax(metric) {
  const vals = Object.values(state.profiles.provinces).map(p => p[metric]).filter(v => v !== null && !isNaN(v));
  const min = Math.min(...vals);
  const max = Math.max(...vals);
  state.minMax = [min, max];
}

function formatBreakdown(obj, startsWith) {
  const items = Object.entries(obj).filter(([k,v]) => k.startsWith(startsWith));
  if (!items.length) return '<em>Niet beschikbaar</em>';
  return '<ul>' + items.map(([k,v]) => `<li>${k.replace(startsWith, '').trim()}: <strong>${v ?? '—'}%</strong></li>`).join('') + '</ul>';
}

async function init() {
  const map = L.map('map', { zoomControl: true, preferCanvas: true }).setView([52.1, 5.3], 7);

  // Greyscale basemap with no labels (Carto light_nolabels)
  L.tileLayer('https://{s}.basemaps.cartocdn.com/light_nolabels/{z}/{x}/{y}{r}.png', {
    attribution: '&copy; OpenStreetMap contributors &copy; CARTO',
    maxZoom: 18
  }).addTo(map);

  // Load data
  const [profiles, geojson, hubs] = await Promise.all([
    fetch('./data/profiles.json').then(r => r.json()),
    fetch('./data/provinces.geojson').then(r => r.json()),
    fetch('./data/hubs.json').then(r => r.json())
  ]);
  state.profiles = profiles;
  state.metric = profiles.metrics[0];

  // Build metric select
  const select = document.getElementById('metricSelect');
  profiles.metrics.forEach(m => {
    const opt = document.createElement('option');
    opt.value = m; opt.textContent = m;
    select.appendChild(opt);
  });
  select.value = state.metric;
  select.addEventListener('change', () => {
    state.metric = select.value;
    computeMinMax(state.metric);
    styleProvinces();
  });

  // Provinces layer
  state.provincesLayer = L.geoJSON(geojson, {
    style: feature => {
      const name = feature.properties.name || feature.properties.Provincie || feature.properties.province;
      const v = profiles.provinces[name]?.[state.metric] ?? null;
      return {
        color: '#222',
        weight: 2.5,
        opacity: 1.0,
        fillOpacity: 0.9,
        fillColor: valueToColor(v, state.minMax[0], state.minMax[1])
      };
    },
    onEachFeature: (feature, layer) => {
      const name = feature.properties.name || feature.properties.Provincie || feature.properties.province;
      layer.on('click', () => {
        const pdata = profiles.provinces[name] || {};
        const bedrijvigheid = formatBreakdown(pdata, 'Bedrijvigheid - %');
        const rstrat = formatBreakdown(pdata, 'R-strategieën - %');

        const html = `
          <div class="popup">
            <h3 style="margin:0 0 6px 0;">${name}</h3>
            <div><strong>Indicator:</strong> ${state.metric} – <strong>${pdata[state.metric] ?? '—'}%</strong></div>
            <hr/>
            <div><strong>Circulaire bedrijvigheid</strong>${bedrijvigheid}</div>
            <div><strong>Beleidsinstrumenten</strong>: <em>Niet beschikbaar in dataset</em></div>
            <div><strong>R-strategieën</strong>${rstrat}</div>
          </div>`;
        layer.bindPopup(html, { maxWidth: 320 }).openPopup();
      });
    }
  }).addTo(map);

  // Bring thick borders on top of fill
  state.provincesLayer.eachLayer(layer => {
    layer.setStyle({ weight: 3.5 }); // thicker borders to distinguish provinces
  });

  // Center map on layer bounds
  map.fitBounds(state.provincesLayer.getBounds(), { padding: [30,30] });

  // Hubs markers
  hubs.forEach(h => {
    if (h.lat == null || h.lon == null) return;
    // Decide icon by category
    const cat = (h.categorie || '').toLowerCase();
    const isScience = cat.includes('campus') || cat.includes('onderzoeks') || cat.includes('research') || cat.includes('instituut');
    const emoji = isScience ? '🔬' : '⚙️';

    const divIcon = L.divIcon({
      className: 'hub-icon',
      html: `<div style="font-size:22px; line-height:22px">${emoji}</div>`,
      iconSize: [22,22],
      iconAnchor: [11,11]
    });
    const m = L.marker([h.lat, h.lon], { icon: divIcon, riseOnHover: true }).addTo(map);
    const html = `
      <div class="popup">
        <h3 style="margin:0 0 6px 0;">${h.naam ?? ''}</h3>
        <div><strong>Categorie:</strong> ${h.categorie ?? ''}</div>
        <div><strong>Specialisme:</strong> ${h.specialisme ?? ''}</div>
        <div><strong>In hoeverre circulair?</strong> ${h["In hoeverre circulair?"] ?? ''}</div>
        <div><strong>Mogelijkheden circulair:</strong> ${h["Mogelijkheden circulair"] ?? ''}</div>
        <div><strong>Locatie:</strong> ${[h.stad, h.provincie].filter(Boolean).join(', ')}</div>
      </div>`;
    m.bindPopup(html, { maxWidth: 320 });
    state.hubs.push(m);
  });

  // Initial coloring
  computeMinMax(state.metric);
  styleProvinces();

  function styleProvinces() {
    state.provincesLayer.setStyle(feature => {
      const name = feature.properties.name || feature.properties.Provincie || feature.properties.province;
      const v = profiles.provinces[name]?.[state.metric] ?? null;
      return {
        color: '#222',
        weight: 3.5,
        opacity: 1.0,
        fillOpacity: 0.9,
        fillColor: valueToColor(v, state.minMax[0], state.minMax[1])
      };
    });
  }
}

window.addEventListener('DOMContentLoaded', init);
