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
];
