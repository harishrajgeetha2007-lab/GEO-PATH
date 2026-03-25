// --- Multi-Language Dictionary Engine ---

const langDict = {
    en: {
        tagline: "Smart Bus Tracking",
        findBuses: "Find Buses",
        planRoute: "Plan Route",
        myLocation: "My Location",
        aiBot: "AI Bus Bot",
        bookTickets: "Book Tickets",
        conductor: "Conductor"
    },
    ta: {
        tagline: "ஸ்மார்ட் பஸ் டிராக்கிங்",
        findBuses: "பேருந்துகளை தேடு",
        planRoute: "பாதை திட்டம்",
        myLocation: "என் இருப்பிடம்",
        aiBot: "செயற்கை நுண்ணறிவு பஸ் பனி",
        bookTickets: "பயணச்சீட்டு பதிவு",
        conductor: "நடத்துனர்"
    },
    hi: {
        tagline: "स्मार्ट बस ट्रैकिंग",
        findBuses: "बसें खोजें",
        planRoute: "रूट प्लान",
        myLocation: "मेरा स्थान",
        aiBot: "एआई बस बॉट",
        bookTickets: "टिकट बुक करें",
        conductor: "कंडक्टर"
    },
    te: {
        tagline: "స్మార్ట్ బస్ ట్రాకింగ్",
        findBuses: "బస్సులను కనుగొనండి",
        planRoute: "మార్గం ప్రణాళిక",
        myLocation: "నా స్థానం",
        aiBot: "AI బస్ బాట్",
        bookTickets: "టికెట్లు బుక్ చేయండి",
        conductor: "కండక్టర్"
    },
    kn: {
        tagline: "ಸ್ಮಾರ್ಟ್ ಬಸ್ ಟ್ರ್ಯಾಕಿಂಗ್",
        findBuses: "ಬಸ್ಸುಗಳನ್ನು ಹುಡುಕಿ",
        planRoute: "ಮಾರ್ಗ ಯೋಜನೆ",
        myLocation: "ನನ್ನ ಸ್ಥಳ",
        aiBot: "AI ಬಸ್ ಬಾಟ್",
        bookTickets: "ಟಿಕೆಟ್ ಕಾಯ್ದಿರಿಸಿ",
        conductor: "ಕಂಡಕ್ಟರ್"
    }
};

// Initialize translation engine
document.addEventListener('DOMContentLoaded', () => {
    const langSelect = document.getElementById('lang-select');
    if(!langSelect) return;

    langSelect.addEventListener('change', (e) => {
        const lang = e.target.value;
        const dict = langDict[lang];
        if(!dict) return;

        // Loop through all elements requesting translation
        document.querySelectorAll('[data-i18n]').forEach(el => {
            const key = el.getAttribute('data-i18n');
            if(dict[key]) {
                el.innerText = dict[key];
            }
        });
        
        // Notify user of change
        if(window.showToast) {
            window.showToast("Language Changed", `UI language set to ${langSelect.options[langSelect.selectedIndex].text}`, "info");
        }
    });
});
