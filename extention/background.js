let activeTabId = null;
let lastActiveTime = null;
let tabStats = {}; // { tabId: { url, title, totalTime, lastActivated, switchCount } }

// Thresholds
const BREAK_TIME = 30 * 60 * 1000; // 30 min
const HIGH_SWITCHES = 5;           // 5 switches in 10 min

// ---------------------------
// Track tab activations
// ---------------------------
chrome.tabs.onActivated.addListener(async (activeInfo) => {
    const now = Date.now();

    // Calculate time spent on previous tab
    if (activeTabId && tabStats[activeTabId]) {
        const delta = now - lastActiveTime;
        tabStats[activeTabId].totalTime += delta;
        tabStats[activeTabId].switchCount++;
    }

    // Set new active tab
    activeTabId = activeInfo.tabId;
    lastActiveTime = now;

    const tab = await chrome.tabs.get(activeTabId);
    if (!tabStats[tab.id]) {
        tabStats[tab.id] = {
            url: tab.url,
            title: tab.title,
            totalTime: 0,
            lastActivated: now,
            switchCount: 0
        };
    } else {
        tabStats[tab.id].lastActivated = now;
    }

    // Check for high context switching
    if (tabStats[activeTabId].switchCount >= HIGH_SWITCHES) {
        notifyUser(
            `Frequent tab switching detected on "${tab.title}". Consider focusing on fewer tabs.`
        );
    }
});

// ---------------------------
// Track tab updates
// ---------------------------
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
    if (changeInfo.title || changeInfo.url) {
        tabStats[tabId] = {
            ...tabStats[tabId],
            url: tab.url,
            title: tab.title,
            lastActivated: Date.now(),
        };
        saveTabActivity(tab);
    }
});

// ---------------------------
// Track tab creation
// ---------------------------
chrome.tabs.onCreated.addListener((tab) => {
    tabStats[tab.id] = {
        url: tab.url || "",
        title: tab.title || "New Tab",
        totalTime: 0,
        lastActivated: Date.now(),
        switchCount: 0
    };
    saveTabActivity(tab);
});

// ---------------------------
// Track tab removal
// ---------------------------
chrome.tabs.onRemoved.addListener((tabId) => {
    delete tabStats[tabId];
});

// ---------------------------
// Save tab activity for history
// ---------------------------
function saveTabActivity(tab) {
    chrome.storage.local.get({ tabs: [] }, (result) => {
        const tabs = result.tabs;
        tabs.push({ title: tab.title, url: tab.url, timestamp: Date.now() });
        chrome.storage.local.set({ tabs: tabs });
    });
}

// ---------------------------
// Group tabs by domain
// ---------------------------
function groupTabsByDomain() {
    chrome.tabs.query({}, (tabs) => {
        const groups = {};
        tabs.forEach((tab) => {
            try {
                const domain = new URL(tab.url).hostname;
                if (!groups[domain]) groups[domain] = [];
                groups[domain].push(tab.id);
            } catch (e) {}
        });

        Object.entries(groups).forEach(([domain, ids]) => {
            if (ids.length > 1) {
                chrome.tabs.group({ tabIds: ids }, (groupId) => {
                    chrome.tabGroups.update(groupId, { title: domain });
                });
            }
        });
    });
}

// ---------------------------
// Ungroup all tabs
// ---------------------------
function ungroupTabs() {
    console.log("Ungrouping all tabs");
    Object.keys(tabStats).forEach((tabId) => {
        console.log("Ungrouping tab:", tabId);
        chrome.tabs.ungroup(parseInt(tabId));
    });
}

// ---------------------------
// Close all tabs
// ---------------------------
function closeAllTabs() {
    const ids = Object.keys(tabStats).map((id) => parseInt(id));
    chrome.tabs.remove(ids);
    tabStats = {};
}

// ---------------------------
// Notifications
// ---------------------------
function notifyUser(message) {
    chrome.notifications.create({
        type: "basic",
        iconUrl: "icon.png",
        title: "AI Productivity Assistant",
        message
    });
}

// ---------------------------
// Periodic reminders for long activity
// ---------------------------
setInterval(() => {
    const now = Date.now();
    Object.values(tabStats).forEach((tab) => {
        const activeTime = now - tab.lastActivated + tab.totalTime;
        if (activeTime > BREAK_TIME) {
            notifyUser(
                `You've been on "${tab.title}" for over 30 minutes. Consider taking a short break.`
            );
        }
    });
}, 5 * 60 * 1000); // every 5 min

// ---------------------------
// Handle messages from popup
// ---------------------------
chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
    switch (msg.type) {
        case "PING":
            sendResponse({ status: "alive" });
            break;
        case "GET_TAB_STATS":
            // Update active tab time before sending
            const now = Date.now();
            if (activeTabId && tabStats[activeTabId]) {
                const delta = now - lastActiveTime;
                tabStats[activeTabId].totalTime += delta;
                lastActiveTime = now;
                tabStats[activeTabId].lastActivated = now;
            }
            sendResponse({ tabStats });
            break;
        case "GROUP_TABS":
            groupTabsByDomain();
            sendResponse({ success: true });
            break;
        case "UNGROUP_TABS":
            ungroupTabs();
            sendResponse({ success: true });
            break;
        case "CLOSE_TABS":
            closeAllTabs();
            sendResponse({ success: true });
            break;
    }
    return true;
});

// ---------------------------
// On install
// ---------------------------
chrome.runtime.onInstalled.addListener(() => {
    console.log("Extension installed and background ready");
});

// Keywords to detect
const KEYWORDS = ["PR", "pull request", "Slack", "Google Docs", "GitHub", "Jira"];

function extractContext(tab) {
    const context = [];
    if (!tabStats[tab.id]) return context;

    context.push(`Total time spent: ${Math.round(tabStats[tab.id].totalTime / 60000)} min`);
    context.push(`Switch count: ${tabStats[tab.id].switchCount}`);

    const keywords = ["PR", "pull request", "Slack", "Google Docs", "GitHub"];
    keywords.forEach((kw) => {
        if ((tab.title || "").includes(kw)) {
            context.push(`Detected keyword "${kw}" in tab title`);
        }
    });

    return context.join("\n");
}


// Function to generate suggestions for popup
// async function getAISuggestions(tabStats) {
//     const suggestions = {};

//     // Prepare tab contents with context
//     const tabContents = Object.values(tabStats).map((tab) => {
//         const context = extractContext(tab); 
//         return `${tab.title}\n${context}`;
//     });

//     try {
//         const response = await fetch("http://127.0.0.1:8000/summarize", {
//             method: "POST",
//             headers: { "Content-Type": "application/json" },
//             body: JSON.stringify({ 
//                 domain: "workspace", 
//                 tabs: tabContents 
//             }),
//         });

//         const data = await response.json();

//         // Now map each tab title to its summary
//         Object.values(tabStats).forEach((tab, i) => {
//             suggestions[tab.title] = data.summary || "No summary available";
//         });
//     } catch (e) {
//         console.error("Failed to get AI suggestions:", e);
//     }

//     return suggestions;
// }

async function getAISuggestions(tabStats) {
    const suggestions = {};

    // 1️⃣ Get all current tabs
    const tabs = await chrome.tabs.query({ currentWindow: true });

    // 2️⃣ Scrape each page's content
    const scrapedTabs = await Promise.all(
        tabs.map(async (tab) => {
            try {
                // Inject content script to extract data
                const [result] = await chrome.scripting.executeScript({
                    target: { tabId: tab.id },
                    func: () => {
                        const metaDescription =
                            document.querySelector('meta[name="description"]')?.content || "";
                        const headings = Array.from(document.querySelectorAll("h1, h2"))
                            .map((el) => el.innerText)
                            .join(" | ");
                        const paragraphs = Array.from(document.querySelectorAll("p"))
                            .slice(0, 3)
                            .map((el) => el.innerText)
                            .join(" ");

                        return {
                            title: document.title,
                            url: location.href,
                            description: metaDescription,
                            headings,
                            text: paragraphs,
                        };
                    },
                });

                const tabData = result?.result || {};
                const stats = tabStats?.[tab.id] || {};

                const tabObj = {
                    id: tab.id,
                    title: tabData.title || tab.title,
                    url: tab.url,
                    description: tabData.description,
                    headings: tabData.headings,
                    text: tabData.text,
                    totalTime: stats.totalTime || 0,
                    switchCount: stats.switchCount || 0,
                };

                // Detailed logging for debugging
                console.log("Scraped tab object:", tabObj);
                console.log("Scraped tab fields — id:", tabObj.id, "title:", tabObj.title, "url:", tabObj.url);
                console.log("description:", tabObj.description);
                console.log("headings:", tabObj.headings);
                // truncate long text to avoid flooding the console
                console.log("text (truncated 1000 chars):", (tabObj.text || "").slice(0, 1000));
                console.log("totalTime:", tabObj.totalTime, "switchCount:", tabObj.switchCount);
                console.table([{ id: tabObj.id, title: tabObj.title, url: tabObj.url, totalTime: tabObj.totalTime }]);

                return tabObj;
            } catch (err) {
                console.warn(`Failed to scrape ${tab.title}:`, err);
                return {
                    id: tab.id,
                    title: tab.title,
                    url: tab.url,
                    description: "",
                    headings: "",
                    text: "",
                    totalTime: tabStats?.[tab.id]?.totalTime || 0,
                    switchCount: tabStats?.[tab.id]?.switchCount || 0,
                };
            }
        })
    );

    // 3️⃣ Send to local AI API
    console.log("Sending scraped tabs to AI for suggestions — count:", scrapedTabs.length);
    console.log("Scraped tabs preview:", scrapedTabs.map(t => ({ id: t.id, title: t.title, url: t.url })));
    console.table(scrapedTabs.map(t => ({ id: t.id, title: t.title, url: t.url })));

    try {
        const response = await fetch("http://127.0.0.1:8000/summarize", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                tabs: scrapedTabs,
                tabStats,
            }),
        });

        const data = await response.json();

        // 4️⃣ Map summaries to tab titles
        for (const [domain, tabs] of Object.entries(data.summarizedGroups || {})) {
            tabs.forEach((t) => {
                suggestions[t.title] =
                    `${t.summary}\n💡 Suggestion: ${t.suggestion || "None"}`;
            });
        }
    } catch (e) {
        console.error("Failed to get AI suggestions:", e);
    }

    return suggestions;
}



// Modify GET_TAB_STATS handler
chrome.runtime.onMessage.addListener(async (msg, sender, sendResponse) => {
    if (msg.type === "GET_TAB_STATS") {
        const now = Date.now();
        if (activeTabId && tabStats[activeTabId]) {
            tabStats[activeTabId].totalTime += now - lastActiveTime;
            lastActiveTime = now;
        }

        const aiSuggestions = await getAISuggestions(tabStats);

        sendResponse({ tabStats, aiSuggestions });
        return true; // keep channel open for async
    }
});


function extractPageContent() {
  // Try to get main content (works for most sites)
  const title = document.title;
  const metaDesc = document.querySelector('meta[name="description"]')?.content || '';
  const bodyText = document.body.innerText.slice(0, 4000); // Limit size for efficiency

  return { title, metaDesc, bodyText };
}

// background.js

// background.js
async function summarizeCurrentTab() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

  const content = await chrome.tabs.sendMessage(tab.id, { action: "analize_page" });

  const response = await fetch("http://127.0.0.1:8000/analyze_page", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    url: tab.url,
    title: content.title,
    meta_desc: content.metaDesc,
    body_text: content.bodyText
  })
});
const data = await response.json();
console.log("AI Page Analysis:", data.analysis);;
}


