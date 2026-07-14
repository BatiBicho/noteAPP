import React, { useState, useEffect } from 'react';
import { NoteList } from './NoteList';
import { NoteEditor } from './NoteEditor';
import { noteService } from '../noteService';
import { Loader2 } from 'lucide-react';

export const NotesDashboard = () => {
  const [notes, setNotes] = useState([]);
  const [selectedNote, setSelectedNote] = useState(null);
  const [loading, setLoading] = useState(true);
  const [mobileView, setMobileView] = useState('list'); // 'list' or 'editor'

  useEffect(() => {
    const fetchNotes = async () => {
      try {
        const data = await noteService.getNotes();
        setNotes(data);
        if (data.length > 0) {
          setSelectedNote(data[0]);
        }
      } catch (err) {
        console.error('Error fetching notes:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchNotes();
  }, []);

  const handleSelectNote = (note) => {
    setSelectedNote(note);
    setMobileView('editor');
  };

  const handleCreateNote = async () => {
    try {
      const newNote = await noteService.createNote('', '');
      setNotes((prevNotes) => [newNote, ...prevNotes]);
      setSelectedNote(newNote);
      setMobileView('editor');
    } catch (err) {
      console.error('Error creating note:', err);
    }
  };

  const handleDeleteNote = async (id) => {
    try {
      await noteService.deleteNote(id);
      setNotes((prevNotes) => prevNotes.filter((n) => n.id !== id));
      if (selectedNote && selectedNote.id === id) {
        setSelectedNote(null);
        setMobileView('list');
      }
    } catch (err) {
      console.error('Error deleting note:', err);
    }
  };

  const handleSaveNote = async (id, title, content) => {
    try {
      const updatedNote = await noteService.updateNote(id, title, content);

      // Update local notes state, putting the updated note at the top of the list
      setNotes((prevNotes) => {
        const filtered = prevNotes.filter((n) => n.id !== id);
        return [updatedNote, ...filtered];
      });
      setSelectedNote(updatedNote);
    } catch (err) {
      console.error('Error saving note:', err);
      throw err;
    }
  };

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center bg-zinc-950">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="w-8 h-8 text-teal-400 animate-spin" />
          <span className="text-zinc-500 text-sm">Cargando tus notas...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex h-full min-h-0 overflow-hidden">
      {/* List Panel */}
      <div className={`${mobileView === 'list' ? 'block' : 'hidden'} md:block h-full`}>
        <NoteList
          notes={notes}
          selectedNote={selectedNote}
          onSelectNote={handleSelectNote}
          onCreateNote={handleCreateNote}
          onDeleteNote={handleDeleteNote}
        />
      </div>

      {/* Editor Panel */}
      <div className={`${mobileView === 'editor' ? 'block' : 'hidden'} md:block flex-1 h-full min-h-0`}>
        <NoteEditor
          note={selectedNote}
          onSave={handleSaveNote}
          onBack={() => setMobileView('list')}
        />
      </div>
    </div>
  );
};
