# Vienna Trip 2027

An Arabic, right-to-left travel itinerary for Vienna from 27 December 2026 through 2 January 2027. The site includes the six daily schedules, flight and hotel details, transport routes, booking links, budget calculator, booking checklist, and presentation mode.

## Open locally

Open [index.html](index.html) with the complete project folder in place. For a local HTTP preview, run the following command from the repository directory, then open [localhost:8000](http://localhost:8000/).

~~~sh
python -m http.server 8000 --bind 127.0.0.1
~~~

The site uses plain HTML, CSS, and JavaScript. The checklist is stored per browser and origin. Booking and photo-source links open their external sites.

## Controls

- Gallery cards scroll horizontally with a touch gesture, trackpad, or Previous and Next buttons. Focus a gallery and use the left and right arrow keys for keyboard navigation.
- Select a photograph to open the full-screen viewer. Use the arrow keys, the viewer buttons, or swipe across a photo on touchscreen devices. The enlarge button makes the image pannable. Escape closes the viewer.
- Presentation mode advances through the original itinerary sections with the toolbar or arrow keys. Escape exits the mode. The page remains scrollable within each section.

## Project layout

~~~text
index.html
assets/
  css/site.css
  js/site.js
  images/
    vienna-mark.png
    hero/
    hotel/
    day-01/
    day-02/
    day-03/
    day-04/
    day-05/
    day-06/
    activities/
README.md
IMAGE_CREDITS.md
.nojekyll
~~~

The photo folders group assets by itinerary stop. The responsive WebP files include a small card rendition and a larger viewer rendition when the source resolution supports both. The original standalone HTML was preserved as a separate local backup.

## Image sources

[IMAGE_CREDITS.md](IMAGE_CREDITS.md) records the photographers, licenses, source pages, and original image audit. Photos without verified redistribution rights remain accessible through the source links in their sections.

## GitHub Pages

The project uses project-relative paths and is ready for branch-based publishing from the root of `main`. Review the repository and Pages visibility with the itinerary owner before enabling publication. The complete itinerary contains the trip dates, transport and lodging details, and budget.
