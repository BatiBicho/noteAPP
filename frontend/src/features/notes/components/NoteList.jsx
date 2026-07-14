import React, { useState } from 'react';
import { NoteCard } from './NoteCard';
import { Plus, Search, Notebook } from 'lucide-react';

export const NoteList = ({ notes, selectedNote, onSelectNote, onCreateNote, onDeleteNote }) => {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredNotes = notes.filter(
    (note) =>
      (note.title && note.title.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (note.content && note.content.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <div className="flex flex-col h-full bg-zinc-950 border-r border-zinc-800 md:w-80 w-full overflow-hidden flex-shrink-0">
      {/* Header and Add Action */}
      <div className="p-4 border-b border-zinc-800 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-white">
            <Notebook className="w-5 h-5 text-teal-400" />
            <h2 className="font-bold text-xl">Mis Notas</h2>
          </div>
          <button
            onClick={onCreateNote}
            className="p-2 bg-teal-500 hover:bg-teal-400 text-zinc-950 rounded-xl hover:shadow-lg hover:shadow-teal-500/10 active:scale-95 transition-all duration-300 flex items-center justify-center cursor-pointer"
            title="Nueva Nota"
          >
            <Plus className="w-5 h-5" />
          </button>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500 w-4 h-4" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar nota..."
            className="w-full pl-9 pr-4 py-2 bg-zinc-900 border border-zinc-800 text-white rounded-xl focus:border-teal-500 focus:ring-0 outline-none text-sm placeholder-zinc-500"
          />
        </div>
      </div>

      {/* List */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {filteredNotes.length > 0 ? (
          filteredNotes.map((note) => (
            <NoteCard
              key={note.id}
              note={note}
              isActive={selectedNote && selectedNote.id === note.id}
              onSelect={onSelectNote}
              onDelete={onDeleteNote}
            />
          ))
        ) : (
          <div className="text-center py-12">
            <p className="text-zinc-500 text-sm">
              {searchQuery ? 'No se encontraron notas' : 'Aún no tienes notas'}
            </p>
            {!searchQuery && (
              <button
                onClick={onCreateNote}
                className="mt-3 text-teal-400 hover:text-teal-300 font-medium text-sm transition-colors cursor-pointer"
              >
                Crea tu primera nota
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
