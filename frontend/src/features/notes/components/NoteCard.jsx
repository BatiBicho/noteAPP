import React from 'react';
import { Trash2, Calendar } from 'lucide-react';

export const NoteCard = ({ note, onSelect, onDelete, isActive }) => {
  const formatDate = (dateStr) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('es-ES', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const handleDelete = (e) => {
    e.stopPropagation();
    if (confirm('¿Estás seguro de que deseas eliminar esta nota?')) {
      onDelete(note.id);
    }
  };

  return (
    <div
      onClick={() => onSelect(note)}
      className={`p-5 rounded-xl border transition-all duration-300 cursor-pointer relative group flex flex-col justify-between h-40 ${
        isActive
          ? 'bg-teal-500/10 border-teal-500/50 shadow-md shadow-teal-500/5'
          : 'bg-zinc-900/40 border-zinc-800 hover:border-zinc-700 hover:bg-zinc-900/60'
      }`}
    >
      <div className="overflow-hidden">
        <div className="flex justify-between items-start gap-4 mb-2">
          <h3 className={`font-semibold text-lg truncate ${isActive ? 'text-teal-300' : 'text-white'}`}>
            {note.title || 'Sin Título'}
          </h3>
          <button
            onClick={handleDelete}
            className="text-zinc-500 hover:text-rose-400 p-1 rounded-lg hover:bg-zinc-800 opacity-0 group-hover:opacity-100 focus:opacity-100 transition-all duration-300"
            title="Eliminar Nota"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
        <p className="text-zinc-400 text-sm line-clamp-3 whitespace-pre-wrap">
          {note.content || <span className="italic text-zinc-600">Nota vacía</span>}
        </p>
      </div>

      <div className="flex items-center gap-1.5 text-xs text-zinc-500 mt-2 font-medium">
        <Calendar className="w-3.5 h-3.5" />
        <span>{formatDate(note.updated_at || note.created_at)}</span>
      </div>
    </div>
  );
};
