// --- Voice Assistant Engine ---
const btnVoice = document.getElementById('btn-voice');

let recognition;
let isRecording = false;
let synth = window.speechSynthesis;

// Initialize Speech Recognition
if ('webkitSpeechRecognition' in window) {
    recognition = new webkitSpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = 'en-US';

    recognition.onstart = function() {
        isRecording = true;
        btnVoice.classList.add('recording');
        window.showToast("Listening...", "Say a command like 'Find buses' or 'Track bus 21G'", "info");
    };

    recognition.onresult = function(event) {
        const transcript = event.results[0][0].transcript.toLowerCase();
        console.log("Voice Input recognized: " + transcript);
        processVoiceCommand(transcript);
    };

    recognition.onerror = function(event) {
        console.error("Speech recognition error", event.error);
        window.showToast("Voice Error", "Could not recognize speech. Please try again.", "error");
        stopRecording();
    };

    recognition.onend = function() {
        stopRecording();
    };
} else {
    console.warn("Speech Recognition API not supported in this browser.");
    btnVoice.addEventListener('click', () => {
        window.showToast("Not Supported", "Voice Assistant is not supported in your browser.", "error");
    });
}

// Toggle Recording
if (recognition) {
    btnVoice.addEventListener('click', () => {
        if (isRecording) {
            recognition.stop();
        } else {
            try {
                recognition.start();
            } catch(e) {
                console.warn(e);
            }
        }
    });
}

function stopRecording() {
    isRecording = false;
    btnVoice.classList.remove('recording');
}

// NLP & Command Processor
function processVoiceCommand(text) {
    window.showToast("Command Received", `"${text}"`, "info");
    
    // 1. "Show buses near me" or "find buses"
    if (text.includes("bus") && (text.includes("near") || text.includes("find") || text.includes("show"))) {
        speakResponse("Searching for buses near your location.");
        document.getElementById('btn-find-buses').click();
        return;
    }

    // 2. "Track bus [ID]"
    if (text.includes("track bus")) {
        // Extract bus ID loosely
        let busIdToTrack = null;
        if(text.includes("21")) busIdToTrack = "21G";
        else if(text.includes("47")) busIdToTrack = "47A";
        else if(text.includes("102") || text.includes("mtc")) busIdToTrack = "MTC-102";
        
        if(busIdToTrack) {
            speakResponse(`Tracking bus ${busIdToTrack}.`);
            if(window.panToBus) window.panToBus(busIdToTrack);
        } else {
            speakResponse("I couldn't identify the bus ID. Try saying 'Track bus 21G'.");
        }
        return;
    }

    // 3. "Plan route from [A] to [B]"
    if (text.includes("route") || text.includes("plan") || text.includes("go from")) {
        speakResponse("Opening route planner.");
        document.getElementById('btn-plan-route').click();
        
        // Very basic regex extraction `from (.*) to (.*)`
        const match = text.match(/from (.*) to (.*)/);
        if(match && match.length === 3) {
            document.getElementById('route-from').value = match[1];
            document.getElementById('route-to').value = match[2];
            speakResponse(`Planning route from ${match[1]} to ${match[2]}.`);
            setTimeout(() => {
                document.getElementById('btn-calculate-route').click();
            }, 1000);
        } else {
            speakResponse("Please enter your origin and destination in the panel.");
        }
        return;
    }

    // 4. "My location"
    if (text.includes("my location") || text.includes("where am i")) {
        speakResponse("Centering on your location.");
        document.getElementById('btn-my-location').click();
        return;
    }

    // Default
    speakResponse("I didn't quite catch that. Try saying 'Show buses near me'.");
}

function speakResponse(message) {
    if (!synth) return;
    
    // Cancel any ongoing speech
    if (synth.speaking) {
        synth.cancel();
    }
    
    const utterance = new SpeechSynthesisUtterance(message);
    utterance.volume = 1;
    utterance.rate = 1;
    utterance.pitch = 1.1;
    
    // Try to find a good English voice
    const voices = synth.getVoices();
    const goodVoice = voices.find(v => v.lang.includes('en') && v.name.includes('Google'));
    if(goodVoice) {
        utterance.voice = goodVoice;
    }
    
    synth.speak(utterance);
}

// Pre-load voices on start
if (speechSynthesis.onvoiceschanged !== undefined) {
  speechSynthesis.onvoiceschanged = () => synth.getVoices();
}
