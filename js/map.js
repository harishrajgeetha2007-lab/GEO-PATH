// --- Leaflet Map Engine & Tracking (Zero Config) ---
let map;
let userMarker;
let routePolylines = [];
let busMarkers = {};
let busRoutes = {};
let watchId = null;

const BUS_CONFIG = [
    { id: '21G', type: 'express', label: 'MTC Express' },
    { id: '47A', type: 'normal', label: 'Ordinary' },
    { id: 'MTC-102', type: 'ac', label: 'AC Volvo' },
    { id: '5E', type: 'normal', label: 'Ordinary' },
    { id: '104C', type: 'express', label: 'MTC Express' },
    { id: '570V', type: 'ac', label: 'AC Volvo' }
];

// Fallback user location (e.g., Chennai if geolocation fails)
let currentUserPos = { lat: 13.0827, lng: 80.2707 }; 

// Initialize Map
window.addEventListener('load', () => {
    console.log("Initializing Leaflet map...");
    // Create map
    map = L.map('map', {
        zoomControl: false // Hide default zoom for cleaner UI
    }).setView([currentUserPos.lat, currentUserPos.lng], 14);

    // Gorgeous Dark Mode Tiles (CartoDB Dark Matter)
    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
        attribution: '&copy; OpenStreetMap &copy; CARTO',
        subdomains: 'abcd',
        maxZoom: 20
    }).addTo(map);

    // Start Live Tracking
    initUserLocation();
});

function initUserLocation() {
    if (navigator.geolocation) {
        watchId = navigator.geolocation.watchPosition(
            (position) => {
                const pos = {
                    lat: position.coords.latitude,
                    lng: position.coords.longitude,
                };
                currentUserPos = pos;
                
                if(!userMarker) {
                    // Create beautiful pulsing dot for user
                    const userIcon = L.divIcon({
                        className: 'user-marker',
                        html: `<div style="width:20px; height:20px; background:#4CAF50; border:3px solid white; border-radius:50%; box-shadow:0 0 15px #4CAF50;"></div>`,
                        iconSize: [20, 20],
                        iconAnchor: [10, 10]
                    });
                    
                    userMarker = L.marker([pos.lat, pos.lng], {icon: userIcon}).addTo(map);
                    
                    // User Request: 'enga irukiroom' feature
                    userMarker.bindPopup(`
                        <div style="text-align:center; padding:10px; color:black;">
                            <h3 style="color:var(--primary-color); font-size:1.2rem; margin:0 0 5px 0;" class="font-bold">Enga Irukiroom \uD83D\uDCCD</h3>
                            <p style="margin:0; font-weight:bold;">This is your live location!</p>
                            <p style="margin:5px 0 0 0; font-size:0.8rem; color:#666;">Lat: ${pos.lat.toFixed(5)}<br>Lng: ${pos.lng.toFixed(5)}</p>
                        </div>
                    `);
                    
                    map.setView([pos.lat, pos.lng], 15);
                    
                    // User Request: "enga poorrom" (Reverse Geocode location)
                    fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${pos.lat}&lon=${pos.lng}`)
                        .then(r => r.json())
                        .then(data => {
                            let locName = data.display_name || "Unknown Location";
                            // Shorten it a bit
                            const parts = locName.split(",");
                            if(parts.length > 3) locName = parts.slice(0, 3).join(",");
                            const el = document.getElementById('ticket-user-location');
                            if(el) el.innerText = locName;
                        }).catch(() => {
                            const el = document.getElementById('ticket-user-location');
                            if(el) el.innerText = "Location access limited";
                        });

                    // User Request: Generate 3 mock "nearest bus stops" near user
                    for(let i=1; i<=3; i++) {
                        // random offset +- 0.005 degrees (~500m)
                        const offsetLat = pos.lat + (Math.random() - 0.5) * 0.01;
                        const offsetLng = pos.lng + (Math.random() - 0.5) * 0.01;
                        const stopMarker = L.circleMarker([offsetLat, offsetLng], {
                            radius: 8,
                            fillColor: "#ff9800",
                            color: "#fff",
                            weight: 2,
                            opacity: 1,
                            fillOpacity: 0.8
                        }).addTo(map);
                        stopMarker.bindPopup(`
                            <div style="color:black; min-width: 150px;">
                                <h4 style="margin:0; color:#ff9800;" class="font-bold"><i class="fa-solid fa-sign-hanging"></i> Bus Stop ${i}</h4>
                                <p id="stop-loc-${i}" style="margin:2px 0; font-size:0.85rem; font-weight:bold; color:#555;"><i class="fa-solid fa-spinner fa-spin"></i> Fetching exact location...</p>
                                <p style="margin:4px 0 0 0; font-size:0.7rem; color:#888;">GPS: ${offsetLat.toFixed(5)}, ${offsetLng.toFixed(5)}</p>
                            </div>
                        `);
                        
                        // Fetch exact location dynamically when the user clicks the point
                        stopMarker.on('click', () => {
                            const el = document.getElementById(`stop-loc-${i}`);
                            if(el && el.innerText.includes('Fetching')) {
                                fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${offsetLat}&lon=${offsetLng}`)
                                    .then(r => r.json())
                                    .then(data => {
                                        if(data.display_name) {
                                            let locName = data.display_name;
                                            const parts = locName.split(",");
                                            if(parts.length > 2) locName = parts.slice(0, 3).join(",");
                                            el.innerHTML = `<i class="fa-solid fa-location-dot"></i> ${locName}`;
                                            el.style.color = 'var(--primary-color)';
                                        } else {
                                            el.innerText = "Location mapped offline";
                                        }
                                    }).catch(() => {
                                        el.innerText = "Location fetch limited.";
                                    });
                            }
                        });
                    }

                    if(window.showToast) window.showToast("Location Updated", "Tracking your live position.", "success");
                    
                    // Initialize buses once we have user location
                    initSimulatedBuses();
                } else {
                    userMarker.setLatLng([pos.lat, pos.lng]);
                }
            },
            (error) => {
                console.error("Geolocation Error", error);
                window.showToast("Location Error", "Using default city location. Ensure GPS is allowed.", "warning");
                
                // Init with default position if rejected
                const userIcon = L.divIcon({
                    html: `<div style="width:20px; height:20px; background:#4CAF50; border:3px solid white; border-radius:50%;"></div>`,
                    iconSize: [20, 20]
                });
                userMarker = L.marker([currentUserPos.lat, currentUserPos.lng], {icon: userIcon}).addTo(map);
                initSimulatedBuses(); 
            },
            { enableHighAccuracy: true }
        );
    } else {
        window.showToast("Location Error", "Geolocation not supported by this browser.", "error");
        initSimulatedBuses();
    }
}

window.panToUserLocation = function() {
    if(map && currentUserPos) {
        map.flyTo([currentUserPos.lat, currentUserPos.lng], 16, { duration: 1.5 });
    }
}

// SIMULATE REALISTIC BUSES USING OSRM (Open Source Routing Machine)
function initSimulatedBuses() {
    // Arbitrary offsets ~2-4km away for 6 buses
    const offsets = [
        { lat: 0.03, lng: 0.03 },
        { lat: -0.02, lng: 0.04 },
        { lat: -0.04, lng: -0.02 },
        { lat: 0.05, lng: -0.01 },
        { lat: -0.01, lng: -0.05 },
        { lat: 0.00, lng: 0.06 }
    ];

    BUS_CONFIG.forEach((config, index) => {
        const startPos = {
            lat: currentUserPos.lat + offsets[index].lat,
            lng: currentUserPos.lng + offsets[index].lng
        };
        
        requestBusRoute(config.id, startPos, currentUserPos, config);
    });
}

function requestBusRoute(busId, origin, destination, config) {
    // Call free OSRM API to get actual road geometry
    const url = `https://router.project-osrm.org/route/v1/driving/${origin.lng},${origin.lat};${destination.lng},${destination.lat}?overview=full&geometries=geojson`;
    
    fetch(url)
        .then(res => res.json())
        .then(data => {
            if(data.code === "Ok") {
                const route = data.routes[0];
                // Geometry coords are [lng, lat], Leaflet wants [lat, lng]
                const path = route.geometry.coordinates.map(coord => [coord[1], coord[0]]);
                
                // Draw polyline faintly
                // L.polyline(path, {color: '#555', weight: 2, opacity: 0.3, dashArray: '5, 5'}).addTo(map);
                
                // Create SVG Bus Icon dynamically (default Blue initially or Green)
                const busIcon = getColoredBusIcon(busId, '#4CAF50'); // Start Green
                const marker = L.marker(path[0], {icon: busIcon}).addTo(map);
                
                busMarkers[busId] = marker;
                
                // Distance in km initially
                const initDist = (route.distance / 1000).toFixed(1) + " km";
                const initTime = Math.ceil(route.duration / 60) + " mins";
                const accuracy = Math.floor(Math.random() * (99 - 92 + 1)) + 92; // 92-99%
                const initLat = path[0][0].toFixed(5);
                const initLng = path[0][1].toFixed(5);
                
                // Hackathon simulated properties
                const initialOccupancy = Math.floor(Math.random() * 50) + 10;
                let ticketFare = "₹10";
                if(config.type === 'express') ticketFare = "₹15";
                if(config.type === 'ac') ticketFare = "₹40";

                busRoutes[busId] = {
                    path: path,
                    totalSteps: path.length,
                    currentStep: 0,
                    distance: initDist,
                    duration: initTime,
                    delayReason: null,
                    accuracy: accuracy,
                    lat: initLat,
                    lng: initLng,
                    occupancy: initialOccupancy,
                    fare: ticketFare,
                    status: 'green-ontime', // green, yellow, red, blue
                    markerColor: '#4CAF50'
                };

            // Get destination from window.busInfoStore
            const areaInfo = (window.busInfoStore && window.busInfoStore[busId]) 
                ? window.busInfoStore[busId] 
                : { from: 'Unknown', to: 'Unknown' };

            // Add Popup
            marker.bindPopup(`
                <div style="color:black; padding:5px; min-width:180px;">
                    <h3 style="margin:0 0 5px 0; font-size:1.1rem; color:var(--primary-color);">Bus ${busId} <span style="font-size:0.7rem; color:#555;">(${config.label})</span></h3>
                    <p style="margin:2px 0; font-size:12px; font-weight:bold; color:#e91e63;"><i class="fa-solid fa-route"></i> From: ${areaInfo.from}</p>
                    <p style="margin:2px 0; font-size:12px; font-weight:bold; color:#e91e63;"><i class="fa-solid fa-location-dot"></i> To: ${areaInfo.to}</p>
                    <p style="margin:2px 0; font-size:12px;"><b>Fare:</b> <span style="font-weight:bold; color:var(--primary-color)">${ticketFare}</span></p>
                        <p style="margin:2px 0; font-size:12px;"><b>Distance:</b> <span id="info-dist-${busId}">${initDist}</span></p>
                        <p style="margin:2px 0; font-size:12px;"><b>ETA:</b> <span id="info-eta-${busId}">${initTime}</span></p>
                        <p style="margin:2px 0; font-size:12px;"><b>Crowd:</b> <span id="info-crowd-${busId}">${initialOccupancy}%</span></p>
                        <hr style="margin:5px 0; border:0; border-top:1px solid #ccc;">
                        <p style="margin:2px 0; font-size:11px; color:#555;"><b>Lat:</b> <span id="info-lat-${busId}">${initLat}</span></p>
                        <p style="margin:2px 0; font-size:11px; color:#555;"><b>Lng:</b> <span id="info-lng-${busId}">${initLng}</span></p>
                        <p id="info-delay-${busId}" style="margin:2px 0; color:var(--danger-color); font-size:12px; font-weight:bold; display:none;"></p>
                    </div>
                `);

                // Start animation
                animateBus(busId);
                
                window.renderBusesList(); // trigger initial ui list update
                
                // Trigger Delay Simulation randomly
                setTimeout(() => simulateDelay(busId), Math.random() * 30000 + 10000);
            }
        }).catch(err => {
            console.error("OSRM Route Error", err);
            // Fallback: draw straightline steps
            const fakePath = [];
            for(let i=0; i<=50; i++){
                fakePath.push([
                    origin.lat + (destination.lat - origin.lat)*(i/50),
                    origin.lng + (destination.lng - origin.lng)*(i/50)
                ]);
            }
            // Same initialization logic with fakePath
        });
}

function animateBus(busId) {
    const routeData = busRoutes[busId];
    if (routeData.currentStep < routeData.totalSteps - 1) {
        
        // Dynamic wait time per step based on delay state
        let delayMs = 1500; 
        if(routeData.delayReason) {
            delayMs = 5000; // moves much slower when delayed
        }

        setTimeout(() => {
            routeData.currentStep++;
            const newPos = routeData.path[routeData.currentStep];
            busMarkers[busId].setLatLng(newPos);
            
            // Re-calculate mock distance/ETA decrease roughly
            let proportion = (routeData.totalSteps - routeData.currentStep) / routeData.totalSteps;
            let currentDistVal = parseFloat(routeData.distance) || 3;
            let currentEtaVal = parseInt(routeData.duration) || 10;
            
            // Decrease them smoothly
            if(routeData.currentStep % 5 === 0) {
                let remDist = Math.max(0.1, currentDistVal * proportion);
                let remETA = Math.max(1, currentEtaVal * proportion);
                
                routeData.distance = remDist.toFixed(1) + " km";
                routeData.duration = Math.ceil(remETA) + " mins";
                routeData.lat = newPos[0].toFixed(5);
                routeData.lng = newPos[1].toFixed(5);
                
                // Simulate changing crowd
                if(Math.random() > 0.8) {
                    routeData.occupancy += Math.floor(Math.random() * 10) - 3;
                    if(routeData.occupancy > 100) routeData.occupancy = 100;
                    if(routeData.occupancy < 0) routeData.occupancy = 0;
                }
                
                // Color Code Logic: Green (Normal), Yellow (Delayed), Red (Delayed+High), Blue (Full)
                let oldColor = routeData.markerColor;
                if(routeData.occupancy >= 95) {
                    routeData.markerColor = '#2196F3'; // Blue
                    routeData.status = 'blue-full';
                } else if(routeData.delayReason && routeData.occupancy > 70) {
                    routeData.markerColor = '#f44336'; // Red
                    routeData.status = 'red-delayed';
                } else if(routeData.delayReason) {
                    routeData.markerColor = '#FFC107'; // Yellow
                    routeData.status = 'yellow-delayed';
                } else {
                    routeData.markerColor = '#4CAF50'; // Green
                    routeData.status = 'green-ontime';
                }
                
                // Update SVG Marker Icon if color changed
                if(oldColor !== routeData.markerColor) {
                    busMarkers[busId].setIcon(getColoredBusIcon(busId, routeData.markerColor));
                    // Also trigger Conductor Dashboard refresh if it's open
                    if(window.renderConductorDashboard && !document.getElementById('conductor-panel').classList.contains('hidden')) {
                        window.renderConductorDashboard();
                    }
                }
                
                updateBusUIInfo(busId, routeData);
            }
            
            animateBus(busId); // Recursive loop
        }, delayMs);
    }
}

// DELAY DETECTION & NOTIFICATION
const delayReasons = ["Traffic Congestion \uD83D\uDEA6", "Signal delay \uD83D\uDEA8", "Road blockage \uD83D\uDEA7", "Heavy Rainfall \uD83C\uDF27\uFE0F", "High passenger load \uD83E\uDDCD"];

function simulateDelay(busId) {
    const routeData = busRoutes[busId];
    if(!routeData) return;
    
    // Pick random reason
    const reason = delayReasons[Math.floor(Math.random() * delayReasons.length)];
    const delayTime = Math.floor(Math.random() * 10) + 2; 
    
    routeData.delayReason = `Delayed by ${delayTime} min: ${reason}`;
    
    // Toast Notification
    window.showToast("⚠️ Delay Detected", `Bus ${busId} is ${routeData.delayReason}.`, "warning");
    
    // Update Popup
    const delayEl = document.getElementById(`info-delay-${busId}`);
    if(delayEl) {
        delayEl.style.display = 'block';
        delayEl.innerText = routeData.delayReason;
    }
    
    updateBusUIInfo(busId, routeData);
    
    // Clear delay after 25 seconds
    setTimeout(() => {
        routeData.delayReason = null;
        if(delayEl) delayEl.style.display = 'none';
        window.showToast("✅ Delay Cleared", `Bus ${busId} is back on normal tracking.`, "info");
        updateBusUIInfo(busId, routeData);
    }, 25000);
}

// ROUTING FROM UI USING NOMINATIM + OSRM
window.calculateRoute = async function(from, to) {
    if(!map) return;
    
    document.getElementById('route-results').innerHTML = `<p style="color:var(--text-muted)"><i class="fas fa-spinner fa-spin"></i> Calculating route...</p>`;
    
    try {
        let originCoords = [currentUserPos.lng, currentUserPos.lat];
        
        if(from !== "My Location") {
            const fromRes = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(from + ', Chennai')}`);
            const fromData = await fromRes.json();
            if(fromData.length > 0) originCoords = [parseFloat(fromData[0].lon), parseFloat(fromData[0].lat)];
            else throw new Error("Could not locate 'From' address.");
        }
        
        const toRes = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(to + ', Chennai')}`);
        const toData = await toRes.json();
        let targetCoords = null;
        if(toData.length > 0) targetCoords = [parseFloat(toData[0].lon), parseFloat(toData[0].lat)];
        else throw new Error("Could not locate 'To' destination.");
        
        // Fetch Route
        const url = `https://router.project-osrm.org/route/v1/transit/${originCoords[0]},${originCoords[1]};${targetCoords[0]},${targetCoords[1]}?overview=full&geometries=geojson`;
        const rtRes = await fetch(url);
        const data = await rtRes.json();
        
        if(data.code === "Ok") {
            const route = data.routes[0];
            const path = route.geometry.coordinates.map(coord => [coord[1], coord[0]]);
            
            // Clear old routes
            routePolylines.forEach(pl => map.removeLayer(pl));
            routePolylines = [];
            
            // Draw new route
            const pLine = L.polyline(path, {color: "var(--primary-color)", weight: 6, opacity: 0.8}).addTo(map);
            routePolylines.push(pLine);
            
            // Fit bounds
            map.fitBounds(pLine.getBounds(), {padding: [50, 50]});
            
            const txtDur = Math.ceil(route.duration / 60) + " minutes";
            document.getElementById('route-results').innerHTML = `<p style="color:var(--primary-color)"><strong>Route found!</strong><br>Estimated time: ${txtDur}<br>Distance: ${(route.distance/1000).toFixed(1)} km</p>`;
            window.showToast("Route Generated", `Navigating to ${to}. ETA: ${txtDur}`, "info");
            
            // Automatically close routing panel on success
            setTimeout(() => { document.getElementById('routing-panel').classList.add('hidden'); }, 1500);
            
        } else {
            throw new Error("Routing failed.");
        }
        
    } catch(err) {
        console.error(err);
        window.showToast("Routing Error", err.message || "Failed to calculate route.", "error");
        document.getElementById('route-results').innerHTML = `<p style="color:var(--danger-color)">Error: ${err.message || "Route unresolvable."}</p>`;
    }
};

// UI List bridging
window.renderBusesList = function() {
    const list = document.getElementById('bus-list-content');
    let html = '';
    const keys = Object.keys(busRoutes);
    document.getElementById('bus-count').innerText = keys.length;
    
    keys.forEach(busId => {
        const data = busRoutes[busId];
        const delayHtml = data.delayReason ? `<p style="color:var(--danger-color); font-size:0.8rem; margin-top:5px; font-weight:bold;">${data.delayReason}</p>` : '';
        html += `
            <div class="bus-card" onclick="window.panToBus('${busId}')">
                <div class="bus-card-header">
                    <span class="bus-id">${busId}</span>
                </div>
                <div class="bus-stat"><i class="fa-solid fa-road"></i> <span id="list-dist-${busId}">${data.distance}</span> away</div>
                <div class="bus-stat"><i class="fa-solid fa-clock"></i> <span id="list-eta-${busId}">${data.duration}</span> ETA</div>
                <div class="bus-stat" style="font-size:0.75rem; color:#aaa; margin-top:3px;">
                    <i class="fa-solid fa-satellite-dish"></i> Acc: ${data.accuracy}% | <span id="list-lat-${busId}">${data.lat}</span>, <span id="list-lng-${busId}">${data.lng}</span>
                </div>
                ${delayHtml}
            </div>
        `;
    });
    list.innerHTML = html || "<p style='padding:10px;'>Fetching nearest buses...</p>";
}

function updateBusUIInfo(busId, data) {
    // Update Popup if open
    const wDist = document.getElementById(`info-dist-${busId}`);
    const wEta = document.getElementById(`info-eta-${busId}`);
    const wLat = document.getElementById(`info-lat-${busId}`);
    const wLng = document.getElementById(`info-lng-${busId}`);
    const wCrowd = document.getElementById(`info-crowd-${busId}`);
    if(wDist) wDist.innerText = data.distance;
    if(wEta) wEta.innerText = data.duration;
    if(wLat) wLat.innerText = data.lat;
    if(wLng) wLng.innerText = data.lng;
    if(wCrowd) {
        wCrowd.innerText = data.occupancy + "%";
        wCrowd.style.color = data.markerColor;
    }
    
    // Update List if open
    const lDist = document.getElementById(`list-dist-${busId}`);
    const lEta = document.getElementById(`list-eta-${busId}`);
    const lLat = document.getElementById(`list-lat-${busId}`);
    const lLng = document.getElementById(`list-lng-${busId}`);
    if(lDist) lDist.innerText = data.distance;
    if(lEta) lEta.innerText = data.duration;
    if(lLat) lLat.innerText = data.lat;
    if(lLng) lLng.innerText = data.lng;
}

window.panToBus = function(busId) {
    if(busMarkers[busId]) {
        const coords = busMarkers[busId].getLatLng();
        map.flyTo(coords, 17, {duration: 1});
        busMarkers[busId].openPopup();
        window.showToast("Tracking Bus", `Centered on Bus ${busId}`, "info");
    }
}

function getColoredBusIcon(busId, hexColor) {
    return L.divIcon({
        className: 'custom-bus-marker',
        html: `
            <div style="position:relative; display:flex; flex-direction:column; align-items:center; transition: all 0.3s;">
                <div style="background:#222; color:white; padding:2px 6px; border-radius:10px; font-weight:bold; font-size:10px; margin-bottom:-5px; box-shadow:0 2px 5px rgba(0,0,0,0.5); z-index:10; border:1px solid ${hexColor};">
                    ${busId}
                </div>
                <div style="background:#fff; border-radius:50%; padding:4px; box-shadow:0 0 10px ${hexColor};">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24">
                        <circle cx="12" cy="12" r="11" fill="${hexColor}" />
                        <path fill="#fff" d="M16 4H8C6.9 4 6 4.9 6 6v10c0 1.1.9 2 2 2h.5l-.5 1v1h1l1-2h4l1 2h1v-1l-.5-1H16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm-8 1.5h8c.3 0 .5.2.5.5v2.5H7.5V6c0-.3.2-.5.5-.5zM8.5 15c-.8 0-1.5-.7-1.5-1.5S7.7 12 8.5 12s1.5.7 1.5 1.5S9.3 15 8.5 15zm7 0c-.8 0-1.5-.7-1.5-1.5s.7-1.5 1.5-1.5 1.5.7 1.5 1.5-.7 1.5-1.5 1.5zm1-5H7.5V7.5h9V10z"/>
                    </svg>
                </div>
            </div>
        `,
        iconSize: [40, 50],
        iconAnchor: [20, 25]
    });
}
