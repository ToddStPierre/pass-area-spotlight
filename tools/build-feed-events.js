/* Builds data/feed-events.js: upcoming Pass Area events pulled from free public calendars.
   Same rules as the valley site: we only show the title, date, time, venue and city, and link to the
   source page. No descriptions or photos are copied, and these events don't get their own pages.
   Runs on GitHub before build-seo.js. Closures, cancellations and volunteer shifts are skipped,
   repeat programs (weekly story times) are folded into one card with "more dates through X", and
   anything that matches a hand-entered event in data/events.js is dropped (the hand-entered one wins).
   If every feed fails, the live list is kept.
   data/feed-events.js is generated, so it is gitignored.
   To add a source: a LibCal library calendar is type "libcal" with its public iCal link (cid from the
   calendar page). WordPress sites running The Events Calendar can use { name, base } like the valley. */
process.env.TZ = "America/Los_Angeles";
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const ROOT = path.join(__dirname, "..");
const LIVE = "https://passareaspotlight.com/data/feed-events.js";
const OUT = path.join(ROOT, "data", "feed-events.js");
const DAYS = 90, MAX = 250, MAX_PAGES = 12;
const UA = "PassAreaSpotlight/1.0 (+https://passareaspotlight.com)";

// Beaumont Library District's LibCal (bld.libcal.com, robots.txt allows it; one request per build).
const SOURCES = [
  { name: "Beaumont Library District", type: "libcal", url: "https://bld.libcal.com/ical_subscribe.php?src=p&cid=16186", venue: "Beaumont Library District, 125 E 8th St", city: "Beaumont" }
];
const CITIES = ["Beaumont", "Cherry Valley", "Banning", "Calimesa"];
const VENUE_CITY = []; // venues a feed files under the wrong city: [/venue name/i, "City"]
// Not "things to do": closures, cancellations, volunteer shifts, one-on-one help and meetings.
const SKIP = /\b(closure|closed|cancel+ed|postponed|volunteer\w*|one-on-one|technology help|tech help|tutoring|meeting|board of|staff development|tax help|orientation)\b/i;
// LibCal categories -> ours.
const CATS = [[/story ?time|cuentos|children|family|kids|lego|tween/i, "Family"], [/teen/i, "Family"], [/concert|music/i, "Music"],
  [/perform|theat|film|movie/i, "Theater"], [/art|paint|craft/i, "Arts"]];

function decode(s) {
  return String(s || "").replace(/<[^>]+>/g, " ").replace(/&#(\d+);/g, (_, n) => String.fromCharCode(+n))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCharCode(parseInt(n, 16))).replace(/&quot;/g, '"').replace(/&apos;|&#039;/g, "'")
    .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
}
const ymd = d => new Intl.DateTimeFormat("en-CA", { timeZone: "America/Los_Angeles" }).format(d);
const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const shortDate = s => MON[+s.slice(5, 7) - 1] + " " + +s.slice(8, 10);
function clock(s) { const h = +s.slice(11, 13), m = s.slice(14, 16); return (h % 12 || 12) + ":" + m + (h < 12 ? " AM" : " PM"); }
function words(t) { return new Set(t.toLowerCase().replace(/[^a-z ]/g, " ").split(/\s+/).filter(w => w.length > 3 && !STOP.has(w))); }
const STOP = new Set(["annual", "beaumont", "banning", "calimesa", "cherry", "valley", "pass", "area", "with", "featuring", "presents", "tour", "live", "show", "night", "library"]);
function sameTitle(a, b) { let n = 0; for (const w of a) if (b.has(w)) n++; return n >= 1 && n / Math.min(a.size, b.size) >= 0.5; }
const sleep = ms => new Promise(r => setTimeout(r, ms));

async function get(url) {
  const r = await fetch(url, { headers: { "User-Agent": UA }, signal: AbortSignal.timeout(30000) });
  if (!r.ok) throw new Error(url + " -> " + r.status);
  return r.text();
}

const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
const pad = n => String(n).padStart(2, "0");
// "Nov", "November" + day (+ year if given; otherwise the next time that day comes around).
function toDate(mon, day, year, from) {
  const m = MONTHS.indexOf(String(mon).slice(0, 3).toLowerCase()); if (m < 0 || !+day) return "";
  if (year) return `${year}-${pad(m + 1)}-${pad(+day)}`;
  const y = +from.slice(0, 4); let d = `${y}-${pad(m + 1)}-${pad(+day)}`;
  if (d < ymd(new Date(Date.parse(from) - 2 * 86400000))) d = `${y + 1}-${pad(m + 1)}-${pad(+day)}`;
  return d;
}
function timeOf(s) { const m = String(s).match(/(\d{1,2})(?::(\d\d))?\s*([AP])\.?M/i); return m ? `${+m[1]}:${m[2] || "00"} ${m[3].toUpperCase()}M` : ""; }
const catOf = (title, fallback) => (CATS.find(([re]) => re.test(title)) || [0, fallback])[1];
const show = (src, o) => Object.assign({ category: catOf(o.title, "Music"), source: src.name, feed: true }, o);

// LibCal iCal: one VEVENT per program. Times are UTC ("...Z") or all-day (VALUE=DATE).
async function readLibcal(src, from, to) {
  const ics = (await get(src.url)).replace(/\r?\n[ \t]/g, ""), out = [];
  const un = s => String(s || "").replace(/\\n/gi, " ").replace(/\\([,;\\])/g, "$1").trim();
  for (const block of ics.split("BEGIN:VEVENT").slice(1)) {
    const f = k => { const m = block.match(new RegExp("^" + k + "(;[^:\\n]*)?:(.*)$", "m")); return m ? { p: m[1] || "", v: m[2].trim() } : null; };
    const st = f("DTSTART"), title = decode(un((f("SUMMARY") || {}).v)), url = (f("URL") || {}).v || "";
    if (!st || !title || SKIP.test(title) || !/^https:\/\//.test(url)) continue;
    let date, time;
    if (/VALUE=DATE/.test(st.p) || /^\d{8}$/.test(st.v)) { date = st.v.slice(0, 4) + "-" + st.v.slice(4, 6) + "-" + st.v.slice(6, 8); time = "All day"; }
    else {
      const m = st.v.match(/^(\d{4})(\d\d)(\d\d)T(\d\d)(\d\d)(\d\d)(Z?)$/); if (!m) continue;
      const d = m[7] ? new Date(Date.UTC(+m[1], m[2] - 1, +m[3], +m[4], +m[5])) : new Date(+m[1], m[2] - 1, +m[3], +m[4], +m[5]);
      date = ymd(d);
      const h = +new Intl.DateTimeFormat("en-US", { timeZone: "America/Los_Angeles", hour: "numeric", hourCycle: "h23" }).format(d);
      time = (h % 12 || 12) + ":" + String(d.getMinutes()).padStart(2, "0") + (h < 12 ? " AM" : " PM");
    }
    if (date < from || date > to) continue;
    const loc = decode(un((f("LOCATION") || {}).v));
    // A program held away from the library names its place after " - " in the title (e.g. "... - Chatigny Community Center").
    const away = title.match(/ - ([^-]*(center|park|school|church)[^-]*)$/i);
    if (/\b(virtual|online|zoom)\b/i.test(loc)) continue; // online-only programs aren't things to do around town
    // LOCATION is a room inside the library ("Family Place Room"), so put the library's name and address first.
    const venue = away ? away[1].trim() : (loc && !/library district/i.test(loc) ? src.venue + " (" + loc + ")" : src.venue);
    const cats = un((f("CATEGORIES") || {}).v);
    out.push({ title: title.slice(0, 160), venue: venue.slice(0, 100), city: src.city, date, time,
      category: (CATS.find(([re]) => re.test(cats + " " + title)) || [0, "Community"])[1], url, source: src.name, feed: true });
  }
  return out;
}

async function readSource(src, from, to) {
  if (src.type === "libcal") return readLibcal(src, from, to);
  const out = [];
  let url = `${src.base}/wp-json/tribe/events/v1/events?per_page=50&start_date=${from}&end_date=${to}`;
  for (let page = 0; url && page < MAX_PAGES; page++) {
    if (page && src.delay) await sleep(src.delay);
    const d = JSON.parse(await get(url));
    for (const e of d.events || []) {
      const v = e.venue && !Array.isArray(e.venue) ? e.venue : {};
      const title = decode(e.title), venueName = decode(v.venue) || src.venue || "";
      const city = (VENUE_CITY.find(([re]) => re.test(venueName)) || [0, decode(v.city) || src.city || ""])[1];
      if (!title || e.status !== "publish" || e.is_virtual === true || SKIP.test(title) || !CITIES.includes(city)) continue;
      const date = e.start_date.slice(0, 10), end = (e.end_date || "").slice(0, 10);
      const cats = (e.categories || []).map(c => decode(c.name)).join(" ");
      const cost = decode(e.cost);
      const ev = { title: title.slice(0, 160), venue: venueName.slice(0, 100), city, date,
        time: e.all_day === true || e.all_day === "true" ? "All day" : clock(e.start_date),
        category: (CATS.find(([re]) => re.test(cats + " " + title)) || [0, "Community"])[1],
        url: e.url, source: src.name, feed: true };
      if (end > date && end <= ymd(new Date(Date.parse(date) + 14 * 86400000))) ev.endDate = end; // multi-day festival, not a months-long exhibit
      if (cost && cost.length <= 24) ev.price = cost;
      if (/^https:\/\//.test(ev.url)) out.push(ev);
    }
    url = d.next_rest_url || null;
  }
  return out;
}

function handEntered() {
  const ctx = { window: {} };
  try { vm.runInNewContext(fs.readFileSync(path.join(ROOT, "data", "events.js"), "utf8"), ctx); } catch (e) { return []; }
  return (ctx.window.CVS && ctx.window.CVS.events) || [];
}

async function live() {
  try { const m = (await get(LIVE + "?v=" + Date.now())).match(/window\.CVS\.feedEvents = (\[[\s\S]*\]);/); return m ? JSON.parse(m[1]) : []; }
  catch (e) { return []; }
}

(async () => {
  const today = ymd(new Date()), to = ymd(new Date(Date.now() + DAYS * 86400000));
  const results = await Promise.allSettled(SOURCES.map(s => readSource(s, today, to)));
  results.forEach((r, i) => console.log((r.status === "fulfilled" ? r.value.length + " kept" : "FAILED " + r.reason.message) + "  " + SOURCES[i].name));
  let fresh = results.flatMap(r => r.status === "fulfilled" ? r.value : []);
  if (!results.some(r => r.status === "fulfilled")) {
    fresh = (await live()).filter(e => (e.endDate || e.date) >= today);
    console.log("Every feed failed; keeping the live list (" + fresh.length + ").");
  }

  // Fold repeat showings (same title at the same venue) into the first upcoming one.
  const rank = Object.fromEntries(SOURCES.map((s, i) => [s.name, i]));
  fresh.sort((a, b) => a.date.localeCompare(b.date) || rank[a.source] - rank[b.source] || a.time.localeCompare(b.time));
  const runs = new Map();
  for (const e of fresh) {
    const key = e.title.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim() + "|" + e.venue.toLowerCase();
    if (!runs.has(key)) runs.set(key, { first: e, last: e.date, n: 1, dates: [e.date] });
    else { const r = runs.get(key); r.n++; if (e.date > r.last) r.last = e.date; if (!r.dates.includes(e.date)) r.dates.push(e.date); }
  }
  // Drop anything already entered by hand, or already pulled from another feed on the same day.
  const hand = handEntered().map(h => ({ w: words(h.title), from: h.date || h.from || today, to: h.endDate || h.until || h.date || to })); // weekly events cover their whole season
  const kept = [], list = [];
  for (const { first: e, last, n, dates } of runs.values()) {
    if (n > 1 && last > e.date && !e.endDate) { e.time = (e.time ? e.time + " · " : "") + "more dates through " + shortDate(last); e.dates = dates.slice(0, 40); } // dates: for the "This weekend" filter
    const w = words(e.title);
    if (hand.some(h => sameTitle(h.w, w) && e.date <= h.to && (e.endDate || e.date) >= h.from)) continue;
    if (kept.some(k => k.date === e.date && sameTitle(k.w, w))) continue;
    kept.push({ w, date: e.date }); list.push(e);
  }
  const keep = list.slice(0, MAX);
  fs.writeFileSync(OUT, "/* GENERATED by tools/build-feed-events.js on every build. Do not edit. */\nwindow.CVS = window.CVS || {};\nwindow.CVS.feedEvents = " + JSON.stringify(keep, null, 0).replace(/},{/g, "},\n{") + ";\n");
  console.log("feed-events.js: " + keep.length + " events");
})();
