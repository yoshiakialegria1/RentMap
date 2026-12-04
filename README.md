# RentMap

Rental houses in Bulacan, Philippines, on a map, with rents in pesos (₱). Each house has its details (rent, bedrooms, bathrooms,
size, availability, features) and a Google Street View picture, plus
one-click directions in Google Maps. The interface is black and white.

It is a static site: no build step, no server code, no API key.

## Run it

Open `index.html` in a browser, or serve the folder:

```bash
python3 -m http.server 8000
```

## Put it online

Any static host works. With GitHub Pages: repository **Settings → Pages →
Deploy from a branch**, pick the branch and the `/ (root)` folder. The map is
then public at the address GitHub shows there. Every house has its own link
(`…/#house-id`) that can be shared.

## Edit the houses

All listings live in `listings.js`; the fields are described at the top of
that file. The entries that ship with the project are **samples** — replace
them with real houses and set `SAMPLE_DATA: false` to hide the notice.

- `area`: the town or city. The town buttons above the list are built from it.
- `HOME`: where the map opens for "Show all of Bulacan".
- `lat` / `lng`: in Google Maps, right-click the house and click the
  coordinates to copy them.
- `heading`: the direction the Street View camera faces (0 = north,
  90 = east). Adjust it until the house is in frame.
- `photo`: optional URL of your own picture, used instead of Street View.

## Credits

Map by [Leaflet](https://leafletjs.com) (bundled in `vendor/leaflet`) with
© OpenStreetMap contributors tiles. House pictures come from Google Street View.
