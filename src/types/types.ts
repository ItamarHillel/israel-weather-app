// תגובת API של ערים מ-data.gov.il
export interface City {
  city_name_he: string;
  city_name_en: string;
  region_name?: string;
}

export interface CitiesApiResponse {
  result: {
    records: City[];
  };
}

// תגובת API של מזג אוויר מ-weatherapi.com
export interface WeatherData {
  location: {
    name: string;
    country: string;
    lat: number;
    lon: number;
  };
  current: {
    is_day: number;
    temp_c: number;
    condition: {
      text: string;
      code: number;
      icon: string;
    };
    wind_kph: number;
  };
}

// רשומה בהיסטוריית חיפוש
export interface HistoryEntry {
  time: string;
  city: string;
  country: string;
}
