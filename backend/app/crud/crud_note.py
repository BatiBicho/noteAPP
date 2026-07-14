from typing import List, Optional
from sqlalchemy.orm import Session
from app.models.note import Note
from app.schemas.note import NoteCreate, NoteUpdate

def get_note_by_id(db: Session, note_id: int, owner_id: int) -> Optional[Note]:
    return db.query(Note).filter(Note.id == note_id, Note.owner_id == owner_id).first()

def get_notes_by_owner(db: Session, owner_id: int, skip: int = 0, limit: int = 100) -> List[Note]:
    return (
        db.query(Note)
        .filter(Note.owner_id == owner_id)
        .order_by(Note.updated_at.desc())
        .offset(skip)
        .limit(limit)
        .all()
    )

def create_note(db: Session, note_in: NoteCreate, owner_id: int) -> Note:
    db_note = Note(
        title=note_in.title,
        content=note_in.content,
        owner_id=owner_id,
    )
    db.add(db_note)
    db.commit()
    db.refresh(db_note)
    return db_note

def update_note(db: Session, db_note: Note, note_in: NoteUpdate) -> Note:
    update_data = note_in.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(db_note, field, value)
    db.commit()
    db.refresh(db_note)
    return db_note

def delete_note(db: Session, db_note: Note) -> Note:
    db.delete(db_note)
    db.commit()
    return db_note
