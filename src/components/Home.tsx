import { useEffect, useState, type ChangeEvent } from "react";
import type { City, WeatherData, HistoryEntry } from "../types/types";

const API_KEY = import.meta.env.VITE_WEATHER_API_KEY || "";

// תרגום מצב מזג אוויר לעברית - שיטתי לפי condition.code
const dayConditionByCode: Record<number, string> = {
  1000: "שמשי",
  1003: "מעונן חלקית",
  1006: "מעונן",
  1009: "מעונן לחלוטין",
  1030: "ערפילי",
  1063: "גשם מקומי",
  1066: "שלג מקומי",
  1069: "גשם מעורב בשלג מקומי",
  1072: "טפטוף קפוא מקומי",
  1087: "סופות רעמים",
  1114: "שלג נישא ברוח",
  1117: "סופת שלגים",
  1135: "ערפל",
  1147: "ערפל קפוא",
  1150: "טפטוף קל",
  1153: "טפטוף",
  1168: "טפטוף קפוא",
  1171: "טפטוף קפוא חזק",
  1180: "גשם מקומי קל",
  1183: "גשם קל",
  1186: "גשם מקומי בינוני",
  1189: "גשם בינוני",
  1192: "גשם מקומי חזק",
  1195: "גשם כבד",
  1198: "גשם קפוא קל",
  1201: "גשם קפוא חזק",
  1204: "גמב" + "ש קל",
  1207: "גמב" + "ש בינוני",
  1210: "שלג מקומי קל",
  1213: "שלג קל",
  1216: "שלג מקומי בינוני",
  1219: "שלג בינוני",
  1222: "שלג מקומי כבד",
  1225: "שלג כבד",
  1237: "ברד",
  1240: "ממטרי גשם קלים",
  1243: "ממטרי גשם בינוניים",
  1246: "ממטרי גשם כבדים",
  1249: "ממטרי גמב" + "ש קלים",
  1252: "ממטרי גמב" + "ש חזקים",
  1255: "ממטרי שלג קלים",
  1258: "ממטרי שלג כבדים",
  1261: "ממטרי ברד קלים",
  1264: "ממטרי ברד חזקים",
  1273: "גשם מקומי עם רעמים",
  1276: "גשם כבד עם רעמים",
  1279: "שלג מקומי עם רעמים",
  1282: "שלג כבד עם רעמים",
};

const nightConditionByCode: Record<number, string> = {
  ...dayConditionByCode,
  1000: "בהיר",
};

const clearNightVariants = ["בהיר", "שמיים בהירים", "לילה בהיר", "ללא עננים"];

function pickVariantBySeed(seed: string, variants: string[]): string {
  const safeSeed = seed.trim() || "israel";
  let hash = 0;
  for (let i = 0; i < safeSeed.length; i += 1) {
    hash = (hash * 31 + safeSeed.charCodeAt(i)) >>> 0;
  }
  return variants[hash % variants.length];
}

// תרגום מצב מזג אוויר לפי קוד
function translateCondition(
  text: string,
  code: number,
  isDay: number,
  seed = ""
): string {
  if (isDay === 0 && code === 1000) {
    return pickVariantBySeed(seed, clearNightVariants);
  }
  return (isDay === 1 ? dayConditionByCode : nightConditionByCode)[code] || text;
}

// אימוג'י דינמי לפי מזג האוויר
function getWeatherEmoji(temp: number, conditionText: string, isDay: number): string {
  const text = conditionText.toLowerCase();
  if (
    (text.includes("clear") || text.includes("בהיר") || text.includes("sunny") || text.includes("שמש")) &&
    isDay === 0
  ) {
    return "🌙";
  }
  if (text.includes("שלג") || text.includes("snow") || text.includes("blizzard")) return "❄️";
  if (text.includes("גשם") || text.includes("rain") || text.includes("מטר") || text.includes("drizzle") || text.includes("shower")) return "🌧️";
  if (text.includes("סופה") || text.includes("storm") || text.includes("רעם") || text.includes("thunder")) return "⛈️";
  if (text.includes("מעונן") || text.includes("cloud") || text.includes("overcast") || text.includes("ענן")) return "☁️";
  if (text.includes("ערפל") || text.includes("fog") || text.includes("mist")) return "🌫️";
  if (temp >= 35) return "🔥";
  if (temp >= 25) return isDay === 1 ? "☀️" : "🌙";
  if (temp <= 5) return "🧊";
  if (temp <= 15) return "🍃";
  return isDay === 1 ? "🌤️" : "🌙";
}

// מיפוי מחוזות לערים מוכרות ב-WeatherAPI
const regionFallback: Record<string, string> = {
  "ירושלים": "Jerusalem",
  "תל אביב": "Tel Aviv",
  "חיפה": "Haifa",
  "באר שבע": "Beer Sheva,Israel",
  "עכו": "Acre,Israel",
  "נצרת": "Nazareth,Israel",
  "השרון": "Netanya",
  "חדרה": "Hadera",
  "רמלה": "Ramla",
  "אשקלון": "Ashqelon",
  "כנרת": "Tiberias",
  "פתח תקווה": "Petah Tikva,Israel",
  "רחובות": "Rehovot,Israel",
  "אשדוד": "Ashdod,Israel",
  "גולן": "Katzrin",
  "הגולן": "Katzrin",
  "יזרעאל": "Afula,Israel",
  "עפולה": "Afula,Israel",
  "צפת": "Safed,Israel",
  "חולון": "Holon",
  "רמת גן": "Ramat Gan",
  "בית לחם": "Bethlehem,Israel",
  "חברון": "Hebron,Israel",
  "ג'נין": "Jenin,Palestine",
  "טול כרם": "Tulkarm",
  "ירדן )יריחו(": "Jericho,Israel",
  "שכם": "Nablus,Palestine",
  "ראמאללה": "Ramallah",
};

// ניקוי שם עיר מסוגריים וחיתוך
function cleanCityName(name: string): string {
  return name.replace(/\(.*$/, "").replace(/\.$/, "").trim();
}

// בדיקה אם התוצאה היא "Agudat Israel" (ברירת מחדל של WeatherAPI)
function isAgudatIsraelFallback(data: WeatherData): boolean {
  return (
    Math.abs(data.location.lat - 31.75) < 0.01 &&
    Math.abs(data.location.lon - 34.7833) < 0.01
  );
}

// בדיקה אם המיקום בישראל (לפי שם מדינה או קואורדינטות)
function isInIsrael(data: WeatherData): boolean {
  const country = (data.location.country || "").toLowerCase();
  if (country.includes("israel") || country.includes("palestinian")) return true;
  const { lat, lon } = data.location;
  return lat >= 29.0 && lat <= 33.5 && lon >= 34.0 && lon <= 36.0;
}

function Home() {
  const [cities, setCities] = useState<City[]>([]);
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [selectedCityHe, setSelectedCityHe] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [fallbackNote, setFallbackNote] = useState("");

  // שליפת רשימת ערים בטעינה ראשונה
  useEffect(() => {
    fetch(
      "https://data.gov.il/api/3/action/datastore_search?resource_id=8f714b6f-c35c-4b40-a0e7-547b675eee0e&limit=1500"
    )
      .then((res) => res.json())
      .then((data) => {
        const records: City[] = data.result.records;

        const normalizedRecords = records.map((city) => ({
          ...city,
          city_name_he: city.city_name_he?.trim() || "",
          city_name_en: city.city_name_en?.trim() || "",
          region_name: ((city as unknown) as Record<string, string>).region_name?.trim() || "",
        }));

        // סינון ערים ריקות + הסרת כפילויות
        const unique = normalizedRecords.filter(
          (city, index, self) =>
            city.city_name_en &&
            city.city_name_he &&
            self.findIndex(
              (c) => c.city_name_en.toLowerCase() === city.city_name_en.toLowerCase()
            ) === index
        );

        // מיון לפי שם בעברית
        unique.sort((a, b) => a.city_name_he.localeCompare(b.city_name_he));
        setCities(unique);
      })
      .catch((err) => console.error("שגיאה בטעינת ערים:", err));
  }, []);

  // שליפת מזג אוויר כשבוחרים עיר
  const handleCityChange = async (e: ChangeEvent<HTMLSelectElement>) => {
    const cityNameEn = e.target.value.trim();
    if (!cityNameEn) return;

    // שמירת שם העיר בעברית מהאופציה שנבחרה
    const selectedOption = e.target.selectedOptions[0];
    const cityNameHe = selectedOption.text.trim();
    setSelectedCityHe(cityNameHe);

    if (!API_KEY) {
      setWeather(null);
      setError("יש להוסיף מפתח API בקובץ .env כדי לקבל נתוני מזג אוויר.");
      return;
    }

    setError("");
    setWeather(null);
    setFallbackNote("");
    setLoading(true);

    // מציאת נתוני העיר שנבחרה
    const selectedCity = cities.find(
      (c) => c.city_name_en === cityNameEn
    );
    const regionName = selectedCity?.region_name || "";

    const fetchWeather = async (query: string): Promise<{ data: WeatherData | null; error: string | null }> => {
      try {
        const response = await fetch(
          `https://api.weatherapi.com/v1/current.json?key=${API_KEY}&lang=he&q=${encodeURIComponent(query)}`
        );
        const json = await response.json();
        if (json.error) return { data: null, error: json.error.message };
        const wd = json as WeatherData;
        if (!wd.location || !wd.current) return { data: null, error: "no data" };
        return { data: wd, error: null };
      } catch {
        return { data: null, error: "network error" };
      }
    };

    // בדיקה אם תוצאה תקינה (בישראל ולא Agudat Israel)
    const isValidResult = (data: WeatherData): boolean => {
      return isInIsrael(data) && !isAgudatIsraelFallback(data);
    };

    try {
      // --- אסטרטגיית חיפוש רב-שלבית ---

      // שלב 1: ניסיון ישיר עם שם העיר
      let result = await fetchWeather(cityNameEn);
      if (result.data && isValidResult(result.data)) {
        finishWithWeather(result.data, cityNameHe);
        return;
      }

      // שלב 2: ניסיון עם ,Israel
      result = await fetchWeather(`${cityNameEn},Israel`);
      if (result.data && isValidResult(result.data)) {
        finishWithWeather(result.data, cityNameHe);
        return;
      }

      // שלב 3: ניקוי שם (הסרת סוגריים, חיתוך) + ,Israel
      const cleaned = cleanCityName(cityNameEn);
      if (cleaned !== cityNameEn) {
        result = await fetchWeather(`${cleaned},Israel`);
        if (result.data && isValidResult(result.data)) {
          finishWithWeather(result.data, cityNameHe);
          return;
        }
      }

      // שלב 4: חלק ראשון של שם מורכב (לפני מקף) + ,Israel
      if (cityNameEn.includes("-")) {
        const firstPart = cleanCityName(cityNameEn.split("-")[0]);
        if (firstPart && firstPart !== cleaned) {
          result = await fetchWeather(`${firstPart},Israel`);
          if (result.data && isValidResult(result.data)) {
            finishWithWeather(result.data, cityNameHe);
            return;
          }
        }
      }

      // שלב 5: חיפוש לפי מחוז - נתוני מזג אוויר של העיר הקרובה
      if (regionName && regionFallback[regionName]) {
        result = await fetchWeather(regionFallback[regionName]);
        if (result.data && isInIsrael(result.data)) {
          setFallbackNote(`מוצגים נתוני מזג אוויר של אזור ${regionName} (הקרוב ל${cityNameHe})`);
          finishWithWeather(result.data, cityNameHe);
          return;
        }
      }

      // שלב 6: אם קיבלנו תוצאת "Agudat Israel" - להשתמש בה כמוצא אחרון
      result = await fetchWeather(`${cityNameEn},Israel`);
      if (result.data && isInIsrael(result.data)) {
        if (regionName) {
          setFallbackNote(`מוצגים נתוני מזג אוויר משוערים עבור אזור ${regionName}`);
        }
        finishWithWeather(result.data, cityNameHe);
        return;
      }

      // לא נמצא כלום
      setError("לא נמצא יישוב מתאים. נסה יישוב אחר מהרשימה.");
      setLoading(false);
    } catch (err) {
      console.error("שגיאה בטעינת מזג אוויר:", err);
      setError("אירעה שגיאה בקבלת הנתונים. נסה שוב בעוד רגע.");
      setLoading(false);
    }
  };

  function finishWithWeather(weatherData: WeatherData, cityNameHe: string) {
    // המדינה תמיד ישראל
    weatherData.location.country = "ישראל";
    setError("");
    setWeather(weatherData);
    setLoading(false);

    // שמירת חיפוש בהיסטוריה
    const entry: HistoryEntry = {
      time: new Date().toLocaleString("he-IL"),
      city: cityNameHe,
      country: "ישראל",
    };
    const history: HistoryEntry[] = JSON.parse(
      localStorage.getItem("searchHistory") || "[]"
    );
    history.unshift(entry);
    localStorage.setItem("searchHistory", JSON.stringify(history));
  }

  return (
    <div className="home">
      <h1>🌤️ בדיקת מזג אוויר בישראל</h1>
      <p className="subtitle">בחרו יישוב מהרשימה וקבלו עדכון מיידי</p>

      <div className="select-wrapper">
        <select onChange={handleCityChange} defaultValue="">
          <option value="" disabled>
            🔍 בחרו יישוב...
          </option>
          {cities.map((city) => (
            <option key={city.city_name_en} value={city.city_name_en}>
              {city.city_name_he}
            </option>
          ))}
        </select>
      </div>

      {loading && <p className="loading">⏳ טוען נתונים...</p>}

      {error && <p className="error-message">⚠️ {error}</p>}

      {fallbackNote && !loading && !error && (
        <p className="fallback-note">ℹ️ {fallbackNote}</p>
      )}

      {weather && !loading && (
        <div className="weather-card">
          <div className="weather-emoji">
            {getWeatherEmoji(
              weather.current.temp_c,
              weather.current.condition.text,
              weather.current.is_day
            )}
          </div>
          <h2>📍 {selectedCityHe}</h2>
          <div className="weather-details">
            <div className="detail-row">
              <span className="detail-icon">🗺️</span>
              <span className="detail-label">מדינה</span>
              <span className="detail-value">{weather.location.country}</span>
            </div>
            <div className="detail-row">
              <span className="detail-icon">🌡</span>
              <span className="detail-label">טמפרטורה</span>
              <span className="detail-value">{weather.current.temp_c}°C</span>
            </div>
            <div className="detail-row">
              <span className="detail-icon">
                {getWeatherEmoji(
                  weather.current.temp_c,
                  weather.current.condition.text,
                  weather.current.is_day
                )}
              </span>
              <span className="detail-label">תיאור מצב</span>
              <span className="detail-value">
                {translateCondition(
                  weather.current.condition.text,
                  weather.current.condition.code,
                  weather.current.is_day,
                  selectedCityHe
                )}
              </span>
            </div>
            <div className="detail-row">
              <span className="detail-icon">💨</span>
              <span className="detail-label">מהירות רוח</span>
              <span className="detail-value">{weather.current.wind_kph} קמ"ש</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Home;
