// Ten locations across eight countries, with English descriptions.
// Photos are loaded via Wikipedia's public page-image API.
const stadiums = [
  { name: 'Santiago Bernabéu', city: 'Madrid', country: 'Spain', lat: 40.4531, lng: -3.6883, wiki: 'Santiago_Bernabéu_Stadium', description: 'The legendary home of Real Madrid, renowned for unforgettable European nights and its spectacular modern renovation.' },
  { name: 'Camp Nou', city: 'Barcelona', country: 'Spain', lat: 41.3809, lng: 2.1228, wiki: 'Camp_Nou', description: 'FC Barcelona’s historic home, one of the most famous stadiums in world football.' },
  { name: 'Allianz Arena', city: 'Munich', country: 'Germany', lat: 48.2188, lng: 11.6247, wiki: 'Allianz_Arena', description: 'Bayern Munich’s home stadium, celebrated for its distinctive illuminated exterior.' },
  { name: 'Old Trafford', city: 'Manchester', country: 'United Kingdom', lat: 53.4631, lng: -2.2913, wiki: 'Old_Trafford', description: 'Known as the Theatre of Dreams, Old Trafford has hosted generations of Manchester United legends.' },
  { name: 'Wembley Stadium', city: 'London', country: 'United Kingdom', lat: 51.5560, lng: -0.2796, wiki: 'Wembley_Stadium', description: 'The iconic English national stadium, famous for major cup finals and its soaring arch.' },
  { name: 'San Siro', city: 'Milan', country: 'Italy', lat: 45.4781, lng: 9.1239, wiki: 'San_Siro', description: 'A historic Milan football landmark traditionally shared by AC Milan and Inter Milan.' },
  { name: 'Parc des Princes', city: 'Paris', country: 'France', lat: 48.8414, lng: 2.2530, wiki: 'Parc_des_Princes', description: 'Paris Saint-Germain’s celebrated stadium, a major landmark in French football.' },
  { name: 'Maracanã', city: 'Rio de Janeiro', country: 'Brazil', lat: -22.9121, lng: -43.2302, wiki: 'Maracanã_Stadium', description: 'A legendary Brazilian venue that staged World Cup finals and countless memorable football moments.' },
  { name: 'La Bombonera', city: 'Buenos Aires', country: 'Argentina', lat: -34.6356, lng: -58.3647, wiki: 'La_Bombonera', description: 'Boca Juniors’ atmospheric home, renowned for passionate supporters and steep grandstands.' },
  { name: 'Boris Paichadze Dinamo Arena', city: 'Tbilisi', country: 'Georgia', lat: 41.7230, lng: 44.7898, wiki: 'Boris_Paichadze_Dinamo_Arena', description: 'Georgia’s major football venue in Tbilisi, home to memorable international and club matches.' }
];

// Each stadium belongs to one of three visually distinct marker categories.
const categories = {
  european: { label: 'European club stadium', symbol: '⚽' },
  'south-american': { label: 'South American stadium', symbol: '★' },
  national: { label: 'National venue', symbol: '🏟' }
};

stadiums.forEach(stadium => {
  if (stadium.name === 'Wembley Stadium' || stadium.name === 'Boris Paichadze Dinamo Arena') {
    stadium.category = 'national';
  } else if (stadium.country === 'Brazil' || stadium.country === 'Argentina') {
    stadium.category = 'south-american';
  } else {
    stadium.category = 'european';
  }
});

const map = L.map('map', { worldCopyJump: true }).setView([29, -9], 2);
L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
  maxZoom: 18,
  attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
}).addTo(map);

// One reusable Leaflet divIcon for each of the three categories.
const icons = Object.fromEntries(Object.entries(categories).map(([key, category]) => [
  key, L.divIcon({
    className: 'custom-stadium-icon',
    html: `<div class="stadium-marker ${key}" aria-hidden="true">${category.symbol}</div>`,
    iconSize: [36, 36],
    iconAnchor: [18, 18],
    tooltipAnchor: [0, -19]
  })
]));

const list = document.getElementById('stadium-list');
const details = document.getElementById('stadium-details');
const markers = [];
const items = [];
const photoCache = new Map();
let selectionVersion = 0;

async function getPhoto(stadium) {
  if (photoCache.has(stadium.wiki)) return photoCache.get(stadium.wiki);
  try {
    const params = new URLSearchParams({
      action: 'query', titles: stadium.wiki.replaceAll('_', ' '),
      prop: 'pageimages', format: 'json', pithumbsize: '900',
      redirects: '1', origin: '*'
    });
    const response = await fetch(`https://en.wikipedia.org/w/api.php?${params}`);
    if (!response.ok) throw new Error('Photo request failed');
    const data = await response.json();
    const page = Object.values(data.query.pages)[0];
    const photo = page?.thumbnail?.source ?? '';
    photoCache.set(stadium.wiki, photo);
    return photo;
  } catch (error) {
    console.warn('Could not fetch photo:', stadium.name, error);
    return '';
  }
}

// Both map markers and list buttons use the same selection function.
// Render text immediately: photo loading must never block the description.
async function selectStadium(index, zoom = false) {
  const stadium = stadiums[index];
  const category = categories[stadium.category];
  const version = ++selectionVersion;

  items.forEach((item, i) => {
    item.classList.toggle('active', i === index);
    item.setAttribute('aria-pressed', String(i === index));
  });
  markers.forEach((marker, i) => {
    marker.getElement()?.classList.toggle('is-selected', i === index);
    marker.setZIndexOffset(i === index ? 1000 : 0);
  });

  details.innerHTML = `
    <div class="detail-photo" id="detail-photo"><span>Loading stadium photo…</span></div>
    <div class="detail-content">
      <span class="category-label ${stadium.category}">${category.symbol} ${category.label}</span>
      <h2 id="selected-name">${stadium.name}</h2>
      <p class="detail-location">${stadium.city}, ${stadium.country}</p>
      <p class="detail-description" id="selected-description">${stadium.description}</p>
      <a class="photo-source" href="https://en.wikipedia.org/wiki/${encodeURIComponent(stadium.wiki)}" target="_blank" rel="noopener noreferrer">Wikipedia ↗</a>
    </div>`;
  details.scrollTop = 0;

  if (zoom) map.flyTo([stadium.lat, stadium.lng], 11, { duration: 0.85 });

  const photo = await getPhoto(stadium);
  // Ignore late photo responses after the user selects a different stadium.
  if (version !== selectionVersion) return;
  const photoBox = document.getElementById('detail-photo');
  if (!photo) {
    photoBox.innerHTML = '<span>Photo unavailable</span>';
    return;
  }
  const image = document.createElement('img');
  image.alt = `Photo of ${stadium.name}`;
  image.referrerPolicy = 'no-referrer';
  image.addEventListener('error', () => {
    if (version === selectionVersion) photoBox.innerHTML = '<span>Photo unavailable</span>';
  });
  image.src = photo;
  photoBox.replaceChildren(image);
}

stadiums.forEach((stadium, index) => {
  const marker = L.marker([stadium.lat, stadium.lng], {
    icon: icons[stadium.category], title: stadium.name, alt: stadium.name
  }).addTo(map);
  markers.push(marker);
  marker.bindTooltip(stadium.name, { direction: 'top' });
  marker.on('click', () => selectStadium(index));

  const item = document.createElement('button');
  item.className = 'stadium-item';
  item.type = 'button';
  item.setAttribute('aria-pressed', 'false');
  item.innerHTML = `
    <span class="legend-icon ${stadium.category}" aria-hidden="true">${categories[stadium.category].symbol}</span>
    <span class="stadium-info"><span class="stadium-name">${stadium.name}</span>
    <span class="stadium-city">${stadium.city}, ${stadium.country}</span></span>`;
  item.addEventListener('click', () => selectStadium(index, true));
  list.appendChild(item);
  items.push(item);
});

function showAll() {
  map.fitBounds(L.latLngBounds(stadiums.map(stadium => [stadium.lat, stadium.lng])), {
    padding: [35, 35], maxZoom: 4
  });
}

document.getElementById('show-all').addEventListener('click', showAll);
showAll();
