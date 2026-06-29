import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Mail, Lock, User, CheckSquare, Eye, EyeOff, Sparkles, ArrowRight, X } from 'lucide-react';
import API from '../api';

export default function Auth({ isModal = false }) {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [isFlipped, setIsFlipped] = useState(false);

  // Login Form States
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);

  // Signup Form States
  const [signupName, setSignupName] = useState('');
  const [signupEmail, setSignupEmail] = useState('');
  const [signupPassword, setSignupPassword] = useState('');
  const [signupConfirmPassword, setSignupConfirmPassword] = useState('');
  const [showSignupPassword, setShowSignupPassword] = useState(false);
  const [showSignupConfirmPassword, setShowSignupConfirmPassword] = useState(false);
  const [signupError, setSignupError] = useState('');
  const [signupLoading, setSignupLoading] = useState(false);

  useEffect(() => {
    // Flip card initially if url says signup
    if (searchParams.get('signup') === 'true') {
      setIsFlipped(true);
    } else {
      setIsFlipped(false);
    }
  }, [searchParams]);

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setLoginError('');
    setLoginLoading(true);

    try {
      const response = await API.post('/auth/login', {
        email: loginEmail,
        password: loginPassword,
      });

      const { token, email, fullName, role } = response.data;
      localStorage.setItem('token', token);
      localStorage.setItem('email', email);
      localStorage.setItem('fullName', fullName);
      localStorage.setItem('role', role);

      // Check if there's a redirected analysis URL waiting in localStorage
      const pendingRepoUrl = localStorage.getItem('pendingRepoUrl');
      if (pendingRepoUrl) {
        localStorage.removeItem('pendingRepoUrl');
        navigate(`/?analyzeUrl=${encodeURIComponent(pendingRepoUrl)}`);
      } else {
        navigate('/');
      }
    } catch (err) {
      setLoginError(err.response?.data?.message || 'Invalid email or password. Please try again.');
    } finally {
      setLoginLoading(false);
    }
  };

  const handleSignupSubmit = async (e) => {
    e.preventDefault();
    setSignupError('');
    setSignupLoading(true);

    if (signupPassword !== signupConfirmPassword) {
      setSignupError('Passwords do not match');
      setSignupLoading(false);
      return;
    }

    try {
      await API.post('/auth/signup', {
        fullName: signupName,
        email: signupEmail,
        password: signupPassword,
        confirmPassword: signupConfirmPassword,
      });

      // Auto login after successful signup
      const response = await API.post('/auth/login', {
        email: signupEmail,
        password: signupPassword,
      });

      const { token, email, fullName, role } = response.data;
      localStorage.setItem('token', token);
      localStorage.setItem('email', email);
      localStorage.setItem('fullName', fullName);
      localStorage.setItem('role', role);

      const pendingRepoUrl = localStorage.getItem('pendingRepoUrl');
      if (pendingRepoUrl) {
        localStorage.removeItem('pendingRepoUrl');
        navigate(`/?analyzeUrl=${encodeURIComponent(pendingRepoUrl)}`);
      } else {
        navigate('/');
      }
    } catch (err) {
      setSignupError(err.response?.data?.message || 'Failed to create account. Email may already exist.');
    } finally {
      setSignupLoading(false);
    }
  };

  const cardContent = (
    <div className={`pinterest-card w-full max-w-[440px] h-[530px] ${isFlipped ? 'flipped' : ''}`}>
      <div className="pinterest-card-inner relative w-full h-full duration-700">
        
        {/* Front Side: Login */}
        <div className="pinterest-card-front absolute w-full h-full glass-panel border border-slate-800/80 rounded-3xl shadow-2xl p-6 flex flex-col justify-between bg-slate-900/60 backdrop-blur-md">
          {/* Close Button (only if modal) */}
          {isModal && (
            <button
              type="button"
              onClick={() => navigate('/')}
              className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800/30 transition-colors z-10"
            >
              <X className="h-5 w-5" />
            </button>
          )}

          <div>
            {/* Header */}
            <div className="text-center mb-6">
              <div className="inline-flex p-1.5 bg-indigo-500/10 rounded-xl text-indigo-400 mb-1.5">
                <Sparkles className="h-5 w-5" />
              </div>
              <h2 className="text-xl font-extrabold text-white tracking-tight">Welcome Back to GitInsight</h2>
              <p className="text-xs text-slate-400 mt-0.5">Please enter your credentials to log in.</p>
            </div>

            {loginError && (
              <div className="p-2.5 bg-rose-500/10 border border-rose-500/30 rounded-xl text-xs text-rose-400 mb-3 animate-shake">
                {loginError}
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleLoginSubmit} className="space-y-3 mt-6">
              <div>
                <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-0.5">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-2.5 h-4.5 w-4.5 text-slate-500" />
                  <input
                    type="email"
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full bg-slate-950/80 border border-slate-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded-xl pl-10 pr-4 py-2 text-white outline-none transition-all placeholder:text-slate-600 text-sm"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-0.5">Password</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-2.5 h-4.5 w-4.5 text-slate-500" />
                  <input
                    type={showLoginPassword ? 'text' : 'password'}
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full bg-slate-950/80 border border-slate-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded-xl pl-10 pr-10 py-2 text-white outline-none transition-all placeholder:text-slate-600 text-sm"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowLoginPassword(!showLoginPassword)}
                    className="absolute right-3 top-2.5 text-slate-500 hover:text-slate-300"
                  >
                    {showLoginPassword ? <EyeOff className="h-4.5 w-4.5" /> : <Eye className="h-4.5 w-4.5" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loginLoading}
                className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-600/50 py-2 rounded-xl font-medium text-white transition-all shadow-lg shadow-indigo-600/20 flex items-center justify-center gap-1.5 mt-4 hover:-translate-y-0.5 active:translate-y-0 text-sm"
              >
                {loginLoading ? 'Signing In...' : 'Login'}
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>
          </div>

          {/* Footer switcher */}
          <div className="text-center border-t border-slate-800/60 pt-4 mt-2">
            <p className="text-xs text-slate-400">
              Don't have an account?{' '}
              <button
                onClick={() => setIsFlipped(true)}
                className="text-indigo-400 hover:text-indigo-300 font-semibold focus:outline-none"
              >
                Sign Up
              </button>
            </p>
          </div>
        </div>

        {/* Back Side: Signup */}
        <div className="pinterest-card-back absolute w-full h-full glass-panel border border-slate-800/80 rounded-3xl shadow-2xl p-6 flex flex-col justify-between bg-slate-900/60 backdrop-blur-md">
          {/* Close Button (only if modal) */}
          {isModal && (
            <button
              type="button"
              onClick={() => navigate('/')}
              className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800/30 transition-colors z-10"
            >
              <X className="h-5 w-5" />
            </button>
          )}

          <div>
            {/* Header */}
            <div className="text-center mb-4">
              <div className="inline-flex p-1.5 bg-purple-500/10 rounded-xl text-purple-400 mb-1.5">
                <Sparkles className="h-5 w-5" />
              </div>
              <h2 className="text-xl font-extrabold text-white tracking-tight">Create Account</h2>
              <p className="text-xs text-slate-400 mt-0.5">Get detailed repo insights in seconds.</p>
            </div>

            {signupError && (
              <div className="p-2 bg-rose-500/10 border border-rose-500/30 rounded-xl text-[10px] text-rose-400 mb-2 animate-shake">
                {signupError}
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleSignupSubmit} className="space-y-2.5">
              <div>
                <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-0.5">Full Name</label>
                <div className="relative">
                  <User className="absolute left-3 top-2 h-4 w-4 text-slate-500" />
                  <input
                    type="text"
                    value={signupName}
                    onChange={(e) => setSignupName(e.target.value)}
                    placeholder="Jane Doe"
                    className="w-full bg-slate-950/80 border border-slate-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded-xl pl-10 pr-4 py-1.5 text-white outline-none transition-all placeholder:text-slate-600 text-sm"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-0.5">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-2 h-4 w-4 text-slate-500" />
                  <input
                    type="email"
                    value={signupEmail}
                    onChange={(e) => setSignupEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full bg-slate-950/80 border border-slate-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded-xl pl-10 pr-4 py-1.5 text-white outline-none transition-all placeholder:text-slate-600 text-sm"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-0.5">Password</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-2 h-4 w-4 text-slate-500" />
                  <input
                    type={showSignupPassword ? 'text' : 'password'}
                    value={signupPassword}
                    onChange={(e) => setSignupPassword(e.target.value)}
                    placeholder="Min 6 characters"
                    className="w-full bg-slate-950/80 border border-slate-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded-xl pl-10 pr-10 py-1.5 text-white outline-none transition-all placeholder:text-slate-600 text-sm"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowSignupPassword(!showSignupPassword)}
                    className="absolute right-3 top-2 text-slate-500 hover:text-slate-300"
                  >
                    {showSignupPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-0.5">Confirm Password</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-2 h-4 w-4 text-slate-500" />
                  <input
                    type={showSignupConfirmPassword ? 'text' : 'password'}
                    value={signupConfirmPassword}
                    onChange={(e) => setSignupConfirmPassword(e.target.value)}
                    placeholder="Confirm password"
                    className="w-full bg-slate-950/80 border border-slate-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded-xl pl-10 pr-10 py-1.5 text-white outline-none transition-all placeholder:text-slate-600 text-sm"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowSignupConfirmPassword(!showSignupConfirmPassword)}
                    className="absolute right-3 top-2 text-slate-500 hover:text-slate-300"
                  >
                    {showSignupConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={signupLoading}
                className="w-full bg-purple-600 hover:bg-purple-500 disabled:bg-purple-600/50 py-2 rounded-xl font-medium text-white transition-all shadow-lg shadow-purple-600/20 flex items-center justify-center gap-1.5 mt-3 hover:-translate-y-0.5 active:translate-y-0 text-sm"
              >
                {signupLoading ? 'Creating Account...' : 'Create Account'}
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>
          </div>

          {/* Footer switcher */}
          <div className="text-center border-t border-slate-800/60 pt-3 mt-1.5">
            <p className="text-xs text-slate-400">
              Already have an account?{' '}
              <button
                onClick={() => setIsFlipped(false)}
                className="text-purple-400 hover:text-purple-300 font-semibold focus:outline-none"
              >
                Login
              </button>
            </p>
          </div>
        </div>

      </div>
    </div>
  );

  if (isModal) {
    return cardContent;
  }

  return (
    <div className="relative min-h-[calc(100vh-4rem)] flex items-center justify-center py-6 px-4 overflow-hidden bg-slate-900">
      {/* Dynamic Animated Background Blobs */}
      <div className="absolute top-1/4 left-1/4 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-indigo-600/20 rounded-full blur-[120px] animate-pulse-slow pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 translate-x-1/2 translate-y-1/2 w-96 h-96 bg-purple-600/20 rounded-full blur-[120px] animate-pulse-slow pointer-events-none" />
      {cardContent}
    </div>
  );
}
