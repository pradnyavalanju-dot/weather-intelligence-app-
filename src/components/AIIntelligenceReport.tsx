import React, { useMemo } from "react";
import { 
  Sparkles, 
  AlertTriangle, 
  Shirt, 
  Compass, 
  CheckCircle2, 
  Footprints,
  Glasses,
  Activity
} from "lucide-react";
import { WeatherAdvisory, WeatherData, WeatherActivity } from "../types";

interface AIIntelligenceReportProps {
  cityName: string;
  weatherData: WeatherData;
}

// Client-side rule engine to generate beautiful, high-fidelity meteorological intelligence
function generateClientAdvisory(cityName: string, weatherData: WeatherData): WeatherAdvisory {
  const current = weatherData.current;
  const temp = current.temperature_2m;
  const apparentTemp = current.apparent_temperature;
  const code = current.weather_code;
  const wind = current.wind_speed_10m;
  const precip = current.precipitation;
  const humidity = current.relative_humidity_2m;
  
  // Forecast statistics over the 7 days
  const maxTemp = Math.max(...weatherData.daily.temperature_2m_max);
  const minTemp = Math.min(...weatherData.daily.temperature_2m_min);
  const maxWind = Math.max(...weatherData.daily.wind_speed_10m_max);
  const maxUv = Math.max(...weatherData.daily.uv_index_max);
  const willRainAnyDay = weatherData.daily.precipitation_sum.some(p => p > 1.0);
  const willSnowAnyDay = weatherData.daily.weather_code.some(c => (c >= 71 && c <= 77) || (c >= 85 && c <= 86));

  const alerts: string[] = [];
  const clothingAdvice = {
    head: "Light cap, sunglasses suggested.",
    body: "Standard comfortable layers.",
    legs: "Comfortable casual trousers.",
    accessories: "Water bottle recommended."
  };
  const activities: WeatherActivity[] = [];

  // Determine Alerts based on forecast and current conditions
  if (temp > 35 || apparentTemp > 35 || maxTemp > 35) {
    alerts.push("Extreme Heat Precaution: Temperatures are expected to exceed 35°C. Limit direct sun exposure, seek shade, and prioritize hydration.");
  } else if (temp < 0 || minTemp < 0) {
    alerts.push("Sub-Zero Freeze Alert: Freezing conditions present. Look out for icy roadways/walkways and prioritize heavily insulated outerwear.");
  }

  if (maxUv >= 8) {
    alerts.push("Very High UV Index Warning: Protective sunscreen (SPF 50+), sunglasses, and wide-brimmed hats are highly recommended.");
  }

  if (wind > 30 || maxWind > 35) {
    alerts.push(`High Wind Advisory: Gusty winds up to ${Math.round(Math.max(wind, maxWind))} km/h. Exercise caution when travelling and secure loose light outdoor elements.`);
  }

  if (code === 95 || code === 96 || code === 99) {
    alerts.push("Thunderstorm Warning: Live lightning threats detected nearby. Seek secure indoor shelter and avoid high elevated spaces.");
  }

  if (precip > 5.0 || code === 65 || code === 82) {
    alerts.push("Heavy Precipitation Caution: High-intensity rain sums might result in localized road flooding or poor visibility. Plan transit carefully.");
  }

  // Determine Headwear
  if (maxUv >= 6) {
    clothingAdvice.head = "Wide-brimmed sun hat & polarized UV sunglasses.";
  } else if (temp < 10) {
    clothingAdvice.head = "Thermal knit beanie or fleece-lined ear covers.";
  } else if (precip > 0.5 || (code >= 61 && code <= 65)) {
    clothingAdvice.head = "Waterproof rain hood or brimmed rain hat.";
  } else {
    clothingAdvice.head = "Minimal; lightweight baseball cap or sunglasses.";
  }

  // Determine Upper Body Clothing
  if (temp > 30) {
    clothingAdvice.body = "Lightweight, breathable short-sleeve tee, active tank, or linen shirt.";
  } else if (temp > 20) {
    clothingAdvice.body = "Casual single-layer cotton tee, polo shirt, or lightweight casual top.";
  } else if (temp > 13) {
    clothingAdvice.body = "Light outerwear: Long-sleeve sweatshirt, cardigan, or a denim jacket.";
  } else if (temp > 5) {
    clothingAdvice.body = "Layered insulation: Thermal base-layer, sweater, and a windbreaker coat.";
  } else {
    clothingAdvice.body = "Heavy protection: Thick thermal wear, wool sweater, and padded winter parka.";
  }

  // Determine Bottom Wear
  if (temp > 23) {
    clothingAdvice.legs = "Breathable athletic shorts, cotton skirts, or light linen trousers.";
  } else if (temp < 8) {
    clothingAdvice.legs = "Heavy denim jeans, corduroy trousers, or insulated thermal leggings.";
  } else if (precip > 1.0) {
    clothingAdvice.legs = "Water-resistant utility pants or comfortable dark chinos.";
  } else {
    clothingAdvice.legs = "Comfortable everyday jeans, athletic joggers, or chinos.";
  }

  // Determine Accessories
  if (precip > 0.1 || (code >= 51 && code <= 67) || (code >= 80 && code <= 82)) {
    clothingAdvice.accessories = "Compact windproof umbrella and water-resistant boots.";
  } else if (temp < 5) {
    clothingAdvice.accessories = "Thick thermal gloves, insulated scarf, and lip balm.";
  } else if (maxUv >= 5) {
    clothingAdvice.accessories = "Broad spectrum sunscreen (SPF 30+), reusable water flask.";
  } else {
    clothingAdvice.accessories = "Steel water bottle to maintain perfect daily hydration.";
  }

  // Determine Activity 1: General Outdoor Suitability
  if (precip > 0.5 || code >= 61) {
    activities.push({
      name: "Cozy Indoor Museum or Gallery Visit",
      suitability: "Highly Recommended",
      reason: "Steady rainfall is expected outside. It's the perfect opportunity to visit historical venues, cafes, or libraries."
    });
  } else if (temp > 35) {
    activities.push({
      name: "Air-Conditioned Indoor Shopping or Film",
      suitability: "Highly Recommended",
      reason: "Outdoor temperatures are dangerously hot. Seek cool indoor environments with climate control."
    });
  } else if (code <= 3) {
    activities.push({
      name: "Scenic Outdoor Hike & Botanical Picnic",
      suitability: "Highly Recommended",
      reason: "Clear skies and comfortable temperatures provide optimal visibility and pleasant ground trail conditions."
    });
  } else {
    activities.push({
      name: "Quick Brisk Walk or Light Errands",
      suitability: "Viable",
      reason: "Conditions are cloudy and overcast but remain completely dry. Enjoyable if dressed in appropriate layers."
    });
  }

  // Determine Activity 2: Sports & Exercise Compatibility
  if (wind > 30 || maxWind > 35) {
    activities.push({
      name: "Outdoor Cycling & Wind-Sensitive Athletics",
      suitability: "Not Recommended",
      reason: "Gusty winds present a high drag force, making cycling or tennis challenging and potentially hazardous."
    });
  } else if (temp > 33) {
    activities.push({
      name: "Intense Midday Jogging or Athletics",
      suitability: "Not Recommended",
      reason: "High thermal indices present an immediate danger of heat fatigue. Keep intense fitness indoors today."
    });
  } else if (precip > 0.1) {
    activities.push({
      name: "Indoor Studio Yoga or Cardio Training",
      suitability: "Highly Recommended",
      reason: "Moist and slick pavement increases slip risks. Opt for comfortable indoor workouts instead."
    });
  } else {
    activities.push({
      name: "Outdoor Tennis, Jogging, or Soccer",
      suitability: "Highly Recommended",
      reason: "Great wind profile and dry grounds offer a stable foundation for active outdoor field games or running."
    });
  }

  // Determine Activity 3: Leisure & Social
  if (temp > 33 && (code === 0 || code === 1)) {
    activities.push({
      name: "Pool Swim or Cooling Beach Visit",
      suitability: "Highly Recommended",
      reason: "The warm weather matches perfectly with an afternoon swim. Be sure to reapply water-resistant sunscreen."
    });
  } else if (precip > 1.0 || code >= 61) {
    activities.push({
      name: "Culinary Baking or Cozy Home Film Night",
      suitability: "Highly Recommended",
      reason: "Misty and wet outdoor conditions call for cooking a warm recipe and nesting indoors with books or movies."
    });
  } else if (temp < 10) {
    activities.push({
      name: "Local Cafe Reading with a Hot Beverage",
      suitability: "Highly Recommended",
      reason: "Brisk, chilly air is a beautiful reason to tuck into a warm local coffeehouse with a premium book."
    });
  } else {
    activities.push({
      name: "Al Fresco Rooftop Dining & Sunset Chasing",
      suitability: "Highly Recommended",
      reason: "Delightful mild evening temperatures are perfectly set for dining outdoors or enjoying panoramic sunsets."
    });
  }

  // Dynamic Mood Summary generator
  let summary = "";
  if (code === 0 || code === 1) {
    summary = `A beautiful, bright, clear day is present in ${cityName}. Ideal for spending time outdoors, soaking in mild sunshine, and leaving the umbrella at home.`;
  } else if (code === 2 || code === 3) {
    summary = `Expect mild, agreeable weather with gentle cloud formations over ${cityName}. It's a great day for standard outdoor chores or a relaxed evening commute.`;
  } else if (code >= 51 && code <= 67) {
    summary = `Damp, rainy conditions are sweeping through ${cityName}. Make sure to grab an umbrella and wear a water-resistant outer jacket before stepping out.`;
  } else if (code >= 71 && code <= 77) {
    summary = `Wintry snowfall is creating a crisp, snowy backdrop in ${cityName}. Layer up generously with high insulation garments, and take extreme caution on slick walkways.`;
  } else if (code >= 80 && code <= 82) {
    summary = `Intermittent rain showers are forecast for ${cityName}. Keep an eye on the skies and have a light waterproof hood or umbrella handy.`;
  } else if (code >= 95 && code <= 99) {
    summary = `Active thunder and electrical lightning hazards are observed in ${cityName}. Seek secure indoor environments immediately and disconnect sensitive appliances.`;
  } else {
    summary = `Current weather in ${cityName} features a temperature of ${Math.round(temp)}°C and a relative humidity of ${humidity}%. Please plan your day accordingly.`;
  }

  if (temp > 35) {
    summary += " Please prioritize high-hydration levels, look for shaded spots, and keep cool indoors whenever possible.";
  }
  if (wind > 30) {
    summary += " Watch out for gusty winds that can impact light structures or vehicle handling.";
  }

  return {
    summary,
    clothingAdvice,
    activities,
    alerts
  };
}

export default function AIIntelligenceReport({ cityName, weatherData }: AIIntelligenceReportProps) {
  // Compute local advisory instantly whenever weatherData or cityName changes
  const advisory = useMemo(() => {
    if (!weatherData || !cityName) return null;
    return generateClientAdvisory(cityName, weatherData);
  }, [cityName, weatherData]);

  if (!advisory) {
    return null;
  }

  return (
    <div id="ai-intelligence-report" className="bg-slate-800/60 border border-slate-700/70 rounded-2xl p-5 md:p-6 shadow-xl backdrop-blur-sm">
      <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-700/50">
        <div className="flex items-center space-x-2">
          <div className="bg-indigo-500/20 p-1.5 rounded-lg border border-indigo-500/30">
            <Sparkles className="h-5 w-5 text-indigo-400 animate-pulse" />
          </div>
          <h3 className="text-lg md:text-xl font-sans font-bold text-slate-100">
            Weather Advisory Intelligence
          </h3>
        </div>
        <div className="flex items-center space-x-1 bg-indigo-500/10 border border-indigo-500/20 rounded-lg px-2 py-0.5 text-[10px] font-mono text-indigo-300">
          <Activity className="h-3 w-3 text-indigo-400" />
          <span>Calculated Client-side</span>
        </div>
      </div>

      <div id="ai-report-content" className="space-y-6 animate-fadeIn">
        
        {/* Safety Alerts block (only if alerts are present) */}
        {advisory.alerts && advisory.alerts.length > 0 && (
          <div id="ai-alerts-box" className="p-3.5 bg-rose-950/25 border border-rose-800/50 rounded-xl flex items-start space-x-3 text-rose-200 animate-pulse">
            <AlertTriangle className="h-5 w-5 text-rose-400 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <span className="text-xs font-mono font-bold tracking-wider uppercase text-rose-400">Meteorological Alert</span>
              <ul className="list-disc pl-4 mt-1 space-y-1 text-xs font-sans">
                {advisory.alerts.map((alert, idx) => (
                  <li key={idx} className="font-medium leading-relaxed">{alert}</li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {/* AI Mood Overview Summary */}
        <div>
          <p id="ai-summary" className="text-sm md:text-base text-slate-200 italic leading-relaxed font-sans font-medium pl-3 border-l-2 border-indigo-500">
            "{advisory.summary}"
          </p>
        </div>

        {/* Clothing Intelligence */}
        <div>
          <div className="flex items-center space-x-2 mb-3">
            <Shirt className="h-4.5 w-4.5 text-indigo-400" />
            <h4 className="text-sm font-sans font-bold text-slate-200">Insulation & Clothing Guide</h4>
          </div>
          
          <div id="ai-clothing-grid" className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="p-3 bg-slate-900/35 border border-slate-800 rounded-xl flex items-start space-x-2.5">
              <Glasses className="h-4 w-4 text-indigo-400 flex-shrink-0 mt-0.5" />
              <div>
                <span className="block text-[10px] font-mono text-slate-400 uppercase tracking-wider">Headwear & Face</span>
                <span className="text-xs text-slate-200 font-sans font-semibold mt-0.5 block">{advisory.clothingAdvice.head}</span>
              </div>
            </div>

            <div className="p-3 bg-slate-900/35 border border-slate-800 rounded-xl flex items-start space-x-2.5">
              <Shirt className="h-4 w-4 text-indigo-400 flex-shrink-0 mt-0.5" />
              <div>
                <span className="block text-[10px] font-mono text-slate-400 uppercase tracking-wider">Upper Body</span>
                <span className="text-xs text-slate-200 font-sans font-semibold mt-0.5 block">{advisory.clothingAdvice.body}</span>
              </div>
            </div>

            <div className="p-3 bg-slate-900/35 border border-slate-800 rounded-xl flex items-start space-x-2.5">
              <Footprints className="h-4 w-4 text-indigo-400 flex-shrink-0 mt-0.5" />
              <div>
                <span className="block text-[10px] font-mono text-slate-400 uppercase tracking-wider">Legs & Bottoms</span>
                <span className="text-xs text-slate-200 font-sans font-semibold mt-0.5 block">{advisory.clothingAdvice.legs}</span>
              </div>
            </div>

            <div className="p-3 bg-slate-900/35 border border-slate-800 rounded-xl flex items-start space-x-2.5">
              <Sparkles className="h-4 w-4 text-indigo-400 flex-shrink-0 mt-0.5" />
              <div>
                <span className="block text-[10px] font-mono text-slate-400 uppercase tracking-wider">Essential Accessories</span>
                <span className="text-xs text-slate-200 font-sans font-semibold mt-0.5 block">{advisory.clothingAdvice.accessories}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Activity Feasibility */}
        <div>
          <div className="flex items-center space-x-2 mb-3">
            <Compass className="h-4.5 w-4.5 text-indigo-400" />
            <h4 className="text-sm font-sans font-bold text-slate-200">Activity Compatibility Index</h4>
          </div>

          <div id="ai-activities-list" className="space-y-2.5">
            {advisory.activities.map((act, idx) => {
              const isHighlyRec = act.suitability === "Highly Recommended";
              const isNotRec = act.suitability === "Not Recommended";
              
              return (
                <div 
                  key={idx} 
                  className={`p-3 border rounded-xl flex items-start space-x-3 transition-colors ${
                    isHighlyRec 
                      ? "bg-emerald-950/10 border-emerald-900/40" 
                      : isNotRec 
                      ? "bg-rose-950/10 border-rose-900/40" 
                      : "bg-slate-900/25 border-slate-800"
                  }`}
                >
                  <CheckCircle2 
                    className={`h-5 w-5 flex-shrink-0 mt-0.5 ${
                      isHighlyRec 
                        ? "text-emerald-400" 
                        : isNotRec 
                        ? "text-rose-400" 
                        : "text-amber-400"
                    }`} 
                  />
                  <div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-xs font-sans font-bold text-slate-200">{act.name}</span>
                      <span className={`text-[9px] font-mono px-1.5 py-0.2 rounded font-bold uppercase tracking-wide ${
                        isHighlyRec 
                          ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30" 
                          : isNotRec 
                          ? "bg-rose-500/20 text-rose-300 border border-rose-500/30" 
                          : "bg-amber-500/20 text-amber-300 border border-amber-500/30"
                      }`}>
                        {act.suitability}
                      </span>
                    </div>
                    <p className="text-[11px] md:text-xs text-slate-400 leading-relaxed font-sans mt-1">
                      {act.reason}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

      </div>
    </div>
  );
}

