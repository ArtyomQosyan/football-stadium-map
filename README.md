# Legendary Football Stadiums — Leaflet Interactive Map

An interactive football stadium map built with HTML, CSS, JavaScript and Leaflet.js 1.9.4.

## Assignment requirements
- 10 interactive stadium markers across 8 countries.
- Three custom Leaflet divIcon types: green football for European club stadiums, blue star for South American stadiums, and orange stadium for national venues. A map legend explains the categories.
- Each stadium has a name, coordinates and a short English description.
- Clicking a map marker immediately displays its name, location and description in the right-hand column.
- The right-hand column also includes a stadium photo (when available through Wikipedia) and a clickable list of all stadiums.
- On narrow screens the information panel is placed beneath the map.
- AI assisted with implementation and review.

## Run locally
1. Extract the ZIP.
2. Open the folder in Visual Studio Code and start Live Server on index.html, or open index.html in a browser.
3. Click any marker, or select a stadium from the list to zoom to it.
4. Click “Show all on map” to return to the overview.

Internet access is required for Leaflet, OpenStreetMap tiles, Google Fonts and optional Wikipedia photos. Names and descriptions appear immediately and do not depend on successful photo loading.

## Files
- index.html — page structure and Leaflet library
- style.css — responsive map, right-hand panel and custom icons
- script.js — stadium data, marker categories, click handling and photo retrieval

## GitHub Pages
Upload the four files to a GitHub repository. In Settings → Pages, choose Deploy from a branch, main and /(root), then Save.

Map data © OpenStreetMap contributors. Optional photos are retrieved from the Wikipedia page-image API; licensing and attribution vary by file.
