export type Coordinates = {
  latitude: number;
  longitude: number;
};

export type MapPosition = {
  x: number;
  y: number;
};

export type PlaceCard = {
  id: string;
  title: string;
  description: string;
  accent: string;
};

export type CitySection = {
  id: "places" | "food" | "views";
  title: string;
  eyebrow: string;
  description: string;
  items: PlaceCard[];
};

export type CityData = {
  name: string;
  country: string;
  tagline: string;
  coordinates: Coordinates;
  mapPosition: MapPosition;
  bonusFacts: string[];
  sections: CitySection[];
};
