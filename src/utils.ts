import { 
  Sun, 
  CloudSun, 
  Cloud, 
  CloudFog, 
  CloudDrizzle, 
  CloudRain, 
  CloudSnow, 
  Snowflake, 
  CloudLightning, 
  CloudRainWind,
  LucideIcon 
} from "lucide-react";

export interface WeatherCodeDetails {
  description: string;
  icon: LucideIcon;
  bgColor: string; // Tailwind gradient starting color or theme color
  borderColor: string;
  iconColor: string;
}

// Maps Open-Meteo weather codes (WMO code) to human-readable strings, Lucide icons, and UI colors
export function getWeatherDetails(code: number, isDay: boolean = true): WeatherCodeDetails {
  switch (code) {
    case 0:
      return {
        description: isDay ? "Clear Sky" : "Clear Night",
        icon: Sun,
        bgColor: isDay ? "from-amber-400 to-orange-500" : "from-slate-800 to-indigo-950",
        borderColor: "border-amber-300/40",
        iconColor: "text-amber-500"
      };
    case 1:
    case 2:
    case 3:
      return {
        description: code === 1 ? "Mainly Clear" : code === 2 ? "Partly Cloudy" : "Overcast",
        icon: CloudSun,
        bgColor: isDay ? "from-blue-400 to-indigo-500" : "from-slate-800 to-indigo-900",
        borderColor: "border-blue-300/30",
        iconColor: "text-blue-400"
      };
    case 45:
    case 48:
      return {
        description: code === 45 ? "Foggy" : "Depositing Rime Fog",
        icon: CloudFog,
        bgColor: "from-slate-400 to-slate-600",
        borderColor: "border-slate-300/30",
        iconColor: "text-slate-300"
      };
    case 51:
    case 53:
    case 55:
      return {
        description: "Drizzle",
        icon: CloudDrizzle,
        bgColor: "from-blue-300 to-slate-500",
        borderColor: "border-blue-200/30",
        iconColor: "text-sky-300"
      };
    case 56:
    case 57:
      return {
        description: "Freezing Drizzle",
        icon: CloudSnow,
        bgColor: "from-teal-300 to-slate-600",
        borderColor: "border-teal-200/30",
        iconColor: "text-teal-200"
      };
    case 61:
    case 63:
    case 65:
      return {
        description: code === 61 ? "Light Rain" : code === 63 ? "Moderate Rain" : "Heavy Rain",
        icon: CloudRain,
        bgColor: "from-blue-500 to-indigo-800",
        borderColor: "border-blue-400/30",
        iconColor: "text-blue-300"
      };
    case 66:
    case 67:
      return {
        description: "Freezing Rain",
        icon: CloudSnow,
        bgColor: "from-cyan-500 to-slate-700",
        borderColor: "border-cyan-400/30",
        iconColor: "text-cyan-200"
      };
    case 71:
    case 73:
    case 75:
    case 77:
      return {
        description: code === 71 ? "Light Snow" : code === 75 ? "Heavy Snow" : "Snowfall",
        icon: Snowflake,
        bgColor: "from-sky-300 to-blue-600",
        borderColor: "border-sky-200/40",
        iconColor: "text-sky-100"
      };
    case 80:
    case 81:
    case 82:
      return {
        description: "Rain Showers",
        icon: CloudRainWind,
        bgColor: "from-sky-500 to-blue-800",
        borderColor: "border-sky-400/30",
        iconColor: "text-sky-300"
      };
    case 85:
    case 86:
      return {
        description: "Snow Showers",
        icon: Snowflake,
        bgColor: "from-cyan-300 to-blue-700",
        borderColor: "border-cyan-200/30",
        iconColor: "text-cyan-100"
      };
    case 95:
    case 96:
    case 99:
      return {
        description: "Thunderstorm",
        icon: CloudLightning,
        bgColor: "from-indigo-900 to-purple-950",
        borderColor: "border-indigo-500/30",
        iconColor: "text-yellow-400"
      };
    default:
      return {
        description: "Unknown",
        icon: Cloud,
        bgColor: "from-slate-500 to-slate-700",
        borderColor: "border-slate-500/30",
        iconColor: "text-slate-200"
      };
  }
}

// Default list of global cities for initial dashboard setup
export const DEFAULT_CITIES = [
  { name: "Tokyo", latitude: 35.6895, longitude: 139.6917, country: "Japan", country_code: "JP" },
  { name: "New York", latitude: 40.7128, longitude: -74.0060, country: "United States", country_code: "US" },
  { name: "London", latitude: 51.5074, longitude: -0.1278, country: "United Kingdom", country_code: "GB" },
  { name: "Paris", latitude: 48.8566, longitude: 2.3522, country: "France", country_code: "FR" },
  { name: "Sydney", latitude: -33.8688, longitude: 151.2093, country: "Australia", country_code: "AU" }
];

// Helper to format dates
export function formatDate(dateStr: string, option: "short" | "weekday" | "full" = "short"): string {
  const date = new Date(dateStr);
  if (isNaN(date.getTime())) return dateStr;
  
  if (option === "weekday") {
    return date.toLocaleDateString("en-US", { weekday: "short" });
  }
  if (option === "full") {
    return date.toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" });
  }
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

// Local storage management for favorite cities
export function getSavedFavorites(): any[] {
  try {
    const data = localStorage.getItem("weather_favorites");
    return data ? JSON.parse(data) : [];
  } catch (e) {
    return [];
  }
}

export function saveFavorite(city: any): any[] {
  try {
    const current = getSavedFavorites();
    if (!current.some((c) => c.name.toLowerCase() === city.name.toLowerCase())) {
      const updated = [...current, city];
      localStorage.setItem("weather_favorites", JSON.stringify(updated));
      return updated;
    }
    return current;
  } catch (e) {
    return [];
  }
}

export function removeFavorite(cityName: string): any[] {
  try {
    const current = getSavedFavorites();
    const updated = current.filter((c) => c.name.toLowerCase() !== cityName.toLowerCase());
    localStorage.setItem("weather_favorites", JSON.stringify(updated));
    return updated;
  } catch (e) {
    return [];
  }
}
