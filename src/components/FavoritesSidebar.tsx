import React from "react";
import { Star, MapPin, Trash2, Globe, Heart } from "lucide-react";
import { City } from "../types";
import { DEFAULT_CITIES } from "../utils";

interface FavoritesSidebarProps {
  favorites: City[];
  selectedCity: City;
  onSelectCity: (city: City) => void;
  onRemoveFavorite: (cityName: string) => void;
}

export default function FavoritesSidebar({
  favorites,
  selectedCity,
  onSelectCity,
  onRemoveFavorite,
}: FavoritesSidebarProps) {
  return (
    <div id="favorites-panel" className="bg-slate-800/60 border border-slate-700/70 rounded-2xl p-5 shadow-xl backdrop-blur-sm h-full flex flex-col justify-between">
      <div>
        <div className="flex items-center space-x-2 mb-4 pb-2 border-b border-slate-700/50">
          <Heart className="h-4.5 w-4.5 text-rose-500 fill-rose-500" />
          <h3 className="text-sm font-sans font-bold text-slate-100 uppercase tracking-wider">
            Saved Locations
          </h3>
        </div>

        {favorites.length === 0 ? (
          <div className="text-center py-6 px-2">
            <p className="text-xs text-slate-400 font-sans leading-relaxed">
              No custom locations saved yet. Click the heart button on the weather card to bookmark a city!
            </p>
          </div>
        ) : (
          <div id="favorites-list" className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
            {favorites.map((city) => {
              const isSelected = selectedCity.name.toLowerCase() === city.name.toLowerCase();
              return (
                <div
                  key={city.id || city.name}
                  id={`favorite-item-${city.name.replace(/\s+/g, "-")}`}
                  className={`group flex items-center justify-between p-2.5 rounded-xl border transition-all ${
                    isSelected
                      ? "bg-indigo-600/20 border-indigo-500 text-white"
                      : "bg-slate-900/30 border-slate-800/80 text-slate-300 hover:bg-slate-700/35 hover:border-slate-700"
                  }`}
                >
                  <button
                    onClick={() => onSelectCity(city)}
                    className="flex-1 flex items-center space-x-2 text-left truncate font-sans text-xs md:text-sm font-semibold"
                  >
                    <MapPin className="h-3.5 w-3.5 text-indigo-400 flex-shrink-0" />
                    <span className="truncate">{city.name}</span>
                    {city.country_code && (
                      <span className="text-[10px] font-mono text-slate-400 group-hover:text-slate-300">
                        {city.country_code}
                      </span>
                    )}
                  </button>

                  <button
                    onClick={() => onRemoveFavorite(city.name)}
                    className="p-1 text-slate-500 hover:text-rose-400 rounded-lg opacity-40 group-hover:opacity-100 transition-opacity"
                    title="Remove from bookmarks"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="mt-6 pt-4 border-t border-slate-700/50">
        <div className="flex items-center space-x-2 mb-3">
          <Globe className="h-4 w-4 text-indigo-400" />
          <span className="text-xs font-mono font-bold text-slate-400 uppercase tracking-wider">
            Explore Global Hubs
          </span>
        </div>

        <div id="global-hubs-grid" className="grid grid-cols-2 gap-2">
          {DEFAULT_CITIES.map((hub) => {
            const isSelected = selectedCity.name.toLowerCase() === hub.name.toLowerCase();
            return (
              <button
                key={hub.name}
                id={`hub-btn-${hub.name}`}
                onClick={() => onSelectCity(hub as City)}
                className={`text-left px-3 py-2 rounded-xl text-xs font-semibold font-sans border transition-all ${
                  isSelected
                    ? "bg-indigo-600/30 border-indigo-500 text-indigo-200"
                    : "bg-slate-900/25 border-slate-800 text-slate-400 hover:bg-slate-700/20 hover:border-slate-700 hover:text-slate-200"
                }`}
              >
                {hub.name}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
