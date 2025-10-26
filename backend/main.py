# from fastapi import FastAPI, Request
# import asyncio
# from pydantic import BaseModel
# from fastapi.middleware.cors import CORSMiddleware
# from loguru import logger
# from gpt4all import GPT4All
# from typing import List
# import os
# import threading
# import time

# app = FastAPI(title="AI Browser Companion")

# # ------------------------
# # Allow your extension and localhost
# # ------------------------
# app.add_middleware(
#     CORSMiddleware,
#     allow_origins=["chrome-extension://*", "http://localhost", "http://127.0.0.1"],
#     allow_methods=["*"],
#     allow_headers=["*"],
# )

# # ------------------------
# # Model Configuration
# # ------------------------
# MODEL_PATH = "C:/Users/ariji/Desktop/cog-com/models/"
# MODEL_NAME = "orca-mini-3b-gguf2-q4_0.gguf"

# os.makedirs(MODEL_PATH, exist_ok=True)

# # Thread lock for model access
# model_lock = threading.Lock()

# # Load model ONCE at startup
# logger.info("🔄 Loading GPT4All model...")
# try:
#     local_model = GPT4All(MODEL_NAME, model_path=MODEL_PATH, allow_download=True, device='cpu')
#     logger.info("✅ Model loaded successfully!")
# except Exception as e:
#     logger.error("❌ Failed to load model: {}", e)
#     local_model = None


# # ------------------------
# # Helper Functions
# # ------------------------

# class TabGroup(BaseModel):
#     domain: str
#     tabs: List[str]


# def chunk_list(lst, size):
#     """Breaks tabs into manageable batches"""
#     for i in range(0, len(lst), size):
#         yield lst[i:i + size]


# def summarize_with_local_llm(prompt: str):
#     """
#     Use the pre-loaded model instance with thread safety
#     """
#     try:
#         if local_model is None:
#             logger.error("Model not loaded!")
#             return ""
        
#         # Acquire lock before using the model
#         with model_lock:
#             logger.info(f"🤖 Generating summary with local LLM...{prompt}")
#             response = local_model.generate(
#                 "what is AI?", 
#                 max_tokens=150,
#                 temp=0.7,
#                 top_k=40,
#                 top_p=0.9,
#                 repeat_penalty=1.1
#             )
#             # start = time.time()
#             # response = local_model.generate("what is AI", max_tokens=20)
#             # end = time.time()

#             # print(f"Response: {response}")
#             # print(f"Time taken: {end - start:.2f} seconds")
#             logger.info("📝 Model response: {}", response)
#             return response
#     except Exception as e:
#         logger.exception("⚠️ Model generation failed: {}", e)
#         return ""


# # ------------------------
# # Summarization Endpoint
# # ------------------------

# @app.post("/summarize")
# async def summarize_group(group: TabGroup, request: Request):
#     try:
#         raw = await request.json()
#         logger.info("Raw request body: {}", raw)
#     except Exception:
#         logger.warning("Failed to parse request JSON.")
#         raw = None

#     tabs = group.tabs or []
#     if not tabs:
#         logger.warning("No tabs provided for domain: {}", group.domain)
#         return {"domain": group.domain, "summary": ""}

#     logger.info("🧠 Starting summarization for domain: {}", group.domain)

#     batch_size = 5
#     all_summaries = []

#     for batch in chunk_list(tabs, batch_size):
#         content = "\n".join(batch)
#         prompt = f"Summarize these browser tabs concisely:\n{content}\nKeep it short and informative."

#         try:
#             summary = await asyncio.to_thread(summarize_with_local_llm, prompt)
#             logger.info(f"✅ Summarization successful for batch: {summary}.")   
#         except Exception as e:
#             logger.exception("❌ Summarization failed for batch: {}", e)
#             summary = ""

#         summary = str(summary) if not isinstance(summary, str) else summary
#         all_summaries.append(summary)
#     logger.info("✅ Summarization completed for domain: {}", all_summaries)
#     final_summary = "\n".join(all_summaries)
#     logger.info("✅ Final summary generated (truncated): {}", final_summary[:500])

#     return {"domain": group.domain, "summary": final_summary}


# class PageDetails(BaseModel):
#     url: str
#     title: str
#     meta_desc: str = ""
#     body_text: str = ""


# # ------------------------
# # API: Analyze Web Page
# # ------------------------
# @app.post("/analyze_page")
# async def analyze_page(details: PageDetails):
#     """
#     Analyze a webpage and return:
#     - A concise summary of what it's about
#     - Smart suggestions on what the user can do next
#     """

#     if not local_model:
#         return {"error": "Model not loaded"}

#     logger.info(f"🌐 Analyzing page: {details.url}")

#     # Build an intelligent prompt
#     prompt = f"""
# You are an intelligent AI web companion.
# Analyze the following webpage details and produce two sections:
# 1. Summary — explain what this page is about (2-3 sentences max).
# 2. Suggestions — give 2-3 helpful next steps for the user depending on the content type.

# Webpage Details:
# URL: {details.url}
# Title: {details.title}
# Meta Description: {details.meta_desc}
# Body Text:
# {details.body_text[:3000]}  # limit to avoid overload
# """

#     try:
#         result = await asyncio.to_thread(local_model.generate, prompt)
#     except Exception as e:
#         logger.exception("Model failed to analyze page: {}", e)
#         result = "Error during analysis."

#     logger.info(f"🧠 Analysis result (truncated): {result[:500]}")
#     return {"url": details.url, "analysis": result}






from fastapi import FastAPI, Request
from pydantic import BaseModel
from fastapi.middleware.cors import CORSMiddleware
from typing import List, Dict, Any
from loguru import logger
from gpt4all import GPT4All
import asyncio
import os

app = FastAPI(title="AI Browser Companion")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["chrome-extension://*", "http://localhost", "http://127.0.0.1"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# ------------------------
# Load GPT4All Model (CPU)
# ------------------------
MODEL_PATH = "./models"
MODEL_NAME = "orca-mini-3b-gguf2-q4_0.gguf"

os.makedirs(MODEL_PATH, exist_ok=True)

try:
    logger.info(f"🔍 Loading model: {MODEL_NAME}")
    model = GPT4All(model_name=MODEL_NAME, model_path=MODEL_PATH, allow_download=True)
    logger.info(f"✅ Model loaded successfully: {MODEL_NAME}")
except Exception as e:
    logger.exception(f"❌ Failed to load model: {e}")
    model = None


# ------------------------
# Schemas
# ------------------------
# class TabDetail(BaseModel):
#     id: int
#     title: str
#     url: str
#     description: str = ""
#     headings: str = ""
#     text: str = ""
#     totalTime: float = 0
#     switchCount: int = 0


class TabGroup(BaseModel):
    tabs: List[Any]
    tabStats: Dict[str, Any] = {}


# ------------------------
# Helper function
# ------------------------
# def build_prompt(tabs: List[any], tabStatus: Dict[str, Any] ) -> str:
#     """Builds a detailed prompt from tab details."""
#     logger.info("🧩 Building prompt from {} tabs...", tabs[0])
#     logger.info("Tab stats: {}", tabStatus)
#     sections = []
#     for tab in tabs:
#         time_spent = round(tab.totalTime / 60000, 2)
#         sections.append(
#             f"""
#                 Tab Title: {tab.title}
#                 URL: {tab.url}
#                 Time Spent: {time_spent} min
#                 Switch Count: {tab.switchCount}

#                 Meta Description: {tab.description}
#                 Headings: {tab.headings}
#                 Page Content: {tab.text[:800]}...
#             """
#         )

#         joined = "\n\n".join(sections)
#         prompt = f"""
#                 You are an AI assistant that helps users stay focused and productive.

#                 The following are web pages the user has visited. Each tab includes page details, time spent, and activity context.

#                 Analyze them and provide:
#                 1. A concise **summary** of what the user was doing overall.
#                 2. Smart **suggestions** for next steps or focus improvements (e.g., “You were reviewing PRs — finalize comments” or “You switched tabs too often — try focusing.”)

#                 Here is the data:
#                 {joined}

#                 Respond in this format:
#                 Summary: <short paragraph>
#                 Suggestions:
#                 - <suggestion 1>
#                 - <suggestion 2>
#                 """
#     logger.info(f"✅ Prompt built successfully: {prompt[:500]}...")
#     return prompt.strip()

def build_prompt(tabs: List[any], tabStatus: Dict[str, Any]) -> str:
    """Builds a compact, token-efficient prompt (<= 2048 tokens)."""
    logger.info("🧩 Building compact prompt from tabs (count: {})", len(tabs))
    logger.info("Tab stats: {}", tabStatus)

    sections = []
    total_tabs = len(tabs)

    for tab in tabs[:8]:  # limit to the most recent 8 tabs (you can adjust)
        if isinstance(tab, dict):
            title = tab.get("title", "Unknown")
            url = tab.get("url", "")
            total_time = tab.get("totalTime", 0)
            switch_count = tab.get("switchCount", 0)
            description = tab.get("description", "")
            headings = tab.get("headings", "")
            text = tab.get("text", "")
        else:
            title = getattr(tab, "title", "Unknown")
            url = getattr(tab, "url", "")
            total_time = getattr(tab, "totalTime", 0)
            switch_count = getattr(tab, "switchCount", 0)
            description = getattr(tab, "description", "")
            headings = getattr(tab, "headings", "")
            text = getattr(tab, "text", "")

        time_spent = round(total_time / 60000, 2)

        # Truncate text intelligently to fit context
        snippet = text[:300].replace("\n", " ").strip()

        sections.append(
            f"- {title} ({time_spent} min, {switch_count} switches): {description or headings or snippet}"
        )

    # Join and truncate entire section to stay within 2048-token context (~8000 chars)
    joined = "\n".join(sections)
    if len(joined) > 7500:
        joined = joined[:7500] + "..."

    prompt = f"""
You are an AI assistant that helps users stay focused and productive.

Here are the recent web pages the user visited ({total_tabs} total):

{joined}

Using this info:
1. Write a **1-paragraph summary** describing what the user was likely doing or researching.
2. Give 2–3 **actionable suggestions** to improve focus or next steps.

Respond ONLY in this format:

Summary: <concise paragraph>
Suggestions:
- <suggestion 1>
- <suggestion 2>
- <suggestion 3>
""".strip()

    if len(prompt) > 8000:
        logger.warning("⚠️ Prompt exceeds safe token limit (len={} chars)", len(prompt))
        prompt = prompt[:7900] + "..."

    logger.info(f"✅ Prompt built successfully (len={len(prompt)} chars)")
    return prompt


def summarize_with_local_llm(prompt: str) -> str:
    """Call GPT4All locally."""
    if not model:
        return "⚠️ Model not loaded"
    return model.generate(prompt, max_tokens=500)


# ------------------------
# Main Summarization Endpoint
# ------------------------
@app.post("/summarize")
async def summarize_group(request: Request):
    try:
        raw = await request.json()
        logger.info("📥 Received request: {}", raw)
        group = TabGroup(**raw)
    except Exception as e:
        logger.exception("❌ Failed to parse request JSON: {}", e)
        return {"summary": "Invalid input"}

    if not group.tabs:
        logger.warning("⚠️ No tabs provided.")
        return {"summary": ""}

    logger.info("🧠 Building prompt for {} tabs...", len(group.tabs))
    prompt = build_prompt(group.tabs, group.tabStats)

    logger.debug("Prompt preview:\n{}", prompt[:800])

    try:
        result = await asyncio.to_thread(summarize_with_local_llm, prompt)
        logger.info(f"✅ Model response received: {result[:500]}...")
    except Exception as e:
        logger.exception("❌ Model generation failed: {}", e)
        result = "Model error"

    return {"domain":"domain","summary": result}
