
import {
  getTrips,
  saveTrips
} from "./storage.js";

/**
 * Retrieves all saved trip plans.
 * @returns {Array} Saved trip plans.
 */
export function getTripPlans() {
  return getTrips();
}

/**
 * Validates trip information before saving.
 * @param {Object} trip - Trip information.
 * @returns {Object} Validated trip information.
 */
function validateTrip(trip = {}) {
  const destination = String(trip.destination || "").trim();
  const startDate = String(trip.startDate || "").trim();
  const endDate = String(trip.endDate || "").trim();
  const budgetCategory = String(trip.budgetCategory || "").trim();
  const notes = String(trip.notes || "").trim();

  if (!destination) {
    throw new Error("Please enter a destination.");
  }

  if (!startDate || !endDate) {
    throw new Error("Please provide both travel dates.");
  }

  // Validate date strings using UTC to avoid timezone-related errors.
  const validDate = (value) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
      return false;
    }

    const date = new Date(`${value}T00:00:00.000Z`);

    return (
      !Number.isNaN(date.getTime()) &&
      date.toISOString().slice(0, 10) === value
    );
  };

  if (!validDate(startDate) || !validDate(endDate)) {
    throw new Error("Please enter valid travel dates.");
  }

  if (endDate < startDate) {
    throw new Error("The return date cannot be before the start date.");
  }

  const validBudgets = [
    "Budget-friendly",
    "Moderate",
    "Luxury"
  ];

  if (!validBudgets.includes(budgetCategory)) {
    throw new Error("Please select a valid budget category.");
  }

  return {
    destination,
    startDate,
    endDate,
    budgetCategory,
    notes
  };
}

/**
 * Creates and saves a new trip plan.
 * @param {Object} trip - New trip information.
 * @returns {Object} Saved trip.
 */
export function createTrip(trip) {
  const validatedTrip = validateTrip(trip);

  const newTrip = {
    id: crypto.randomUUID(),
    ...validatedTrip,
    createdAt: new Date().toISOString(),
    updatedAt: null
  };

  const trips = getTrips();

  saveTrips([...trips, newTrip]);

  return newTrip;
}

/**
 * Updates an existing trip plan.
 * @param {string} id - Trip identifier.
 * @param {Object} changes - Updated trip information.
 * @returns {Object|null} Updated trip or null if not found.
 */
export function updateTrip(id, changes) {
  if (!id) {
    throw new Error("A valid trip identifier is required.");
  }

  const trips = getTrips();
  const existingTrip = trips.find((trip) => trip.id === id);

  if (!existingTrip) {
    return null;
  }

  const validatedTrip = validateTrip({
    ...existingTrip,
    ...changes
  });

  const updatedTrip = {
    ...existingTrip,
    ...validatedTrip,
    updatedAt: new Date().toISOString()
  };

  const updatedTrips = trips.map((trip) =>
    trip.id === id ? updatedTrip : trip
  );

  saveTrips(updatedTrips);

  return updatedTrip;
}

/**
 * Deletes an existing trip plan.
 * @param {string} id - Trip identifier.
 * @returns {boolean} Whether a trip was deleted.
 */
export function deleteTrip(id) {
  if (!id) return false;

  const trips = getTrips();

  const updatedTrips = trips.filter(
    (trip) => trip.id !== id
  );

  if (updatedTrips.length === trips.length) {
    return false;
  }

  saveTrips(updatedTrips);

  return true;
}
