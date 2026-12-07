// Expand only Google Maps share redirects. Do not fetch arbitrary hosts or scrape pages.
export default async function resolveLink(req,res) {
  const finish = (status,data) => res.status(status).json(data);
  if (req.method !== "GET") return finish(405,{});
  try {
    let url=new URL(req.query.url);
    const allowed = u => u.protocol === "https:" && !u.port && !u.username && !u.password;
    if (!allowed(url) || !((url.hostname==="maps.app.goo.gl" && /^\/[\w-]+\/?$/.test(url.pathname)) || (url.hostname==="goo.gl" && /^\/maps\/[\w-]+\/?$/.test(url.pathname)))) return finish(400,{});
    for(let i=0;i<4;i++) {
      const response=await fetch(url,{redirect:"manual",signal:AbortSignal.timeout(3500)});
      await response.body?.cancel();
      const next=response.headers.get("location");
      if (!next || response.status<300 || response.status>=400) break;
      url=new URL(next,url);
      if(!allowed(url)) break;
      if (["www.google.com","google.com","maps.google.com","www.google.co.in"].includes(url.hostname)) return finish(200,{url:url.href});
      if (url.hostname!=="maps.app.goo.gl") break;
    }
  } catch { /* Show the expanded-link alternative in the form. */ }
  return finish(422,{});
}
