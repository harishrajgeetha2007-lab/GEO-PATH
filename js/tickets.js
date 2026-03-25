// --- Ticket Booking & Conductor Engine ---

// Global Bus Info Store (Fare, Type, Area)
window.busInfoStore = {
    '21G': { fare: 15, type: 'MTC Express', from: 'Tambaram', to: 'T Nagar' },
    '47A': { fare: 10, type: 'Ordinary', from: 'Adyar', to: 'Villivakkam' },
    '5E': { fare: 10, type: 'Ordinary', from: 'Vadapalani', to: 'Besant Nagar' },
    '104C': { fare: 20, type: 'Express', from: 'CMBT', to: 'Thiruvanmiyur' },
    'MTC-102': { fare: 35, type: 'AC Volvo', from: 'Kelambakkam', to: 'Broadway' },
    '570V': { fare: 45, type: 'AC Volvo', from: 'Siruseri IT Park', to: 'Koyambedu' }
};

// Ticket Booking Logic
const btnConfirmBooking = document.getElementById('btn-confirm-booking');
const ticketBusSelect = document.getElementById('ticket-bus-select');
const ticketFare = document.getElementById('ticket-fare');
const ticketStatus = document.getElementById('ticket-status');
const ticketSeats = document.getElementById('ticket-seats');
const ticketTotal = document.getElementById('ticket-total');
const userLocationLabel = document.getElementById('ticket-user-location');
function updateBookingPanel() {
    const busId = ticketBusSelect.value;
    const info = window.busInfoStore[busId] || { fare: 10, type: 'Standard' };
    let seats = parseInt(ticketSeats.value);
    if(isNaN(seats) || seats < 1) seats = 1;

    let occupancy = 'Moderate';
    let color = 'var(--accent-color)';
    if(window.busRoutes && window.busRoutes[busId]) {
        const occNum = window.busRoutes[busId].occupancy; // 0-100% (Since max capacity is 50, let's treat it as percentage or flat guests)
        if(occNum < 40) { occupancy = 'Low (Seats Available)'; color = '#4CAF50'; }
        else if(occNum < 80) { occupancy = 'High (Standing)'; color = '#f44336'; }
        else { occupancy = 'Full (Crowded)'; color = '#2196F3'; }
    }
    
    ticketFare.innerText = `₹${info.fare}`;
    ticketTotal.innerText = `₹${info.fare * seats}`;
    ticketStatus.innerText = occupancy;
    ticketStatus.style.color = color;
}

if(ticketBusSelect) {
    ticketBusSelect.addEventListener('change', updateBookingPanel);
}

if(ticketSeats) {
    ticketSeats.addEventListener('input', updateBookingPanel);
}

if(btnConfirmBooking) {
    btnConfirmBooking.addEventListener('click', () => {
        const bus = ticketBusSelect.value;
        const fare = ticketFare.innerText;
        btnConfirmBooking.innerText = "Processing...";
        btnConfirmBooking.disabled = true;
        
        setTimeout(() => {
            window.showToast("Ticket Confirmed!", `Successfully booked ticket for Bus ${bus} (${fare}). QR Code sent.`, "info");
            btnConfirmBooking.innerText = "Confirm Booking & Pay";
            btnConfirmBooking.disabled = false;
            
            // Auto close panel
            const tp = document.getElementById('tickets-panel');
            if(tp) tp.classList.add('hidden');
            
        }, 1500);
    });
}

// Admin Dashboard Renderer (formerly Conductor)
window.renderConductorDashboard = function() {
    const list = document.getElementById('conductor-content');
    if(!list || !window.busRoutes) return;
    
    // Hardcoded Area Routes for Demo Area-to-Area Tracking
    const busAreas = {
        '21G': { from: 'Tambaram', to: 'T Nagar' },
        '47A': { from: 'Adyar', to: 'Villivakkam' },
        '5E': { from: 'Vadapalani', to: 'Besant Nagar' },
        '104C': { from: 'CMBT', to: 'Thiruvanmiyur' },
        'MTC-102': { from: 'Kelambakkam', to: 'Broadway' },
        '570V': { from: 'Siruseri IT Park', to: 'Koyambedu' }
    };

    let html = '';
    const keys = Object.keys(window.busRoutes);
    
    keys.forEach(busId => {
        const data = window.busRoutes[busId];
        // data.status matches the requested color code string
        let markerColor = 'green';
        if(data.status === 'yellow-delayed') markerColor = 'yellow';
        if(data.status === 'red-delayed') markerColor = 'red';
        if(data.status === 'blue-full') markerColor = '#2196F3';
        
        // Convert the 0-100 occupancy to actual passengers (assume 50 max capacity)
        const maxCapacity = 50;
        const currentPassengers = Math.floor((data.occupancy / 100) * maxCapacity);
        const activeBookings = Math.floor(currentPassengers * 0.15); // 15% are newly booked
        
        const areaInfo = window.busInfoStore[busId] || { from: 'Unknown', to: 'Unknown'};
        const progressSegment = currentPassengers > 25 ? 'Approaching Destination' : 'Departing Origin';
        
        html += `
            <div class="bus-card" style="flex: 1 1 200px; border-left: 4px solid ${markerColor};">
                <div class="bus-card-header" style="justify-content:space-between">
                    <span class="bus-id font-bold">${busId}</span>
                    <span style="font-size:0.8rem; font-weight:bold; color:${markerColor}">${data.status.toUpperCase()}</span>
                </div>
                <div class="bus-stat font-bold" style="color:var(--accent-color); font-size:1.1rem">
                    <i class="fa-solid fa-route"></i> ${areaInfo.from} ➔ ${areaInfo.to}
                </div>
                <div class="bus-stat font-bold" style="margin-bottom:10px;"><i class="fa-solid fa-map-pin"></i> Status: ${progressSegment}</div>
                <div class="bus-stat font-bold"><i class="fa-solid fa-users"></i> On Board: ${currentPassengers} / ${maxCapacity}</div>
                <div class="bus-stat font-bold"><i class="fa-solid fa-ticket"></i> Active Bookings: ${activeBookings}</div>
                <div class="bus-stat"><i class="fa-solid fa-location-arrow"></i> ${data.distance} away | ETA: ${data.duration}</div>
                <div class="bus-stat" style="font-size:0.75rem; color:#aaa; margin-top:3px;">
                    <i class="fa-solid fa-satellite-dish"></i> GPS: ${data.lat}, ${data.lng}
                </div>
                <button class="btn btn-primary font-bold" style="padding: 5px; font-size:0.8rem; margin-top:10px;" onclick="window.showToast('Driver Pinged', 'Alert sent to driver of ${busId}.', 'info')">Message Driver</button>
            </div>
        `;
    });
    
    list.innerHTML = html;
};
