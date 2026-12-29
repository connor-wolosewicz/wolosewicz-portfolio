# City portfolio

Plain HTML, CSS and JavaScript. There is nothing to install or build.
Double-click `index.html` to see the site on your own computer.

## Add a piece of work

Everything on the site is listed in `entries.js`. Find the building it belongs
to, copy an entry, and change the words:

    {
      title: "My new map",
      meta: "ArcGIS Pro, March 2027",
      text: "One or two sentences about it.",
      image: "maps/my-new-map.jpg",
      full: "maps/my-new-map.jpg",
      alt: "What the map shows, for people who can't see it",
    },

Put map images in `maps/`, PDFs in `papers/` and photos in `photos/`.

Travel and Baking are made for photos. For each one, save the picture in
`photos/` (about 1600 pixels wide is plenty) and add an entry like the ones
already under Travel.

## Paint a blank building

White buildings have `blank: true` in `entries.js`. When the work is ready:

1. Change `blank: true` to `blank: false`. The building gets its color and windows.
2. Give it a `name` and add `entries`.
3. If you like, change its `color`, or its `style` to `tower`, `campus`,
   `studio` or `lot`.

Three open lots have no label until someone points at them. They get one as
soon as they are painted.

## Add another blank building

Copy a blank building, give it a new `id`, and pick a free `lot: [column, row]`.
Columns run from -2 to 2 and rows from -2 to 5 near the middle of the city.
These are taken:

    [0,0] open lot  [1,0] GIS maps  [2,0] Dance
    [0,1] Projects  [1,1] About     [2,1] Work experience
    [1,2] Papers    [2,2] UIC
    [0,3] open lot  [1,3] open lot  [2,3] Baking
    [2,4] Travel (the airport)

## Links to each part

Every section has its own address: `#projects`, `#gis`, `#papers`, `#work`,
`#travel`, `#baking`, `#contact`, and `#list` for the plain list.

## Put it online

All links are relative, so the folder works anywhere without changes.

- **GitHub Pages:** the site is served from the `docs` folder of the
  `wolosewicz-portfolio` repository. The site from before December 2026 is kept
  in that repository's `old-site` branch.
- **Home server:** copy the folder to the place the web server serves files from.
- If the address changes, update it in the `og:image` line of `index.html`, so
  shared links show the picture, and in the Portfolio link of the CV.
- `404.html` sends links to the old site's pages to the matching part of the city.

## The sign and the list

`name` and `sign` at the top of `entries.js` are the words on the green sign in
the corner. Clicking it opens Contact.

The plain list of everything is linked at the bottom of the About me and Contact
panels, and is always at `#list`.

## Moving parts

Cars stop at red lights and wait for each other. The button under the zoom
controls pauses everything. Visitors whose device asks for less motion see the
city standing still until they press it. To change how busy it is, edit the
numbers at the top of `motion.js`.

## Files

| File | What it is |
|---|---|
| `entries.js` | All the content. The one file to edit. |
| `index.html`, `style.css` | The page and its look |
| `city.js` | Draws the city |
| `motion.js` | Everything that moves: cars, boats, the crane, the train |
| `app.js` | Moving around, opening buildings, the list |
| `cv.html` | The CV page. Its words match the PDF exactly, so change both together |
| `Wolosewicz_CV.pdf` | The CV as a PDF, linked from the CV page |
