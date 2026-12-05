
import {
  getFavorites,
  saveFavorites
} from "./storage.js";

/**
 * Retrieves all saved favourite destinations.
 * @returns {Array} Favourite destinations.
 */
export function getFavoriteDestinations() {
  return getFavorites();
}

/**
 * Checks whether a destination has already been saved.
 * @param {Object} location - Destination information.
 * @returns {boolean} Whether the destination is a favourite.
 */
export function isFavorite(location) {
  if (!location) return false;

  const latitude = Number(location.latitude);
  const longitude = Number(location.longitude);

  if (
    !Number.isFinite(latitude) ||
    !Number.isFinite(longitude)
  ) {
    return false;
  }

  return getFavorites().some((favorite) =>
    Number(favorite.latitude) === latitude &&
    Number(favorite.longitude) === longitude
  );
}

/**
 * Adds a destination to the favourite collection.
 * @param {Object} location - Destination information.
 * @returns {boolean} True if added, false if already saved.
 */
export function addFavorite(location) {
  if (!location || !location.name) {
    throw new Error("Valid destination information is required.");
  }

  const latitude = Number(location.latitude);
  const longitude = Number(location.longitude);

  if (
    !Number.isFinite(latitude) ||
    !Number.isFinite(longitude)
  ) {
    throw new Error("Valid destination coordinates are required.");
  }

  const favorites = getFavorites();

  const alreadySaved = favorites.some((favorite) =>
    Number(favorite.latitude) === latitude &&
    Number(favorite.longitude) === longitude
  );

  if (alreadySaved) {
    return false;
  }

  const favorite = {
    id: `${latitude}:${longitude}`,
    name: location.name.trim(),
    country: location.country || "",
    region: location.admin1 || location.region || "",
    latitude,
    longitude,
    timezone: location.timezone || ""
  };

  saveFavorites([...favorites, favorite]);

  return true;
}

/**
 * Removes a destination from the favourite collection.
 * @param {string} id - Favourite destination identifier.
 * @returns {boolean} True if removed, false if not found.
 */
export function removeFavorite(id) {
  if (!id) return false;

  const favorites = getFavorites();

  const updatedFavorites = favorites.filter(
    (favorite) => favorite.id !== id
  );

  if (updatedFavorites.length === favorites.length) {
    return false;
  }

  saveFavorites(updatedFavorites);

  return true;
}
