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
 *   area       neighbourhood / district
 *   address    street address shown to visitors (optional)
 *   lat, lng   position of the house. In Google Maps: right-click the house
 *              and click the coordinates to copy them.
 *   heading    direction the Street View camera faces, 0-360 (0 = north,
 *              90 = east). Adjust until the house is in frame. Optional.
 *   photo      optional URL of your own photo. When set it is used instead
 *              of the Google Street View picture.
 *   rent       monthly rent, a number
 *   beds, baths, sqft
 *   available  date the house is free, YYYY-MM-DD
 *   type       e.g. "House", "Townhouse", "Duplex"
 *   features   list of short strings
 *   description  one or two sentences
 *   contact    phone or email visitors should use (optional)
 */
window.RENTMAP = {
  SAMPLE_DATA: true,
  CURRENCY: "$",
  LISTINGS: [
    {
      id: "mission-1",
      title: "Sunny two-bedroom house",
      area: "Mission District",
      address: "",
      lat: 37.7599, lng: -122.4148, heading: 0,
      rent: 3900, beds: 2, baths: 1, sqft: 980,
      available: "2027-01-01",
      type: "House",
      features: ["Backyard", "Washer / dryer", "Pets considered"],
      description: "Bright single-storey house on a quiet block, a short walk from shops, cafes and the 24th Street station.",
      contact: ""
    },
    {
      id: "noe-1",
      title: "Family home with garage",
      area: "Noe Valley",
      address: "",
      lat: 37.7502, lng: -122.4337, heading: 180,
      rent: 5600, beds: 3, baths: 2, sqft: 1650,
      available: "2027-01-15",
      type: "House",
      features: ["Garage", "Garden", "Dishwasher", "Near schools"],
      description: "Three-bedroom family home with a private garden and a one-car garage on a tree-lined street.",
      contact: ""
    },
    {
      id: "sunset-1",
      title: "Renovated house near the park",
      area: "Inner Sunset",
      address: "",
      lat: 37.7625, lng: -122.4660, heading: 0,
      rent: 4700, beds: 3, baths: 1.5, sqft: 1400,
      available: "2026-12-20",
      type: "House",
      features: ["New kitchen", "Hardwood floors", "Street parking"],
      description: "Recently renovated, two blocks from Golden Gate Park and the N tram line.",
      contact: ""
    },
    {
      id: "richmond-1",
      title: "Large four-bedroom house",
      area: "Richmond District",
      address: "",
      lat: 37.7800, lng: -122.4800, heading: 0,
      rent: 6200, beds: 4, baths: 2.5, sqft: 2100,
      available: "2027-02-01",
      type: "House",
      features: ["Garage", "Two living rooms", "Backyard", "Furnished option"],
      description: "Spacious house suited to a large family or sharers, with a garage and a fenced backyard.",
      contact: ""
    },
    {
      id: "bernal-1",
      title: "Hillside cottage",
      area: "Bernal Heights",
      address: "",
      lat: 37.7430, lng: -122.4150, heading: 90,
      rent: 3300, beds: 1, baths: 1, sqft: 720,
      available: "2026-12-15",
      type: "Cottage",
      features: ["City view", "Deck", "Cats welcome"],
      description: "Small detached cottage with a deck and open views, minutes from Cortland Avenue.",
      contact: ""
    },
    {
      id: "potrero-1",
      title: "Modern townhouse",
      area: "Potrero Hill",
      address: "",
      lat: 37.7605, lng: -122.4010, heading: 270,
      rent: 5100, beds: 2, baths: 2, sqft: 1250,
      available: "2027-01-10",
      type: "Townhouse",
      features: ["Roof terrace", "Garage", "Air conditioning"],
      description: "Three-level townhouse with a roof terrace, quick access to the freeway and the waterfront.",
      contact: ""
    },
    {
      id: "haight-1",
      title: "Victorian flat, upper floor",
      area: "Haight-Ashbury",
      address: "",
      lat: 37.7700, lng: -122.4460, heading: 0,
      rent: 4300, beds: 2, baths: 1, sqft: 1100,
      available: "2027-03-01",
      type: "Duplex",
      features: ["Bay windows", "High ceilings", "Shared garden"],
      description: "Upper unit of a classic Victorian with original details, one block from Haight Street.",
      contact: ""
    },
    {
      id: "excelsior-1",
      title: "Affordable three-bedroom",
      area: "Excelsior",
      address: "",
      lat: 37.7250, lng: -122.4300, heading: 180,
      rent: 3600, beds: 3, baths: 1, sqft: 1200,
      available: "2026-12-28",
      type: "House",
      features: ["Driveway", "Storage room", "Near bus lines"],
      description: "Practical family house with a driveway and plenty of storage, close to Mission Street buses.",
      contact: ""
    }
  ]
};
