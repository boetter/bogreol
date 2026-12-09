// Reolen – service worker, så siden også virker uden net (fx i sommerhuset).
//
// • Siden og books.json: nettet først, så nye bøger slår igennem med det samme.
//   Er nettet væk, svarer det med en fejl, eller tager det mere end 3 sekunder
//   (dårlig dækning), bruges den seneste gemte kopi – og den gemte kopi opdateres
//   i baggrunden, når nettet svarer.
// • En books.json, der ikke kan læses, gemmes aldrig. Så bliver den sidste gode kopi.
// • Billeder (omslag og hyldefotos) og skrifttyper: den gemte kopi først – de ændrer sig ikke.
//   De små hyldefotos hentes alle sammen kort efter første besøg (ca. 2 MB), så fotoet
//   under "Her står den" også er der uden net. Omslag gemmes, efterhånden som de bliver vist.
//   Er et stort omslag eller hyldefoto ikke gemt, og er nettet væk, bruges den lille udgave.
// • Originalfotos i fuld størrelse og andre sider (fx gennemgang.html) gemmes ikke.
//
// Ændr VERSION, hvis den gemte kopi skal smides helt væk.
const VERSION = "v1";
const SIDE = "reolen-side-" + VERSION;
const BILLEDER = "reolen-billeder-" + VERSION;
const MAKS_BILLEDER = 1600;
const VENT = 3000;   // så mange millisekunder venter vi på nettet, før den gemte kopi bruges

const rod = new URL(self.registration.scope);
const fuld = sti => new URL(sti, rod).href;
const SKAL = fuld("index.html");
const DATA = fuld("books.json");
const MANIFEST = fuld("manifest.webmanifest");
const KERNE = ["index.html", "books.json", "manifest.webmanifest", "ikoner/ikon-192.png", "ikoner/favicon-64.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(SIDE).then(c => c.addAll(KERNE)).catch(() => {}).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil((async () => {
    const ks = await caches.keys();
    await Promise.all(ks.filter(k => k.startsWith("reolen-") && k !== SIDE && k !== BILLEDER).map(k => caches.delete(k)));
    // Ryd op i ting, der er gemt under andre navne (fx "./" og index.html?fbclid=…).
    const c = await caches.open(SIDE);
    for (const k of await c.keys()) {
      if (![SKAL, DATA, MANIFEST].includes(k.url) && !k.url.startsWith(fuld("ikoner/"))) await c.delete(k);
    }
    await self.clients.claim();
  })());
});

// Siden beder om at få de små hyldefotos gemt, når den selv er færdig med at hente.
self.addEventListener("message", e => {
  if (e.data === "hent-minifotos") e.waitUntil(hentMiniFotos().catch(() => {}));
});

self.addEventListener("fetch", e => {
  const r = e.request;
  if (r.method !== "GET") return;
  const u = new URL(r.url);
  if (u.origin === rod.origin) {
    if (!u.pathname.startsWith(rod.pathname)) return;
    const sti = decodeURIComponent(u.pathname.slice(rod.pathname.length));
    if (sti === "" || sti === "index.html") e.respondWith(nettetFørst(e, SKAL, "html"));
    else if (sti === "books.json") e.respondWith(nettetFørst(e, DATA, "json"));
    else if (sti === "manifest.webmanifest") e.respondWith(nettetFørst(e, MANIFEST, ""));
    else if (r.mode === "navigate") e.respondWith(andenSide(r));
    else if (/^(covers|covers\/mini|hyldefotos|hyldefotos\/mini|ikoner)\/[^/]+\.(jpe?g|png|webp|svg)$/i.test(sti)) e.respondWith(gemtFørst(r));
    return;
  }
  if (u.hostname === "fonts.googleapis.com" || u.hostname === "fonts.gstatic.com") e.respondWith(gemtFørst(r));
});

// Nettet først – men højst VENT ms, når der ligger en gemt kopi.
async function nettetFørst(e, nøgle, slags) {
  const r = e.request;
  const c = await caches.open(SIDE);
  const gemt = await c.match(nøgle);
  const net = (async () => {
    const res = await fetch(r, slags === "json" ? { cache: "no-cache" } : undefined);
    if (res.ok) {
      if (slags === "json") {
        try { await res.clone().json(); }
        catch (_) { return gemt ? gemt.clone() : res; }   // ødelagt fil: behold den sidste gode kopi
      }
      const type = res.headers.get("content-type") || "";
      if (slags !== "html" || !type || /text\/html/i.test(type)) await c.put(nøgle, res.clone());
      return res;
    }
    if (gemt && (res.status >= 500 || res.status === 404)) return gemt.clone();
    return res;
  })();
  e.waitUntil(net.catch(() => {}));                         // lad opdateringen af kopien køre færdig
  if (!gemt) return net.catch(err => { if (r.mode === "navigate") return udenNet(); throw err; });
  return Promise.race([
    net.catch(() => gemt.clone()),
    new Promise(ok => setTimeout(() => ok(gemt.clone()), VENT)),
  ]);
}

// Andre sider og originalfotos: kun nettet, men en venlig besked, hvis det er væk.
async function andenSide(r) {
  try { return await fetch(r); }
  catch (_) { return udenNet(); }
}

function udenNet() {
  return new Response(
    `<!doctype html><html lang="da"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Uden net</title>
<body style="font:17px/1.5 system-ui,sans-serif;background:#f4ecdc;color:#2b2118;display:grid;place-items:center;min-height:90vh;margin:0;padding:24px;text-align:center">
<div><h1 style="font-size:22px">Det her er ikke gemt på enheden</h1>
<p>Der er ingen forbindelse lige nu, og siden er ikke gemt til brug uden net.</p>
<p><a href="${SKAL}" style="color:#7a4a1c;font-weight:600">Gå til Reolen</a></p></div></body></html>`,
    { status: 503, headers: { "content-type": "text/html; charset=utf-8" } });
}

async function gemtFørst(r) {
  const c = await caches.open(BILLEDER);
  const gemt = await c.match(r);
  if (gemt) return gemt;
  let res;
  try { res = await fetch(r); }
  catch (err) {
    const lille = await lilleUdgave(c, r.url);   // uden net: hellere det lille billede end intet
    if (lille) return lille;
    throw err;
  }
  if (res.ok) {
    await c.put(r, res.clone());
    trim(c);
  }
  return res;
}

// covers/<id>.jpg → covers/mini/<id>.jpg, hyldefotos/<IMG>.jpg → hyldefotos/mini/<IMG>.jpg
async function lilleUdgave(c, url) {
  const m = /^(.*\/(?:covers|hyldefotos))\/([^/?#]+)$/.exec(url);
  return m ? c.match(m[1] + "/mini/" + m[2]) : undefined;
}

// De små hyldefotos (47 stk., ca. 2 MB) gemmes på én gang.
async function hentMiniFotos() {
  const c = await caches.open(SIDE);
  const res = (await c.match(DATA)) || (await fetch(DATA));
  const d = await res.json();
  const ids = [...new Set((d.books || []).map(b => b && b.sourcePhoto).filter(Boolean))];
  const bc = await caches.open(BILLEDER);
  for (const id of ids) {
    const url = fuld("hyldefotos/mini/" + encodeURIComponent(id) + ".jpg");
    if (await bc.match(url)) continue;
    try { const x = await fetch(url); if (x.ok) await bc.put(url, x); } catch (_) {}
  }
}

let trimmer = null;
function trim(c) {
  if (trimmer) return;
  trimmer = setTimeout(async () => {
    trimmer = null;
    const ks = await c.keys();
    for (const k of ks.slice(0, Math.max(0, ks.length - MAKS_BILLEDER))) await c.delete(k);
  }, 4000);
}
