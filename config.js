/*
 * RentMap settings.
 *
 * Hotels are not stored in this project. They are loaded live from
 * OpenStreetMap every time someone opens the page, so the list follows the
 * map data: a hotel that is added, renamed or closed there changes here too.
 */
window.RENTMAP = {
  REGION: "Bulacan, Philippines",

  // Where the map opens: [lat, lng], zoom
  HOME: { center: [14.88, 120.93], zoom: 11 },

  // Province to load hotels from (OpenStreetMap ISO 3166-2 code), and a
  // bounding box [south, west, north, east] used if that lookup returns nothing.
  PROVINCE_ISO: "PH-BUL",
  BBOX: [14.66, 120.68, 15.27, 121.38],

  // Opening hours are read in this time zone.
  TIME_ZONE: "Asia/Manila",

  // How long a visitor's browser reuses the downloaded hotel list, in minutes.
  // The Refresh button always downloads a new one.
  CACHE_MINUTES: 30,

  // Google Maps API key for the Street View pictures (Maps Embed API).
  // Leave empty to use the keyless embed. See the README for how to get one.
  GOOGLE_MAPS_API_KEY: "",

  // Town and city centres. A hotel is listed under the nearest one unless its
  // OpenStreetMap address names a town from this list.
  TOWNS: [
    ["Angat", 14.928, 121.029], ["Balagtas", 14.816, 120.908], ["Baliwag", 14.954, 120.900],
    ["Bocaue", 14.798, 120.926], ["Bulakan", 14.794, 120.879], ["Bustos", 14.955, 120.917],
    ["Calumpit", 14.916, 120.766], ["Doña Remedios Trinidad", 14.999, 121.063],
    ["Guiguinto", 14.833, 120.883], ["Hagonoy", 14.834, 120.733], ["Malolos", 14.843, 120.811],
    ["Marilao", 14.758, 120.948], ["Meycauayan", 14.737, 120.961], ["Norzagaray", 14.911, 121.049],
    ["Obando", 14.708, 120.936], ["Pandi", 14.865, 120.957], ["Paombong", 14.831, 120.789],
    ["Plaridel", 14.887, 120.857], ["Pulilan", 14.902, 120.849], ["San Ildefonso", 15.079, 120.942],
    ["San Jose del Monte", 14.814, 121.045], ["San Miguel", 15.146, 120.978],
    ["San Rafael", 14.958, 120.963], ["Santa Maria", 14.818, 120.956]
  ]
};
