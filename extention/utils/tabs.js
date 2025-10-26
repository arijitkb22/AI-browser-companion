// Group tabs by domain
export function groupTabsByDomain(tabs) {
    const groups = {};
    tabs.forEach(tab => {
        try {
            const domain = new URL(tab.url).hostname;
            if (!groups[domain]) groups[domain] = [];
            groups[domain].push(tab);
        } catch (e) {
            console.error("Invalid URL:", tab.url);
        }
    });
    console.log("Grouped tabs by domain:", groups);
    return groups;
}

// Summarize a single group using local AI backend
// export async function summarizeTabsAI(tabs, domain) {
//     const tabTitles = tabs.map(tab => tab.title || tab.url);
//     console.log("Sending tabs to AI summarizer:", tabTitles);

//     try {
//         const response = await fetch("http://127.0.0.1:8000/summarize", {
//             method: "POST",
//             headers: { "Content-Type": "application/json" },
//             body: JSON.stringify({ domain:domain, tabs: tabTitles }),
//         });

//         const data = await response.json();
//         console.log("AI summarization response:", data);

//         // Attach AI summary to each tab (optional: split summary per tab)
//         return tabs.map(tab => ({ ...tab, summary: data.summary }));
//     } catch (err) {
//         console.error("Error summarizing tabs:", err);
//         // fallback to placeholder summarization
//         return tabs.map(tab => {
//             const summary = tab.title.length > 50 ? tab.title.slice(0, 50) + "..." : tab.title;
//             return { ...tab, summary };
//         });
//     }
// }

export async function summarizeTabsAI(tabStats) {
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


export async function summarizeGroupsAI(tabStats) {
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

// export async function summarizeGroupsAI(groups) {
//   const summaries = {};
//   console.log("Starting summarization for groups:", groups);
//   for (const [domain, tabs] of Object.entries(groups)) {
//     const tabTexts = tabs.map(t => t.title).join("\n");

//     try {
//       const response = await fetch("http://127.0.0.1:8000/summarize", {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({
//           domain,
//           tabs: tabs.map(t => t.title)
//         }),
//       });

//       const data = await response.json();
//       console.log("AI response for domain", domain, data.summary);

//       summaries[domain] = tabs.map((tab, i) => ({
//         ...tab,
//         summary: data.summary || "Model not loaded",
//         suggestion: generateSuggestion(tab.title)
//       }));

//     } catch (err) {
//       console.error("AI summarization failed:", err);
//       summaries[domain] = tabs.map(tab => ({
//         ...tab,
//         summary: "Model not loaded",
//         suggestion: generateSuggestion(tab.title)
//       }));
//     }
//   }
//   console.log("Final summaries:", summaries);
//   return summaries;
// }
// ...existing code...


// Analyze activity for suggestions
export function analyzeActivity(tabs) {
    const suggestions = [];
    const totalTime = tabs.reduce((sum, t) => sum + (t.activeTime || 0), 0);
    const totalSwitches = tabs.reduce((sum, t) => sum + (t.switchCount || 0), 0);

    if (totalTime > 30 * 60 * 1000) suggestions.push("Consider taking a short break");
    if (totalSwitches > 5) suggestions.push("High context switching, focus on fewer tabs");
    tabs.forEach(tab => {
        if (tab.title.toLowerCase().includes("pull request") && tab.activeTime < 5*60*1000)
            suggestions.push("Return to your PR review");
    });
    return suggestions;
}

function generateSuggestion(title) {
  const lower = title.toLowerCase();

  if (lower.includes("pull request") || lower.includes("pr"))
    return "You were reviewing a PR — check if you’ve added your comments.";
  if (lower.includes("slack"))
    return "You seem to be checking Slack often — consider muting for focus.";
  if (lower.includes("google docs"))
    return "Looks like you were editing a document — maybe finalize it?";
  if (lower.includes("github"))
    return "You were browsing code — maybe wrap up your review?";
  if (lower.includes("youtube"))
    return "You might be watching videos — take a short break instead 😄";

  return "Stay focused — you’re doing great!";
}