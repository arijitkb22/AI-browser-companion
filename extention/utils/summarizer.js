async function summarizeText(text) {
    // Placeholder: replace with OpenAI API or local AI summarizer
    return text.length > 100 ? text.slice(0, 100) + "..." : text;
}

async function summarizeTabs(tabs) {
    const summaries = [];
    for (const tab of tabs) {
        const summary = await summarizeText(tab.title + " " + tab.url);
        summaries.push({...tab, summary});
    }
    return summaries;
}
