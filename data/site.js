/* THIS SITE'S SETTINGS (added 2026-12-09, Phase 3 of the second-area plan).
   One file says which More Views Pro area this website is. Pages, scripts and the build tools read it, so a new
   area's site is a copy of this site with its own data/ folder and this file changed.
   - Browser: loaded before assets/app.js, as window.SITE.
   - Build tools: require("../data/site.js") (tools/lib.js does this).
   After changing name, company, tagline or otherAreas, run `node tools/build-brand.js` to restamp the header,
   footer and schema on every page (the site build also runs it). */
(function (root) {
  var SITE = {
    id: "pass",                                   // the area id used by both Workers (AREAS in worker.js) and HQ
    name: "Pass Area Spotlight",         // full product name
    place: "Pass Area",                  // first line of the logo, and "the ___" in copy
    product: "Spotlight",                       // second line of the logo
    region: "the Pass",
    wide: "Pass-wide",                           // "Auto repair, Pass-wide" on category links (valley: "valley-wide")                       // how the copy refers to the area
    areaServed: "San Gorgonio Pass, California (Beaumont, Cherry Valley, Banning and Calimesa)",
    towns: ["Beaumont", "Cherry Valley", "Banning", "Calimesa"],   // the town pages (city/<town>/ and this-weekend/<town>/)
    townCenters: { "Beaumont": [33.929, -116.977], "Cherry Valley": [33.972, -116.977], "Banning": [33.925, -116.876], "Calimesa": [34.004, -117.062] },
    badge: false,                                    // no "Find us on" badge images for the Pass yet
    theme: "assets/theme-pass.css",                 // the Pass look: "Orchard" (blossom, cherry, Fraunces + Figtree), chosen 2026-12-10
    themeFonts: "https://fonts.googleapis.com/css2?family=Figtree:ital,wght@0,400..700;1,400..700&display=swap",
    geoBox: { s: 33.85, n: 34.1, w: -117.15, e: -116.75 },     // map pins outside this box are thrown out
    dataFiles: ["events", "feed-events", "deals", "news", "directory"],         // data files the generated pages load
    domain: "passareaspotlight.com",
    url: "https://passareaspotlight.com",
    footerNote: "Made for the Pass.",           // last words of the footer line
    phone: "(760) 422-5475",
    phoneE164: "+1-760-422-5475",
    postcard: false,                             // false = no card yet: owner lookup and pages offer the waitlist
    premium: false,                              // false = the $49/mo Premium upgrade isn't offered on this site
    visit: "pass-site",                          // the tracker's daily-visitors counter for this site
    utm: "passareaspotlight",            // utm_source on links out to businesses
    tracker: "https://cvs-tracker.toddstpierre.workers.dev",
    reservations: "https://local-spotlight-reservations.toddstpierre.workers.dev",
    gaId: "G-NNEBQJD0GM",                        // GA4 property "Pass Area Spotlight" (added 2026-12-09)
    firebaseProject: "coachellavalleyspotlight",  // one login for every area (Firebase project is shared)
    social: {},                                 // none yet
    // The company every area belongs to ("Coachella Valley Spotlight by More Views Pro").
    company: "More Views Pro",
    companyLegal: "MoreViews Pro LLC",
    companyUrl: "https://moreviews.pro",
    // The other areas, for "Also from More Views Pro" in the footer. Shown only once live is true.
    otherAreas: [
      { id: "cv", name: "Coachella Valley Spotlight", url: "https://coachellavalleyspotlight.com", live: true }
    ]
  };
  if (typeof module !== "undefined" && module.exports) module.exports = SITE;
  else root.SITE = SITE;
})(typeof window !== "undefined" ? window : this);
