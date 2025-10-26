from sqlmodel import Session, select
from .models import Item

def create_item(db: Session, title: str, content: str):
    item = Item(title=title, content=content)
    db.add(item)
    db.commit()
    db.refresh(item)
    return item

def get_items(db: Session):
    return db.exec(select(Item)).all()
