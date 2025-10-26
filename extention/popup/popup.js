// import { groupTabsByDomain, summarizeGroupsAI } from "../utils/tabs.js";

// document.addEventListener("DOMContentLoaded", async () => {
//     const container = document.getElementById("tabContainer");
//     const loader = document.getElementById("loader");

//     // Show loader
//     loader.style.display = "block";

//     // Get all tabs from the current window
//     const tabs = await chrome.tabs.query({ currentWindow: true });

//     // Group tabs by domain
//     const groups = groupTabsByDomain(tabs);

//     // Summarize each group using local AI
//     const summarizedGroups = await summarizeGroupsAI(groups);

//     // Hide loader
//     loader.style.display = "none";

//     // Render summarized tabs
//     for (const domain in summarizedGroups) {
//         const groupDiv = document.createElement("div");
//         groupDiv.className = "tab-group";

//         const domainTitle = document.createElement("h3");
//         domainTitle.textContent = domain;
//         groupDiv.appendChild(domainTitle);

//         summarizedGroups[domain].forEach(tab => {
//             const tabDiv = document.createElement("div");
//             tabDiv.className = "tab-item";

//             const title = document.createElement("p");
//             title.textContent = tab.title;

//             const summary = document.createElement("p");
//             summary.className = "summary";
//             summary.textContent = tab.summary;

//             tabDiv.appendChild(title);
//             tabDiv.appendChild(summary);
//             groupDiv.appendChild(tabDiv);
//         });

//         container.appendChild(groupDiv);
//     }

// });

// function formatMinutes(ms) {
//   return (ms / 60000).toFixed(1);
// }

// function getDomain(url) {
//   try {
//     return new URL(url).hostname;
//   } catch (e) {
//     return "unknown";
//   }
// }

// function renderTable(tabStats) {
//   const tbody = document.getElementById("tabBody");
//   tbody.innerHTML = "";

//   Object.values(tabStats)
//     .sort((a, b) => b.totalTime - a.totalTime)
//     .forEach(tab => {
//       const tr = document.createElement("tr");
//       tr.innerHTML = `
//         <td>${tab.title.slice(0, 30)}</td>
//         <td>${getDomain(tab.url)}</td>
//         <td>${formatMinutes(tab.totalTime)}</td>
//         <td>${tab.switchCount}</td>
//       `;
//       tbody.appendChild(tr);
//     });
// }

// document.getElementById("groupTabs").addEventListener("click", () => {
//   chrome.runtime.sendMessage({ type: "GROUP_TABS" });
// });

// chrome.runtime.sendMessage({ type: "PING" }, response => {
//     if (chrome.runtime.lastError) {
//         console.error("Background not reachable:", chrome.runtime.lastError);
//     } else {
//         console.log("Background is alive:", response);
//     }
// });

// chrome.runtime.sendMessage({ type: "GET_TAB_STATS" }, (response) => {
//   console.log("Received tab stats:", response);
//   if (response?.tabStats) renderTable(response.tabStats);
// });




// // Buttons
// document.getElementById("groupTabs").addEventListener("click", () => {
//     chrome.runtime.sendMessage({ type: "GROUP_TABS" });
// });
// document.getElementById("ungroupTabs").addEventListener("click", () => {
//     chrome.runtime.sendMessage({ type: "UNGROUP_TABS" });
// });
// document.getElementById("closeTabs").addEventListener("click", () => {
//     chrome.runtime.sendMessage({ type: "CLOSE_TABS" });
// });


// import { groupTabsByDomain, summarizeGroupsAI } from "../utils/tabs.js";

// document.addEventListener("DOMContentLoaded", async () => {
//     const container = document.getElementById("tabContainer");
//     const loader = document.getElementById("loader");

//     // Show loader
//     loader.style.display = "block";

//     // Get all tabs from the current window
//     const tabs = await chrome.tabs.query({ currentWindow: true });

//     // Group tabs by domain
//     const groups = groupTabsByDomain(tabs);

//     // Summarize each group using local AI
//     const summarizedGroups = await summarizeGroupsAI(groups);

//     // Hide loader
//     loader.style.display = "none";

//     // Render summarized tabs and AI suggestions
//     container.innerHTML = ""; // clear previous content
//     for (const domain in summarizedGroups) {
//         const groupDiv = document.createElement("div");
//         groupDiv.className = "tab-group";

//         const domainTitle = document.createElement("h3");
//         domainTitle.textContent = domain;
//         groupDiv.appendChild(domainTitle);

//         summarizedGroups[domain].forEach(tab => {
//             const tabDiv = document.createElement("div");
//             tabDiv.className = "tab-item";

//             const title = document.createElement("p");
//             title.textContent = tab.title;

//             const summary = document.createElement("p");
//             summary.className = "summary";
//             summary.textContent = tab.summary || "No summary available";

//             tabDiv.appendChild(title);
//             tabDiv.appendChild(summary);

//             // Optional: AI suggestion per tab
//             if (tab.suggestion) {
//                 const suggestion = document.createElement("p");
//                 suggestion.className = "suggestion";
//                 suggestion.style.color = "#d9534f"; // red for suggestions
//                 suggestion.textContent = `💡 Suggestion: ${tab.suggestion}`;
//                 tabDiv.appendChild(suggestion);
//             }

//             groupDiv.appendChild(tabDiv);
//         });

//         container.appendChild(groupDiv);
//     }
// });

// function formatMinutes(ms) {
//     return (ms / 60000).toFixed(1);
// }

// function getDomain(url) {
//     try {
//         return new URL(url).hostname;
//     } catch (e) {
//         return "unknown";
//     }
// }

// function renderTable(tabStats) {
//     const tbody = document.getElementById("tabBody");
//     tbody.innerHTML = "";

//     Object.values(tabStats)
//         .sort((a, b) => b.totalTime - a.totalTime)
//         .forEach(tab => {
//             const tr = document.createElement("tr");
//             tr.innerHTML = `
//                 <td>${tab.title.slice(0, 30)}</td>
//                 <td>${getDomain(tab.url)}</td>
//                 <td>${formatMinutes(tab.totalTime)}</td>
//                 <td>${tab.switchCount}</td>
//             `;
//             tbody.appendChild(tr);
//         });
// }

// // Buttons
// document.getElementById("groupTabs").addEventListener("click", () => {
//     chrome.runtime.sendMessage({ type: "GROUP_TABS" });
// });
// document.getElementById("ungroupTabs")?.addEventListener("click", () => {
//     chrome.runtime.sendMessage({ type: "UNGROUP_TABS" });
// });
// document.getElementById("closeTabs")?.addEventListener("click", () => {
//     chrome.runtime.sendMessage({ type: "CLOSE_TABS" });
// });

// // Ping background to check status
// chrome.runtime.sendMessage({ type: "PING" }, response => {
//     if (chrome.runtime.lastError) {
//         console.error("Background not reachable:", chrome.runtime.lastError);
//     } else {
//         console.log("Background is alive:", response);
//     }
// });

// // Fetch tab stats and render table
// chrome.runtime.sendMessage({ type: "GET_TAB_STATS" }, (response) => {
//     console.log("Received tab stats:", response);
//     if (response?.tabStats) renderTable(response.tabStats);
// });


import { groupTabsByDomain, summarizeGroupsAI } from "../utils/tabs.js";

document.addEventListener("DOMContentLoaded", async () => {
    const container = document.getElementById("tabContainer");
    const loader = document.getElementById("loader");

    loader.style.display = "block";
    container.innerHTML = "";

    // Step 1: Fetch tab stats and AI suggestions from background
    chrome.runtime.sendMessage({ type: "GET_TAB_STATS" }, async (response) => {
        loader.style.display = "none";

        const { tabStats, aiSuggestions } = response || {};

        // 🧠 If we already have AI summaries/suggestions from background
        if (tabStats && aiSuggestions) {
            Object.values(tabStats).forEach((tab) => {
                const div = document.createElement("div");
                div.className = "tab-item";

                const title = document.createElement("p");
                title.textContent = tab.title;

                const summary = document.createElement("p");
                summary.className = "summary";
                summary.textContent =
                    aiSuggestions?.[tab.title] || "No summary available";

                div.appendChild(title);
                div.appendChild(summary);
                container.appendChild(div);
            });
        }

        // Step 2: Also run grouping + GPT4All local summaries for enhanced context
        loader.style.display = "block";

        const tabs = await chrome.tabs.query({ currentWindow: true });
        const groups = groupTabsByDomain(tabs);
        const summarizedGroups = await summarizeGroupsAI(groups);

        loader.style.display = "none";

        for (const domain in summarizedGroups) {
            const groupDiv = document.createElement("div");
            groupDiv.className = "tab-group";

            const domainTitle = document.createElement("h3");
            domainTitle.textContent = domain;
            groupDiv.appendChild(domainTitle);

            summarizedGroups[domain].forEach((tab) => {
                const tabDiv = document.createElement("div");
                tabDiv.className = "tab-item";

                const title = document.createElement("p");
                title.textContent = tab.title;

                const summary = document.createElement("p");
                summary.className = "summary";
                summary.textContent = tab.summary || "No summary available";

                tabDiv.appendChild(title);
                tabDiv.appendChild(summary);

                if (tab.suggestion) {
                    const suggestion = document.createElement("p");
                    suggestion.className = "suggestion";
                    suggestion.style.color = "#d9534f";
                    suggestion.textContent = `💡 Suggestion: ${tab.suggestion}`;
                    tabDiv.appendChild(suggestion);
                }

                groupDiv.appendChild(tabDiv);
            });

            container.appendChild(groupDiv);
        }
    });
});

// -------------------- Utility Functions --------------------
function formatMinutes(ms) {
    return (ms / 60000).toFixed(1);
}

function getDomain(url) {
    try {
        return new URL(url).hostname;
    } catch (e) {
        return "unknown";
    }
}

function renderTable(tabStats) {
    const tbody = document.getElementById("tabBody");
    tbody.innerHTML = "";

    Object.values(tabStats)
        .sort((a, b) => b.totalTime - a.totalTime)
        .forEach((tab) => {
            const tr = document.createElement("tr");
            tr.innerHTML = `
                <td>${tab.title.slice(0, 30)}</td>
                <td>${getDomain(tab.url)}</td>
                <td>${formatMinutes(tab.totalTime)}</td>
                <td>${tab.switchCount}</td>
            `;
            tbody.appendChild(tr);
        });
}

// -------------------- Buttons --------------------
document.getElementById("groupTabs").addEventListener("click", () => {
    chrome.runtime.sendMessage({ type: "GROUP_TABS" });
});

document.getElementById("ungroupTabs")?.addEventListener("click", () => {
    chrome.runtime.sendMessage({ type: "UNGROUP_TABS" });
});

document.getElementById("closeTabs")?.addEventListener("click", () => {
    chrome.runtime.sendMessage({ type: "CLOSE_TABS" });
});

document.getElementById("analizeWork")?.addEventListener("click", () => {
    chrome.runtime.sendMessage({ type: "analyze_page" });
});

// -------------------- Background Ping --------------------
chrome.runtime.sendMessage({ type: "PING" }, (response) => {
    if (chrome.runtime.lastError) {
        console.error("Background not reachable:", chrome.runtime.lastError);
    } else {
        console.log("Background is alive:", response);
    }
});

// -------------------- Stats Table Render --------------------
chrome.runtime.sendMessage({ type: "GET_TAB_STATS" }, (response) => {
    console.log("Received tab stats:", response);
    if (response?.tabStats) renderTable(response.tabStats);
});