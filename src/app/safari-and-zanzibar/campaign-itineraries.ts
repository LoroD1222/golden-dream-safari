import type {Accommodation, ItineraryDay, ItineraryRouteStop} from "@/features/itinerary/model";
import type {SafariZanzibarPackageId} from "@/features/quote/model";

// Golden Dream Safaris Itinerary (1).pdf, pages 1–2 (8 days) and 3–4 (10 days).
export const coast = "/images/campaigns/zanzibar-island-aerial.webp";
export const safariBluePhoto = "/images/itineraries/swt/zanzibar-safari-blue.jpg";

const safariMeals = ["Breakfast", "Lunch", "Dinner"];
const breakfastAndLunch = ["Breakfast", "Lunch"];
const nungwiStay: Accommodation = {
  name: "Nungwi Dreams by Mantis", category: "Other", location: "Nungwi, Zanzibar",
  description: "Your beach hotel for the rest of your time on Zanzibar.",
  image: "/images/accommodations/nungwi-dreams-by-mantis.webp",
};
const serengetiStay: Accommodation = {
  name: "Tukaone Tented Camp", category: "Other", location: "Central Serengeti",
  description: "Spend the night under canvas in the Serengeti.",
  image: "/images/accommodations/tukaone-weavers-camp.webp",
};

type CampaignDay = Omit<ItineraryDay, "dayNumber"> & Required<Pick<ItineraryDay, "image" | "imageAlt">>;

const tarangire: CampaignDay = {
  id: "campaign-tarangire", title: "Arusha to Tarangire National Park", driveTime: "Arusha → Tarangire National Park → Ngare Lodge",
  summary: "Meet your guide in Arusha, then spend the day on safari in Tarangire.",
  narrative: "Your guide will meet you in Arusha and drive you to Tarangire National Park. Spend the day among baobab trees and river valleys, where elephants are often seen. Your guide will also look for giraffes, zebras, buffaloes and lions before taking you to Ngare Lodge for dinner.",
  image: "/images/itineraries/envato/tarangire-elephant-landscape.webp", imageAlt: "An elephant in Tarangire National Park",
  meals: ["Lunch", "Dinner"], activities: [],
  accommodation: {
    name: "Ngare Lodge", category: "Other", location: "Northern Tanzania",
    description: "Dinner and your first overnight stay after the Tarangire game drive.",
    image: "/images/accommodations/ngare-lodge.webp",
  },
};

const serengeti: CampaignDay = {
  id: "campaign-serengeti", title: "Karatu to Central Serengeti", driveTime: "Karatu → Central Serengeti",
  summary: "Cross the Ngorongoro highlands for an afternoon game drive on the Serengeti plains.",
  narrative: "After breakfast, travel via Karatu and through the Ngorongoro highlands. The slopes give way to open plains as you enter the Serengeti. Spend the afternoon looking for grazing herds, lions, cheetahs and leopards with your guide, then head to your tented camp for the evening.",
  image: "/images/itineraries/swt/lion-pride-resting-serengeti.jpg", imageAlt: "Lions resting on the Serengeti plains",
  meals: safariMeals, activities: [], accommodation: serengetiStay,
};

const seronera: CampaignDay = {
  id: "campaign-seronera", title: "Full-day Serengeti game drive", driveTime: "Seronera, Central Serengeti",
  summary: "Spend a full day exploring the Seronera region with your guide.",
  narrative: "Follow the rivers and open plains of Central Serengeti, pausing to look for wildlife around the rocky outcrops. Your guide will look for lions, leopards, cheetahs, elephants and other resident wildlife before you return to camp for the evening.",
  image: "/images/itineraries/swt/07-serengeti-leopard-golden-hour-safari.jpg", imageAlt: "A leopard in the Serengeti",
  meals: safariMeals, activities: [
    {id: "serengeti-balloon", title: "Optional sunrise balloon safari", description: "A sunrise hot-air balloon safari is available for $550 per person."},
  ], accommodation: serengetiStay,
};

const highlands: CampaignDay = {
  id: "campaign-ngorongoro-highlands", title: "Serengeti to Ngorongoro", driveTime: "Central Serengeti → Ngorongoro Conservation Area",
  summary: "Spend the morning on the Serengeti plains, then travel into the Ngorongoro highlands.",
  narrative: "Start with a morning game drive in the Serengeti and look for big cats and other wildlife across the plains. After lunch, leave the park and climb into the cooler Ngorongoro Conservation Area, where you’ll spend the night ahead of the crater drive.",
  image: "/images/itineraries/swt/serengeti-wildebeest-herd-with-calves.jpeg", imageAlt: "Wildebeest and their calves on the Serengeti plains",
  meals: safariMeals, activities: [],
  accommodation: {
    name: "Ngorongoro Wild Camp", category: "Other", location: "Ngorongoro Conservation Area",
    description: "An overnight in the highlands before your early start for the crater.",
    galleryImages: [
      {src: "/images/accommodations/ngorongoro-wild-camp-room.webp", alt: "Warmly lit tented room with canopy beds at Ngorongoro Wild Camp"},
      {src: "/images/accommodations/ngorongoro-wild-camp-canopy-bed.webp", alt: "Double bed with mosquito netting and bedside lamps at Ngorongoro Wild Camp"},
      {src: "/images/accommodations/ngorongoro-wild-camp.webp", alt: "Stairs leading to a raised guest tent at Ngorongoro Wild Camp"},
    ],
  },
};

const stoneTown: CampaignDay = {
  id: "campaign-crater-zanzibar", title: "Ngorongoro Crater and flight to Zanzibar", driveTime: "Ngorongoro Crater → Arusha → Stone Town",
  summary: "Explore Ngorongoro Crater before flying to Zanzibar for a night in Stone Town.",
  narrative: "Start early and descend into the crater for a game drive. Look for lions, elephants, buffaloes, hippos and black rhinos. After lunch, return to Arusha for your flight. A local representative will meet you at Zanzibar Airport and take you to Tembo House Hotel in historic Stone Town.",
  image: "/images/itineraries/swt/ngorongoro-viewpoint.jpeg", imageAlt: "Safari guests at the viewpoint overlooking Ngorongoro Crater",
  meals: breakfastAndLunch, activities: [
    {id: "arusha-zanzibar-connection", title: "Arusha to Zanzibar flight", description: "The same-day flight after the crater drive depends on flight schedules. Your itinerary may be adjusted if needed."},
  ],
  accommodation: {
    name: "Tembo House Hotel", category: "Other", location: "Stone Town, Zanzibar",
    description: "Spend your first night on Zanzibar in Stone Town after your airport transfer.",
    image: "/images/accommodations/tembo-house-hotel.webp",
  },
};

const safariBlue: CampaignDay = {
  id: "campaign-safari-blue", title: "Safari Blue and transfer to Nungwi", driveTime: "Stone Town → Safari Blue → Nungwi",
  summary: "Sail on a traditional dhow, then continue to your beach hotel in Nungwi.",
  narrative: "After breakfast, check out of your Stone Town hotel and transfer to the Safari Blue departure point. Spend the day sailing, snorkelling, swimming and visiting sandbanks, with tropical fruit and a seafood lunch. After the excursion, transfer directly to Nungwi Dreams by Mantis.",
  image: safariBluePhoto, imageAlt: "Boats on the water off Zanzibar",
  meals: breakfastAndLunch, activities: [], accommodation: nungwiStay,
};

const nungwi: CampaignDay = {
  id: "campaign-nungwi", title: "Relax in Nungwi", driveTime: "Nungwi",
  summary: "Take a leisurely day on Zanzibar’s north coast.",
  narrative: "After breakfast, spend the day at your own pace. You can relax by the pool at Nungwi Dreams by Mantis, swim in the Indian Ocean or take a stroll along the beach.",
  image: "/images/itineraries/swt/zanzibar-nungwi-beach-overwater-restaurant.jpeg", imageAlt: "A boardwalk over the water at Nungwi Beach",
  meals: ["Breakfast"], activities: [], accommodation: nungwiStay,
};

const mnemba: CampaignDay = {
  id: "campaign-mnemba", title: "Mnemba Atoll snorkelling", driveTime: "Nungwi → Mnemba Atoll → Nungwi",
  summary: "Snorkel in the waters around Mnemba Atoll and return to Nungwi for the afternoon.",
  narrative: "Travel by boat to the waters around Mnemba Atoll. Look for tropical fish and coral while snorkelling and watch for dolphins in their natural habitat. Return to your hotel for a relaxed afternoon.",
  image: coast, imageAlt: "Shallow turquoise water off Zanzibar",
  meals: ["Breakfast"], activities: [], accommodation: nungwiStay,
};

const finalBeachDay: CampaignDay = {
  ...nungwi,
  id: "campaign-nungwi-final-day",
  summary: "Spend your final full day at the hotel, on the beach or exploring Nungwi.",
  narrative: "Enjoy breakfast at your hotel and decide how you’d like to spend the day. Stay by the pool, explore Nungwi at your leisure or head down to the shore to watch the sunset.",
  image: "/images/itineraries/swt/zanzibar-indian-ocean-coastline.jpg", imageAlt: "A pier over turquoise water on the Zanzibar coast",
};

const departure: CampaignDay = {
  id: "campaign-zanzibar-departure", title: "Departure from Zanzibar", driveTime: "Nungwi → Zanzibar International Airport",
  summary: "Have breakfast before your transfer to Zanzibar International Airport.",
  narrative: "If your flight time allows, enjoy some free time at the hotel after breakfast. Your driver will collect you and take you to Zanzibar International Airport for your onward flight.",
  image: "/images/itineraries/swt/zanzibar-tropical-island-aerial.jpg", imageAlt: "Aerial view of Zanzibar’s coast and the Indian Ocean",
  meals: ["Breakfast"], activities: [],
  dropOffNote: "Share your onward flight details so your planner can confirm your hotel pickup time.",
};

export const packageExclusions = [
  "International flights and visa fees",
  "Travel and medical insurance",
  "Tips and personal expenses",
  "Meals and drinks not listed in the itinerary",
  "Optional balloon safari ($550 per person)",
];

const packageInclusions = [
  "Private 4×4 safari vehicle and English-speaking guide",
  "Park, conservation and crater fees",
  "Accommodation and meals as shown",
  "Drinking water during the safari",
  "Arusha to Zanzibar flight",
  "Safari Blue excursion with lunch and transfers",
  "Zanzibar airport transfers and infrastructure tax",
];

export const safariZanzibarItineraries = {
  "8-day": {
    summary: "Explore Tarangire, the Serengeti and Ngorongoro Crater before flying to Zanzibar for a night in Stone Town, a Safari Blue dhow excursion and three nights in Nungwi.",
    prices: [2800, 2340, 2140],
    days: [tarangire, serengeti, highlands, stoneTown, safariBlue, nungwi, finalBeachDay, departure],
    inclusions: packageInclusions,
  },
  "10-day": {
    summary: "Spend an extra day on safari in the Serengeti before heading to Zanzibar for Stone Town, a Safari Blue dhow excursion, Mnemba Atoll snorkelling and four nights in Nungwi.",
    prices: [3420, 2900, 2680],
    days: [tarangire, serengeti, seronera, highlands, stoneTown, safariBlue, nungwi, mnemba, finalBeachDay, departure],
    inclusions: [...packageInclusions, "Mnemba Atoll snorkelling and transfers"],
  },
};

export function getSafariZanzibarItinerary(packageId: SafariZanzibarPackageId) {
  const itinerary = safariZanzibarItineraries[packageId];
  const days = itinerary.days.map((day, index): ItineraryDay => ({...day, dayNumber: index + 1}));
  const extended = packageId === "10-day";
  const flightDay = extended ? 5 : 4;
  const safariBlueDay = flightDay + 1;
  const departureDay = days.length;
  const serengetiDays = `Days 2–${flightDay - 1}`;
  const ngorongoroDays = `Days ${flightDay - 1}–${flightDay}`;
  const nungwiDays = `Days ${safariBlueDay}–${departureDay - 1}`;
  const routeStops: ItineraryRouteStop[] = [
    {name: "Arusha", label: "Day 1", dayNumber: 1, coordinates: {lat: -3.3869, lng: 36.683}, description: "Meet your private guide before heading to Tarangire."},
    {name: "Tarangire National Park", label: "Day 1", dayNumber: 1, coordinates: {lat: -3.8333, lng: 36}, description: "Your first game drive takes you through baobab country and elephant habitat."},
    {name: "Karatu", label: "Day 2", dayNumber: 2, coordinates: {lat: -3.341, lng: 35.669}, description: "Travel through the highlands towards Central Serengeti."},
    {name: "Central Serengeti", label: serengetiDays, dayNumber: 2, coordinates: {lat: -2.442, lng: 34.821}, description: "Game drives on the plains and a stay at Tukaone Tented Camp."},
    {name: "Ngorongoro Crater", label: ngorongoroDays, dayNumber: flightDay, coordinates: {lat: -3.1618, lng: 35.5877}, description: "Drive down into the crater for a game drive after a night at Ngorongoro Wild Camp."},
    {name: "Arusha flight connection", label: `Day ${flightDay}`, dayNumber: flightDay, coordinates: {lat: -3.3869, lng: 36.683}, description: "Return to Arusha for the domestic flight to Zanzibar, subject to the flight schedule."},
    {name: "Zanzibar Airport arrival", label: `Day ${flightDay}`, dayNumber: flightDay, coordinates: {lat: -6.222, lng: 39.225}, description: "Meet your driver for a transfer to Stone Town."},
    {name: "Stone Town", label: `Night ${flightDay}`, dayNumber: flightDay, coordinates: {lat: -6.1659, lng: 39.2026}, description: "Spend your first night in Zanzibar at Tembo House Hotel."},
    {name: "Safari Blue", label: `Day ${safariBlueDay}`, dayNumber: safariBlueDay, coordinates: {lat: -6.3258, lng: 39.2864}, description: "Sail by dhow, snorkel and visit sandbanks before transferring to Nungwi."},
    {name: "Nungwi", label: nungwiDays, dayNumber: safariBlueDay + 1, coordinates: {lat: -5.726, lng: 39.299}, description: "Stay on Zanzibar’s north coast at Nungwi Dreams by Mantis."},
  ];
  if (extended) routeStops.push({name: "Mnemba Atoll", label: "Day 8", dayNumber: 8, coordinates: {lat: -5.8205, lng: 39.3835}, description: "Snorkel around the atoll before returning to Nungwi."});
  routeStops.push({name: "Zanzibar Airport departure", label: `Day ${departureDay}`, dayNumber: departureDay, coordinates: {lat: -6.222, lng: 39.225}, description: "Transfer from Nungwi for your onward flight."});

  return {
    ...itinerary,
    days,
    routeStops,
    destinations: [
      {name: "Tarangire National Park", days: "Day 1", image: tarangire.image, description: "Look for elephants among the baobabs on your first game drive."},
      {name: "Central Serengeti", days: serengetiDays, image: serengeti.image, description: "Explore the plains and spend a night under canvas."},
      {name: "Ngorongoro Crater", days: ngorongoroDays, image: stoneTown.image, description: "Stay in the highlands before descending into the crater."},
      {name: "Stone Town", days: `Night ${flightDay}`, image: "/images/itineraries/swt/zanzibar-stone-town7.jpg", description: "Spend your first Zanzibar night in the historic waterfront town."},
      {name: "Safari Blue", days: `Day ${safariBlueDay}`, image: safariBluePhoto, description: "Sail by dhow, swim and snorkel, with seafood lunch included."},
      {name: "Nungwi", days: nungwiDays, image: nungwi.image, description: "Settle into your beach hotel on Zanzibar’s north coast."},
      ...(extended ? [{name: "Mnemba Atoll", days: "Day 8", image: coast, description: "Take a boat to the waters around the atoll for snorkelling."}] : []),
    ],
  };
}
