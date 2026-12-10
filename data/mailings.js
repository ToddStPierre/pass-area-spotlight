/* POSTCARD MAILING CALENDAR
   One line per upcoming card. The spot picker (advertise page) and the mailing calendar page both read this.
   route:    must match the reservations Worker route id ("el-paseo", "sun-city-palm-desert").
   mail:     the date the card mails, "YYYY-MM-DD".
   deadline: artwork due date, "YYYY-MM-DD". After this date the card shows as closed for booking.
   minSold:  how many spots must be SOLD (paid) for the card to mail.
   format:   "9x12" for the 20-spot Full/Half card (Dec 17, 2026 cards on). No format = the old 11 x 6 card with 16 spots.
   minDollars: 9x12 only. The card mails once this many dollars of ads (list price) are SOLD; minSold is ignored.
   Edited from the admin page (stats.html, "Mailing dates"), which commits this file through the tracker. Keep one card per line.
   Several cards per route can be open at once (2026-11-11): each card's spots are kept separately in the Worker.
   After a card mails, remove its line. Move unsold holds to a later card from the admin Postcard board. */
window.CVS_MAILINGS = [
  {"route":"west-beaumont","name":"Beaumont - West Beaumont","area":"West Beaumont 92223, Oak Valley to Cherry Valley Blvd","homes":"4,932 homes","mail":"2027-03-05","deadline":"2027-02-23","minSold":8,"format":"9x12","minDollars":3500}
];
