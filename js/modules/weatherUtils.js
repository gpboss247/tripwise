
/**
 * Maps Open-Meteo WMO weather codes to readable conditions and icons.
 * Source: Open-Meteo Weather Forecast API documentation.
 */
const WEATHER_CONDITIONS = {
  0: { description: "Clear sky", icon: "☀️" },
  1: { description: "Mainly clear", icon: "🌤️" },
  2: { description: "Partly cloudy", icon: "⛅" },
  3: { description: "Overcast", icon: "☁️" },
  45: { description: "Fog", icon: "🌫️" },
  48: { description: "Depositing rime fog", icon: "🌫️" },
  51: { description: "Light drizzle", icon: "🌦️" },
  53: { description: "Moderate drizzle", icon: "🌦️" },
  55: { description: "Dense drizzle", icon: "🌧️" },
  56: { description: "Light freezing drizzle", icon: "🌧️" },
  57: { description: "Dense freezing drizzle", icon: "🌧️" },
  61: { description: "Slight rain", icon: "🌧️" },
  63: { description: "Moderate rain", icon: "🌧️" },
  65: { description: "Heavy rain", icon: "🌧️" },
  66: { description: "Light freezing rain", icon: "🌧️" },
  67: { description: "Heavy freezing rain", icon: "🌧️" },
  71: { description: "Slight snowfall", icon: "🌨️" },
  73: { description: "Moderate snowfall", icon: "🌨️" },
  75: { description: "Heavy snowfall", icon: "❄️" },
  77: { description: "Snow grains", icon: "🌨️" },
  80: { description: "Slight rain showers", icon: "🌦️" },
  81: { description: "Moderate rain showers", icon: "🌧️" },
  82: { description: "Violent rain showers", icon: "🌧️" },
  85: { description: "Slight snow showers", icon: "🌨️" },
  86: { description: "Heavy snow showers", icon: "❄️" },
  95: { description: "Thunderstorm", icon: "⛈️" },
  96: { description: "Thunderstorm with slight hail", icon: "⛈️" },
  97: { description: "Heavy thunderstorm", icon: "⛈️" },
  99: { description: "Thunderstorm with heavy hail", icon: "⛈️" }
};

/**
 * Returns a readable weather description.
 * @param {number} code - Open-Meteo WMO weather code.
 * @returns {string} Weather description.
 */
export function getWeatherDescription(code) {
  return WEATHER_CONDITIONS[Number(code)]?.description
    || "Weather information unavailable";
}

/**
 * Returns a weather icon.
 * @param {number} code - Open-Meteo WMO weather code.
 * @returns {string} Weather icon.
 */
export function getWeatherIcon(code) {
  return WEATHER_CONDITIONS[Number(code)]?.icon || "❔";
}

/**
 * Generates a simple travel preparation suggestion.
 * @param {Object} weather - Current weather information.
 * @returns {string} Travel suggestion.
 */
export function getTravelSuggestion({
  weatherCode,
  temperature,
  precipitationProbability,
  windSpeed
} = {}) {
  const code = Number(weatherCode);

  if ([95, 96, 97, 99].includes(code)) {
    return "Thunderstorms are possible. Check local weather alerts and avoid outdoor activities during storms.";
  }

  if ([56, 57, 66, 67, 71, 73, 75, 77, 85, 86].includes(code)) {
    return "Freezing conditions or snow are possible. Pack warm clothing and check local travel conditions.";
  }

  if ([45, 48].includes(code)) {
    return "Fog may reduce visibility. Allow extra travel time and take care when travelling.";
  }

  if (
    [51, 53, 55, 61, 63, 65, 80, 81, 82].includes(code) ||
    (Number.isFinite(precipitationProbability) &&
      precipitationProbability >= 50)
  ) {
    return "Rain is possible. Consider carrying an umbrella and planning indoor alternatives.";
  }

  if (Number.isFinite(temperature) && temperature >= 32) {
    return "Hot weather is expected. Stay hydrated, wear light clothing, and use sun protection.";
  }

  if (Number.isFinite(temperature) && temperature <= 10) {
    return "Cold weather is expected. Pack warm clothing for your trip.";
  }

  if (Number.isFinite(windSpeed) && windSpeed >= 30) {
    return "Windy conditions are expected. Check local conditions before outdoor activities.";
  }

  return "Conditions look generally suitable for exploring. Check the forecast again before travelling.";
}
