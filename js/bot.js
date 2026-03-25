// --- AI Bus Bot Core Logic ---

const chatWindow = document.getElementById('chat-window');
const chatInput = document.getElementById('chat-input');
const btnSendChat = document.getElementById('btn-send-chat');
const btnBotVoice = document.getElementById('btn-bot-voice');

function appendMessage(sender, text) {
    const msgDiv = document.createElement('div');
    msgDiv.classList.add('chat-msg');
    msgDiv.classList.add(sender === 'user' ? 'user-msg' : 'bot-msg');
    
    // Simple inline styles to differentiate
    msgDiv.style.padding = "10px";
    msgDiv.style.borderRadius = "10px";
    msgDiv.style.maxWidth = "80%";
    msgDiv.style.wordWrap = "break-word";
    
    if (sender === 'user') {
        msgDiv.style.background = "var(--primary-color)";
        msgDiv.style.alignSelf = "flex-end";
        msgDiv.style.color = "white";
    } else {
        msgDiv.style.background = "rgba(156, 39, 176, 0.2)"; // Purple tint for AI
        msgDiv.style.alignSelf = "flex-start";
        msgDiv.style.color = "white";
        msgDiv.style.border = "1px solid rgba(156, 39, 176, 0.5)";
    }
    
    msgDiv.innerText = text;
    chatWindow.appendChild(msgDiv);
    
    // Auto scroll
    chatWindow.scrollTop = chatWindow.scrollHeight;
}

function processAiResponse(query) {
    const lowerQuery = query.toLowerCase();
    let response = "I'm still learning! You can ask me to track a bus, check fares, or find delays.";
    
    if (lowerQuery.includes("hi") || lowerQuery.includes("hello")) {
        response = "Hello there! I'm GEO-PATH's AI Assistant. How can I help you navigate today?";
    } else if (lowerQuery.includes("fare") || lowerQuery.includes("ticket") || lowerQuery.includes("price")) {
        response = "MTC Express fares usually range from ₹15 to ₹25. AC Volvo fares start at ₹30 depending on distance. Use the 'Book Tickets' panel to see exact rates!";
    } else if (lowerQuery.includes("delay") || lowerQuery.includes("traffic")) {
        response = "I monitor live traffic! Most buses are on time, but if there's a delay, I'll turn the bus marker Yellow or Red on the map.";
    } else if (lowerQuery.includes("crowd") || lowerQuery.includes("full") || lowerQuery.includes("seat")) {
        response = "We color-code the bus markers! Blue means the bus is fully crowded, Red means heavy crowds/delays, and Green means empty seats are available.";
    } else if (lowerQuery.includes("where is bus") || lowerQuery.includes("track")) {
        response = "Sure, I can track that! Check the map to see the live movement, or click the My Location button to see buses near you.";
    } else if (lowerQuery.includes("enga irukiroom")) {
        response = "You are currently viewing 'Enga Irukiroom' Mode! Just click your own green location dot on the map to see your exact location info.";
    }

    setTimeout(() => {
        appendMessage('bot', response);
        // Optional: Speak response loudly using voice.js synthesis if active
        if(window.speakResponse) window.speakResponse(response);
    }, 600);
}

// Event Listeners
btnSendChat.addEventListener('click', () => {
    const text = chatInput.value.trim();
    if(text) {
        appendMessage('user', text);
        chatInput.value = "";
        processAiResponse(text);
    }
});

chatInput.addEventListener('keypress', (e) => {
    if(e.key === 'Enter') {
        btnSendChat.click();
    }
});

// Bot Voice Button hook to voice.js
btnBotVoice.addEventListener('click', () => {
    window.showToast("Voice Input", "Click the main floating Microphone button to voice chat!", "info");
    const mainMic = document.getElementById('btn-voice');
    if(mainMic) mainMic.click();
});
