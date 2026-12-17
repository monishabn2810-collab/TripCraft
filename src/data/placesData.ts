export type CityName = 'Bengaluru' | 'Mysuru' | 'Mangaluru' | 'Coorg';
export type PlaceCategory = 'Nature' | 'Heritage' | 'Food' | 'Shopping';
export type TravelInterest = 'All' | PlaceCategory;

export interface PlaceRecord {
  city: CityName;
  name: string;
  category: PlaceCategory;
  cost: number;
  rating: number;
  hours: number;
  zone: string;
}

export interface CityMetadata {
  name: CityName;
  tagline: string;
  imagePath: string;
  highlights: string;
}

export const CITY_METADATA: Record<CityName, CityMetadata> = {
  Bengaluru: {
    name: 'Bengaluru',
    tagline: 'Garden boulevards, colonial sandstone landmarks, and iconic filter-coffee corners.',
    imagePath: '/src/assets/images/city_bengaluru_1797515169349.jpg',
    highlights: 'Central · South · North zones',
  },
  Mysuru: {
    name: 'Mysuru',
    tagline: 'Royal Wodeyar palaces, hilltop temples, heritage markets, and evening gardens.',
    imagePath: '/src/assets/images/city_mysuru_1797515169701.jpg',
    highlights: 'Central · South · North · East zones',
  },
  Mangaluru: {
    name: 'Mangaluru',
    tagline: 'Arabian Sea beaches, centuries-old temples, painted chapels, and coastal cafes.',
    imagePath: '/src/assets/images/city_mangaluru_1797515169661.jpg',
    highlights: 'North · Central · West · East zones',
  },
  Coorg: {
    name: 'Coorg',
    tagline: 'Misty Western Ghats ridges, coffee estates, waterfalls, and Kodava heritage.',
    imagePath: '/src/assets/images/city_coorg_1797515168860.jpg',
    highlights: 'Madikeri Central · Madikeri North · Kushalnagar East',
  },
};

export const PLACES_CSV_TEXT = `city,name,category,cost,rating,hours,zone
Bengaluru,Cubbon Park,Nature,0,4.6,1.5,Central
Bengaluru,Vidhana Soudha Exterior,Heritage,0,4.7,0.75,Central
Bengaluru,Commercial Street,Shopping,300,4.4,1.5,Central
Bengaluru,Church Street Book & Cafe Walk,Food,250,4.5,1.0,Central
Bengaluru,Lalbagh Botanical Garden,Nature,30,4.7,2.0,South
Bengaluru,Tipu Sultan's Summer Palace,Heritage,20,4.3,1.0,South
Bengaluru,VV Puram Food Street,Food,220,4.6,1.5,South
Bengaluru,Jayanagar 4th Block Market,Shopping,250,4.4,1.5,South
Bengaluru,Bangalore Palace,Heritage,240,4.4,1.5,North
Bengaluru,CTR Shri Sagar Malleshwaram,Food,180,4.7,1.0,North
Mysuru,Mysuru Palace,Heritage,100,4.8,2.0,Central
Mysuru,Devaraja Market,Shopping,200,4.5,1.0,Central
Mysuru,Hotel Mylari Dosa,Food,150,4.6,0.75,Central
Mysuru,Jaganmohan Palace Art Gallery,Heritage,75,4.4,1.25,Central
Mysuru,Chamundi Hills & Temple,Nature,30,4.7,1.5,South
Mysuru,Karanji Lake Nature Park,Nature,50,4.5,1.5,East
Mysuru,St. Philomena's Cathedral,Heritage,0,4.6,1.0,North
Mysuru,Brindavan Gardens,Nature,50,4.4,2.0,North
Mangaluru,Panambur Beach,Nature,0,4.5,1.5,North
Mangaluru,Tannirbhavi Beach,Nature,0,4.6,1.5,North
Mangaluru,Kadri Manjunatha Temple,Heritage,0,4.7,1.0,Central
Mangaluru,St. Aloysius Chapel,Heritage,0,4.7,1.0,Central
Mangaluru,Pabbas Ideal Ice Cream Cafe,Food,220,4.8,1.0,Central
Mangaluru,Hampankatta Central Market,Shopping,150,4.3,1.0,Central
Mangaluru,Sultan Battery Watchtower,Heritage,20,4.3,1.0,West
Mangaluru,Pilikula Nisargadhama,Nature,100,4.5,2.0,East
Coorg,Raja's Seat Viewpoint,Nature,20,4.6,1.0,Madikeri Central
Coorg,Madikeri Fort,Heritage,0,4.4,1.0,Madikeri Central
Coorg,Omkareshwara Temple,Heritage,0,4.6,0.75,Madikeri Central
Coorg,Coorg Cuisine Kodava Kitchen,Food,450,4.6,1.25,Madikeri Central
Coorg,Abbey Falls,Nature,50,4.5,1.5,Madikeri North
Coorg,Mandalpatti Viewpoint Jeep Trail,Nature,600,4.7,2.0,Madikeri North
Coorg,Namdroling Monastery Golden Temple,Heritage,0,4.8,1.5,Kushalnagar East
Coorg,Dubare Elephant Camp,Nature,800,4.5,2.5,Kushalnagar East
Coorg,Kushalnagar Spice & Coffee Market,Shopping,400,4.4,1.0,Kushalnagar East`;

export function parsePlacesCsv(): PlaceRecord[] {
  const lines = PLACES_CSV_TEXT.trim().split('\n');
  return lines.slice(1).map((line) => {
    const [city, name, category, cost, rating, hours, zone] = line.split(',').map((s) => s.trim());
    return {
      city: city as CityName,
      name,
      category: category as PlaceCategory,
      cost: Number(cost),
      rating: Number(rating),
      hours: Number(hours),
      zone,
    };
  });
}

export const TEST_CASE_PRESETS: Array<{
  id: string;
  label: string;
  city: CityName;
  budget: number;
  hours: number;
  interest: TravelInterest;
  description: string;
}> = [
  {
    id: 'tc-1',
    label: 'Bengaluru · ₹1,000 · 8h',
    city: 'Bengaluru',
    budget: 1000,
    hours: 8,
    interest: 'All',
    description: 'Full-day multi-zone route across Central & South Bengaluru.',
  },
  {
    id: 'tc-2',
    label: 'Mysuru · ₹1,500 · 6h',
    city: 'Mysuru',
    budget: 1500,
    hours: 6,
    interest: 'Heritage',
    description: 'Heritage-prioritized Mysuru circuit with +5 interest score boost.',
  },
  {
    id: 'tc-3',
    label: 'Mangaluru · ₹500 · 4h',
    city: 'Mangaluru',
    budget: 500,
    hours: 4,
    interest: 'Nature',
    description: 'Compact coastal half-day route balancing beaches and heritage.',
  },
  {
    id: 'tc-4',
    label: 'Coorg · ₹2,000 · 10h',
    city: 'Coorg',
    budget: 2000,
    hours: 10,
    interest: 'Nature',
    description: 'Full hill-station day trip across Madikeri and Kushalnagar.',
  },
  {
    id: 'tc-5',
    label: 'Low Budget · ₹20 · 3h',
    city: 'Bengaluru',
    budget: 20,
    hours: 3,
    interest: 'All',
    description: 'Strict low-budget test proving zero budget/time overrun.',
  },
];
