/* EDDM CARRIER ROUTES FOR EVERY CARD
   The USPS carrier routes behind each postcard, in the format the 9x12 Method print team and planner use (ZIP-route, e.g. 92260-C008).
   status: "live" = card is booking now; "waitlist" = planned card shown as "Join waitlist" on the coverage map.
   homes = homes-only count (order these as "Homes only"); doors = every-door count (homes + businesses).
   Counts are from USPS EDDM data pulled 2026-12-09 (see Valley Hub 01-plan/pass-area-routes-2026-12-09). USPS updates counts over time, so re-check in the planner before each order.
   Read by assets/admin-routes.js (Spotlight HQ > Mail routes). One card per line. */
window.CVS_ROUTES = [
  {"id": "west-beaumont", "name": "Beaumont - West Beaumont", "city": "Beaumont", "status": "waitlist", "homes": 4932, "doors": 4976, "postOffices": ["Beaumont"], "routes": [{"r": "92223-C008", "homes": 694, "doors": 735, "po": "Beaumont"}, {"r": "92223-C012", "homes": 1038, "doors": 1041, "po": "Beaumont"}, {"r": "92223-C018", "homes": 803, "doors": 803, "po": "Beaumont"}, {"r": "92223-C026", "homes": 1564, "doors": 1564, "po": "Beaumont"}, {"r": "92223-C027", "homes": 833, "doors": 833, "po": "Beaumont"}]}
];
