import React, { useState } from 'react';
import { useAuth } from '../authContext';
import { Link } from 'react-router-dom';
import { LogIn, Mail, Lock, Loader2 } from 'lucide-react';

export const LoginForm = () => {
  const { login, error } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [localError, setLocalError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLocalError('');
    if (!email || !password) {
      setLocalError('Por favor completa todos los campos.');
      return;
    }
    setSubmitting(true);
    try {
      await login(email, password);
    } catch (err) {
      setLocalError(err.message || 'Error al iniciar sesión');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="w-full max-w-md p-8 bg-zinc-900/60 backdrop-blur-xl border border-zinc-800 rounded-2xl shadow-2xl relative overflow-hidden group">
      {/* Decorative Glow */}
      <div className="absolute -top-40 -right-40 w-80 h-80 bg-teal-500/10 rounded-full blur-3xl group-hover:bg-teal-500/15 transition-all duration-700"></div>
      
      <div className="text-center mb-8 relative">
        <h2 className="text-3xl font-extrabold tracking-tight text-white mb-2">
          Bienvenido a <span className="bg-gradient-to-r from-teal-400 to-cyan-400 bg-clip-text text-transparent">NoteFlow</span>
        </h2>
        <p className="text-sm text-zinc-400">Accede a tus notas desde cualquier dispositivo</p>
      </div>

      {(localError || error) && (
        <div className="p-3 mb-6 text-sm text-rose-400 bg-rose-500/10 border border-rose-500/20 rounded-lg animate-pulse">
          {localError || error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="space-y-1">
          <label className="text-xs font-semibold text-zinc-300 uppercase tracking-wider block">
            Correo Electrónico
          </label>
          <div className="relative">
            <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500 w-5 h-5" />
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nombre@correo.com"
              className="w-full pl-11 pr-4 py-3 bg-zinc-950/60 border border-zinc-800 text-white rounded-xl focus:border-teal-400 focus:ring-1 focus:ring-teal-400 outline-none transition-all duration-300 placeholder-zinc-600 text-sm"
              required
            />
          </div>
        </div>

        <div className="space-y-1">
          <label className="text-xs font-semibold text-zinc-300 uppercase tracking-wider block">
            Contraseña
          </label>
          <div className="relative">
            <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500 w-5 h-5" />
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full pl-11 pr-4 py-3 bg-zinc-950/60 border border-zinc-800 text-white rounded-xl focus:border-teal-400 focus:ring-1 focus:ring-teal-400 outline-none transition-all duration-300 placeholder-zinc-600 text-sm"
              required
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full py-3 px-4 bg-gradient-to-r from-teal-500 to-cyan-500 hover:from-teal-400 hover:to-cyan-400 text-zinc-950 font-bold rounded-xl flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-teal-500/10 hover:shadow-teal-500/25 active:scale-[0.98] transition-all duration-300 disabled:opacity-50 disabled:pointer-events-none"
        >
          {submitting ? (
            <Loader2 className="w-5 h-5 animate-spin" />
          ) : (
            <>
              <LogIn className="w-5 h-5" />
              <span>Iniciar Sesión</span>
            </>
          )}
        </button>
      </form>

      <div className="mt-8 text-center text-sm text-zinc-500">
        ¿No tienes una cuenta?{' '}
        <Link to="/register" className="text-teal-400 hover:text-teal-300 font-medium transition-colors">
          Regístrate
        </Link>
      </div>
    </div>
  );
};
