
import { searchLocations } from "./modules/openMeteo.js";

import { getDestinationDetails } from "./modules/destination.js";

import {
  showSearchMessage,
  renderSearchResults,
  showDestinationMessage,
  renderDestinationDetails
} from "./modules/ui.js";

// Select the destination search elements.
const searchForm = document.querySelector("#destination-search-form");
const searchInput = document.querySelector("#destination-search");
const searchButton = searchForm?.querySelector('button[type="submit"]');

const searchResults = document.querySelector("#search-results");

// Display the current year in the footer.
const currentYear = document.querySelector("#current-year");

if (currentYear) {
  currentYear.textContent = new Date().getFullYear();
}

// Handle destination searches.
if (searchForm && searchInput) {
  searchForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const query = searchInput.value.trim();

    // Validate the search input.
    if (query.length < 2) {
      showSearchMessage(
        "Search term too short",
        "Please enter at least two characters."
      );

      searchInput.focus();
      return;
    }

    // Prevent repeated submissions while searching.
    if (searchButton) {
      searchButton.disabled = true;
      searchButton.textContent = "Searching...";
    }

    showSearchMessage(
      "Searching destinations...",
      `Looking for ${query}...`,
      true
    );

    try {
      const locations = await searchLocations(query);

      renderSearchResults(locations);
    } catch (error) {
      console.error("Destination search error:", error);

      showSearchMessage(
        "Search unavailable",
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again."
      );
    } finally {
      if (searchButton) {
        searchButton.disabled = false;
        searchButton.textContent = "Search";
      }
    }
  });
} else {
  console.error("TripWise: Destination search form was not found.");
}

// Handle destination selection using event delegation.
if (searchResults) {
  searchResults.addEventListener("click", async (event) => {
    const target = event.target;

    if (!(target instanceof Element)) return;

    const selectButton = target.closest(".destination-select-button");

    if (!(selectButton instanceof HTMLButtonElement)) return;

    // Prevent multiple destination requests at once.
    const buttons = searchResults.querySelectorAll(
      ".destination-select-button"
    );

    buttons.forEach((button) => {
      button.disabled = true;
    });

    const location = {
      name: selectButton.dataset.name,
      country: selectButton.dataset.country,
      admin1: selectButton.dataset.region,
      timezone: selectButton.dataset.timezone,
      latitude: Number(selectButton.dataset.latitude),
      longitude: Number(selectButton.dataset.longitude)
    };

    // Validate the selected destination.
    if (
      !location.name ||
      !Number.isFinite(location.latitude) ||
      !Number.isFinite(location.longitude)
    ) {
      showDestinationMessage(
        "Invalid destination",
        "We couldn't retrieve valid location information. Please try another destination."
      );

      buttons.forEach((button) => {
        button.disabled = false;
      });

      return;
    }

    showDestinationMessage(
      "Loading destination...",
      `Retrieving weather information for ${location.name}...`,
      true
    );

    try {
      const destination = await getDestinationDetails(location);

      renderDestinationDetails(destination);
    } catch (error) {
      console.error("Destination details error:", error);

      showDestinationMessage(
        "Unable to load destination",
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again."
      );
    } finally {
      // Allow users to select another destination.
      buttons.forEach((button) => {
        button.disabled = false;
      });
    }
  });
} else {
  console.error("TripWise: Search results container was not found.");
}
