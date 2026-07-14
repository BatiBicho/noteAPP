import React, { useState, useEffect, useRef } from 'react';
import { ArrowLeft, Loader2 } from 'lucide-react';

export const NoteEditor = ({ note, onSave, onBack }) => {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [syncStatus, setSyncStatus] = useState('saved'); // 'saved', 'saving', 'error'
  const debounceTimer = useRef(null);
  const textareaRef = useRef(null);

  useEffect(() => {
    if (note) {
      setTitle(note.title || '');
      setContent(note.content || '');
      setSyncStatus('saved');
    }
  }, [note]);

  useEffect(() => {
    return () => {
      if (debounceTimer.current) clearTimeout(debounceTimer.current);
    };
  }, []);

  useEffect(() => {
    const adjustTextareaHeight = () => {
      const textarea = textareaRef.current;
      if (!textarea) return;

      textarea.style.height = 'auto';
      const viewportHeight = window.innerHeight;
      const maxHeight = Math.max(240, viewportHeight - 240);
      textarea.style.height = `${Math.min(textarea.scrollHeight, maxHeight)}px`;
    };

    const frame = window.requestAnimationFrame(adjustTextareaHeight);
    window.addEventListener('resize', adjustTextareaHeight);

    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener('resize', adjustTextareaHeight);
    };
  }, [content, note]);

  const handleFieldChange = (newTitle, newContent) => {
    setTitle(newTitle);
    setContent(newContent);
    setSyncStatus('saving');

    if (debounceTimer.current) clearTimeout(debounceTimer.current);

    debounceTimer.current = setTimeout(async () => {
      try {
        await onSave(note.id, newTitle, newContent);
        setSyncStatus('saved');
      } catch (err) {
        setSyncStatus('error');
        console.error('Error auto-saving:', err);
      }
    }, 800);
  };

  if (!note) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8 bg-zinc-900/10 text-zinc-500">
        <p className="text-lg">Selecciona una nota para comenzar a editar o crea una nueva.</p>
      </div>
    );
  }

  return (
    <div className="flex-1 flex min-h-0 flex-col h-full bg-zinc-900/20 overflow-hidden relative">
      {/* Editor Header */}
      <div className="p-4 border-b border-zinc-800 flex items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          {/* Back button on mobile */}
          <button
            onClick={onBack}
            className="p-2 text-zinc-400 hover:text-white hover:bg-zinc-800 rounded-xl md:hidden block transition-colors cursor-pointer"
            title="Volver"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>

          {/* Save Status Indicators */}
          <div className="flex items-center gap-2 text-xs font-semibold px-3 py-1.5 rounded-full bg-zinc-900 border border-zinc-800">
            {syncStatus === 'saving' && (
              <>
                <Loader2 className="w-3.5 h-3.5 text-teal-400 animate-spin" />
                <span className="text-zinc-400">Guardando...</span>
              </>
            )}
            {syncStatus === 'saved' && (
              <>
                <span className="w-2 h-2 rounded-full bg-teal-400 shadow-[0_0_8px_rgba(45,212,191,0.5)]"></span>
                <span className="text-zinc-300">Guardado en la nube</span>
              </>
            )}
            {syncStatus === 'error' && (
              <>
                <span className="w-2 h-2 rounded-full bg-rose-500"></span>
                <span className="text-rose-400">Error al guardar</span>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Editor Inputs */}
      <div className="flex-1 flex min-h-0 flex-col p-4 sm:p-6 pt-3 space-y-3 overflow-hidden">
        <input
          type="text"
          value={title}
          onChange={(e) => handleFieldChange(e.target.value, content)}
          placeholder="Título sin nombre"
          className="w-full flex-shrink-0 text-3xl font-bold text-white bg-transparent outline-none border-none placeholder-zinc-700"
        />

        <textarea
          ref={textareaRef}
          value={content}
          onChange={(e) => handleFieldChange(title, e.target.value)}
          placeholder="Comienza a escribir tu nota aquí (sin límites)..."
          className="w-full min-h-[12rem] text-zinc-300 bg-transparent outline-none border-none resize-none placeholder-zinc-700 leading-relaxed text-base overflow-y-auto"
          style={{ height: 'auto' }}
        />
      </div>
    </div>
  );
};
