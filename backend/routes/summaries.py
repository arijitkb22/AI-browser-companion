from fastapi import APIRouter, Depends
from sqlmodel import Session
from backend.db import get_session
from backend.models import Summary

router = APIRouter(prefix="/summaries", tags=["summaries"])

# Temporary in-memory storage example
summaries_store = []

@router.get("/")
def get_summaries():
    return summaries_store

@router.post("/")
def create_summary(summary: Summary):
    summaries_store.append(summary)
    return summary
