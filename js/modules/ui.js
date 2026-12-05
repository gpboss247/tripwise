
/**
 * Displays a search status or message.
 * @param {string} title - Message heading.
 * @param {string} message - Supporting message.
 * @param {boolean} loading - Whether a request is in progress.
 */
export function showSearchMessage(title, message, loading = false) {
  const container = document.querySelector("#search-results");

  if (!container) return;

  const state = document.createElement("div");
  state.className = "empty-state";

  const heading = document.createElement("h3");
  heading.textContent = title;

  const description = document.createElement("p");
  description.textContent = message;

  state.append(heading, description);
  container.replaceChildren(state);
  container.setAttribute("aria-busy", String(loading));
}

/**
 * Displays matching destinations returned by Open-Meteo.
 * @param {Array} locations - Destination search results.
 */
export function renderSearchResults(locations) {
  const container = document.querySelector("#search-results");

  if (!container) return;

  container.setAttribute("aria-busy", "false");

  if (!locations.length) {
    showSearchMessage(
      "No destinations found",
      "Try searching for another city or destination."
    );
    return;
  }

  const grid = document.createElement("div");
  grid.className = "destination-grid";

  locations.forEach((location) => {
    const card = document.createElement("article");
    card.className = "destination-card";

    const content = document.createElement("div");
    content.className = "destination-card-content";

    const heading = document.createElement("h3");
    heading.textContent = location.name || "Unknown destination";

    const locationDetails = [
      location.admin1,
      location.country
    ].filter(Boolean);

    const description = document.createElement("p");
    description.textContent = locationDetails.join(", ");

    const timezone = document.createElement("p");
    timezone.textContent = location.timezone
      ? `Timezone: ${location.timezone}`
      : "Timezone information unavailable";

    const selectButton = document.createElement("button");
    selectButton.type = "button";
    selectButton.className = "destination-select-button";
    selectButton.textContent = "View Destination";
    selectButton.setAttribute(
      "aria-label",
      `View weather and details for ${location.name}`
    );

    selectButton.dataset.latitude = String(location.latitude);
    selectButton.dataset.longitude = String(location.longitude);
    selectButton.dataset.name = location.name || "";
    selectButton.dataset.country = location.country || "";
    selectButton.dataset.region = location.admin1 || "";
    selectButton.dataset.timezone = location.timezone || "";

    content.append(heading, description, timezone, selectButton);
    card.append(content);
    grid.append(card);
  });

  container.replaceChildren(grid);
}

/**
 * Displays a destination loading or error message.
 * @param {string} title - Message heading.
 * @param {string} message - Supporting message.
 * @param {boolean} loading - Whether a request is in progress.
 */
export function showDestinationMessage(title, message, loading = false) {
  const container = document.querySelector("#destination-details");

  if (!container) return;

  const state = document.createElement("div");
  state.className = "empty-state";

  const heading = document.createElement("h3");
  heading.textContent = title;

  const description = document.createElement("p");
  description.textContent = message;

  state.append(heading, description);

  container.replaceChildren(state);
  container.hidden = false;
  container.setAttribute("aria-busy", String(loading));
}

/**
 * Creates a weather information metric.
 * @param {string} label - Metric name.
 * @param {string} value - Metric value.
 * @returns {HTMLElement} Weather metric element.
 */
function createWeatherMetric(label, value) {
  const metric = document.createElement("article");
  metric.className = "weather-metric";

  const metricLabel = document.createElement("p");
  metricLabel.className = "metric-label";
  metricLabel.textContent = label;

  const metricValue = document.createElement("p");
  metricValue.className = "metric-value";
  metricValue.textContent = value;

  metric.append(metricLabel, metricValue);

  return metric;
}

/**
 * Creates the Wikipedia destination information section.
 * @param {Object|null} article - Wikipedia article information.
 * @param {string} destinationName - Selected destination name.
 * @returns {HTMLElement} Destination information section.
 */
function createArticleSection(article, destinationName) {
  const section = document.createElement("section");
  section.className = "destination-article";

  const heading = document.createElement("h3");
  heading.textContent = "About This Destination";

  section.append(heading);

  if (!article) {
    const message = document.createElement("p");
    message.textContent =
      "Additional destination information is currently unavailable.";

    section.append(message);
    return section;
  }

  const articleTitle = document.createElement("h4");
  articleTitle.textContent = article.title || destinationName;

  section.append(articleTitle);

  if (article.image) {
    const figure = document.createElement("figure");
    figure.className = "destination-image";

    const image = document.createElement("img");
    image.src = article.image;
    image.alt = `A view associated with ${destinationName}`;
    image.loading = "lazy";
    image.decoding = "async";

    figure.append(image);

    const caption = document.createElement("figcaption");
    caption.textContent = "Image provided through Wikipedia.";

    figure.append(caption);
    section.append(figure);
  }

  const description = document.createElement("p");
  description.className = "destination-description";
  description.textContent = article.description ||
    "No additional description is available.";

  section.append(description);

  if (article.articleUrl) {
    const articleLink = document.createElement("a");
    articleLink.href = article.articleUrl;
    articleLink.textContent = "Read more on Wikipedia";
    articleLink.target = "_blank";
    articleLink.rel = "noopener noreferrer";
    articleLink.className = "article-link";

    section.append(articleLink);

    const attribution = document.createElement("p");
    attribution.className = "article-attribution";
    attribution.textContent =
      "Destination information and image source: Wikipedia. See the original article for image licensing and credit details.";

    section.append(attribution);
  }

  return section;
}

/**
 * Displays the selected destination and its weather information.
 * @param {Object} destination - Prepared destination information.
 */
export function renderDestinationDetails(destination) {
  const container = document.querySelector("#destination-details");

  if (!container || !destination) return;

  container.replaceChildren();
  container.hidden = false;
  container.setAttribute("aria-busy", "false");

  const title = document.createElement("h2");
  title.textContent = destination.name;

  const location = document.createElement("p");
  location.className = "destination-location";

  location.textContent = [
    destination.region,
    destination.country
  ].filter(Boolean).join(", ");

  const timezone = document.createElement("p");
  timezone.className = "destination-timezone";
  timezone.textContent = destination.timezone
    ? `Timezone: ${destination.timezone}`
    : "Timezone information unavailable";

  // Create the favourite destination button.
  const favoriteButton = document.createElement("button");
  favoriteButton.type = "button";
  favoriteButton.className = "destination-favorite-button";
  favoriteButton.textContent = "Save to Favourites";

  favoriteButton.dataset.id =
    `${destination.latitude}:${destination.longitude}`;

  favoriteButton.dataset.name = destination.name;
  favoriteButton.dataset.country = destination.country || "";
  favoriteButton.dataset.region = destination.region || "";
  favoriteButton.dataset.latitude = String(destination.latitude);
  favoriteButton.dataset.longitude = String(destination.longitude);
  favoriteButton.dataset.timezone = destination.timezone || "";

  favoriteButton.setAttribute("aria-pressed", "false");

  const articleSection = createArticleSection(
    destination.article,
    destination.name
  );

  const current = destination.current;

  const currentSection = document.createElement("section");
  currentSection.className = "current-weather-section";

  const currentHeading = document.createElement("h3");
  currentHeading.textContent = "Current Weather";

  const weatherSummary = document.createElement("p");
  weatherSummary.className = "weather-summary";
  weatherSummary.textContent =
    `${current.icon} ${current.description}`;

  const metrics = document.createElement("div");
  metrics.className = "weather-metrics";

  metrics.append(
    createWeatherMetric("Temperature", `${current.temperature} °C`),
    createWeatherMetric("Feels Like", `${current.apparentTemperature} °C`),
    createWeatherMetric("Humidity", `${current.humidity}%`),
    createWeatherMetric("Wind Speed", `${current.windSpeed} km/h`)
  );

  currentSection.append(currentHeading, weatherSummary, metrics);

  // Credit the external weather data provider.
  const weatherAttribution = document.createElement("p");
  weatherAttribution.className = "api-attribution";

  const providerLink = document.createElement("a");
  providerLink.href = "https://open-meteo.com/";
  providerLink.textContent = "Open-Meteo";
  providerLink.target = "_blank";
  providerLink.rel = "noopener noreferrer";

  const licenseLink = document.createElement("a");
  licenseLink.href = "https://creativecommons.org/licenses/by/4.0/";
  licenseLink.textContent = "CC BY 4.0";
  licenseLink.target = "_blank";
  licenseLink.rel = "noopener noreferrer";

  weatherAttribution.append(
    "Weather data by ",
    providerLink,
    ", licensed under ",
    licenseLink,
    ". Weather presentation adapted by TripWise."
  );

  currentSection.append(weatherAttribution);


  const forecastSection = document.createElement("section");
  forecastSection.className = "forecast-section";

  const forecastHeading = document.createElement("h3");
  forecastHeading.textContent = "Seven-Day Forecast";

  const forecastGrid = document.createElement("div");
  forecastGrid.className = "forecast-grid";

  destination.forecast.forEach((day) => {
    const card = document.createElement("article");
    card.className = "forecast-card";

    const date = new Date(`${day.date}T12:00:00`);

    const dayName = document.createElement("p");
    dayName.className = "forecast-date";
    dayName.textContent = Number.isNaN(date.getTime())
      ? day.date
      : new Intl.DateTimeFormat("en", {
          weekday: "short",
          month: "short",
          day: "numeric"
        }).format(date);

    const icon = document.createElement("p");
    icon.className = "forecast-icon";
    icon.textContent = day.icon;

    const description = document.createElement("p");
    description.textContent = day.description;

    const temperatures = document.createElement("p");
    temperatures.className = "forecast-temperatures";
    temperatures.textContent =
      `${day.maximum}° / ${day.minimum}°C`;

    card.append(dayName, icon, description, temperatures);

    if (day.precipitationProbability !== null) {
      const rain = document.createElement("p");
      rain.textContent =
        `Rain chance: ${day.precipitationProbability}%`;
      card.append(rain);
    }

    forecastGrid.append(card);
  });

  forecastSection.append(forecastHeading, forecastGrid);

  const suggestions = document.createElement("section");
  suggestions.className = "travel-suggestions";

  const suggestionHeading = document.createElement("h3");
  suggestionHeading.textContent = "Travel Preparation";

  const suggestionText = document.createElement("p");
  suggestionText.textContent = destination.suggestion;

  suggestions.append(suggestionHeading, suggestionText);

  container.append(
    title,
    location,
    timezone,
    favoriteButton,
    articleSection,
    currentSection,
    forecastSection,
    suggestions
  );
}

/**
 * Displays saved favourite destinations.
 * @param {Array} favorites - Saved favourite destinations.
 */
export function renderFavorites(favorites) {
  const container = document.querySelector("#favorites-list");

  if (!container) return;

  if (!Array.isArray(favorites) || favorites.length === 0) {
    const emptyMessage = document.createElement("p");
    emptyMessage.className = "section-empty";
    emptyMessage.textContent =
      "You haven't saved any destinations yet.";

    container.replaceChildren(emptyMessage);
    return;
  }

  const grid = document.createElement("div");
  grid.className = "destination-grid";

  favorites.forEach((favorite) => {
    const card = document.createElement("article");
    card.className = "favorite-card";

    const content = document.createElement("div");
    content.className = "destination-card-content";

    const heading = document.createElement("h3");
    heading.textContent = favorite.name || "Unnamed destination";

    const details = document.createElement("p");
    details.textContent = [
      favorite.region,
      favorite.country
    ].filter(Boolean).join(", ");

    const removeButton = document.createElement("button");
    removeButton.type = "button";
    removeButton.className = "favorite-remove-button";
    removeButton.textContent = "Remove Favourite";
    removeButton.dataset.id = favorite.id;

    removeButton.setAttribute(
      "aria-label",
      `Remove ${favorite.name} from favourites`
    );

    content.append(heading, details, removeButton);
    card.append(content);
    grid.append(card);
  });

  container.replaceChildren(grid);
}

/**
 * Formats a date for display in the trip dashboard.
 * @param {string} value - Date in YYYY-MM-DD format.
 * @returns {string} Formatted date.
 */
function formatTripDate(value) {
  const date = new Date(`${value}T00:00:00`);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat("en", {
    day: "numeric",
    month: "short",
    year: "numeric"
  }).format(date);
}

/**
 * Displays saved trip plans.
 * @param {Array} trips - Saved trip records.
 */
export function renderTrips(trips) {
  const container = document.querySelector("#trips-list");

  if (!container) return;

  if (!Array.isArray(trips) || trips.length === 0) {
    const emptyMessage = document.createElement("p");
    emptyMessage.className = "section-empty";
    emptyMessage.textContent =
      "You haven't created any travel plans yet.";

    container.replaceChildren(emptyMessage);
    return;
  }

  const grid = document.createElement("div");
  grid.className = "destination-grid";

  trips.forEach((trip) => {
    const card = document.createElement("article");
    card.className = "trip-card";

    const content = document.createElement("div");
    content.className = "trip-card-content";

    const heading = document.createElement("h3");
    heading.textContent = trip.destination;

    const dates = document.createElement("p");
    dates.textContent =
      `${formatTripDate(trip.startDate)} – ${formatTripDate(trip.endDate)}`;

    const budget = document.createElement("p");
    budget.textContent = `Budget: ${trip.budgetCategory}`;

    content.append(heading, dates, budget);

    if (trip.notes) {
      const notes = document.createElement("p");
      notes.textContent = `Notes: ${trip.notes}`;
      content.append(notes);
    }

    const actions = document.createElement("div");
    actions.className = "trip-card-actions";

    const editButton = document.createElement("button");
    editButton.type = "button";
    editButton.className = "trip-edit-button";
    editButton.textContent = "Edit";
    editButton.dataset.id = trip.id;
    editButton.setAttribute(
      "aria-label",
      `Edit trip to ${trip.destination}`
    );

    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.className = "trip-delete-button";
    deleteButton.textContent = "Delete";
    deleteButton.dataset.id = trip.id;
    deleteButton.setAttribute(
      "aria-label",
      `Delete trip to ${trip.destination}`
    );

    actions.append(editButton, deleteButton);
    content.append(actions);
    card.append(content);
    grid.append(card);
  });

  container.replaceChildren(grid);
}
