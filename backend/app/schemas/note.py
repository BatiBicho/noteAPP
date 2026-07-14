from datetime import datetime
from typing import Optional
from pydantic import BaseModel, ConfigDict

# Shared properties
class NoteBase(BaseModel):
    title: Optional[str] = None
    content: str

# Properties to receive on note creation
class NoteCreate(NoteBase):
    pass

# Properties to receive on note update
class NoteUpdate(BaseModel):
    title: Optional[str] = None
    content: Optional[str] = None

# Properties shared by models stored in DB
class NoteInDBBase(NoteBase):
    id: int
    owner_id: int
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)

# Properties to return to client
class Note(NoteInDBBase):
    pass
