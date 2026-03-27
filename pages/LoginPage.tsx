import React, { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { supabase } from '../lib/supabase';

const LoginPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();
  const location = useLocation();

  const from = location.state?.from?.pathname || '/';
  const [mfaData, setMfaData] = useState<{ factorId: string; challengeId: string } | null>(null);
  const [mfaCode, setMfaCode] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setError(error.message);
      setLoading(false);
      return;
    }

    // Check if MFA is required
    const { data: factors, error: factorsError } = await supabase.auth.mfa.listFactors();
    if (factorsError) {
      setError(factorsError.message);
      setLoading(false);
      return;
    }

    const totpFactor = factors.all.find(f => f.factor_type === 'totp' && f.status === 'verified');
    
    if (totpFactor) {
      const challenge = await supabase.auth.mfa.challenge({ factorId: totpFactor.id });
      if (challenge.error) {
        setError(challenge.error.message);
      } else {
        setMfaData({ factorId: totpFactor.id, challengeId: challenge.data.id });
      }
      setLoading(false);
    } else {
      navigate(from, { replace: true });
    }
  };

  const handleMfaVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!mfaData) return;
    setLoading(true);
    setError(null);

    const { error } = await supabase.auth.mfa.verify({
      factorId: mfaData.factorId,
      challengeId: mfaData.challengeId,
      code: mfaCode,
    });

    if (error) {
      setError(error.message);
      setLoading(false);
    } else {
      navigate(from, { replace: true });
    }
  };

  const handleAnonymousLogin = async () => {
    setLoading(true);
    setError(null);
    const { error } = await supabase.auth.signInAnonymously();
    if (error) {
      setError(error.message);
    } else {
      navigate(from, { replace: true });
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background-light dark:bg-background-dark p-4">
      <div className="max-w-md w-full glass-morphic glass-card p-8 animate-in fade-in zoom-in duration-300">
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center size-16 rounded-2xl bg-primary/10 dark:bg-primary-dark/10 mb-4 ring-1 ring-primary/20 dark:ring-primary-dark/20">
            <span className="material-symbols-outlined text-4xl text-primary dark:text-primary-dark">radar</span>
          </div>
          <h1 className="text-3xl font-black text-[#111418] dark:text-white tracking-tight">The Radar</h1>
          <p className="text-[#617589] dark:text-[#a9bad3] mt-2 font-medium">Accede para gestionar tus leads inmobiliarios</p>
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-lg bg-danger/10 border border-danger/20 text-danger text-sm font-bold flex items-center gap-2">
            <span className="material-symbols-outlined text-lg">error</span>
            {error}
          </div>
        )}

        {!mfaData ? (
          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label className="block text-sm font-bold text-[#111418] dark:text-[#c6c6cd] mb-2">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full h-12 rounded-xl border border-gray-200 dark:border-white/10 bg-white/50 dark:bg-black/20 px-4 text-[#111418] dark:text-white focus:ring-2 focus:ring-primary dark:focus:ring-primary-dark focus:border-transparent outline-none transition-all"
                placeholder="tu@email.com"
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-[#111418] dark:text-[#c6c6cd] mb-2">Contraseña</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full h-12 rounded-xl border border-gray-200 dark:border-white/10 bg-white/50 dark:bg-black/20 px-4 text-[#111418] dark:text-white focus:ring-2 focus:ring-primary dark:focus:ring-primary-dark focus:border-transparent outline-none transition-all"
                placeholder="••••••••"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full h-12 bg-primary dark:bg-gradient-to-br dark:from-primary-dark dark:to-primary-container text-white rounded-xl font-bold shadow-lg shadow-primary/20 hover:brightness-110 active:scale-[0.98] transition-all disabled:opacity-50 disabled:scale-100 flex items-center justify-center gap-2"
            >
              {loading ? (
                <span className="material-symbols-outlined animate-spin">sync</span>
              ) : (
                'Iniciar Sesión'
              )}
            </button>

            <div className="relative py-4">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-200 dark:border-white/10"></div>
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-[#f0f2f5] dark:bg-[#1a1c1e] px-2 text-[#617589] dark:text-[#a9bad3] font-bold">O</span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleAnonymousLogin}
              disabled={loading}
              className="w-full h-12 bg-white/50 dark:bg-white/5 border border-gray-200 dark:border-white/10 text-[#111418] dark:text-white rounded-xl font-bold hover:bg-gray-50 dark:hover:bg-white/10 transition-all flex items-center justify-center gap-2"
            >
              <span className="material-symbols-outlined text-[20px]">person_pin</span>
              Explorar como invitado
            </button>
          </form>
        ) : (
          <form onSubmit={handleMfaVerify} className="space-y-6">
            <div className="text-center">
              <span className="material-symbols-outlined text-4xl text-primary mb-2">lock_person</span>
              <h2 className="text-xl font-bold dark:text-white">Verificación de Dos Pasos</h2>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Introduce el código de tu app de autenticación</p>
            </div>
            
            <input
              type="text"
              maxLength={6}
              value={mfaCode}
              onChange={(e) => setMfaCode(e.target.value)}
              required
              autoFocus
              className="w-full h-14 rounded-xl border border-gray-200 dark:border-white/10 bg-white/50 dark:bg-black/20 px-4 text-[#111418] dark:text-white text-center text-2xl tracking-[0.5em] font-mono focus:ring-2 focus:ring-primary outline-none"
              placeholder="000000"
            />

            <div className="flex flex-col gap-3">
              <button
                type="submit"
                disabled={loading || mfaCode.length !== 6}
                className="w-full h-12 bg-primary text-white rounded-xl font-bold shadow-lg hover:brightness-110 transition-all disabled:opacity-50"
              >
                {loading ? <span className="material-symbols-outlined animate-spin">sync</span> : 'Verificar Código'}
              </button>
              <button
                type="button"
                onClick={() => setMfaData(null)}
                className="text-sm text-gray-500 hover:underline"
              >
                Volver al login
              </button>
            </div>
          </form>
        )}

        <p className="text-center mt-8 text-sm text-[#617589] dark:text-[#a9bad3] font-medium">
          ¿No tienes cuenta?{' '}
          <Link to="/signup" className="text-primary dark:text-primary-dark font-black hover:underline">
            Regístrate ahora
          </Link>
        </p>
      </div>
    </div>
  );
};

export default LoginPage;
