# AI Guardrail 🛡️

**AI Guardrail** (formerly Shadow AI Radar) is a Data Loss Prevention (DLP) solution designed to detect, warn, and steer employees away from pasting confidential data into unauthorized public Generative AI tools like ChatGPT, Claude, and Gemini.

This project uses a hybrid architecture:
1.  **Browser Extension:** A lightweight Manifest V3 extension that monitors text inputs and pastes on AI platforms and uses local Regex rules to intercept sensitive data before it hits the network.
2.  **FastAPI Backend:** A centralized policy server that delivers the latest DLP rules to the extension and securely logs telemetry of blocked leakage attempts.

## Features
-   **Local Interception:** Analyzes text locally in the browser to ensure the sensitive data itself is never sent to the backend.
-   **Real-time Blocking:** Prevents the `paste` or `drop` event from completing if sensitive data is detected.
-   **UI Warning & Steering:** Injects a native-looking modal to warn the user and steer them toward a secure internal AI alternative.
-   **Telemetry Logging:** Logs the timestamp, domain, triggered rule, and user ID to the backend for security auditing.

## Tech Stack
-   **Backend:** Python, FastAPI, Uvicorn, Pydantic
-   **Extension:** JavaScript (Vanilla), HTML, CSS, Chrome Extensions API (Manifest V3)

## Setup Instructions

### 1. Run the Backend Server
The backend serves the DLP rules to the extension.
```bash
# Navigate to the backend directory
cd backend

# Install dependencies
pip install -r requirements.txt

# Start the FastAPI server
python main.py
```
*The server will run on `http://localhost:8000`.*

### 2. Install the Browser Extension
1. Open Google Chrome (or Microsoft Edge) and navigate to `chrome://extensions/` (or `edge://extensions/`).
2. Toggle on **Developer mode** in the top right corner.
3. Click the **Load unpacked** button.
4. Select the `extension` folder from this repository.
5. Ensure the extension is enabled.

### 3. Test the System
1. Keep the backend server running.
2. Visit a public AI site like [ChatGPT](https://chatgpt.com) or [Claude](https://claude.ai).
3. Try to copy and paste a dummy Social Security Number (e.g., `123-45-6789`) or a confidential keyword (e.g., `Highly Confidential`) into the chat box.
4. The action will be blocked, the warning modal will appear, and a security alert will be logged to your backend console!

## License
MIT License
