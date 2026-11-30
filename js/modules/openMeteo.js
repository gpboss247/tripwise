
const GEOCODING_API_URL =
  "https://geocoding-api.open-meteo.com/v1/search";

/**
 * Search for destinations using the Open-Meteo Geocoding API.
 * @param {string} query - Destination name entered by the user.
 * @returns {Promise<Array>} Matching destination results.
 */
export async function searchLocations(query) {
  const searchTerm = query.trim();

  if (searchTerm.length < 2) {
    throw new Error("Please enter at least two characters.");
  }

  const params = new URLSearchParams({
    name: searchTerm,
    count: "8",
    language: "en",
    format: "json"
  });

  const requestUrl = `${GEOCODING_API_URL}?${params}`;

  let response;

  try {
    response = await fetch(requestUrl);
  } catch {
    throw new Error(
      "Unable to connect to the destination service. Check your internet connection."
    );
  }

  if (!response.ok) {
    throw new Error(
      `Destination search failed. Server responded with status ${response.status}.`
    );
  }

  let data;

  try {
    data = await response.json();
  } catch {
    throw new Error("The destination service returned an invalid response.");
  }

  if (data.error) {
    throw new Error(
      data.reason || "An error occurred while searching for destinations."
    );
  }

  return Array.isArray(data.results) ? data.results : [];
}



const WEATHER_API_URL = "https://api.open-meteo.com/v1/forecast";

/**
 * Retrieve current weather and a seven-day forecast.
 * @param {number} latitude - Destination latitude.
 * @param {number} longitude - Destination longitude.
 * @returns {Promise<Object>} Current weather and daily forecast.
 */
export async function getWeatherForecast(latitude, longitude) {
  if (
    !Number.isFinite(Number(latitude)) ||
    !Number.isFinite(Number(longitude))
  ) {
    throw new Error("Valid destination coordinates are required.");
  }

  const params = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    current:
      "temperature_2m,relative_humidity_2m,apparent_temperature,wind_speed_10m,weather_code",
    daily:
      "weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max",
    forecast_days: "7",
    timezone: "auto"
  });

  const requestUrl = `${WEATHER_API_URL}?${params}`;

  let response;

  try {
    response = await fetch(requestUrl);
  } catch {
    throw new Error(
      "Unable to connect to the weather service. Check your internet connection."
    );
  }

  if (!response.ok) {
    throw new Error(
      `Weather request failed with status ${response.status}.`
    );
  }

  let data;

  try {
    data = await response.json();
  } catch {
    throw new Error("The weather service returned invalid data.");
  }

  if (data.error) {
    throw new Error(
      data.reason || "Unable to retrieve weather information."
    );
  }

  if (!data.current || !data.daily) {
    throw new Error("Weather information is incomplete.");
  }

  return data;
}