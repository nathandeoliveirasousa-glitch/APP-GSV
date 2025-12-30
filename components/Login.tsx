
import React, { useState } from 'react';
import { Settings, Mail, Lock, ChevronRight, AlertCircle, LogIn, UserPlus } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface LoginProps {
  onLogin: (user: { email: string }) => void;
}

const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      if (isLogin) {
        const { data, error: signInError } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (signInError) throw signInError;
        if (data.user) onLogin({ email: data.user.email || email });
      } else {
        const { data, error: signUpError } = await supabase.auth.signUp({
          email,
          password,
        });
        if (signUpError) throw signUpError;
        alert('Cadastro realizado! Verifique seu e-mail para confirmar a conta.');
        setIsLogin(true);
      }
    } catch (err: any) {
      setError(err.message || 'Ocorreu um erro na autenticação.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-slate-50 relative overflow-hidden">
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-gsv-blue/5 rounded-full -mr-64 -mt-64 blur-3xl pointer-events-none"></div>
      <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-gsv-orange/5 rounded-full -ml-64 -mb-64 blur-3xl pointer-events-none"></div>

      <div className="w-full max-w-md animate-in fade-in zoom-in-95 duration-500">
        <div className="bg-white rounded-[2.5rem] shadow-2xl shadow-slate-200/50 border border-slate-100 overflow-hidden">
          <div className="p-8 text-center bg-gsv-blue border-b border-slate-800">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-gsv-orange rounded-2xl shadow-lg shadow-gsv-orange/20 mb-4">
              <Settings className="text-white" size={32} />
            </div>
            <h1 className="text-3xl font-black text-white tracking-tight">GSV <span className="text-gsv-orange">MONTAGENS</span></h1>
            <p className="text-slate-400 font-bold text-[10px] uppercase tracking-widest mt-1">Controle de Produção</p>
          </div>

          <div className="p-10">
            <div className="flex bg-slate-100 p-1 rounded-2xl mb-8">
              <button 
                onClick={() => setIsLogin(true)}
                className={`flex-1 py-2.5 rounded-xl font-black text-xs uppercase transition-all flex items-center justify-center gap-2 ${
                  isLogin ? 'bg-white text-gsv-blue shadow-sm' : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                <LogIn size={16} /> Entrar
              </button>
              <button 
                onClick={() => setIsLogin(false)}
                className={`flex-1 py-2.5 rounded-xl font-black text-xs uppercase transition-all flex items-center justify-center gap-2 ${
                  !isLogin ? 'bg-white text-gsv-blue shadow-sm' : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                <UserPlus size={16} /> Cadastrar
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest ml-1">E-mail</label>
                <div className="relative group">
                  <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-gsv-orange transition-colors">
                    <Mail size={18} />
                  </div>
                  <input 
                    required 
                    type="email"
                    placeholder="exemplo@gsvmontagens.com.br"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:bg-white focus:ring-4 focus:ring-gsv-orange/10 focus:border-gsv-orange outline-none transition-all font-medium"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest ml-1">Senha</label>
                <div className="relative group">
                  <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-gsv-orange transition-colors">
                    <Lock size={18} />
                  </div>
                  <input 
                    required 
                    type="password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:bg-white focus:ring-4 focus:ring-gsv-orange/10 focus:border-gsv-orange outline-none transition-all font-medium"
                  />
                </div>
              </div>

              {error && (
                <div className="flex items-center gap-2 p-4 bg-red-50 border border-red-100 text-red-700 rounded-2xl text-xs font-bold">
                  <AlertCircle size={16} />
                  {error}
                </div>
              )}

              <button 
                type="submit"
                disabled={isLoading}
                className={`w-full py-5 rounded-2xl font-black text-white shadow-xl flex items-center justify-center gap-2 transition-all active:scale-95 uppercase tracking-widest text-xs ${
                  isLoading ? 'bg-slate-400 cursor-not-allowed' : 'bg-gsv-blue hover:bg-slate-900 shadow-gsv-blue/20'
                }`}
              >
                {isLoading ? (
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                ) : (
                  <>
                    {isLogin ? 'Acessar Sistema' : 'Criar Conta'}
                    <ChevronRight size={18} />
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
