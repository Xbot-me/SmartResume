import React, { useState } from 'react';
import { Lock, Mail, User, X, LogIn, UserPlus } from 'lucide-react';

export default function AuthModal({ isOpen, onClose, onAuthSuccess, showToast }) {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      showToast('Please enter both email and password.', 'error');
      return;
    }
    if (!isLogin && !fullName.trim()) {
      showToast('Please enter your full name.', 'error');
      return;
    }

    setLoading(true);
    try {
      const endpoint = isLogin ? '/api/auth/login' : '/api/auth/register';
      const body = isLogin ? { email, password } : { email, password, fullName };

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Authentication failed');
      }

      // Save token locally
      if (data.token) {
        localStorage.setItem('copilot_auth_token', data.token);
      }

      onAuthSuccess(data.user, data.token);
      showToast(isLogin ? `Welcome back, ${data.user.fullName}!` : 'Account created successfully!', 'success');
      onClose();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#050608]/85 backdrop-blur-sm animate-fadeIn">
      <div className="editorial-panel p-6 rounded-xl border border-[#242832] max-w-md w-full space-y-5 relative shadow-xl">
        <button onClick={onClose} className="absolute top-4 right-4 text-slate-400 hover:text-white p-1">
          <X className="w-4 h-4" />
        </button>

        <div className="space-y-1">
          <h3 className="text-base font-semibold text-slate-100 flex items-center gap-2">
            <Lock className="w-4 h-4 text-[#8ea88f]" />
            {isLogin ? 'Sign In to JobCopilot' : 'Create JobCopilot Account'}
          </h3>
          <p className="text-slate-400 text-xs">
            {isLogin ? 'Access your master resumes, tracked applications, and AI copilot.' : 'Store your resumes securely in PostgreSQL cloud database.'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3 text-xs">
          {!isLogin && (
            <div className="space-y-1">
              <label className="text-[11px] font-medium text-slate-400 uppercase">Full Name</label>
              <div className="relative">
                <User className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400" />
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full bg-[#0f1115] border border-[#242832] rounded pl-9 pr-3 py-2 text-slate-200 focus:outline-none focus:border-[#587b5a]"
                  placeholder="MUSTAFIZUR RAHMAN"
                />
              </div>
            </div>
          )}

          <div className="space-y-1">
            <label className="text-[11px] font-medium text-slate-400 uppercase">Email Address</label>
            <div className="relative">
              <Mail className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-[#0f1115] border border-[#242832] rounded pl-9 pr-3 py-2 text-slate-200 focus:outline-none focus:border-[#587b5a]"
                placeholder="mustafizur.dev101@gmail.com"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[11px] font-medium text-slate-400 uppercase">Password</label>
            <div className="relative">
              <Lock className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-[#0f1115] border border-[#242832] rounded pl-9 pr-3 py-2 text-slate-200 focus:outline-none focus:border-[#587b5a]"
                placeholder="••••••••"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded bg-[#587b5a] hover:bg-[#678b69] text-white font-medium text-xs flex items-center justify-center gap-2 transition-colors disabled:opacity-50 mt-2"
          >
            {loading ? 'Processing...' : isLogin ? <><LogIn className="w-3.5 h-3.5" /> Sign In</> : <><UserPlus className="w-3.5 h-3.5" /> Create Account</>}
          </button>
        </form>

        <div className="pt-2 border-t border-[#242832] flex items-center justify-between text-xs text-slate-400">
          <span>{isLogin ? "Don't have an account?" : "Already have an account?"}</span>
          <button
            onClick={() => setIsLogin(!isLogin)}
            className="text-[#8ea88f] font-medium hover:underline"
          >
            {isLogin ? 'Register now' : 'Sign in'}
          </button>
        </div>
      </div>
    </div>
  );
}
