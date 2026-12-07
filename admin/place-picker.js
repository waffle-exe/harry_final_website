const clean = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^\p{L}\p{N}]+/gu," ").trim();
const maps = query => "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(query);
export const pickerHTML = `<div class="full" data-picker>
  <label class="f">Map location<input data-query placeholder="City, landmark or Google Maps pin link" autocomplete="off"></label>
  <div class="acts"><button type="button" class="btn" data-find>Find place</button><a class="btn" target="_blank" rel="noopener noreferrer" data-google>Find in Google Maps ↗</a></div>
  <div data-results></div><p class="small" data-status role="status"></p>
  <a class="small" data-preview target="_blank" rel="noopener noreferrer" hidden>Preview selected pin in Google Maps ↗</a>
  <small class="hint">City data: <a href="https://www.geonames.org/" target="_blank" rel="noopener">GeoNames</a> · <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a></small>
</div>`;

export function pinFromLink(text) {
  let url;
  try {url=new URL(text)} catch {return null}
  if(url.protocol!=="https:" || !/^(?:(?:www|maps)\.)?google\.(?:com|co\.in|co\.uk|de|fr|ca|com\.au)$/.test(url.hostname)) return null;
  if (url.pathname.startsWith("/maps/dir/")) return null;
  const parts=decodeURIComponent(url.pathname+url.search);
  const pair=parts.match(/!3d(-?\d+(?:\.\d+)?)!4d(-?\d+(?:\.\d+)?)/)
    || (url.searchParams.get("query")||url.searchParams.get("q")||"").trim().match(/^(-?\d+(?:\.\d+)?),\s*(-?\d+(?:\.\d+)?)$/)
    || parts.match(/\/place\/(-?\d+(?:\.\d+)?),\s*(-?\d+(?:\.\d+)?)(?:\/|$)/);
  if (!pair || Math.abs(+pair[1])>90 || Math.abs(+pair[2])>180) return null;
  const label=parts.match(/\/place\/([^/?!]+)/)?.[1].replaceAll("+"," ");
  return {lat:+pair[1],lng:+pair[2],locationLabel:label && !/^-?\d/.test(label) ? label : "Selected Google Maps pin"};
}

export function createPicker(root, initial={}, hint="") {
  const el=s=>root.querySelector(s);
  const input=el("[data-query]"), status=el("[data-status]"), results=el("[data-results]"), preview=el("[data-preview]");
  let point=Number.isFinite(initial.lat)&&Number.isFinite(initial.lng) ? {lat:initial.lat,lng:initial.lng,...(initial.locationLabel ? {locationLabel:initial.locationLabel} : {})} : null;
  let dirty=false, version=0;
  function updateLinks(){
    el("[data-google]").href=maps(input.value.trim() || hint || "India");
    preview.hidden=!point;
    if(point) preview.href=maps(point.lat+","+point.lng);
  }
  input.value=initial.locationLabel || hint;
  status.textContent=point ? (initial.locationLabel || "Existing pin. Search and select a place to replace it.") : "Search for a city, or paste a link to a selected pin from Google Maps.";
  updateLinks();
  input.oninput=()=>{version++;dirty=true;point=null;results.replaceChildren();status.textContent="";updateLinks()};
  function choose(p){
    point=p;dirty=false;input.value=p.locationLabel;results.replaceChildren();status.textContent="Selected: "+p.locationLabel;updateLinks();
  }
  const search=async()=>{
    const n=++version,q=input.value.trim();results.replaceChildren();dirty=true;point=null;updateLinks();
    if(q.length<2){status.textContent="Enter at least two characters.";return;}
    status.textContent="Finding places…";
    try {
      let options=[];
      if(/^https?:\/\//i.test(q)){
        let url=q;
        if(/^https:\/\/(?:maps\.app\.goo\.gl\/|goo\.gl\/maps\/)/i.test(q)){
          const r=await fetch("/api/maps-link?url="+encodeURIComponent(q));
          if (!r.ok) throw Error();
          url=(await r.json()).url;
        }
        const p=pinFromLink(url);
        if(!p) throw Error();
        options=[p];
      } else {
        const cities=(await import("./cities.js")).default;
        const words=clean(q).split(" "),first=words[0];
        const hits=cities.filter(([name,region,country])=>{
          const city=clean(name);
          return city.includes(first) && words.every(w=>clean([name,region,country].join(" ")).includes(w));
        });
        const score=row=>clean(row[0])===clean(q) ? 0 : clean(row[0])===first ? 1 : clean(row[0]).startsWith(first) ? 2 : 3;
        options=hits.sort((a,b)=>score(a)-score(b)).slice(0,8).map(([name,region,country,lat,lng])=>({lat,lng,locationLabel:[name,region,country].filter(Boolean).join(", ")}));
      }
      if(n!==version) return;
      status.textContent=options.length ? "Select the matching pin." : "No city matched. Find the landmark in Google Maps, select its pin and paste the place link here.";
      for(const p of options){
        const button=document.createElement("button");button.type="button";button.className="btn";button.textContent=p.locationLabel;button.onclick=()=>choose(p);results.append(button);
      }
    } catch {if(n===version) status.textContent="Couldn’t read the place. Open Google Maps, select the actual pin, then paste the full address-bar link.";}
  };
  el("[data-find]").onclick=search;
  input.onkeydown=e=>{if(e.key==="Enter"){e.preventDefault();search()}};
  return {value(required=false){
    if(dirty || (required&&!point)){status.textContent="Find a place and select a result before saving.";input.focus();return undefined;}
    return point;
  }};
}
