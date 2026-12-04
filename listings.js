/*
 * RentMap listings.
 *
 * These are SAMPLE entries so the map has something to show.
 * Replace them with your real rental houses, then set SAMPLE_DATA to false
 * to hide the "sample data" notice on the page.
 *
 * Fields
 *   id         unique text id
 *   title      short name of the house
 *   area       town or city in Bulacan (also used for the town filter)
 *   address    barangay / street shown to visitors (optional)
 *   lat, lng   position of the house. In Google Maps: right-click the house
 *              and click the coordinates to copy them.
 *   heading    direction the Street View camera faces, 0-360 (0 = north,
 *              90 = east). Adjust until the house is in frame. Optional.
 *   photo      optional URL of your own photo. When set it is used instead
 *              of the Google Street View picture.
 *   rent       monthly rent in pesos, a number
 *   beds, baths, sqm (floor area in square metres)
 *   available  date the house is free, YYYY-MM-DD
 *   type       e.g. "House", "Townhouse", "Duplex"
 *   features   list of short strings
 *   description  one or two sentences
 *   contact    phone or email visitors should use (optional)
 */
window.RENTMAP = {
  SAMPLE_DATA: true,
  CURRENCY: "₱",
  REGION: "Bulacan, Philippines",
  // Google Maps API key for the Street View pictures (Maps Embed API).
  // Leave empty to use the keyless embed. See the README for how to get one.
  GOOGLE_MAPS_API_KEY: "",
  // Where the map opens when no house is selected: [lat, lng], zoom
  HOME: { center: [14.85, 120.93], zoom: 11 },
  LISTINGS: [
    {"id": "malolos-1", "title": "Two-bedroom bungalow near the Capitol", "area": "Malolos", "address": "Brgy. Mojon", "lat": 14.8433, "lng": 120.8114, "heading": 0, "rent": 14000, "beds": 2, "baths": 1, "sqm": 70, "available": "2027-01-01", "type": "Bungalow", "features": ["Gated lot", "Parking for 1 car", "Near Malolos Cathedral"], "description": "Single-storey house with a small front yard, a few minutes from the provincial capitol and MacArthur Highway.", "contact": ""},
    {"id": "meycauayan-1", "title": "Townhouse close to NLEX", "area": "Meycauayan", "address": "Brgy. Malhacan", "lat": 14.7369, "lng": 120.9608, "heading": 0, "rent": 18000, "beds": 3, "baths": 2, "sqm": 95, "available": "2027-01-15", "type": "Townhouse", "features": ["Carport", "Near NLEX Meycauayan exit", "Water tank"], "description": "Two-storey townhouse suited to commuters, with quick access to NLEX and the city market.", "contact": ""},
    {"id": "sjdm-1", "title": "Family house in a quiet subdivision", "area": "San Jose del Monte", "address": "Brgy. Muzon", "lat": 14.8139, "lng": 121.0453, "heading": 0, "rent": 12000, "beds": 3, "baths": 1, "sqm": 80, "available": "2026-12-20", "type": "House", "features": ["Subdivision guard", "Covered garage", "Near schools"], "description": "Three-bedroom family house inside a guarded subdivision, close to schools and the Muzon terminal.", "contact": ""},
    {"id": "baliwag-1", "title": "Spacious four-bedroom house", "area": "Baliwag", "address": "Brgy. Bagong Nayon", "lat": 14.9547, "lng": 120.9003, "heading": 0, "rent": 25000, "beds": 4, "baths": 3, "sqm": 160, "available": "2027-02-01", "type": "House", "features": ["Two-car garage", "Garden", "Maid's room", "Air conditioning"], "description": "Large two-storey house with a garden and a two-car garage, near the Baliwag town centre.", "contact": ""},
    {"id": "marilao-1", "title": "Affordable starter home", "area": "Marilao", "address": "Brgy. Loma de Gato", "lat": 14.7578, "lng": 120.9483, "heading": 0, "rent": 8500, "beds": 2, "baths": 1, "sqm": 48, "available": "2026-12-15", "type": "Rowhouse", "features": ["Near SM Marilao", "Tricycle terminal nearby"], "description": "Compact two-bedroom rowhouse, practical for a small family or a couple.", "contact": ""},
    {"id": "santamaria-1", "title": "Modern house with terrace", "area": "Santa Maria", "address": "Brgy. Poblacion", "lat": 14.8183, "lng": 120.9563, "heading": 0, "rent": 20000, "beds": 3, "baths": 2, "sqm": 120, "available": "2027-01-10", "type": "House", "features": ["Roof terrace", "Carport", "Furnished option"], "description": "Newly built three-bedroom house with a roof terrace, walking distance to the town plaza.", "contact": ""},
    {"id": "plaridel-1", "title": "Corner-lot bungalow", "area": "Plaridel", "address": "Brgy. Banga", "lat": 14.8872, "lng": 120.8572, "heading": 0, "rent": 13500, "beds": 2, "baths": 2, "sqm": 85, "available": "2027-03-01", "type": "Bungalow", "features": ["Corner lot", "Fruit trees", "Pets welcome"], "description": "Airy bungalow on a corner lot with a wide yard, near the Plaridel bypass road.", "contact": ""},
    {"id": "bocaue-1", "title": "Riverside duplex unit", "area": "Bocaue", "address": "Brgy. Lolomboy", "lat": 14.7983, "lng": 120.9261, "heading": 0, "rent": 11000, "beds": 2, "baths": 1, "sqm": 60, "available": "2026-12-28", "type": "Duplex", "features": ["Balcony", "Shared gate", "Near Bocaue exit"], "description": "Upper unit of a duplex with a balcony, a short ride from the NLEX Bocaue exit.", "contact": ""},
    {"id": "guiguinto-1", "title": "Garden house for a growing family", "area": "Guiguinto", "address": "Brgy. Tabang", "lat": 14.8333, "lng": 120.8833, "heading": 0, "rent": 16500, "beds": 3, "baths": 2, "sqm": 110, "available": "2027-01-20", "type": "House", "features": ["Large garden", "Carport", "Near Tabang exit"], "description": "Three-bedroom house surrounded by a garden, minutes from the Tabang interchange.", "contact": ""},
    {"id": "pulilan-1", "title": "Farm-side country house", "area": "Pulilan", "address": "Brgy. Poblacion", "lat": 14.9019, "lng": 120.8494, "heading": 0, "rent": 9500, "beds": 2, "baths": 1, "sqm": 75, "available": "2026-12-10", "type": "House", "features": ["Wide yard", "Quiet street", "Deep well"], "description": "Simple country house with a wide yard on a quiet street near the Pulilan town proper.", "contact": ""}
  ]
};
