import L from "leaflet";
import "leaflet/dist/leaflet.css";

let boundaries;
export function createMap(element) {
  const map = L.map(element, {scrollWheelZoom:false, minZoom:2, maxZoom:19}).setView([23,80],5);
  const base = map.createPane("outline");
  base.style.zIndex = "180";
  base.style.pointerEvents = "none";
  let active = true;
  boundaries ||= fetch("/world-map.json").then(r=>{if (!r.ok) throw Error(); return r.json()}).catch(e=>{boundaries=null;throw e});
  boundaries.then(data=>{
    if (active) L.geoJSON(data,{pane:"outline",interactive:false,style:{color:"#65877f",weight:0.7,fillColor:"#315448",fillOpacity:1}}).addTo(map);
  }).catch(()=>{});
  const tiles = L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png",{
    maxZoom:19, attribution:'© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors · Natural Earth'
  }).addTo(map);
  const status = L.control({position:"bottomleft"});
  const label = L.DomUtil.create("span","map-warning");
  status.onAdd = () => label;
  status.addTo(map);
  tiles.on("tileerror",()=>{label.textContent="Street tiles unavailable · overview map";});
  tiles.on("load",()=>{if (!element.querySelector(".leaflet-tile:not(.leaflet-tile-loaded)")) label.textContent="";});
  const observer = new ResizeObserver(()=>map.invalidateSize({pan:false}));
  observer.observe(element);
  map.on("click",()=>map.scrollWheelZoom.enable());
  map.on("mouseout",()=>map.scrollWheelZoom.disable());
  map.on("unload",()=>{active=false;observer.disconnect()});
  return map;
}
