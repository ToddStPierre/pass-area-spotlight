/* EVENTS
   One entry per event. Copy a block, change the details, save.
   date: YYYY-MM-DD (start day). endDate: optional last day for multi-day events.
   url: the official page for more details or tickets. Leave "" if there isn't one and no link shows.
   Events hide themselves after their last day.
   WEEKLY events: leave out date and add weekly: "Saturday" (the day name), plus optional from/until (YYYY-MM-DD).
   tags: optional list, e.g. ["halloween"]. Pages pick events by tag with data-tag="halloween" (see halloween.html).
   The site always shows the next date with "Every Saturday", and add-to-calendar saves it as a repeating event. */
window.CVS = window.CVS || {};
window.CVS.events = [
  { title: "Pass Area Veterans Expo & Job Fair", venue: "Albert A. Chatigny Senior Community Center, 1310 Oak Valley Pkwy", city: "Beaumont", date: "2027-01-23", time: "10:00 AM to 1:00 PM", category: "Community", description: "Employers, veteran services and resources for Pass Area veterans and their families, hosted with the Beaumont Chamber of Commerce.", url: "https://www.beaumontcachamber.com/event/pass-area-veterans-expo-job-fair/" },
  { title: "A Night of Stars", venue: "Morongo Golf Club at Tukwet Canyon", city: "Beaumont", date: "2027-02-11", time: "5:00 PM", category: "Community", description: "The Beaumont Chamber of Commerce's evening celebrating local businesses and community leaders. Tickets through the Chamber.", url: "https://www.beaumontcachamber.com/event/a-night-of-stars/" },
  { title: "Beaumont Chamber Recognition Night", venue: "Morongo Golf Club at Tukwet Canyon", city: "Beaumont", date: "2027-02-18", time: "5:00 to 9:00 PM", category: "Community", description: "The Chamber's annual night honoring Pass Area businesses, volunteers and community members. Tickets through the Chamber.", url: "https://www.beaumontcachamber.com/event/recognition-night/" }
];
