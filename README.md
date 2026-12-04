# RentMap

Hotels, resorts and guest houses in Bulacan and other North Luzon cities, on a
black-and-white map with colour-coded pins. The hotel list is loaded live from OpenStreetMap each
time the page is opened, so it follows the real map data instead of a fixed
list.

The **Place** menu switches between Bulacan (the whole province, the default)
and fifteen cities: Baguio, Angeles and Clark, San Fernando (Pampanga),
Olongapo and Subic, Tarlac City, Cabanatuan, Dagupan, San Fernando and San
Juan (La Union), Vigan, Laoag, Tuguegarao, Santiago (Isabela), Baler, Balanga
and Alaminos. Each place is loaded only when it is chosen.

For each hotel the page shows its type, town, an open-now status, opening
hours, phone, stars, rooms and features where the map data has them, a Google
Street View picture of the street outside, and buttons for directions, Google
Maps, calling, the hotel's website and checking rooms and prices.

It is a static site: no build step, no server code, no API key.

## What "live" means here

- **Which hotels exist**: downloaded from OpenStreetMap (through public
  Overpass API servers) on each visit. A visitor's browser reuses the list
  for 30 minutes; the **Refresh** link downloads a new one.
- **When the live download fails**: those public servers are often busy. The
  page therefore shows a saved copy of the list (one file per place in
  `snapshots/`) straight away and replaces it when a server answers. If none does, the
  saved copy stays and the bar under the header says which date it is from.
- **Open now**: worked out from the hotel's `opening_hours` in OpenStreetMap
  and the current time in Manila. Many hotels have no hours recorded there;
  those show "Hours not listed" and are never claimed to be open. The
  **Open now** switch keeps only hotels whose hours say they are open.
- **Map colours**: green = open now, red = closed now, yellow = fully
  booked, grey = no opening hours recorded. The same colours mark each hotel
  in the list.
- **Fully booked**: no free data source reports this, so it is a hand-kept
  list. Add a hotel's id to `FULLY_BOOKED` in `config.js` (the last part of
  its link, e.g. `n123456`) and it turns yellow; remove it when rooms are
  free again.
- **Price per night**: also a hand-kept list, for the same reason. Add
  `"hotel id": price` to `PRICES` in `config.js`; the hotel then shows the
  price on its card, and its page gets a nights counter with the total for
  the stay. A hotel without an entry shows the typical range for its type
  from `TYPICAL_PRICES` in `config.js`, labelled **Estimate** everywhere it
  appears; those ranges are rough figures meant to be adjusted.
- **Room availability and prices**: not available from any free, keyless
  source. **Check rooms and prices** opens Google's hotel search for that
  hotel, which shows current availability.

Missing or wrong details can be fixed at the source: each hotel page links to
its OpenStreetMap entry, which anyone can edit.

## Run it

Serve the folder and open http://localhost:8000:

```bash
python3 -m http.server 8000
```

## Put it online

Any static host works (Vercel, GitHub Pages, Netlify): publish the repository
root. Every place and hotel has its own shareable link (`…/#baguio`,
`…/#baguio/n123456`).

## Install it on a phone

The site is an installable web app, so there is no app store step. Open the
published site (it must be on `https://`) on the phone, then:

- **Android (Chrome)**: menu ⋮ → **Add to Home screen** → **Install**.
- **iPhone (Safari)**: Share button → **Add to Home Screen**.

It then opens full screen from its own icon and still opens without a
connection, showing the saved hotel list. Map tiles, live updates and
Street View need a connection.

## Settings

`config.js` holds the settings: the Bulacan map's starting view, the area to
download (`BBOX`) and the province outline that trims it (`BOUNDARY`), the
other cities in the Place menu (`CITIES`), the time zone, how long the list is
reused, and the town centres. To add a city, add an entry to `CITIES` with an
id, a name, its centre and a box around it; it works without a saved copy,
which only serves as a fallback. A hotel is listed under the town named in
its OpenStreetMap address, or otherwise under the nearest town centre, so a
hotel near a boundary can appear under the neighbouring town.

## Google Maps API key (optional)

The Street View pictures work without a key, but through an embed Google does
not guarantee. For the official, supported pictures add a key:

1. In the [Google Cloud console](https://console.cloud.google.com/google/maps-apis)
   create a project and enable the **Maps Embed API** (it is free of charge).
2. Create an API key under **Credentials**.
3. Restrict the key: **Website restrictions** → your site address, and
   **API restrictions** → Maps Embed API only. The key is visible to anyone
   who opens the site, so these restrictions are what keep others from using it.
4. Paste it into `GOOGLE_MAPS_API_KEY` in `config.js`.

## Credits

Map by [Leaflet](https://leafletjs.com) (bundled in `vendor/leaflet`). Map
tiles and hotel data © OpenStreetMap contributors, available under the Open
Database License. Pictures come from Google Street View.
