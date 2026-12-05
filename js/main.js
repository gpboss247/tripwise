
import { searchLocations } from "./modules/openMeteo.js";
import { getDestinationDetails } from "./modules/destination.js";

import {
  addFavorite,
  getFavoriteDestinations,
  isFavorite,
  removeFavorite
} from "./modules/favorites.js";

import {
  createTrip,
  getTripPlans,
  updateTrip,
  deleteTrip
} from "./modules/trips.js";

import {
  showSearchMessage,
  renderSearchResults,
  showDestinationMessage,
  renderDestinationDetails,
  renderFavorites,
  renderTrips
} from "./modules/ui.js";

// Select the application elements.
const searchForm = document.querySelector("#destination-search-form");
const searchInput = document.querySelector("#destination-search");
const searchButton = searchForm?.querySelector('button[type="submit"]');

const searchResults = document.querySelector("#search-results");
const destinationDetails = document.querySelector("#destination-details");
const favoritesList = document.querySelector("#favorites-list");

const tripForm = document.querySelector("#trip-form");
const tripDestinationInput = document.querySelector("#trip-destination");
const tripStartDateInput = document.querySelector("#trip-start-date");
const tripEndDateInput = document.querySelector("#trip-end-date");
const tripBudgetInput = document.querySelector("#trip-budget");
const tripNotesInput = document.querySelector("#trip-notes");
const tripFormHeading = document.querySelector("#trip-form-heading");
const tripSubmitButton = document.querySelector("#trip-submit-button");
const cancelTripEditButton = document.querySelector("#cancel-trip-edit");
const tripFormMessage = document.querySelector("#trip-form-message");
const tripsList = document.querySelector("#trips-list");

let editingTripId = null;

// Display the current year in the footer.
const currentYear = document.querySelector("#current-year");

if (currentYear) {
  currentYear.textContent = new Date().getFullYear();
}

/**
 * Updates the selected destination's favourite button.
 * @param {Object} location - Selected destination.
 */
function updateFavoriteButton(location) {
  const button = destinationDetails?.querySelector(
    ".destination-favorite-button"
  );

  if (!button) return;

  const saved = isFavorite(location);

  button.textContent = saved
    ? "Remove from Favourites"
    : "Save to Favourites";

  button.setAttribute("aria-pressed", String(saved));
}

/**
 * Displays saved favourites when the application loads.
 */
function initializeFavorites() {
  renderFavorites(getFavoriteDestinations());
}

/**
 * Displays saved trips when the application loads.
 */
function initializeTrips() {
  renderTrips(getTripPlans());
}

initializeFavorites();
initializeTrips();

/**
 * Displays a message beneath the trip form.
 * @param {string} message - Message to display.
 * @param {string} type - Message type.
 */
function showTripMessage(message, type = "success") {
  if (!tripFormMessage) return;

  tripFormMessage.textContent = message;
  tripFormMessage.dataset.type = type;
}

/**
 * Resets the trip form and exits editing mode.
 */
function resetTripForm() {
  if (!tripForm) return;

  tripForm.reset();
  editingTripId = null;

  if (tripFormHeading) {
    tripFormHeading.textContent = "Create a Trip";
  }

  if (tripSubmitButton) {
    tripSubmitButton.textContent = "Save Trip";
  }

  if (cancelTripEditButton) {
    cancelTripEditButton.hidden = true;
  }

  if (tripFormMessage) {
    tripFormMessage.textContent = "";
    delete tripFormMessage.dataset.type;
  }
}

// Handle destination searches.
if (searchForm && searchInput) {
  searchForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const query = searchInput.value.trim();

    if (query.length < 2) {
      showSearchMessage(
        "Search term too short",
        "Please enter at least two characters."
      );

      searchInput.focus();
      return;
    }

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
      `Retrieving information for ${location.name}...`,
      true
    );

    try {
      const destination = await getDestinationDetails(location);

      renderDestinationDetails(destination);
      updateFavoriteButton(destination);
    } catch (error) {
      console.error("Destination details error:", error);

      showDestinationMessage(
        "Unable to load destination",
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again."
      );
    } finally {
      buttons.forEach((button) => {
        button.disabled = false;
      });
    }
  });
} else {
  console.error("TripWise: Search results container was not found.");
}

// Handle saving and removing the selected destination.
if (destinationDetails) {
  destinationDetails.addEventListener("click", (event) => {
    const target = event.target;

    if (!(target instanceof Element)) return;

    const favoriteButton = target.closest(
      ".destination-favorite-button"
    );

    if (!(favoriteButton instanceof HTMLButtonElement)) return;

    const location = {
      name: favoriteButton.dataset.name,
      country: favoriteButton.dataset.country,
      region: favoriteButton.dataset.region,
      latitude: Number(favoriteButton.dataset.latitude),
      longitude: Number(favoriteButton.dataset.longitude),
      timezone: favoriteButton.dataset.timezone
    };

    try {
      if (isFavorite(location)) {
        removeFavorite(favoriteButton.dataset.id);
      } else {
        addFavorite(location);
      }

      renderFavorites(getFavoriteDestinations());
      updateFavoriteButton(location);
    } catch (error) {
      console.error("Favourite update error:", error);
      showDestinationMessage(
        "Unable to update favourites",
        "Your changes could not be saved. Please try again."
      );
    }
  });
}

// Handle removing destinations from the favourites list.
if (favoritesList) {
  favoritesList.addEventListener("click", (event) => {
    const target = event.target;

    if (!(target instanceof Element)) return;

    const removeButton = target.closest(".favorite-remove-button");

    if (!(removeButton instanceof HTMLButtonElement)) return;

    try {
      const removed = removeFavorite(removeButton.dataset.id);

      if (!removed) return;

      renderFavorites(getFavoriteDestinations());

      const currentButton = destinationDetails?.querySelector(
        ".destination-favorite-button"
      );

      if (currentButton) {
        updateFavoriteButton({
          latitude: Number(currentButton.dataset.latitude),
          longitude: Number(currentButton.dataset.longitude)
        });
      }
    } catch (error) {
      console.error("Unable to remove favourite:", error);
    }
  });
}

// Handle creation of new trips and updates to existing trips.
if (tripForm) {
  tripForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const tripData = {
      destination: tripDestinationInput.value,
      startDate: tripStartDateInput.value,
      endDate: tripEndDateInput.value,
      budgetCategory: tripBudgetInput.value,
      notes: tripNotesInput.value
    };

    try {
      const wasEditing = Boolean(editingTripId);

      if (wasEditing) {
        const updatedTrip = updateTrip(editingTripId, tripData);

        if (!updatedTrip) {
          throw new Error("The selected trip could not be found.");
        }
      } else {
        createTrip(tripData);
      }

      renderTrips(getTripPlans());
      resetTripForm();

      showTripMessage(
        wasEditing
          ? "Trip updated successfully."
          : "Trip saved successfully."
      );
    } catch (error) {
      console.error("Trip form error:", error);

      showTripMessage(
        error instanceof Error
          ? error.message
          : "Unable to save your trip. Please try again.",
        "error"
      );
    }
  });
}

// Handle editing and deleting saved trips.
if (tripsList) {
  tripsList.addEventListener("click", (event) => {
    const target = event.target;

    if (!(target instanceof Element)) return;

    const editButton = target.closest(".trip-edit-button");
    const deleteButton = target.closest(".trip-delete-button");

    // Edit an existing trip.
    if (editButton instanceof HTMLButtonElement) {
      const trip = getTripPlans().find(
        (item) => item.id === editButton.dataset.id
      );

      if (!trip) {
        showTripMessage("The selected trip could not be found.", "error");
        return;
      }

      editingTripId = trip.id;

      tripDestinationInput.value = trip.destination;
      tripStartDateInput.value = trip.startDate;
      tripEndDateInput.value = trip.endDate;
      tripBudgetInput.value = trip.budgetCategory;
      tripNotesInput.value = trip.notes || "";

      tripFormHeading.textContent = "Edit Trip";
      tripSubmitButton.textContent = "Update Trip";
      cancelTripEditButton.hidden = false;

      showTripMessage(`You are editing your trip to ${trip.destination}.`, "info");

      tripForm.scrollIntoView({
        behavior: "smooth",
        block: "center"
      });

      tripDestinationInput.focus();

      return;
    }

    // Delete an existing trip.
    if (deleteButton instanceof HTMLButtonElement) {
      const tripId = deleteButton.dataset.id;

      const trip = getTripPlans().find(
        (item) => item.id === tripId
      );

      if (!trip) return;

      const confirmed = window.confirm(
        `Are you sure you want to delete your trip to ${trip.destination}?`
      );

      if (!confirmed) return;

      try {
        const deleted = deleteTrip(tripId);

        if (!deleted) {
          showTripMessage("The trip could not be deleted.", "error");
          return;
        }

        renderTrips(getTripPlans());

        if (editingTripId === tripId) {
          resetTripForm();
        }

        showTripMessage("Trip deleted successfully.");
      } catch (error) {
        console.error("Trip deletion error:", error);
        showTripMessage(
          "Unable to delete the trip. Please try again.",
          "error"
        );
      }
    }
  });
}

// Cancel trip editing.
if (cancelTripEditButton) {
  cancelTripEditButton.addEventListener("click", () => {
    resetTripForm();
    showTripMessage("Trip editing cancelled.", "info");
  });
}
