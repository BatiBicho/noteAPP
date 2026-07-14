from typing import Any, List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.api import deps
from app.core.database import get_db
from app.crud import crud_note
from app.models.user import User as UserModel
from app.schemas.note import Note, NoteCreate, NoteUpdate

router = APIRouter()

@router.get("/", response_model=List[Note])
def read_notes(
    db: Session = Depends(get_db),
    skip: int = 0,
    limit: int = 100,
    current_user: UserModel = Depends(deps.get_current_user),
) -> Any:
    notes = crud_note.get_notes_by_owner(db, owner_id=current_user.id, skip=skip, limit=limit)
    return notes

@router.post("/", response_model=Note, status_code=status.HTTP_201_CREATED)
def create_note(
    *,
    db: Session = Depends(get_db),
    note_in: NoteCreate,
    current_user: UserModel = Depends(deps.get_current_user),
) -> Any:
    note = crud_note.create_note(db, note_in=note_in, owner_id=current_user.id)
    return note

@router.get("/{id}", response_model=Note)
def read_note(
    *,
    db: Session = Depends(get_db),
    id: int,
    current_user: UserModel = Depends(deps.get_current_user),
) -> Any:
    note = crud_note.get_note_by_id(db, note_id=id, owner_id=current_user.id)
    if not note:
        raise HTTPException(status_code=404, detail="Note not found")
    return note

@router.put("/{id}", response_model=Note)
def update_note(
    *,
    db: Session = Depends(get_db),
    id: int,
    note_in: NoteUpdate,
    current_user: UserModel = Depends(deps.get_current_user),
) -> Any:
    note = crud_note.get_note_by_id(db, note_id=id, owner_id=current_user.id)
    if not note:
        raise HTTPException(status_code=404, detail="Note not found")
    note = crud_note.update_note(db, db_note=note, note_in=note_in)
    return note

@router.delete("/{id}", response_model=Note)
def delete_note(
    *,
    db: Session = Depends(get_db),
    id: int,
    current_user: UserModel = Depends(deps.get_current_user),
) -> Any:
    note = crud_note.get_note_by_id(db, note_id=id, owner_id=current_user.id)
    if not note:
        raise HTTPException(status_code=404, detail="Note not found")
    note = crud_note.delete_note(db, db_note=note)
    return note
