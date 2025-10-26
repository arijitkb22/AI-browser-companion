// function extractPageContent() {
//   // Try to get main content (works for most sites)
//   const title = document.title;
//   const metaDesc = document.querySelector('meta[name="description"]')?.content || '';
//   const bodyText = document.body.innerText.slice(0, 4000); // Limit size for efficiency

//   return { title, metaDesc, bodyText };
// }

// chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
//   if (msg.action === "scrape_page") {
//     const content = extractPageContent();
//     sendResponse(content);
//   }
// });


// Extract page information safely
function getPageDetails() {
    console.log("Extracting page details");
  const title = document.title || "";
  const metaDesc = document.querySelector('meta[name="description"]')?.content || "";
  
  // Get body text (limit size)
  let bodyText = document.body?.innerText || "";
  bodyText = bodyText.replace(/\s+/g, ' ').trim().slice(0, 4000);

  return {
    title,
    meta_desc: metaDesc,
    body_text: bodyText,
    url: window.location.href
  };
}

// Send data to background script
chrome.runtime.sendMessage({
  action: "analyze_page",
  data: getPageDetails()
});
