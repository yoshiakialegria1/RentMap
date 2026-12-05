# RentMap

Find a place to stay anywhere in Luzon. RentMap puts hotels, resorts and guest
houses on one live map, shows which are open right now, and gives a price for
your stay.

**Live site:** https://rentmap-rust.vercel.app

## Features

- **Landing page** with what the site does and every place grouped by region;
  tap a region to see its places.
- **44 places across Luzon**: Bulacan (the whole province), Metro Manila,
  Central Luzon, Ilocos and Cordillera, Cagayan Valley and Batanes, Southern
  Luzon, and Bicol. The map stays inside Luzon.
- **Colour-coded pins**: green = open now, red = closed now, yellow = fully
  booked, grey = no opening hours recorded.
- **Price per night** on every hotel, with a nights counter that works out the
  total for the stay.
- **2D and 3D maps**: a normal colour map, and a tilted 3D view where
  buildings stand up once you zoom in.
- **Search and filters**: search by name; type, sort order and "open now" sit
  behind the **Filters** button.
- **Hotel page**: type, address, opening hours, phone, stars, rooms and
  features where known, a Google Street View picture of the street outside,
  and buttons for directions, calling, the website and checking rooms.
- **Installable on a phone** and still opens without a connection.
- **Shareable links** for every place and hotel (`map.html#baguio`,
  `map.html#baguio/n123456`).

It is a static site: no build step, no server code, no API key needed.

## Where the information comes from

- **Hotels**: downloaded from OpenStreetMap (through public Overpass API
  servers) each time a place is opened. The browser reuses the list for 30
  minutes; **Refresh** downloads a new one.
- **When the download fails**: those public servers are often busy, so the
  page first shows a saved copy of the list (one file per place in
  `snapshots/`) and replaces it when a server answers. If none does, the bar
  under the header says which date the saved copy is from.
- **Open now**: worked out from the hotel's opening hours in OpenStreetMap and
  the current time in Manila. Many hotels have no hours recorded; those show
  "Hours not listed" and are never claimed to be open.
- **Fully booked**: no free data source reports this, so it is a hand-kept
  list. Add a hotel's id (the last part of its link, e.g. `n123456`) to
  `FULLY_BOOKED` in `config.js` and it turns yellow.
- **Prices**: also hand-kept. Add `"hotel id": price` to `PRICES` in
  `config.js` to show a hotel's real price. A hotel without an entry shows the
  typical range for its type from `TYPICAL_PRICES`, always labelled
  **Estimate**. Those ranges are rough figures meant to be adjusted.
- **Room availability**: not available from any free source. **Check rooms and
  prices** opens Google's hotel search for that hotel.

Wrong or missing details can be fixed at the source: each hotel page links to
its OpenStreetMap entry, which anyone can edit.

## Run it on your computer

```bash
git clone https://github.com/yoshiakialegria1/RentMap.git
```

```bash
cd RentMap
```

```bash
python -m http.server 8000
```

Then open http://localhost:8000 in a browser.

## Put it online

Any static host works (Vercel, Netlify, GitHub Pages): publish the repository
root. On Vercel, every merge into `main` is published automatically.

## Install it on a phone

Open the published site (it must be on `https://`) on the phone, then:

- **Android (Chrome)**: menu ⋮ → **Add to Home screen** → **Install**.
- **iPhone (Safari)**: Share button → **Add to Home Screen**.

It then opens full screen from its own icon. Without a connection it shows the
saved hotel list; map tiles, live updates and Street View need a connection.

## Files

| File | What it is |
| --- | --- |
| `index.html`, `landing.js` | Landing page |
| `map.html`, `app.js` | The map, hotel list and hotel pages |
| `style.css` | All styling |
| `config.js` | Settings: places, prices, fully booked list, API key |
| `hours.js` | Reads opening hours to decide open or closed |
| `snapshots/` | Saved hotel list for each place |
| `sw.js`, `manifest.webmanifest`, `icons/` | Phone app install and offline use |
| `vendor/` | Bundled map libraries (Leaflet, MapLibre GL JS) |

## Settings

Everything adjustable is in `config.js`:

- `PRICES`, `TYPICAL_PRICES`, `FULLY_BOOKED`: prices and booked hotels, as
  described above.
- `CITIES`: the places in the Place menu. To add one, add an entry with an id,
  a name, a region, its centre and a box around it. It works without a saved
  copy, which only serves as a fallback.
- `HOME`, `BBOX`, `BOUNDARY`, `TOWNS`: the Bulacan view, its download area,
  the province outline and town centres. A hotel is listed under the town in
  its address, or otherwise the nearest town centre.
- `TIME_ZONE`, `CACHE_MINUTES`: the time zone for "open now" and how long a
  downloaded list is reused.
- `GOOGLE_MAPS_API_KEY`: optional, see below.

## Google Maps API key (optional)

Street View works without a key, but through an embed Google does not
guarantee. For the official, supported pictures add a key:

1. In the [Google Cloud console](https://console.cloud.google.com/google/maps-apis)
   create a project and enable the **Maps Embed API** (free of charge).
2. Create an API key under **Credentials**.
3. Restrict the key: **Website restrictions** → your site address, and
   **API restrictions** → Maps Embed API only. The key is visible to anyone
   who opens the site, so these restrictions keep others from using it.
4. Paste it into `GOOGLE_MAPS_API_KEY` in `config.js`.

## Credits

- 2D map: [Leaflet](https://leafletjs.com)
- 3D map: [MapLibre GL JS](https://maplibre.org) with
  [OpenFreeMap](https://openfreemap.org) style and tiles
- Map tiles and hotel data © [OpenStreetMap](https://www.openstreetmap.org/copyright)
  contributors, under the Open Database License
- Street pictures: Google Street View
