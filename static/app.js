const DEFAULT = { lat: 40.6413, lon: -73.7781, label: "John F. Kennedy International Airport", icao: "KJFK" };

const map = L.map("map").setView([DEFAULT.lat, DEFAULT.lon], 10);
L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
  maxZoom: 18,
  attribution: "&copy; OpenStreetMap",
}).addTo(map);

const markers = L.layerGroup().addTo(map);
let current = { ...DEFAULT };
let selectedHex = null;
let timer = null;

const listEl = document.getElementById("aircraft-list");
const countEl = document.getElementById("count");
const locationEl = document.getElementById("location-label");
const radiusEl = document.getElementById("radius");
const radiusLabel = document.getElementById("radius-label");
const detail = document.getElementById("detail");
const detailBody = document.getElementById("detail-body");

radiusEl.addEventListener("input", () => {
  radiusLabel.textContent = `${radiusEl.value} nm`;
});
radiusEl.addEventListener("change", refresh);

document.getElementById("search-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const q = document.getElementById("query").value.trim();
  if (!q) return;
  await search(q);
});

document.getElementById("geo-btn").addEventListener("click", () => {
  navigator.geolocation.getCurrentPosition((pos) => {
    current = {
      lat: pos.coords.latitude,
      lon: pos.coords.longitude,
      label: "Your location",
      icao: null,
    };
    locationEl.textContent = current.label;
    map.setView([current.lat, current.lon], 10);
    refresh();
  });
});

document.getElementById("close-detail").addEventListener("click", () => {
  detail.classList.add("hidden");
  selectedHex = null;
});

function planeIcon(track) {
  const rotation = Number.isFinite(track) ? track : 0;
  return L.divIcon({
    className: "plane-icon",
    html: `<div style="transform:rotate(${rotation}deg)">✈</div>`,
    iconSize: [26, 26],
    iconAnchor: [13, 13],
  });
}

async function api(path) {
  const response = await fetch(path);
  const data = await response.json();
  if (!response.ok) throw new Error(data.detail || "Request failed");
  return data;
}

async function refresh() {
  locationEl.textContent = current.label;
  const radius = radiusEl.value;
  const data = await api(`/api/flights/nearby?lat=${current.lat}&lon=${current.lon}&radius_nm=${radius}`);
  renderFlights(data.aircraft || []);
}

function renderFlights(aircraft) {
  markers.clearLayers();
  listEl.innerHTML = "";
  countEl.textContent = aircraft.length;
  for (const ac of aircraft) {
    if (ac.latitude == null || ac.longitude == null) continue;
    const marker = L.marker([ac.latitude, ac.longitude], { icon: planeIcon(ac.track_deg) });
    marker.on("click", () => showDetail(ac));
    marker.addTo(markers);
    const li = document.createElement("li");
    li.innerHTML = `
      <div class="call">${ac.callsign || ac.registration || ac.icao24.toUpperCase()}</div>
      <div class="sub">${ac.aircraft_type || "Unknown type"} · ${ac.on_ground ? "on ground" : (ac.altitude_ft ?? "—") + " ft"}</div>
    `;
    if (ac.on_ground) li.querySelector(".sub").classList.add("ground");
    li.addEventListener("click", () => showDetail(ac));
    listEl.appendChild(li);
  }
}

async function showDetail(ac) {
  selectedHex = ac.icao24;
  detail.classList.remove("hidden");
  detailBody.innerHTML = `<p>Loading ${ac.callsign || ac.icao24}…</p>`;
  map.panTo([ac.latitude, ac.longitude]);
  let meta = {};
  let route = {};
  try {
    meta = await api(`/api/aircraft/${ac.icao24}`);
  } catch (_err) {
    meta = {};
  }
  if (ac.callsign) {
    try {
      route = await api(`/api/routes/${encodeURIComponent(ac.callsign)}`);
    } catch (_err) {
      route = {};
    }
  }
  const aircraft = meta.data?.aircraft || {};
  const flightroute = route.data?.flightroute || {};
  const origin = flightroute.origin;
  const destination = flightroute.destination;
  const photo = aircraft.url_photo;
  detailBody.innerHTML = `
    <h2>${ac.callsign || aircraft.registration || ac.icao24.toUpperCase()}</h2>
    ${photo ? `<img src="${photo}" alt="Aircraft photo" />` : ""}
    <ul class="meta">
      <li><span class="sub">ICAO24</span><div>${ac.icao24.toUpperCase()}</div></li>
      <li><span class="sub">Registration</span><div>${ac.registration || aircraft.registration || "—"}</div></li>
      <li><span class="sub">Type</span><div>${aircraft.type || ac.description || ac.aircraft_type || "—"}</div></li>
      <li><span class="sub">Operator</span><div>${ac.operator || aircraft.registered_owner || "—"}</div></li>
      <li><span class="sub">Altitude / speed</span><div>${ac.on_ground ? "On ground" : `${ac.altitude_ft ?? "—"} ft`} · ${ac.ground_speed_kts ?? "—"} kt</div></li>
      <li><span class="sub">Route</span><div>${origin && destination ? `${origin.iata_code || origin.icao_code} → ${destination.iata_code || destination.icao_code}` : "Live position only"}</div></li>
    </ul>
  `;
}

async function search(query) {
  try {
    const airport = await api(`/api/airports/${encodeURIComponent(query)}`);
    current = { lat: airport.lat, lon: airport.lon, label: airport.name, icao: airport.icao };
    map.setView([airport.lat, airport.lon], 11);
    await refresh();
    try {
      const weather = await api(`/api/weather/metar/${airport.icao}`);
      detail.classList.remove("hidden");
      detailBody.innerHTML = `<h2>${airport.name}</h2><p class="sub">${airport.icao}${airport.iata ? " / " + airport.iata : ""}</p><p>${weather.raw || "No METAR"}</p>`;
    } catch (_err) {
      /* weather is optional */
    }
    return;
  } catch (_err) {
    /* not an airport code */
  }

  const results = await api(`/api/airports/search?q=${encodeURIComponent(query)}`);
  if (results.count) {
    const airport = results.airports[0];
    current = { lat: airport.lat, lon: airport.lon, label: airport.name, icao: airport.icao };
    map.setView([airport.lat, airport.lon], 11);
    await refresh();
    return;
  }

  for (const path of [
    `/api/flights/callsign/${encodeURIComponent(query)}`,
    `/api/flights/registration/${encodeURIComponent(query)}`,
    `/api/flights/hex/${encodeURIComponent(query)}`,
  ]) {
    try {
      const data = await api(path);
      if (data.aircraft?.length) {
        const ac = data.aircraft[0];
        if (ac.latitude != null) {
          current = { lat: ac.latitude, lon: ac.longitude, label: ac.callsign || query, icao: null };
          map.setView([ac.latitude, ac.longitude], 9);
        }
        renderFlights(data.aircraft);
        await showDetail(ac);
        return;
      }
    } catch (_err) {
      /* try next identifier type */
    }
  }
  alert("No airport or live aircraft matched that search.");
}

async function loop() {
  try {
    await refresh();
  } catch (err) {
    countEl.textContent = "!";
    console.error(err);
  }
  timer = setTimeout(loop, 8000);
}

loop();
