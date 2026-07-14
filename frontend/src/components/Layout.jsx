import React from 'react';
import { useAuth } from '../features/auth/authContext';
import { LogOut, User } from 'lucide-react';

export const Layout = ({ children }) => {
  const { user, logout } = useAuth();

  return (
    <div className="h-screen bg-zinc-950 flex flex-col text-zinc-300 overflow-hidden">
      {/* Navbar */}
      <header className="h-16 border-b border-zinc-800 bg-zinc-900/40 backdrop-blur-md px-6 flex items-center justify-between z-10 flex-shrink-0">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-teal-500 to-cyan-500 flex items-center justify-center text-zinc-950 font-black text-lg">
            N
          </div>
          <span className="font-bold text-white text-lg tracking-wide">NoteFlow</span>
          <span className="text-[10px] uppercase font-bold tracking-widest text-teal-400 bg-teal-400/10 px-2 py-0.5 rounded-full hidden sm:inline-block">
            Beta
          </span>
        </div>

        {user && (
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 text-sm text-zinc-400">
              <User className="w-4 h-4 text-zinc-500" />
              <span className="hidden sm:inline max-w-[150px] truncate">{user.email}</span>
            </div>
            <button
              onClick={logout}
              className="px-3.5 py-1.5 bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 hover:border-zinc-650 text-zinc-300 hover:text-white text-xs font-semibold rounded-xl flex items-center gap-2 transition-all duration-300 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Cerrar Sesión</span>
            </button>
          </div>
        )}
      </header>

      {/* Main Content Area */}
      <main className="flex-1 flex min-h-0 overflow-hidden">
        {children}
      </main>
    </div>
  );
};
