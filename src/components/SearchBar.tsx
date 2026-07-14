import React, { useState, useEffect, useRef } from "react";
import { Search, MapPin, X, Loader2 } from "lucide-react";
import { City } from "../types";

interface SearchBarProps {
  onSelectCity: (city: City) => void;
  isLoading: boolean;
}

export default function SearchBar({ onSelectCity, isLoading }: SearchBarProps) {
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState<City[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);

  // Close dropdown if user clicks outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setShowDropdown(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Fetch geocoding suggestions when query changes with debouncing
  useEffect(() => {
    if (query.trim().length < 2) {
      setSuggestions([]);
      setErrorMsg("");
      return;
    }

    const delayDebounce = setTimeout(async () => {
      setIsSearching(true);
      setErrorMsg("");
      try {
        const response = await fetch(
          `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
            query
          )}&count=8&language=en&format=json`
        );
        const data = await response.json();
        
        if (data.results && data.results.length > 0) {
          setSuggestions(data.results);
          setShowDropdown(true);
        } else {
          setSuggestions([]);
          setErrorMsg(`No locations found matching "${query}"`);
          setShowDropdown(true);
        }
      } catch (err) {
        console.error("Geocoding fetch error:", err);
        setErrorMsg("Failed to search location. Please check connection.");
        setSuggestions([]);
        setShowDropdown(true);
      } finally {
        setIsSearching(false);
      }
    }, 450); // 450ms debounce

    return () => clearTimeout(delayDebounce);
  }, [query]);

  const handleSelect = (city: City) => {
    onSelectCity(city);
    setQuery("");
    setShowDropdown(false);
    setSuggestions([]);
    setErrorMsg("");
  };

  return (
    <div id="search-container" ref={containerRef} className="relative w-full max-w-xl mx-auto">
      <div className="relative">
        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
          {isLoading ? (
            <Loader2 className="h-5 w-5 text-indigo-400 animate-spin" />
          ) : (
            <Search className="h-5 w-5 text-slate-400" />
          )}
        </div>
        <input
          id="city-search-input"
          type="text"
          className="block w-full pl-11 pr-10 py-3 text-slate-100 bg-slate-800/80 border border-slate-700 hover:border-slate-600 focus:border-indigo-500 focus:outline-none rounded-xl shadow-lg transition-all placeholder:text-slate-400 text-sm md:text-base font-sans"
          placeholder="Search for a city (e.g. San Francisco, Tokyo...)"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => {
            if (suggestions.length > 0 || errorMsg) {
              setShowDropdown(true);
            }
          }}
        />
        {query && (
          <button
            id="clear-search-btn"
            onClick={() => {
              setQuery("");
              setSuggestions([]);
              setErrorMsg("");
              setShowDropdown(false);
            }}
            className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-200 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        )}
      </div>

      {showDropdown && (
        <div
          id="search-dropdown"
          className="absolute z-50 w-full mt-2 bg-slate-800/95 border border-slate-700/80 rounded-xl shadow-2xl backdrop-blur-md overflow-hidden max-h-72 overflow-y-auto"
        >
          {isSearching && (
            <div className="flex items-center justify-center p-4 text-slate-400 text-sm font-sans">
              <Loader2 className="h-4 w-4 animate-spin mr-2 text-indigo-400" />
              Searching global coordinates...
            </div>
          )}

          {!isSearching && errorMsg && (
            <div className="p-4 text-rose-400 text-sm font-sans text-center">
              {errorMsg}
            </div>
          )}

          {!isSearching && suggestions.length > 0 && (
            <ul className="divide-y divide-slate-700/50">
              {suggestions.map((city) => (
                <li key={city.id}>
                  <button
                    onClick={() => handleSelect(city)}
                    className="w-full px-4 py-3 flex items-center text-left hover:bg-slate-700/50 text-slate-100 font-sans text-sm md:text-base transition-colors"
                  >
                    <MapPin className="h-4 w-4 text-indigo-400 mr-2.5 flex-shrink-0" />
                    <div className="flex-1 truncate">
                      <span className="font-semibold text-slate-200">{city.name}</span>
                      {city.admin1 && (
                        <span className="text-xs text-slate-400 ml-1">, {city.admin1}</span>
                      )}
                      {city.country && (
                        <span className="text-xs text-slate-400 font-medium ml-1">
                          ({city.country})
                        </span>
                      )}
                    </div>
                    {city.country_code && (
                      <span className="text-xs font-mono font-bold bg-slate-700 px-1.5 py-0.5 rounded text-indigo-300 uppercase flex-shrink-0">
                        {city.country_code}
                      </span>
                    )}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
