/*
 * RentMap settings.
 *
 * Hotels are not stored in this project. They are loaded live from
 * OpenStreetMap every time someone opens the page, so the list follows the
 * map data: a hotel that is added, renamed or closed there changes here too.
 */
window.RENTMAP = {
  // Where the Bulacan map opens: [lat, lng], zoom
  HOME: { center: [14.88, 120.93], zoom: 11 },

  // Area to download Bulacan hotels for: [south, west, north, east]. The
  // download covers this box; BOUNDARY (at the end of this file) then keeps
  // only the hotels inside the province.
  BBOX: [14.66, 120.68, 15.27, 121.38],

  // Opening hours are read in this time zone.
  TIME_ZONE: "Asia/Manila",

  // How long a visitor's browser reuses the downloaded hotel list, in minutes.
  // The Refresh button always downloads a new one.
  CACHE_MINUTES: 30,

  // Hotels to show as "Fully booked" (yellow on the map). No free data source
  // reports room availability, so this list is kept by hand: put the hotel's
  // id here, the last part of its link. For ".../#baguio/n123456" write
  // "n123456". Remove it when rooms are free again.
  FULLY_BOOKED: [],

  // Price per night in pesos, shown on the hotel's card and page with a total
  // for the number of nights. No free data source has hotel prices, so this is
  // kept by hand: hotel id (the last part of its link) and the price, e.g.
  //   PRICES: { "n255061351": 1500, "w123456789": 2800 },
  // A hotel without an entry shows the estimate below instead.
  PRICES: {},

  // Typical price per night in pesos, [low, high], by type of place. Shown,
  // clearly marked as an estimate, for every hotel that has no entry in
  // PRICES. These are rough figures: adjust them to what you see locally, or
  // delete a line to show "Price per night not listed" for that type.
  TYPICAL_PRICES: {
    "Hotel": [1500, 4000],
    "Resort": [2500, 8000],
    "Guest house": [800, 2500],
    "Motel": [600, 1800],
    "Hostel": [400, 1000]
  },

  // Google Maps API key for the Street View pictures (Maps Embed API).
  // Leave empty to use the keyless embed. See the README for how to get one.
  GOOGLE_MAPS_API_KEY: "",

  // Bulacan town and city centres. A hotel is listed under the nearest one unless its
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
  ],

  // Other places offered in the Place menu. Each is a box around
  // the city: bbox is [south, west, north, east]. "towns" names the parts of
  // the box; a hotel is listed under the nearest one.
  CITIES: [
    { "id": "alaminos", "name": "Alaminos (Hundred Islands)", "region": "Ilocos and Cordillera", "center": [16.155, 119.981], "bbox": [16.085, 119.9081, 16.225, 120.0539], "towns": [["Alaminos", 16.155, 119.981]] },
    { "id": "angeles", "name": "Angeles and Clark", "region": "Central Luzon", "center": [15.16, 120.57], "bbox": [15.08, 120.4871, 15.24, 120.6529], "towns": [["Angeles", 15.145, 120.588], ["Clark and Mabalacat", 15.195, 120.555]] },
    { "id": "antipolo", "name": "Antipolo", "region": "Southern Luzon", "center": [14.586, 121.176], "bbox": [14.536, 121.1243, 14.636, 121.2277], "towns": [["Antipolo", 14.586, 121.176]] },
    { "id": "bacolod", "name": "Bacolod", "region": "Western Visayas", "center": [10.676, 122.95], "bbox": [10.616, 122.8889, 10.736, 123.0111], "towns": [["Bacolod", 10.676, 122.95]] },
    { "id": "baguio", "name": "Baguio", "region": "Ilocos and Cordillera", "center": [16.4023, 120.596], "bbox": [16.3423, 120.5335, 16.4623, 120.6585], "towns": [["Baguio", 16.4023, 120.596]] },
    { "id": "balanga", "name": "Balanga", "region": "Central Luzon", "center": [14.676, 120.536], "bbox": [14.626, 120.4843, 14.726, 120.5877], "towns": [["Balanga", 14.676, 120.536]] },
    { "id": "baler", "name": "Baler", "region": "Central Luzon", "center": [15.759, 121.562], "bbox": [15.709, 121.51, 15.809, 121.614], "towns": [["Baler", 15.759, 121.562]] },
    { "id": "banaue", "name": "Banaue", "region": "Ilocos and Cordillera", "center": [16.913, 121.058], "bbox": [16.863, 121.0057, 16.963, 121.1103], "towns": [["Banaue", 16.913, 121.058]] },
    { "id": "bantayan", "name": "Bantayan Island", "region": "Central Visayas", "center": [11.17, 123.72], "bbox": [11.09, 123.6385, 11.25, 123.8015], "towns": [["Bantayan", 11.17, 123.72]] },
    { "id": "basco", "name": "Basco (Batanes)", "region": "Cagayan Valley and Batanes", "center": [20.449, 121.97], "bbox": [20.399, 121.9166, 20.499, 122.0234], "towns": [["Basco", 20.449, 121.97]] },
    { "id": "batangas-city", "name": "Batangas City", "region": "Southern Luzon", "center": [13.757, 121.058], "bbox": [13.697, 120.9962, 13.817, 121.1198], "towns": [["Batangas City", 13.757, 121.058]] },
    { "id": "bolinao", "name": "Bolinao", "region": "Ilocos and Cordillera", "center": [16.389, 119.894], "bbox": [16.329, 119.8315, 16.449, 119.9565], "towns": [["Bolinao", 16.389, 119.894]] },
    { "id": "boracay", "name": "Boracay", "region": "Western Visayas", "center": [11.967, 121.925], "bbox": [11.917, 121.8739, 12.017, 121.9761], "towns": [["Boracay", 11.967, 121.925]] },
    { "id": "butuan", "name": "Butuan", "region": "Northern Mindanao and Caraga", "center": [8.947, 125.54], "bbox": [8.897, 125.4894, 8.997, 125.5906], "towns": [["Butuan", 8.947, 125.54]] },
    { "id": "cabanatuan", "name": "Cabanatuan", "region": "Central Luzon", "center": [15.487, 120.967], "bbox": [15.427, 120.9047, 15.547, 121.0293], "towns": [["Cabanatuan", 15.487, 120.967]] },
    { "id": "cagayan-de-oro", "name": "Cagayan de Oro", "region": "Northern Mindanao and Caraga", "center": [8.477, 124.645], "bbox": [8.407, 124.5742, 8.547, 124.7158], "towns": [["Cagayan de Oro", 8.477, 124.645]] },
    { "id": "calamba", "name": "Calamba and Los Baños", "region": "Southern Luzon", "center": [14.19, 121.19], "bbox": [14.12, 121.1178, 14.26, 121.2622], "towns": [["Calamba", 14.211, 121.165], ["Los Baños", 14.17, 121.243]] },
    { "id": "calapan", "name": "Calapan", "region": "Palawan and Mindoro", "center": [13.411, 121.18], "bbox": [13.361, 121.1286, 13.461, 121.2314], "towns": [["Calapan", 13.411, 121.18]] },
    { "id": "camiguin", "name": "Camiguin", "region": "Northern Mindanao and Caraga", "center": [9.17, 124.72], "bbox": [9.05, 124.5984, 9.29, 124.8416], "towns": [["Mambajao", 9.25, 124.716], ["Catarman", 9.127, 124.677], ["Mahinog", 9.155, 124.787], ["Sagay", 9.105, 124.724], ["Guinsiliban", 9.098, 124.785]] },
    { "id": "cauayan", "name": "Cauayan (Isabela)", "region": "Cagayan Valley and Batanes", "center": [16.93, 121.77], "bbox": [16.88, 121.7177, 16.98, 121.8223], "towns": [["Cauayan", 16.93, 121.77]] },
    { "id": "cebu-city", "name": "Cebu City", "region": "Central Visayas", "center": [10.3157, 123.8854], "bbox": [10.2557, 123.8244, 10.3757, 123.9464], "towns": [["Cebu City", 10.3157, 123.8854]] },
    { "id": "coron", "name": "Coron", "region": "Palawan and Mindoro", "center": [12.0, 120.2], "bbox": [11.94, 120.1387, 12.06, 120.2613], "towns": [["Coron", 12.0, 120.2]] },
    { "id": "cotabato", "name": "Cotabato City", "region": "Davao and Southern Mindanao", "center": [7.22, 124.245], "bbox": [7.17, 124.1946, 7.27, 124.2954], "towns": [["Cotabato City", 7.22, 124.245]] },
    { "id": "daet", "name": "Daet", "region": "Bicol", "center": [14.112, 122.955], "bbox": [14.062, 122.9034, 14.162, 123.0066], "towns": [["Daet", 14.112, 122.955]] },
    { "id": "dagupan", "name": "Dagupan", "region": "Ilocos and Cordillera", "center": [16.043, 120.334], "bbox": [15.993, 120.282, 16.093, 120.386], "towns": [["Dagupan", 16.043, 120.334]] },
    { "id": "davao", "name": "Davao City", "region": "Davao and Southern Mindanao", "center": [7.08, 125.6], "bbox": [7.0, 125.5194, 7.16, 125.6806], "towns": [["Davao City", 7.08, 125.6]] },
    { "id": "dipolog", "name": "Dipolog and Dapitan", "region": "Zamboanga Peninsula", "center": [8.62, 123.38], "bbox": [8.53, 123.289, 8.71, 123.471], "towns": [["Dipolog", 8.588, 123.342], ["Dapitan", 8.656, 123.424]] },
    { "id": "donsol", "name": "Donsol", "region": "Bicol", "center": [12.908, 123.598], "bbox": [12.868, 123.557, 12.948, 123.639], "towns": [["Donsol", 12.908, 123.598]] },
    { "id": "dumaguete", "name": "Dumaguete", "region": "Central Visayas", "center": [9.307, 123.305], "bbox": [9.247, 123.2442, 9.367, 123.3658], "towns": [["Dumaguete", 9.307, 123.305]] },
    { "id": "el-nido", "name": "El Nido", "region": "Palawan and Mindoro", "center": [11.18, 119.39], "bbox": [11.11, 119.3186, 11.25, 119.4614], "towns": [["El Nido", 11.18, 119.39]] },
    { "id": "general-santos", "name": "General Santos", "region": "Davao and Southern Mindanao", "center": [6.116, 125.171], "bbox": [6.056, 125.1107, 6.176, 125.2313], "towns": [["General Santos", 6.116, 125.171]] },
    { "id": "guimaras", "name": "Guimaras", "region": "Western Visayas", "center": [10.59, 122.63], "bbox": [10.51, 122.5486, 10.67, 122.7114], "towns": [["Guimaras", 10.59, 122.63]] },
    { "id": "iligan", "name": "Iligan", "region": "Northern Mindanao and Caraga", "center": [8.228, 124.245], "bbox": [8.178, 124.1945, 8.278, 124.2955], "towns": [["Iligan", 8.228, 124.245]] },
    { "id": "iloilo", "name": "Iloilo City", "region": "Western Visayas", "center": [10.72, 122.56], "bbox": [10.66, 122.4989, 10.78, 122.6211], "towns": [["Iloilo City", 10.72, 122.56]] },
    { "id": "kalibo", "name": "Kalibo", "region": "Western Visayas", "center": [11.707, 122.364], "bbox": [11.657, 122.3129, 11.757, 122.4151], "towns": [["Kalibo", 11.707, 122.364]] },
    { "id": "laoag", "name": "Laoag", "region": "Ilocos and Cordillera", "center": [18.197, 120.593], "bbox": [18.137, 120.5298, 18.257, 120.6562], "towns": [["Laoag", 18.197, 120.593]] },
    { "id": "mactan", "name": "Lapu-Lapu and Mactan", "region": "Central Visayas", "center": [10.31, 123.97], "bbox": [10.25, 123.909, 10.37, 124.031], "towns": [["Lapu-Lapu", 10.31, 123.97]] },
    { "id": "legazpi", "name": "Legazpi and Daraga", "region": "Bicol", "center": [13.139, 123.735], "bbox": [13.079, 123.6734, 13.199, 123.7966], "towns": [["Legazpi", 13.139, 123.744], ["Daraga", 13.148, 123.713]] },
    { "id": "lipa", "name": "Lipa", "region": "Southern Luzon", "center": [13.941, 121.163], "bbox": [13.891, 121.1115, 13.991, 121.2145], "towns": [["Lipa", 13.941, 121.163]] },
    { "id": "lucena", "name": "Lucena", "region": "Southern Luzon", "center": [13.938, 121.617], "bbox": [13.888, 121.5655, 13.988, 121.6685], "towns": [["Lucena", 13.938, 121.617]] },
    { "id": "makati", "name": "Makati", "region": "Metro Manila", "center": [14.5547, 121.0244], "bbox": [14.5247, 120.9934, 14.5847, 121.0554], "towns": [["Makati", 14.5547, 121.0244]] },
    { "id": "malapascua", "name": "Malapascua", "region": "Central Visayas", "center": [11.33, 124.115], "bbox": [11.3, 124.0844, 11.36, 124.1456], "towns": [["Malapascua", 11.33, 124.115]] },
    { "id": "manila", "name": "Manila", "region": "Metro Manila", "center": [14.5906, 120.981], "bbox": [14.5456, 120.9345, 14.6356, 121.0275], "towns": [["Manila", 14.5906, 120.981]] },
    { "id": "moalboal", "name": "Moalboal", "region": "Central Visayas", "center": [9.94, 123.39], "bbox": [9.88, 123.3291, 10.0, 123.4509], "towns": [["Moalboal", 9.94, 123.39]] },
    { "id": "naga", "name": "Naga (Camarines Sur)", "region": "Bicol", "center": [13.621, 123.195], "bbox": [13.571, 123.1436, 13.671, 123.2464], "towns": [["Naga", 13.621, 123.195]] },
    { "id": "nasugbu", "name": "Nasugbu", "region": "Southern Luzon", "center": [14.07, 120.632], "bbox": [14.0, 120.5598, 14.14, 120.7042], "towns": [["Nasugbu", 14.07, 120.632]] },
    { "id": "olongapo", "name": "Olongapo and Subic", "region": "Central Luzon", "center": [14.83, 120.28], "bbox": [14.76, 120.2076, 14.9, 120.3524], "towns": [["Olongapo", 14.838, 120.284], ["Subic Bay Freeport", 14.795, 120.285], ["Subic town", 14.878, 120.235]] },
    { "id": "ormoc", "name": "Ormoc", "region": "Eastern Visayas", "center": [11.006, 124.607], "bbox": [10.956, 124.5561, 11.056, 124.6579], "towns": [["Ormoc", 11.006, 124.607]] },
    { "id": "oslob", "name": "Oslob", "region": "Central Visayas", "center": [9.47, 123.38], "bbox": [9.4, 123.309, 9.54, 123.451], "towns": [["Oslob", 9.47, 123.38]] },
    { "id": "pagadian", "name": "Pagadian", "region": "Zamboanga Peninsula", "center": [7.827, 123.437], "bbox": [7.777, 123.3865, 7.877, 123.4875], "towns": [["Pagadian", 7.827, 123.437]] },
    { "id": "pagudpud", "name": "Pagudpud", "region": "Ilocos and Cordillera", "center": [18.561, 120.787], "bbox": [18.501, 120.7237, 18.621, 120.8503], "towns": [["Pagudpud", 18.561, 120.787]] },
    { "id": "panglao", "name": "Panglao", "region": "Central Visayas", "center": [9.58, 123.77], "bbox": [9.51, 123.699, 9.65, 123.841], "towns": [["Panglao", 9.58, 123.77]] },
    { "id": "pasay", "name": "Pasay and Parañaque", "region": "Metro Manila", "center": [14.515, 121.0], "bbox": [14.47, 120.9535, 14.56, 121.0465], "towns": [["Pasay", 14.5378, 121.0014], ["Parañaque", 14.493, 121.01]] },
    { "id": "ortigas", "name": "Pasig and Mandaluyong (Ortigas)", "region": "Metro Manila", "center": [14.584, 121.06], "bbox": [14.554, 121.029, 14.614, 121.091], "towns": [["Pasig", 14.587, 121.064], ["Mandaluyong", 14.58, 121.036]] },
    { "id": "puerto-galera", "name": "Puerto Galera", "region": "Palawan and Mindoro", "center": [13.502, 120.954], "bbox": [13.442, 120.8923, 13.562, 121.0157], "towns": [["Puerto Galera", 13.502, 120.954]] },
    { "id": "puerto-princesa", "name": "Puerto Princesa", "region": "Palawan and Mindoro", "center": [9.7392, 118.7353], "bbox": [9.6692, 118.6643, 9.8092, 118.8063], "towns": [["Puerto Princesa", 9.7392, 118.7353]] },
    { "id": "quezon-city", "name": "Quezon City", "region": "Metro Manila", "center": [14.651, 121.049], "bbox": [14.591, 120.987, 14.711, 121.111], "towns": [["Quezon City", 14.651, 121.049]] },
    { "id": "roxas-city", "name": "Roxas City", "region": "Western Visayas", "center": [11.585, 122.751], "bbox": [11.535, 122.7, 11.635, 122.802], "towns": [["Roxas City", 11.585, 122.751]] },
    { "id": "sagada", "name": "Sagada", "region": "Ilocos and Cordillera", "center": [17.084, 120.9], "bbox": [17.044, 120.8582, 17.124, 120.9418], "towns": [["Sagada", 17.084, 120.9]] },
    { "id": "samal", "name": "Samal Island", "region": "Davao and Southern Mindanao", "center": [7.07, 125.72], "bbox": [7.0, 125.6495, 7.14, 125.7905], "towns": [["Samal Island", 7.07, 125.72]] },
    { "id": "san-fernando-pampanga", "name": "San Fernando (Pampanga)", "region": "Central Luzon", "center": [15.03, 120.69], "bbox": [14.98, 120.6382, 15.08, 120.7418], "towns": [["San Fernando", 15.03, 120.69]] },
    { "id": "san-fernando-la-union", "name": "San Fernando and San Juan (La Union)", "region": "Ilocos and Cordillera", "center": [16.64, 120.32], "bbox": [16.56, 120.2365, 16.72, 120.4035], "towns": [["San Fernando", 16.616, 120.317], ["San Juan", 16.672, 120.337]] },
    { "id": "laiya", "name": "San Juan (Laiya)", "region": "Southern Luzon", "center": [13.68, 121.4], "bbox": [13.61, 121.328, 13.75, 121.472], "towns": [["San Juan", 13.68, 121.4]] },
    { "id": "san-pablo", "name": "San Pablo (Laguna)", "region": "Southern Luzon", "center": [14.068, 121.325], "bbox": [14.018, 121.2735, 14.118, 121.3765], "towns": [["San Pablo", 14.068, 121.325]] },
    { "id": "santa-rosa", "name": "Santa Rosa (Laguna)", "region": "Southern Luzon", "center": [14.3, 121.1], "bbox": [14.25, 121.0484, 14.35, 121.1516], "towns": [["Santa Rosa", 14.3, 121.1]] },
    { "id": "santiago", "name": "Santiago (Isabela)", "region": "Cagayan Valley and Batanes", "center": [16.688, 121.549], "bbox": [16.638, 121.4968, 16.738, 121.6012], "towns": [["Santiago", 16.688, 121.549]] },
    { "id": "siargao", "name": "Siargao (General Luna)", "region": "Northern Mindanao and Caraga", "center": [9.79, 126.14], "bbox": [9.71, 126.0588, 9.87, 126.2212], "towns": [["General Luna", 9.79, 126.14]] },
    { "id": "siquijor", "name": "Siquijor", "region": "Central Visayas", "center": [9.19, 123.56], "bbox": [9.07, 123.4384, 9.31, 123.6816], "towns": [["Siquijor", 9.214, 123.515], ["San Juan", 9.16, 123.495], ["Larena", 9.248, 123.592], ["Lazi", 9.128, 123.634], ["Maria", 9.196, 123.655]] },
    { "id": "sorsogon", "name": "Sorsogon City", "region": "Bicol", "center": [12.974, 124.005], "bbox": [12.924, 123.9537, 13.024, 124.0563], "towns": [["Sorsogon", 12.974, 124.005]] },
    { "id": "surigao", "name": "Surigao City", "region": "Northern Mindanao and Caraga", "center": [9.787, 125.495], "bbox": [9.737, 125.4443, 9.837, 125.5457], "towns": [["Surigao City", 9.787, 125.495]] },
    { "id": "tacloban", "name": "Tacloban", "region": "Eastern Visayas", "center": [11.244, 125.0], "bbox": [11.184, 124.9388, 11.304, 125.0612], "towns": [["Tacloban", 11.244, 125.0]] },
    { "id": "tagaytay", "name": "Tagaytay", "region": "Southern Luzon", "center": [14.11, 120.96], "bbox": [14.05, 120.8981, 14.17, 121.0219], "towns": [["Tagaytay", 14.11, 120.96]] },
    { "id": "tagbilaran", "name": "Tagbilaran", "region": "Central Visayas", "center": [9.65, 123.855], "bbox": [9.61, 123.8144, 9.69, 123.8956], "towns": [["Tagbilaran", 9.65, 123.855]] },
    { "id": "taguig", "name": "Taguig (BGC)", "region": "Metro Manila", "center": [14.535, 121.055], "bbox": [14.505, 121.024, 14.565, 121.086], "towns": [["Taguig", 14.535, 121.055]] },
    { "id": "tagum", "name": "Tagum", "region": "Davao and Southern Mindanao", "center": [7.447, 125.807], "bbox": [7.397, 125.7566, 7.497, 125.8574], "towns": [["Tagum", 7.447, 125.807]] },
    { "id": "tarlac", "name": "Tarlac City", "region": "Central Luzon", "center": [15.48, 120.59], "bbox": [15.42, 120.5277, 15.54, 120.6523], "towns": [["Tarlac City", 15.48, 120.59]] },
    { "id": "tuguegarao", "name": "Tuguegarao", "region": "Cagayan Valley and Batanes", "center": [17.613, 121.727], "bbox": [17.553, 121.664, 17.673, 121.79], "towns": [["Tuguegarao", 17.613, 121.727]] },
    { "id": "vigan", "name": "Vigan", "region": "Ilocos and Cordillera", "center": [17.575, 120.387], "bbox": [17.525, 120.3346, 17.625, 120.4394], "towns": [["Vigan", 17.575, 120.387]] },
    { "id": "zamboanga", "name": "Zamboanga City", "region": "Zamboanga Peninsula", "center": [6.91, 122.075], "bbox": [6.85, 122.0146, 6.97, 122.1354], "towns": [["Zamboanga City", 6.91, 122.075]] }
  ],

  // Order of the regions in the Place menu and on the landing page.
  REGIONS: ["Central Luzon", "Metro Manila", "Ilocos and Cordillera", "Cagayan Valley and Batanes", "Southern Luzon", "Bicol", "Palawan and Mindoro", "Western Visayas", "Central Visayas", "Eastern Visayas", "Northern Mindanao and Caraga", "Davao and Southern Mindanao", "Zamboanga Peninsula"],

  // How many places each saved list holds, shown on the landing page.
  HOTEL_COUNTS: {"bulacan": 206, "baguio": 313, "angeles": 219, "san-fernando-pampanga": 45, "olongapo": 121, "tarlac": 22, "cabanatuan": 53, "dagupan": 37, "san-fernando-la-union": 116, "vigan": 70, "laoag": 49, "tuguegarao": 45, "santiago": 16, "baler": 79, "balanga": 24, "alaminos": 69, "manila": 348, "makati": 259, "quezon-city": 221, "pasay": 204, "taguig": 83, "ortigas": 126, "pagudpud": 42, "sagada": 87, "banaue": 36, "bolinao": 15, "cauayan": 21, "basco": 24, "tagaytay": 171, "batangas-city": 58, "lipa": 32, "nasugbu": 19, "calamba": 132, "santa-rosa": 36, "antipolo": 76, "lucena": 36, "san-pablo": 27, "puerto-galera": 82, "laiya": 19, "naga": 63, "legazpi": 91, "sorsogon": 14, "daet": 31, "donsol": 16, "puerto-princesa": 176, "el-nido": 200, "coron": 173, "calapan": 15, "boracay": 272, "iloilo": 136, "bacolod": 88, "kalibo": 37, "roxas-city": 39, "guimaras": 17, "cebu-city": 366, "mactan": 220, "moalboal": 120, "oslob": 34, "bantayan": 12, "malapascua": 37, "panglao": 218, "tagbilaran": 125, "dumaguete": 123, "siquijor": 98, "tacloban": 101, "ormoc": 38, "cagayan-de-oro": 98, "camiguin": 55, "iligan": 32, "butuan": 68, "siargao": 111, "surigao": 36, "davao": 316, "samal": 25, "general-santos": 74, "tagum": 58, "cotabato": 22, "zamboanga": 73, "dipolog": 72, "pagadian": 31},

  // Outline of Bulacan province as [lat, lng] points, simplified from the
  // OpenStreetMap boundary. Hotels outside it are left out.
  BOUNDARY: [
    [14.8484, 121.3355], [14.911, 121.3407], [14.9471, 121.3384], [14.9967, 121.3484], [15.1607, 121.317], [15.1987, 121.3123], [15.2024, 121.251], [15.2093, 121.2466],
    [15.2095, 121.2427], [15.2027, 121.2383], [15.2035, 121.2368], [15.2118, 121.2389], [15.2075, 121.2355], [15.2181, 121.2149], [15.2226, 121.2117], [15.2215, 121.2031],
    [15.2237, 121.2035], [15.2356, 121.1945], [15.238, 121.197], [15.2418, 121.1934], [15.2552, 121.1894], [15.2557, 121.1844], [15.2593, 121.1819], [15.2623, 121.1873],
    [15.2669, 121.186], [15.265, 121.1798], [15.2678, 121.1773], [15.2709, 121.1801], [15.272, 121.1451], [15.2659, 121.1159], [15.269, 121.0773], [15.2626, 121.0508],
    [15.2529, 121.0366], [15.2525, 121.021], [15.2462, 121.0049], [15.2356, 120.999], [15.2273, 120.9851], [15.2277, 120.9783], [15.2298, 120.977], [15.2267, 120.9583],
    [15.2285, 120.9537], [15.2231, 120.9497], [15.2221, 120.9428], [15.2179, 120.9388], [15.2115, 120.9121], [15.2131, 120.9033], [15.2028, 120.9031], [15.192, 120.8985],
    [15.1914, 120.8948], [15.1856, 120.8909], [15.1849, 120.8861], [15.1806, 120.8846], [15.1815, 120.8819], [15.1783, 120.8787], [15.1828, 120.8762], [15.1796, 120.875],
    [15.1773, 120.8785], [15.1802, 120.8878], [15.1886, 120.9019], [15.1972, 120.9065], [15.2097, 120.9069], [15.2063, 120.9142], [15.2068, 120.9342], [15.1849, 120.9332],
    [15.1744, 120.9232], [15.1657, 120.9252], [15.1565, 120.9231], [15.1525, 120.9255], [15.1514, 120.9234], [15.1469, 120.9322], [15.1434, 120.9339], [15.1407, 120.9424],
    [15.132, 120.9521], [15.1256, 120.952], [15.116, 120.9426], [15.1111, 120.9446], [15.1074, 120.9315], [15.0922, 120.9249], [15.0909, 120.914], [15.0791, 120.899],
    [15.0718, 120.898], [15.0591, 120.9076], [15.0515, 120.915], [15.0497, 120.9223], [15.046, 120.9248], [15.0434, 120.9234], [15.0381, 120.9326], [15.0331, 120.9274],
    [15.0366, 120.9204], [15.0347, 120.9123], [15.0299, 120.9095], [15.0225, 120.9109], [15.0221, 120.9035], [15.0146, 120.8912], [15.0147, 120.8827], [15.0102, 120.876],
    [15.0087, 120.8761], [15.0106, 120.8798], [15.0075, 120.8782], [15.0038, 120.8811], [14.9996, 120.8768], [14.9981, 120.8852], [14.9962, 120.8857], [14.9981, 120.8829],
    [14.9967, 120.881], [14.9955, 120.884], [14.9912, 120.8852], [14.9908, 120.8794], [14.982, 120.8792], [14.978, 120.8506], [14.956, 120.8499], [14.9547, 120.8384],
    [14.9567, 120.8298], [14.9448, 120.8038], [14.9245, 120.7722], [14.9304, 120.7524], [14.9285, 120.732], [14.9049, 120.7302], [14.8999, 120.7318], [14.8949, 120.7298],
    [14.8936, 120.7266], [14.8757, 120.7184], [14.8715, 120.7234], [14.8701, 120.7218], [14.8697, 120.7239], [14.8671, 120.7237], [14.8507, 120.7111], [14.835, 120.7063],
    [14.8275, 120.7011], [14.8218, 120.7043], [14.8038, 120.6883], [14.8028, 120.6845], [14.7981, 120.6867], [14.7783, 120.6836], [14.7476, 120.6847], [14.67, 120.6767],
    [14.6132, 120.7301], [14.61, 120.7537], [14.6103, 120.7744], [14.6011, 120.7917], [14.6167, 120.8208], [14.6247, 120.8297], [14.6395, 120.8395], [14.6879, 120.8875],
    [14.7042, 120.9115], [14.7125, 120.9152], [14.7128, 120.9189], [14.6884, 120.9455], [14.6942, 120.9524], [14.7297, 120.9258], [14.7366, 120.9267], [14.7334, 120.9346],
    [14.7371, 120.9368], [14.7374, 120.9415], [14.7338, 120.9442], [14.734, 120.9496], [14.7199, 120.9595], [14.724, 120.9678], [14.722, 120.9699], [14.7258, 120.9756],
    [14.7247, 120.9813], [14.7257, 120.9832], [14.7356, 120.9778], [14.736, 120.981], [14.7572, 120.9889], [14.7564, 120.9948], [14.7584, 120.9978], [14.7534, 121.0009],
    [14.7631, 121.0234], [14.7723, 121.0271], [14.7742, 121.0235], [14.7747, 121.0272], [14.7765, 121.0258], [14.7779, 121.028], [14.7793, 121.0248], [14.7815, 121.0304],
    [14.7843, 121.0305], [14.7829, 121.0324], [14.7853, 121.0384], [14.7798, 121.0457], [14.7832, 121.0499], [14.7827, 121.0552], [14.7808, 121.0591], [14.7775, 121.0594],
    [14.7788, 121.0627], [14.7749, 121.0628], [14.7776, 121.0657], [14.7738, 121.0666], [14.7759, 121.0715], [14.7719, 121.072], [14.7767, 121.0771], [14.7712, 121.081],
    [14.7749, 121.0822], [14.7736, 121.0865], [14.768, 121.087], [14.7696, 121.0892], [14.7674, 121.0921], [14.771, 121.0944], [14.7684, 121.0966], [14.7715, 121.0987],
    [14.769, 121.0999], [14.77, 121.1062], [14.777, 121.1101], [14.7813, 121.1164], [14.7872, 121.1176], [14.7847, 121.1212], [14.7884, 121.1247], [14.7873, 121.1266],
    [14.793, 121.1247], [14.7915, 121.1278], [14.794, 121.1269], [14.7935, 121.1302], [14.7995, 121.1318], [14.8098, 121.1492], [14.8158, 121.1534], [14.8233, 121.1549],
    [14.8309, 121.1729], [14.8353, 121.1897], [14.8377, 121.2205], [14.8314, 121.2303], [14.8326, 121.2343], [14.8292, 121.2528], [14.8348, 121.33], [14.841, 121.3326],
    [14.8492, 121.331], [14.8484, 121.3355]
  ]
};
