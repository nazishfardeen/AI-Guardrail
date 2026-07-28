let dlpRules = [];

// Load rules from storage
chrome.storage.local.get(['dlpRules'], function(result) {
    if (result.dlpRules) {
        dlpRules = result.dlpRules;
    }
});

// Update rules if they change in background
chrome.storage.onChanged.addListener(function(changes, namespace) {
    if (namespace === 'local' && changes.dlpRules) {
        dlpRules = changes.dlpRules.newValue;
    }
});

function analyzeText(text) {
    if (!text || typeof text !== 'string') return null;
    
    for (const rule of dlpRules) {
        try {
            const regex = new RegExp(rule.pattern, 'i');
            if (regex.test(text)) {
                return rule; // Return the triggered rule
            }
        } catch(e) {
            console.error(`Invalid regex for rule ${rule.name}: ${rule.pattern}`);
        }
    }
    return null; // Safe
}

function showWarningModal(rule) {
    // Check if modal already exists
    if (document.getElementById('shadow-ai-warning-modal')) return;

    const modalHTML = `
        <div id="shadow-ai-warning-modal" class="shadow-ai-overlay">
            <div class="shadow-ai-modal-content">
                <div class="shadow-ai-header">
                    <h2>🛑 Security Alert: Confidential Data Detected</h2>
                </div>
                <div class="shadow-ai-body">
                    <p>You attempted to paste or type sensitive information into a public AI tool.</p>
                    <p><strong>Detected Pattern:</strong> ${rule.name}</p>
                    <p>Sharing confidential company data, PII, or credentials with public AIs is against company policy.</p>
                </div>
                <div class="shadow-ai-actions">
                    <button id="shadow-ai-dismiss" class="shadow-ai-btn shadow-ai-btn-secondary">Dismiss</button>
                    <a href="https://internal-ai.yourcompany.com" target="_blank" class="shadow-ai-btn shadow-ai-btn-primary">Use Secure Internal Enterprise AI</a>
                </div>
            </div>
        </div>
    `;

    const modalContainer = document.createElement('div');
    modalContainer.innerHTML = modalHTML;
    document.body.appendChild(modalContainer);

    document.getElementById('shadow-ai-dismiss').addEventListener('click', () => {
        document.getElementById('shadow-ai-warning-modal').remove();
    });
}

function logViolation(rule) {
    const domain = window.location.hostname;
    // In a real app, user_id might be fetched from an internal SSO extension API, or just anonymous
    const userId = "user-" + Math.floor(Math.random() * 10000); 

    chrome.runtime.sendMessage({
        type: "LOG_TELEMETRY",
        data: {
            timestamp: new Date().toISOString(),
            domain: domain,
            rule_id: rule.id,
            user_id: userId
        }
    });
}

// --- Event Interception ---

// 1. Intercept Paste
document.addEventListener('paste', function(e) {
    if (!e.clipboardData) return;
    const pastedText = e.clipboardData.getData('text/plain');
    
    const triggeredRule = analyzeText(pastedText);
    
    if (triggeredRule) {
        e.preventDefault(); // Block the paste!
        e.stopPropagation();
        
        console.warn(`[Shadow AI Radar] Blocked paste! Triggered: ${triggeredRule.name}`);
        showWarningModal(triggeredRule);
        logViolation(triggeredRule);
    }
}, true); // Use capture phase to ensure we hit it before the page's own scripts

// 2. Intercept Drop (Drag & Drop text)
document.addEventListener('drop', function(e) {
    if (!e.dataTransfer) return;
    const droppedText = e.dataTransfer.getData('text/plain');
    
    const triggeredRule = analyzeText(droppedText);
    
    if (triggeredRule) {
        e.preventDefault();
        e.stopPropagation();
        showWarningModal(triggeredRule);
        logViolation(triggeredRule);
    }
}, true);
