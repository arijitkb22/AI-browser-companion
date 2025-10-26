import asyncio

async def summarize_text(text: str, max_sentences: int = 2) -> str:
    sentences = text.split(". ")
    summary = ". ".join(sentences[:max_sentences])
    if not summary.endswith("."):
        summary += "."
    await asyncio.sleep(0)  # simulate async operation
    return summary

async def summarize_batch(texts: list[str]):
    tasks = [summarize_text(text) for text in texts]
    summaries = await asyncio.gather(*tasks)
    return summaries
