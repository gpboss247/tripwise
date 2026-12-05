
# TripWise – Smart Travel Destination Planner

TripWise is a responsive web application that helps users discover travel destinations, explore weather conditions, and organize personal travel plans.

The application retrieves destination and weather information from external APIs and allows users to save favourite destinations and manage trip plans directly in their browser.

## Live Application

https://gpboss247.github.io/tripwise/

## GitHub Repository

https://github.com/gpboss247/tripwise

## Features

- **Destination Search:** Search for cities and destinations using the Open-Meteo Geocoding API.
- **Destination Information:** Explore destination descriptions, available images, and Wikipedia article links.
- **Current Weather:** View temperature, apparent temperature, humidity, wind speed, and weather conditions.
- **Seven-Day Forecast:** View daily weather descriptions, minimum and maximum temperatures, and precipitation probabilities.
- **Travel Suggestions:** Receive basic weather-based travel preparation recommendations.
- **Favourite Destinations:** Save and remove favourite destinations.
- **Trip Planning:** Create, edit, and delete personal travel plans.
- **My Trips Dashboard:** View saved destinations and trip information.
- **Local Data Storage:** Preserve favourites and trip plans using browser localStorage.

## Technologies Used

- HTML5
- CSS3
- Vanilla JavaScript
- JavaScript ES Modules
- Fetch API
- Browser localStorage
- Git and GitHub
- GitHub Pages
- ESLint

No JavaScript frameworks or application libraries are used.

## External APIs

### 1. Open-Meteo

Website: https://open-meteo.com/

Documentation: https://open-meteo.com/en/docs

Used for destination geocoding, current weather information, and weather forecasts.

### 2. Wikipedia MediaWiki API

Website: https://www.mediawiki.org/wiki/API:Main_page

Used to retrieve destination descriptions, available images, and article links.

## Project Structure

```text
tripwise/
│
├── index.html
├── README.md
├── package.json
├── package-lock.json
├── eslint.config.mjs
├── .gitignore
│
├── css/
│   └── styles.css
│
├── js/
│   ├── main.js
│   └── modules/
│       ├── openMeteo.js
│       ├── wikipedia.js
│       ├── destination.js
│       ├── favorites.js
│       ├── trips.js
│       ├── storage.js
│       ├── ui.js
│       └── weatherUtils.js
│
└── assets/
    └── images/
```

## Running the Application Locally

1. Clone the repository:

   ```bash
   git clone https://github.com/gpboss247/tripwise.git
   ```

2. Open the project folder in Visual Studio Code.

3. Launch `index.html` using Five Server or another local development server.

4. Open the local server address in your browser.

A local web server is required for JavaScript ES Modules and external API requests.

## Code Quality

ESLint is used to check JavaScript code quality.

Install the development dependencies:

```bash
npm install
```

Run the JavaScript lint check:

```bash
npm run lint
```

Run the project check:

```bash
npm run check
```

## Data Storage

TripWise uses browser localStorage to preserve favourite destinations and personal trip plans.

Saved information remains in the browser where it was created. It is not synchronized across different devices.

## Deployment

The application is deployed using GitHub Pages from the `main` branch and repository root.

Live URL:

https://gpboss247.github.io/tripwise/

## Attribution

Weather data is provided by Open-Meteo under the Creative Commons Attribution 4.0 International licence.

https://creativecommons.org/licenses/by/4.0/

Destination descriptions and available images are retrieved through the Wikipedia MediaWiki API. Refer to the original articles and image sources for applicable attribution and licensing information.

## Project Author

Developed as an individual WDD 330 Final Web Application Project.

**Project Name:** TripWise – Smart Travel Destination Planner
