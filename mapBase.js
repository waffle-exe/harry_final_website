import L from "leaflet";
import "leaflet/dist/leaflet.css";

// Vector tiles let us choose label languages instead of using text baked into PNGs.
const STYLE_URL = "https://tiles.openfreemap.org/styles/liberty";
const GL_URL = "https://unpkg.com/maplibre-gl@4.7.1/dist/maplibre-gl.js";
const GL_CSS = "https://unpkg.com/maplibre-gl@4.7.1/dist/maplibre-gl.css";
const ADAPTER_URL = "https://unpkg.com/@maplibre/maplibre-gl-leaflet@0.0.22/leaflet-maplibre-gl.js";
const ATTRIBUTION = '<a href="https://openfreemap.org/">OpenFreeMap</a> © <a href="https://openmaptiles.org/">OpenMapTiles</a> · Data from <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';
let boundaries, renderer, englishStyle;

function loadScript(src) {
  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    const timer = setTimeout(() => { script.remove(); reject(new Error("Map renderer timed out")); }, 15000);
    script.src = src;
    script.onload = () => { clearTimeout(timer); resolve(); };
    script.onerror = () => { clearTimeout(timer); script.remove(); reject(new Error("Map renderer unavailable")); };
    document.head.appendChild(script);
  });
}

function loadRenderer() {
  if (!renderer) {
    renderer = (async () => {
      if (!document.querySelector('link[data-english-map-css]')) {
        const link = document.createElement("link");
        link.rel = "stylesheet";
        link.href = GL_CSS;
        link.setAttribute("data-english-map-css", "");
        document.head.appendChild(link);
      }
      // The adapter attaches to the same Leaflet instance used by our markers.
      window.L = L;
      if (!window.maplibregl) await loadScript(GL_URL);
      if (!L.maplibreGL) await loadScript(ADAPTER_URL);
      if (!L.maplibreGL) throw new Error("Map adapter unavailable");
    })().catch(error => { renderer = null; throw error; });
  }
  return renderer;
}

function localizeStyle(style) {
  for (const layer of style.layers || []) {
    const field = layer.layout?.["text-field"];
    if (layer.type !== "symbol" || !field || !/\bname(?:_en|:en|:latin|:nonlatin)?\b/.test(JSON.stringify(field))) continue;
    // OpenMapTiles provides English and Latin-script names. Do not concatenate
    // native non-Latin text; hide the label if neither alternative is available.
    // Street numbers and route shields that use ref rather than name stay intact.
    layer.layout["text-field"] = ["coalesce",
      ["get", "name_en"], ["get", "name:en"], ["get", "name:latin"],
      ["case", ["has", "name:nonlatin"], "", ["get", "name"]], ""
    ];
  }
  return style;
}

function getEnglishStyle() {
  if (!englishStyle) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15000);
    englishStyle = fetch(STYLE_URL, {signal: controller.signal})
      .then(r => { if (!r.ok) throw new Error("Map style unavailable"); return r.json(); })
      .then(localizeStyle)
      .catch(error => { englishStyle = null; throw error; })
      .finally(() => clearTimeout(timer));
  }
  // Each map receives its own copy of the style object.
  return englishStyle.then(style => JSON.parse(JSON.stringify(style)));
}

export function createMap(element) {
  const map = L.map(element, {scrollWheelZoom:false, minZoom:2, maxZoom:19,
    maxBounds:[[-85.051129,-Infinity],[85.051129,Infinity]], maxBoundsViscosity:1}).setView([23,80],5);
  const base = map.createPane("outline");
  base.style.zIndex = "180";
  base.style.pointerEvents = "none";
  let active = true;
  let vectorLayer, readyTimer;
  const status = L.control({position:"bottomleft"});
  const label = L.DomUtil.create("span","map-warning");
  status.onAdd = () => label;
  status.addTo(map);
  label.textContent = "Loading English map…";
  map.attributionControl.addAttribution("Natural Earth");
  boundaries ||= fetch("/world-map.json").then(r=>{if (!r.ok) throw Error(); return r.json()}).catch(e=>{boundaries=null;throw e});
  boundaries.then(data=>{
    if (active) L.geoJSON(data,{pane:"outline",interactive:false,style:{color:"#65877f",weight:0.7,fillColor:"#315448",fillOpacity:1}}).addTo(map);
  }).catch(()=>{});

  function showOverview() {
    if (!active) return;
    clearTimeout(readyTimer);
    if (vectorLayer && map.hasLayer(vectorLayer)) {
      // A renderer can fail before its internal map is constructed.
      try { map.removeLayer(vectorLayer); } catch (_) { /* overview remains visible */ }
    }
    label.textContent = "English street map unavailable · overview map";
  }

  Promise.all([loadRenderer(), getEnglishStyle()]).then(([, style]) => {
    if (!active) return;
    vectorLayer = L.maplibreGL({style, attribution: ATTRIBUTION, interactive:false, attributionControl:false});
    vectorLayer.addTo(map);
    const gl = vectorLayer.getMaplibreMap();
    readyTimer = setTimeout(showOverview, 20000);
    const ready = () => {
      if (!active || !map.hasLayer(vectorLayer)) return;
      clearTimeout(readyTimer);
      label.textContent = "";
    };
    gl.once("load", ready);
    if (gl.loaded()) ready();
    gl.on("error", () => { if (active && map.hasLayer(vectorLayer)) label.textContent = "Some map details may be unavailable"; });
    gl.on("idle", () => { if (active && map.hasLayer(vectorLayer) && gl.areTilesLoaded()) ready(); });
  }).catch(showOverview);

  const observer = new ResizeObserver(()=>map.invalidateSize({pan:false}));
  observer.observe(element);
  map.on("click",()=>map.scrollWheelZoom.enable());
  map.on("mouseout",()=>map.scrollWheelZoom.disable());
  map.on("unload",()=>{active=false;clearTimeout(readyTimer);observer.disconnect()});
  return map;
}
