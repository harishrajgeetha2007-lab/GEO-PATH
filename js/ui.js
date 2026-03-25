// --- UI Management ---
const btnFindBuses = document.getElementById('btn-find-buses');
const btnPlanRoute = document.getElementById('btn-plan-route');
const btnMyLocation = document.getElementById('btn-my-location');
const btnAiBot = document.getElementById('btn-ai-bot');
const btnTickets = document.getElementById('btn-tickets');
const btnConductor = document.getElementById('btn-conductor');

const routingPanel = document.getElementById('routing-panel');
const busListPanel = document.getElementById('bus-list-panel');
const botPanel = document.getElementById('bot-panel');
const ticketsPanel = document.getElementById('tickets-panel');
const conductorPanel = document.getElementById('conductor-panel');

const busListContent = document.getElementById('bus-list-content');
const busCountSpan = document.getElementById('bus-count');

const toast = document.getElementById('notification-toast');
const toastTitle = document.getElementById('toast-title');
const toastMessage = document.getElementById('toast-message');
const btnCloseToast = document.getElementById('btn-close-toast');

// Panel toggling helper
function hideAllPanels() {
    routingPanel.classList.add('hidden');
    busListPanel.classList.add('hidden');
    if(botPanel) botPanel.classList.add('hidden');
    if(ticketsPanel) ticketsPanel.classList.add('hidden');
    if(conductorPanel) conductorPanel.classList.add('hidden');
}

btnFindBuses.addEventListener('click', () => {
    hideAllPanels();
    busListPanel.classList.remove('hidden');
    if(window.renderBusesList) window.renderBusesList();
});

btnPlanRoute.addEventListener('click', () => {
    hideAllPanels();
    routingPanel.classList.remove('hidden');
});

if(btnAiBot) {
    btnAiBot.addEventListener('click', () => {
        hideAllPanels();
        botPanel.classList.remove('hidden');
    });
}

if(btnTickets) {
    btnTickets.addEventListener('click', () => {
        hideAllPanels();
        ticketsPanel.classList.remove('hidden');
    });
}

if(btnConductor) {
    btnConductor.addEventListener('click', () => {
        hideAllPanels();
        conductorPanel.classList.remove('hidden');
        if(window.renderConductorDashboard) window.renderConductorDashboard();
    });
}

// Close buttons for panels
document.querySelectorAll('.close-panel').forEach(btn => {
    btn.addEventListener('click', (e) => {
        e.target.closest('.glass-panel').classList.add('hidden');
    });
});

// My Location button
btnMyLocation.addEventListener('click', () => {
    if(window.panToUserLocation) {
        window.panToUserLocation();
        // Specifically trigger the "enga irukiroom" feature
        if(window.userMarker) {
            window.userMarker.openPopup();
            window.showToast("Location", "Showing your current location.", "info");
        }
    } else {
        showToast("Error", "Location tracking not initialized yet.", "error");
    }
});

// Use Current Location in Routing
document.getElementById('btn-use-current').addEventListener('click', () => {
    document.getElementById('route-from').value = "My Location";
});

// Routing Submit
document.getElementById('btn-calculate-route').addEventListener('click', () => {
    const from = document.getElementById('route-from').value;
    const to = document.getElementById('route-to').value;
    
    if(!from || !to) {
        showToast("Missing Info", "Please enter both From and To locations.", "warning");
        return;
    }
    
    if(window.calculateRoute) {
        window.calculateRoute(from, to);
    }
});

// Toast Notification System
let toastTimeout;
window.showToast = function(title, message, type = 'info') {
    toastTitle.textContent = title;
    toastMessage.textContent = message;
    
    // Icon styling
    const iconContainer = toast.querySelector('.toast-icon');
    if(type === 'error') {
        iconContainer.innerHTML = '<i class="fa-solid fa-triangle-exclamation" style="color:var(--danger-color)"></i>';
        toast.style.borderLeftColor = 'var(--danger-color)';
    } else if(type === 'warning') {
        iconContainer.innerHTML = '<i class="fa-solid fa-circle-exclamation" style="color:var(--accent-color)"></i>';
        toast.style.borderLeftColor = 'var(--accent-color)';
    } else {
        iconContainer.innerHTML = '<i class="fa-solid fa-bell" style="color:var(--primary-color)"></i>';
        toast.style.borderLeftColor = 'var(--primary-color)';
    }
    
    toast.classList.remove('hidden');
    
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
        toast.classList.add('hidden');
    }, 5000);
};

btnCloseToast.addEventListener('click', () => {
    toast.classList.add('hidden');
    clearTimeout(toastTimeout);
});
