import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { supabase } from '../lib/supabase';

const SignUpPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const navigate = useNavigate();

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const { error } = await supabase.auth.signUp({
      email,
      password,
    });

    if (error) {
      setError(error.message);
    } else {
      setSuccess(true);
      setTimeout(() => navigate('/login'), 3000);
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background-light dark:bg-background-dark p-4">
      <div className="max-w-md w-full glass-morphic glass-card p-8 animate-in fade-in zoom-in duration-300">
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center size-16 rounded-2xl bg-primary/10 dark:bg-primary-dark/10 mb-4 ring-1 ring-primary/20 dark:ring-primary-dark/20">
            <span className="material-symbols-outlined text-4xl text-primary dark:text-primary-dark">person_add</span>
          </div>
          <h1 className="text-3xl font-black text-[#111418] dark:text-white tracking-tight">Crea tu cuenta</h1>
          <p className="text-[#617589] dark:text-[#a9bad3] mt-2 font-medium">Empieza a descubrir leads increíbles</p>
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-lg bg-danger/10 border border-danger/20 text-danger text-sm font-bold flex items-center gap-2">
            <span className="material-symbols-outlined text-lg">error</span>
            {error}
          </div>
        )}

        {success ? (
          <div className="text-center py-10">
            <div className="size-20 bg-success/10 rounded-full flex items-center justify-center mx-auto mb-6">
              <span className="material-symbols-outlined text-5xl text-success animate-bounce">check_circle</span>
            </div>
            <h2 className="text-2xl font-black dark:text-white mb-2">¡Registro completado!</h2>
            <p className="text-[#617589] dark:text-[#a9bad3] font-medium">Revisa tu email para confirmar tu cuenta. Te redirigiremos al login en unos segundos...</p>
          </div>
        ) : (
          <>
            <form onSubmit={handleSignUp} className="space-y-5">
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
                  'Registrarse'
                )}
              </button>
            </form>

            <p className="text-center mt-8 text-sm text-[#617589] dark:text-[#a9bad3] font-medium">
              ¿Ya tienes cuenta?{' '}
              <Link to="/login" className="text-primary dark:text-primary-dark font-black hover:underline">
                Inicia Sesión
              </Link>
            </p>
          </>
        )}
      </div>
    </div>
  );
};

export default SignUpPage;
