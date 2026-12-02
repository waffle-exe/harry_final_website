import { PHOTO } from "./images.js";

export const CROWD_LABELS = ["Very quiet", "Quiet", "Moderate", "Busy", "Crowded"];

export const TRIP_TYPES = [
  { id: "solo", title: "Solo trips", icon: "user", text: "Travel at your own pace with scenic, safe and easy-to-plan routes." },
  { id: "couple", title: "Couple trips", icon: "heart", text: "Quiet stays, beautiful views and time for just the two of you." },
  { id: "friends", title: "Friends trips", icon: "users", text: "Road trips, treks and group stays that are easy to split and plan." },
  { id: "bachelorette", title: "Bachelorette trips", icon: "sparkle", text: "Relaxed, photo-worthy getaways to celebrate before the big day." },
  { id: "family", title: "Family trips", icon: "home", text: "Comfortable itineraries that work for kids, parents and grandparents." },
];

/*
  SAMPLE DATA
  These are only used until you add your own data from the admin portal
  (or press "Load sample data" there). Once Firebase has packages, gems,
  offers or reviews, the live data replaces these automatically.
*/
const BASE_IN = ["Accommodation on twin sharing", "Daily breakfast", "Private cab for all transfers and sightseeing", "All toll, parking and driver charges", "24/7 trip support"];
const BASE_OUT = ["Flights or train tickets to the start point", "Lunch and dinner unless mentioned", "Personal expenses, tips and entry tickets", "Anything not listed in inclusions"];
const pkg = (o) => ({ active: true, inclusions: BASE_IN, exclusions: BASE_OUT, ...o });

export const SEED_PACKAGES = [
  pkg({ id: "kashmir-valley", name: "Kashmir Valley", region: "Jammu & Kashmir", days: "6N / 7D", price: 28999, category: "mountains", tag: "Bestseller", img: PHOTO.kashmir, blurb: "Houseboats, meadows and snow-capped peaks.", details: "Wake up on a Dal Lake houseboat, ride a gondola in Gulmarg and walk through the green meadows of Pahalgam. A relaxed Kashmir itinerary with comfortable stays.", itinerary: ["Day 1: Arrive in Srinagar, houseboat check-in and shikara ride", "Day 2: Mughal gardens and old city walk", "Day 3: Srinagar to Gulmarg, gondola ride", "Day 4: Gulmarg to Pahalgam via Awantipora", "Day 5: Betaab Valley and Aru Valley", "Day 6: Free morning and shopping, return to Srinagar", "Day 7: Departure"], trips: ["couple", "family", "friends"], lat: 34.08, lng: 74.8, order: 1 }),
  pkg({ id: "manali-shimla", name: "Manali & Shimla", region: "Himachal Pradesh", days: "5N / 6D", price: 19999, category: "mountains", tag: "Honeymoon", img: PHOTO.manali, blurb: "Pine forests, mountain passes and cosy stays.", details: "Two classic hill stations in one easy trip, with the Mall Road of Shimla, the Solang Valley of Manali and the scenic drive in between.", itinerary: ["Day 1: Arrive in Shimla, Mall Road and Ridge", "Day 2: Kufri day trip", "Day 3: Shimla to Manali via Kullu", "Day 4: Solang Valley and Atal Tunnel", "Day 5: Old Manali, Hadimba Temple", "Day 6: Departure"], trips: ["couple", "friends", "family"], lat: 32.24, lng: 77.19, order: 2 }),
  pkg({ id: "ladakh-expedition", name: "Ladakh Expedition", region: "Ladakh", days: "7N / 8D", price: 38499, category: "mountains", tag: "Adventure", img: PHOTO.ladakh, blurb: "High-altitude lakes and dramatic landscapes.", details: "Pangong, Nubra and Leh with time to acclimatise. Inner line permits and oxygen support are arranged by our team.", itinerary: ["Day 1: Arrive in Leh and rest to acclimatise", "Day 2: Leh local sightseeing, Shanti Stupa", "Day 3: Leh to Nubra via Khardung La", "Day 4: Hunder sand dunes and Diskit", "Day 5: Nubra to Pangong Lake", "Day 6: Pangong to Leh via Chang La", "Day 7: Sangam, Magnetic Hill, Hall of Fame", "Day 8: Departure"], trips: ["solo", "friends"], lat: 34.15, lng: 77.58, order: 3 }),
  pkg({ id: "kerala-backwaters", name: "Kerala Backwaters", region: "Kerala", days: "5N / 6D", price: 24999, category: "rivers", tag: "Family", img: PHOTO.kerala, blurb: "Houseboat cruises through calm green waterways.", details: "Cochin, Munnar-style hills and a full night on an Alleppey houseboat. Easy pace, suitable for kids and grandparents.", itinerary: ["Day 1: Arrive in Kochi, Fort Kochi walk", "Day 2: Kochi to Thekkady, spice plantation", "Day 3: Thekkady to Alleppey", "Day 4: Houseboat cruise with all meals", "Day 5: Kumarakom bird sanctuary", "Day 6: Departure"], trips: ["couple", "family", "bachelorette"], lat: 9.5, lng: 76.34, order: 4 }),
  pkg({ id: "munnar-tea-hills", name: "Munnar Tea Hills", region: "Kerala", days: "4N / 5D", price: 17999, category: "mountains", tag: "Relaxing", img: PHOTO.munnar, blurb: "Mist-covered tea estates and cool mornings.", details: "A slow trip through tea estates, viewpoints and waterfalls with a stay among the plantations.", itinerary: ["Day 1: Kochi to Munnar via Cheeyappara waterfalls", "Day 2: Tea museum, Mattupetty Dam, Echo Point", "Day 3: Eravikulam National Park, Top Station", "Day 4: Free day, optional trek", "Day 5: Return and departure"], trips: ["solo", "couple", "family"], lat: 10.09, lng: 77.06, order: 5 }),
  pkg({ id: "uttarakhand-trails", name: "Uttarakhand Trails", region: "Uttarakhand", days: "6N / 7D", price: 21999, category: "mountains", tag: "Trekking", img: PHOTO.uttarakhand, blurb: "Winding mountain roads and forest trails.", details: "Rishikesh to Mussoorie and the forest trails around Chopta. Includes an easy guided trek.", itinerary: ["Day 1: Arrive in Rishikesh, Ganga aarti", "Day 2: River rafting and Laxman Jhula", "Day 3: Rishikesh to Mussoorie", "Day 4: Mussoorie to Chopta", "Day 5: Tungnath and Chandrashila trek", "Day 6: Chopta to Haridwar", "Day 7: Departure"], trips: ["solo", "friends"], lat: 30.46, lng: 78.07, order: 6 }),
  pkg({ id: "coorg-rivers-coffee", name: "Coorg Rivers & Coffee", region: "Karnataka", days: "4N / 5D", price: 23499, category: "rivers", tag: "Nature", img: PHOTO.coorg, blurb: "Turquoise rivers, plantations and slow mornings.", details: "Plantation homestays, waterfalls and the Dubare elephant camp, an easy getaway from Bengaluru.", itinerary: ["Day 1: Bengaluru to Coorg, plantation check-in", "Day 2: Abbey Falls, Raja's Seat, Madikeri Fort", "Day 3: Dubare Elephant Camp and river rafting", "Day 4: Talacauvery and Bhagamandala", "Day 5: Return to Bengaluru"], trips: ["friends", "bachelorette", "couple"], lat: 12.42, lng: 75.74, order: 7 }),
  pkg({ id: "iceland-rivers-canyons", name: "Iceland Rivers & Canyons", region: "Iceland", days: "6N / 7D", price: 124999, category: "rivers", tag: "International", img: PHOTO.iceland, blurb: "Glacial rivers carving through green canyons.", details: "The Golden Circle, the south coast waterfalls and the Fjadrargljufur canyon. Visa assistance available on request.", itinerary: ["Day 1: Arrive in Reykjavik", "Day 2: Golden Circle: Thingvellir, Geysir, Gullfoss", "Day 3: South coast: Seljalandsfoss and Skogafoss", "Day 4: Fjadrargljufur canyon and Vik black sand beach", "Day 5: Glacier walk at Solheimajokull", "Day 6: Blue Lagoon", "Day 7: Departure"], inclusions: ["Accommodation on twin sharing", "Daily breakfast", "Airport transfers and rental car", "Guided glacier walk", "Visa documentation help"], trips: ["couple", "friends", "bachelorette"], order: 8 }),
];

/* Less crowded places (sample details, replace with your own research) */
export const SEED_GEMS = [
  { id: "tirthan-valley", name: "Tirthan Valley", region: "Himachal Pradesh", blurb: "Riverside stays, pine forests and trout streams, away from the Manali rush.", season: "Mar – Jun", days: "3–4 days", crowd: 1, trips: ["solo", "couple", "friends"], img: PHOTO.uttarakhand, pos: "center 30%", lat: 31.63, lng: 77.45, order: 1, active: true },
  { id: "chopta", name: "Chopta", region: "Uttarakhand", blurb: "Meadows and forest trails on the way to Tungnath, still calm and unspoiled.", season: "Apr – Jun", days: "3–4 days", crowd: 2, trips: ["solo", "friends", "couple"], img: PHOTO.manali, pos: "center 65%", lat: 30.38, lng: 79.09, order: 2, active: true },
  { id: "ziro-valley", name: "Ziro Valley", region: "Arunachal Pradesh", blurb: "Rice fields, pine-covered hills and the warm culture of the Apatani people.", season: "Mar – Oct", days: "4–5 days", crowd: 1, trips: ["solo", "couple", "friends"], img: PHOTO.munnar, pos: "center 40%", lat: 27.55, lng: 93.83, order: 3, active: true },
  { id: "gurez-valley", name: "Gurez Valley", region: "Jammu & Kashmir", blurb: "A remote valley of clear rivers and snow peaks, reachable mostly in summer.", season: "Jun – Sep", days: "3–4 days", crowd: 1, trips: ["solo", "friends"], img: PHOTO.kashmir, pos: "center 70%", lat: 34.63, lng: 74.84, order: 4, active: true },
  { id: "majuli", name: "Majuli", region: "Assam", blurb: "One of the largest river islands in the world, with quiet villages and monasteries.", season: "Oct – Mar", days: "2–3 days", crowd: 2, trips: ["solo", "couple", "family"], img: PHOTO.coorg, pos: "center 55%", lat: 26.95, lng: 94.17, order: 5, active: true },
  { id: "munsiyari", name: "Munsiyari", region: "Uttarakhand", blurb: "A Himalayan village facing the Panchachuli peaks, far from the usual hill-station crowds.", season: "Apr – Jun", days: "4–5 days", crowd: 2, trips: ["solo", "couple", "family", "friends"], img: PHOTO.ladakh, pos: "center 45%", lat: 30.07, lng: 80.24, order: 6, active: true },
];

/* Everything that appears as a pin on the interactive map (built from live data) */
export function buildPlaces(packages, gems) {
  return [
    ...packages.filter((p) => p.lat != null && p.lng != null).map((p) => ({
      id: `p${p.id}`, ref: p.id, kind: "popular", name: p.name, region: p.region, blurb: p.blurb, img: p.img,
      lat: p.lat, lng: p.lng, extra: `${p.days} · from ₹${Number(p.price).toLocaleString("en-IN")}`,
    })),
    ...gems.filter((g) => g.lat != null && g.lng != null).map((g) => ({
      id: g.id, ref: g.id, kind: "gem", name: g.name, region: g.region, blurb: g.blurb, img: g.img,
      lat: g.lat, lng: g.lng, extra: `${CROWD_LABELS[(g.crowd || 1) - 1]} · Best ${g.season}`,
    })),
  ];
}

/* Sample trips for the live tracker demo */
export const TRACKS = [
  {
    id: "cab-manali", label: "Delhi to Manali", mode: "Cab", minutes: 720, km: 540, ref: "YV-1042",
    points: [
      { name: "Delhi", lat: 28.6139, lng: 77.209 },
      { name: "Chandigarh", lat: 30.7333, lng: 76.7794 },
      { name: "Bilaspur", lat: 31.3333, lng: 76.75 },
      { name: "Mandi", lat: 31.7082, lng: 76.932 },
      { name: "Kullu", lat: 31.9579, lng: 77.1095 },
      { name: "Manali", lat: 32.2432, lng: 77.1892 },
    ],
  },
  {
    id: "flight-srinagar", label: "Delhi to Srinagar", mode: "Flight", minutes: 95, km: 650, ref: "YV-2210",
    points: [
      { name: "Delhi", lat: 28.6139, lng: 77.209 },
      { name: "Over Chandigarh", lat: 30.7333, lng: 76.7794 },
      { name: "Over Jammu", lat: 32.7266, lng: 74.857 },
      { name: "Srinagar", lat: 34.0837, lng: 74.7973 },
    ],
  },
  {
    id: "cab-munnar", label: "Kochi to Munnar", mode: "Cab", minutes: 270, km: 130, ref: "YV-3307",
    points: [
      { name: "Kochi", lat: 9.9312, lng: 76.2673 },
      { name: "Kothamangalam", lat: 10.06, lng: 76.635 },
      { name: "Adimali", lat: 10.014, lng: 76.956 },
      { name: "Munnar", lat: 10.0889, lng: 77.0595 },
    ],
  },
];

export const SEED_OFFERS = [
  { code: "YATRA10", title: "10% off on holiday packages", text: "Save 10% (up to ₹3,000) on bookings above ₹15,000.", type: "percent", value: 10, maxDiscount: 3000, minAmount: 15000, active: true, showOnSite: true },
  { code: "FLAT1500", title: "₹1,500 off on your trip", text: "Flat ₹1,500 off on bookings above ₹20,000.", type: "flat", value: 1500, minAmount: 20000, active: true, showOnSite: true },
  { code: "HOLIDAY26", title: "5% off, no minimum", text: "A little extra for planning ahead. Valid on any holiday package.", type: "percent", value: 5, maxDiscount: 2000, minAmount: 0, active: true, showOnSite: true },
];

export const DEFAULT_SETTINGS = {
  email: "hello@yatraventures.example",
  phone: "+91 00000 00000",
  whatsapp: "",
  address: "",
  taxPercent: 5,
};

export const SERVICES = [
  { icon: "plane", title: "Flights", text: "Compare fares across airlines and book domestic and international flights in minutes.", tab: "flights", cta: "Search flights" },
  { icon: "car", title: "Cabs", text: "Airport transfers, outstation trips and local rentals with verified drivers.", tab: "cabs", cta: "Book a cab" },
  { icon: "mountain", title: "Holidays", text: "Handpicked itineraries with stays, sightseeing and transfers taken care of.", tab: "holidays", cta: "Explore holidays" },
];

export const STEPS = [
  { icon: "search", title: "Search", text: "Tell us where you want to go, when, and how many are travelling." },
  { icon: "tag", title: "Compare and choose", text: "See clear prices and inclusions, then pick what suits your plan and budget." },
  { icon: "pin", title: "Book and travel", text: "Confirm securely and get on your way. We are with you at every step." },
];

export const STATS = [
  { value: 2.5, suffix: "M+", label: "Happy travellers", decimals: 1 },
  { value: 850, suffix: "+", label: "Destinations covered", decimals: 0 },
  { value: 24, suffix: "/7", label: "Customer support", decimals: 0 },
  { value: 4.8, suffix: "/5", label: "Average rating", decimals: 1 },
];

export const SEED_TESTIMONIALS = [
  { name: "Ananya Sharma", rating: 5, active: true, trip: "Kashmir Valley, 6N / 7D", text: "Everything was planned perfectly, from the flights to the houseboat stay. We just had to enjoy the trip." },
  { name: "Rohit Verma", rating: 5, active: true, trip: "Manali & Shimla, 5N / 6D", text: "Transparent pricing and a very responsive team. The cab was on time at every pickup." },
  { name: "Meera Nair", rating: 5, active: true, trip: "Kerala Backwaters, 5N / 6D", text: "A calm, beautifully organised holiday for our whole family. We will book with Yatra Ventures again." },
];