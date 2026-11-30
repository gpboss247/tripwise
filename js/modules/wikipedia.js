
const WIKIPEDIA_API_URL = "https://en.wikipedia.org/w/api.php";

const API_USER_AGENT =
  "TripWise/1.0 (https://github.com/gpboss247/tripwise)";

/**
 * Retrieves destination information from the Wikipedia MediaWiki API.
 * @param {Object} location - Selected destination information.
 * @returns {Promise<Object|null>} Article information or null if not found.
 */
export async function getDestinationArticle(location) {
  if (!location?.name) {
    throw new Error("A destination name is required.");
  }

  const searchTerm = [location.name, location.country]
    .filter(Boolean)
    .join(" ");

  const params = new URLSearchParams({
    action: "query",
    generator: "search",
    gsrsearch: searchTerm,
    gsrnamespace: "0",
    gsrlimit: "1",
    prop: "extracts|pageimages|info",
    exintro: "1",
    explaintext: "1",
    exchars: "700",
    piprop: "thumbnail",
    pithumbsize: "800",
    inprop: "url",
    format: "json",
    formatversion: "2",
    origin: "*"
  });

  const requestUrl = `${WIKIPEDIA_API_URL}?${params}`;

  let response;

  try {
    response = await fetch(requestUrl, {
      headers: {
        "Api-User-Agent": API_USER_AGENT
      }
    });
  } catch {
    throw new Error(
      "Unable to connect to Wikipedia. Check your internet connection."
    );
  }

  if (!response.ok) {
    throw new Error(
      `Wikipedia request failed with status ${response.status}.`
    );
  }

  let data;

  try {
    data = await response.json();
  } catch {
    throw new Error("Wikipedia returned an invalid response.");
  }

  if (data.error) {
    throw new Error(
      data.error.info || "Unable to retrieve destination information."
    );
  }

  const page = data.query?.pages?.[0];

  if (!page || page.missing !== undefined) {
    return null;
  }

  return {
    title: page.title || "",
    description: page.extract || "",
    image: page.thumbnail?.source || null,
    articleUrl: page.fullurl || null
  };
}
