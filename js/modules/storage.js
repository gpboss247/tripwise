
/**
 * TripWise browser storage module.
 * Handles persistent storage of favourites and trip plans.
 */

const STORAGE_KEYS = Object.freeze({
  favorites: "tripwise_favorites",
  trips: "tripwise_trips"
});

/**
 * Reads an array of records from localStorage.
 * @param {string} key - Storage key.
 * @returns {Array} Stored records or an empty array.
 */
function readCollection(key) {
  try {
    const storedData = localStorage.getItem(key);

    if (storedData === null) {
      return [];
    }

    const parsedData = JSON.parse(storedData);

    if (!Array.isArray(parsedData)) {
      console.warn(`Invalid collection stored under "${key}".`);
      return [];
    }

    return parsedData;
  } catch (error) {
    console.error(`Unable to read "${key}" from localStorage:`, error);
    return [];
  }
}

/**
 * Writes an array of records to localStorage.
 * @param {string} key - Storage key.
 * @param {Array} records - Records to save.
 */
function writeCollection(key, records) {
  if (!Array.isArray(records)) {
    throw new TypeError("Storage data must be an array.");
  }

  try {
    localStorage.setItem(key, JSON.stringify(records));
    } catch (error) {
    console.error(`Unable to save "${key}" to localStorage:`, error);

    throw new Error(
      "Your changes could not be saved. Check your browser storage settings.",
      { cause: error }
    );
  }
}

/**
 * Retrieves all favourite destinations.
 * @returns {Array} Favourite destinations.
 */
export function getFavorites() {
  return readCollection(STORAGE_KEYS.favorites);
}

/**
 * Saves the favourite destinations collection.
 * @param {Array} favorites - Favourite destinations.
 */
export function saveFavorites(favorites) {
  writeCollection(STORAGE_KEYS.favorites, favorites);
}

/**
 * Retrieves all saved trip plans.
 * @returns {Array} Saved trips.
 */
export function getTrips() {
  return readCollection(STORAGE_KEYS.trips);
}

/**
 * Saves the trip plans collection.
 * @param {Array} trips - Trip records.
 */
export function saveTrips(trips) {
  writeCollection(STORAGE_KEYS.trips, trips);
}
