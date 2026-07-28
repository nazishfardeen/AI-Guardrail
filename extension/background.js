// Fetch rules periodically and store in local storage
const BACKEND_URL = "http://localhost:8000";

async function fetchRules() {
    try {
        const response = await fetch(`${BACKEND_URL}/api/rules`);
        if (response.ok) {
            const rules = await response.json();
            chrome.storage.local.set({ dlpRules: rules });
            console.log("DLP Rules updated:", rules);
        }
    } catch (e) {
        console.error("Failed to fetch DLP rules:", e);
    }
}

// Fetch on startup and periodically (e.g. every hour)
chrome.runtime.onStartup.addListener(fetchRules);
chrome.runtime.onInstalled.addListener(fetchRules);
// Simplified polling for MVP
setInterval(fetchRules, 60 * 60 * 1000); 

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message.type === "LOG_TELEMETRY") {
        fetch(`${BACKEND_URL}/api/telemetry`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(message.data)
        }).catch(e => console.error("Failed to send telemetry:", e));
    }
});
