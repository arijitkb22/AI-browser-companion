from fastapi import APIRouter, Depends
from sqlmodel import Session
from backend.db import get_session
from backend import crud
from backend.services import summarizer, utils, fetcher

router = APIRouter()

@router.post("/create")
def create_item(title: str, content: str, db: Session = Depends(get_session)):
    content_clean = utils.clean_text(content)
    return crud.create_item(db, title, content_clean)

@router.get("/")
def list_items(db: Session = Depends(get_session)):
    return crud.get_items(db)

@router.post("/summarize")
async def summarize_item(content: str):
    content_clean = utils.clean_text(content)
    summary = await summarizer.summarize_text(content_clean)
    return {"original": content_clean, "summary": summary}

@router.get("/full_workflow")
async def full_workflow(db: Session = Depends(get_session)):
    # 1. Fetch all sources
    items = await fetcher.fetch_all_sources()

    # 2. Clean texts
    items_clean = [utils.clean_text(text) for text in items]

    # 3. Summarize texts
    summaries = await summarizer.summarize_batch(items_clean)

    # 4. Save to database
    for text, summary in zip(items_clean, summaries):
        crud.create_item(db, title="Auto Item", content=summary)

    return {"items_fetched": len(items_clean), "summaries_saved": len(summaries)}
