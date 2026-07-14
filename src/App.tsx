import React, { useState, useEffect } from "react";
import { 
  CloudSun, 
  RefreshCw, 
  TrendingUp, 
  AlertCircle,
  HelpCircle,
  Activity,
  Zap
} from "lucide-react";
import { City, WeatherData } from "./types";
import { 
  getSavedFavorites, 
  saveFavorite, 
  removeFavorite, 
  DEFAULT_CITIES 
} from "./utils";
import SearchBar from "./components/SearchBar";
import CurrentWeatherCard from "./components/CurrentWeatherCard";
import ForecastCard from "./components/ForecastCard";
import AIIntelligenceReport from "./components/AIIntelligenceReport";
import FavoritesSidebar from "./components/FavoritesSidebar";

export default function App() {
  const [selectedCity, setSelectedCity] = useState<City>(() => {
    const favorites = getSavedFavorites();
    if (favorites.length > 0) {
      return favorites[0];
    }
    return DEFAULT_CITIES[0] as City; // Tokyo default
  });

  const [weatherData, setWeatherData] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [favorites, setFavorites] = useState<City[]>([]);

  // Load favorites on mount
  useEffect(() => {
    setFavorites(getSavedFavorites());
  }, []);

  // Fetch weather data when selectedCity changes
  const fetchWeather = async (city: City) => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${city.latitude}&longitude=${city.longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,rain,showers,snowfall,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,uv_index_max,precipitation_sum,wind_speed_10m_max&timezone=auto`
      );

      if (!response.ok) {
        throw new Error("Failed to fetch weather forecast data from Open-Meteo.");
      }

      const data = await response.json();
      setWeatherData(data);
    } catch (err: any) {
      console.error("Weather fetch error:", err);
      setError(err.message || "Unable to load weather metrics. Please check internet connection.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (selectedCity) {
      fetchWeather(selectedCity);
    }
  }, [selectedCity]);

  // Toggle favorite city
  const handleToggleFavorite = () => {
    const isFav = favorites.some((c) => c.name.toLowerCase() === selectedCity.name.toLowerCase());
    let updated: City[];
    if (isFav) {
      updated = removeFavorite(selectedCity.name);
    } else {
      updated = saveFavorite(selectedCity);
    }
    setFavorites(updated);
  };

  const isFavorite = favorites.some((c) => c.name.toLowerCase() === selectedCity.name.toLowerCase());

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-indigo-500/30 selection:text-indigo-200">
      
      {/* Background Decorative Blobs */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-indigo-500/5 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute top-1/3 right-1/4 w-[450px] h-[450px] bg-sky-500/5 rounded-full blur-3xl pointer-events-none"></div>

      {/* Header Panel */}
      <header className="border-b border-slate-900 bg-slate-950/80 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-2.5">
            <div className="p-2 bg-gradient-to-tr from-indigo-500 to-sky-400 rounded-xl shadow-lg shadow-indigo-500/20">
              <CloudSun className="h-5 w-5 text-white animate-pulse" />
            </div>
            <div>
              <h1 className="text-base md:text-lg font-sans font-extrabold tracking-tight bg-gradient-to-r from-white via-slate-100 to-slate-300 bg-clip-text text-transparent">
                Weather Intelligence
              </h1>
              <span className="text-[10px] font-mono text-slate-400 block tracking-wider uppercase leading-none">
                AI METEOROLOGICAL ENGINE
              </span>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            <div className="hidden sm:flex items-center space-x-1.5 bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1 text-xs text-slate-400 font-mono">
              <Zap className="h-3 w-3 text-indigo-400 animate-pulse" />
              <span>Engine Status: Live</span>
            </div>

            <button
              onClick={() => selectedCity && fetchWeather(selectedCity)}
              disabled={loading}
              className="p-2 text-slate-400 hover:text-white bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded-xl transition-all active:scale-95 disabled:opacity-50"
              title="Refresh weather data"
            >
              <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin text-indigo-400" : ""}`} />
            </button>
          </div>
        </div>
      </header>

      {/* Primary Dashboard Main Stage */}
      <main className="flex-grow max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 md:py-8 relative z-10">
        
        {/* Search & Suggestions Section */}
        <section id="search-section" className="mb-6 md:mb-8">
          <SearchBar onSelectCity={setSelectedCity} isLoading={loading} />
        </section>

        {/* Global Weather Load Error Handling */}
        {error ? (
          <section id="global-error" className="max-w-xl mx-auto my-12 p-6 bg-slate-900 border border-rose-800/40 rounded-2xl text-center shadow-xl">
            <AlertCircle className="h-10 w-10 text-rose-500 mx-auto mb-3" />
            <h3 className="text-base font-bold font-sans text-rose-400">Weather Engine Error</h3>
            <p className="text-xs text-slate-300 font-sans mt-2 leading-relaxed">{error}</p>
            <button
              onClick={() => selectedCity && fetchWeather(selectedCity)}
              className="mt-4 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-sans text-xs font-semibold rounded-lg shadow-md transition-colors"
            >
              Retry Connection
            </button>
          </section>
        ) : (
          /* Dashboard Layout */
          <section id="dashboard-layout">
            {loading && !weatherData ? (
              /* High-fidelity full skeleton loader */
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-pulse">
                <div className="lg:col-span-4 space-y-6">
                  <div className="h-80 bg-slate-900/60 border border-slate-800 rounded-2xl"></div>
                  <div className="h-48 bg-slate-900/60 border border-slate-800 rounded-2xl"></div>
                </div>
                <div className="lg:col-span-8 space-y-6">
                  <div className="h-72 bg-slate-900/60 border border-slate-800 rounded-2xl"></div>
                  <div className="h-80 bg-slate-900/60 border border-slate-800 rounded-2xl"></div>
                </div>
              </div>
            ) : weatherData && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                
                {/* Left Column: Current weather and saved cities */}
                <div className="lg:col-span-5 space-y-6">
                  <CurrentWeatherCard
                    city={selectedCity}
                    weatherData={weatherData}
                    isFavorite={isFavorite}
                    onToggleFavorite={handleToggleFavorite}
                  />

                  <FavoritesSidebar
                    favorites={favorites}
                    selectedCity={selectedCity}
                    onSelectCity={setSelectedCity}
                    onRemoveFavorite={(name) => {
                      const updated = removeFavorite(name);
                      setFavorites(updated);
                    }}
                  />
                </div>

                {/* Right Column: AI advisories and forecast */}
                <div className="lg:col-span-7 space-y-6">
                  <AIIntelligenceReport
                    cityName={selectedCity.name}
                    weatherData={weatherData}
                  />

                  <ForecastCard weatherData={weatherData} />
                </div>

              </div>
            )}
          </section>
        )}
      </main>

      {/* Footer Branding */}
      <footer className="border-t border-slate-900 py-6 bg-slate-950 mt-12 text-slate-500 text-center text-xs font-mono">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p>© 2026 Weather Intelligence. Powered by Open-Meteo & Gemini AI.</p>
          <div className="flex space-x-4">
            <span className="flex items-center text-[10px] text-slate-600">
              <Activity className="h-3 w-3 mr-1 text-emerald-500 animate-pulse" />
              API Feed: Active
            </span>
          </div>
        </div>
      </footer>

    </div>
  );
}
