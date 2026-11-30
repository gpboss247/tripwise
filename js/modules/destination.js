
import { getWeatherForecast } from "./openMeteo.js";
import { getDestinationArticle } from "./wikipedia.js";

import {
  getWeatherDescription,
  getWeatherIcon,
  getTravelSuggestion
} from "./weatherUtils.js";

/**
 * Retrieves and prepares information for a selected destination.
 * @param {Object} location - Selected destination from Open-Meteo.
 * @returns {Promise<Object>} Destination, weather, and article information.
 */
export async function getDestinationDetails(location) {
  if (
    !location ||
    !location.name ||
    !Number.isFinite(Number(location.latitude)) ||
    !Number.isFinite(Number(location.longitude))
  ) {
    throw new Error("A valid destination is required.");
  }

  // Retrieve weather and Wikipedia information concurrently.
  const [weather, article] = await Promise.all([
    getWeatherForecast(
      Number(location.latitude),
      Number(location.longitude)
    ),

    getDestinationArticle(location).catch((error) => {
      console.warn("Wikipedia information unavailable:", error);
      return null;
    })
  ]);

  const current = weather.current;
  const daily = weather.daily;

  if (
    !Array.isArray(daily.time) ||
    !Array.isArray(daily.weather_code) ||
    !Array.isArray(daily.temperature_2m_max) ||
    !Array.isArray(daily.temperature_2m_min)
  ) {
    throw new Error("The weather forecast data is incomplete.");
  }

  // Prepare the seven-day forecast.
  const forecast = daily.time.map((date, index) => ({
    date,
    weatherCode: daily.weather_code[index],
    description: getWeatherDescription(daily.weather_code[index]),
    icon: getWeatherIcon(daily.weather_code[index]),
    maximum: daily.temperature_2m_max[index],
    minimum: daily.temperature_2m_min[index],
    precipitationProbability:
      daily.precipitation_probability_max?.[index] ?? null
  }));

  // Prepare current weather information.
  const currentConditions = {
    temperature: current.temperature_2m,
    apparentTemperature: current.apparent_temperature,
    humidity: current.relative_humidity_2m,
    windSpeed: current.wind_speed_10m,
    weatherCode: current.weather_code,
    description: getWeatherDescription(current.weather_code),
    icon: getWeatherIcon(current.weather_code)
  };

  // Generate travel preparation suggestions.
  const suggestion = getTravelSuggestion({
    weatherCode: current.weather_code,
    temperature: current.temperature_2m,
    precipitationProbability:
      daily.precipitation_probability_max?.[0],
    windSpeed: current.wind_speed_10m
  });

  return {
    name: location.name,
    country: location.country || "",
    region: location.admin1 || "",
    latitude: location.latitude,
    longitude: location.longitude,
    timezone: weather.timezone || location.timezone || "",
    current: currentConditions,
    forecast,
    suggestion,
    article
  };
}
