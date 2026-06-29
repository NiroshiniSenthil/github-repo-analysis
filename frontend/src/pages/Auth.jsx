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

    if (!loginEmail) {
      setLoginError('Email address is required.');
      setLoginLoading(false);
      return;
    }
    const emailPattern = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    if (!emailPattern.test(loginEmail)) {
      setLoginError('Please enter a valid email address (e.g. name@example.com).');
      setLoginLoading(false);
      return;
    }
    if (!loginPassword) {
      setLoginError('Password is required.');
      setLoginLoading(false);
      return;
    }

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

    if (!signupName.trim()) {
      setSignupError('Full name is required.');
      setSignupLoading(false);
      return;
    }
    const namePattern = /^[^0-9_]/;
    if (!namePattern.test(signupName.trim())) {
      setSignupError('Full name cannot start with numbers or underscores.');
      setSignupLoading(false);
      return;
    }
    if (!signupEmail) {
      setSignupError('Email address is required.');
      setSignupLoading(false);
      return;
    }
    const emailPattern = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    if (!emailPattern.test(signupEmail)) {
      setSignupError('Please enter a valid email address (e.g. name@example.com).');
      setSignupLoading(false);
      return;
    }
    if (!signupPassword) {
      setSignupError('Password is required.');
      setSignupLoading(false);
      return;
    }
    if (signupPassword.length < 6) {
      setSignupError('Password must be at least 6 characters.');
      setSignupLoading(false);
      return;
    }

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

  // Pinterest-Inspired Masonry Grid Items
  const col1 = [
    { owner: 'facebook', repo: 'react', score: 'A+', bar: '98%', stars: '210k', status: 'Active' },
    { owner: 'spring-projects', repo: 'spring-boot', score: 'A', bar: '92%', stars: '68k', status: 'Active' },
    { owner: 'tailwindlabs', repo: 'tailwindcss', score: 'B', bar: '88%', stars: '75k', status: 'Active' },
  ];
  const col2 = [
    { owner: 'django', repo: 'django', score: 'B', bar: '85%', stars: '72k', status: 'Active' },
    { owner: 'microsoft', repo: 'typescript', score: 'A+', bar: '95%', stars: '93k', status: 'Active' },
    { owner: 'vercel', repo: 'next.js', score: 'A', bar: '90%', stars: '112k', status: 'Active' },
  ];
  const col3 = [
    { owner: 'rust-lang', repo: 'rust', score: 'A+', bar: '94%', stars: '84k', status: 'Active' },
    { owner: 'golang', repo: 'go', score: 'A', bar: '91%', stars: '118k', status: 'Active' },
    { owner: 'flutter', repo: 'flutter', score: 'B', bar: '89%', stars: '155k', status: 'Active' },
  ];

  const renderMasonryCol = (items, directionClass) => (
    <div className={`flex flex-col gap-4 ${directionClass} py-4`}>
      {[...items, ...items, ...items].map((item, idx) => (
        <div key={idx} className="w-[180px] bg-slate-900/40 border border-slate-800/40 rounded-2xl p-4 shadow-xl flex flex-col justify-between hover:border-cyan-500/30 transition-all select-none">
          <div>
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="text-[10px] font-mono text-cyan-400 truncate max-w-[80px]">{item.owner}</span>
              <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-cyan-500/10 text-cyan-300">{item.score}</span>
            </div>
            <h4 className="text-xs font-bold text-white truncate mb-1">{item.repo}</h4>
            <div className="w-full bg-slate-950/80 rounded-full h-1 overflow-hidden mt-2">
              <div className="bg-cyan-500 h-full rounded-full" style={{ width: item.bar }} />
            </div>
          </div>
          <div className="flex items-center justify-between text-[9px] text-slate-500 mt-3 border-t border-slate-800/40 pt-2">
            <span>★ {item.stars}</span>
            <span className="text-[8px] uppercase tracking-wider text-emerald-400 font-semibold">{item.status}</span>
          </div>
        </div>
      ))}
    </div>
  );

  const masonryBg = (
    <div className="absolute inset-0 flex justify-center gap-4 overflow-hidden pointer-events-none select-none opacity-25">
      {renderMasonryCol(col1, 'animate-marquee-up')}
      {renderMasonryCol(col2, 'animate-marquee-down')}
      {renderMasonryCol(col3, 'animate-marquee-up')}
    </div>
  );

  const cardContent = (
    <div className="w-full max-w-[420px] h-[540px] relative overflow-visible z-20">
      {/* 3D Flip Card Container */}
      <div className={`pinterest-card w-full h-full ${isFlipped ? 'flipped' : ''}`}>
        <div className="pinterest-card-inner relative w-full h-full duration-700">
          
          {/* Front Side: Login */}
          <div className="pinterest-card-front absolute w-full h-full bg-slate-950/30 border border-slate-800/50 shadow-[0_20px_50px_rgba(0,0,0,0.5)] rounded-[32px] backdrop-blur-xl p-6 flex flex-col justify-between">
            {/* Close Button (only if modal) */}
            {isModal && (
              <button
                type="button"
                onClick={() => navigate('/')}
                className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800/30 transition-colors z-30"
              >
                <X className="h-5 w-5" />
              </button>
            )}

            <div>
              {/* Header */}
              <div className="text-center mb-2">
                <div className="inline-flex items-center justify-center w-11 h-11 bg-cyan-600 rounded-full text-white mb-1.5 shadow-lg shadow-cyan-600/30 animate-pulse-slow">
                  <Sparkles className="h-5 w-5" />
                </div>
                <h2 className="text-lg font-extrabold text-white tracking-tight">Welcome to GitInsight</h2>
                <p className="text-xs text-slate-400 mt-0.5">Please enter your credentials to log in.</p>
              </div>

              {/* Line of words before inputs */}
              <p className="text-[11px] text-cyan-300 bg-cyan-500/5 border border-cyan-500/10 p-2.5 rounded-[16px] text-center leading-relaxed mb-4 theme-glow-cyan">
                Secure credentials are required to sync your GitHub analyzer history.
              </p>

              {loginError && (
                <div className="p-2.5 bg-rose-500/10 border border-rose-500/30 rounded-full text-xs text-rose-400 mb-3 animate-shake text-center">
                  {loginError}
                </div>
              )}

              {/* Form */}
              <form onSubmit={handleLoginSubmit} className="space-y-4 mt-2" noValidate>
                <div>
                  <div className="relative">
                    <Mail className="absolute left-4.5 top-3.5 h-4.5 w-4.5 text-slate-500" />
                    <input
                      type="email"
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      placeholder="Email Address"
                      className="w-full bg-slate-900/50 border border-slate-800 focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/10 rounded-full pl-12 pr-4 py-3 text-white outline-none transition-all placeholder:text-slate-600 text-sm"
                      required
                    />
                  </div>
                </div>

                <div>
                  <div className="relative">
                    <Lock className="absolute left-4.5 top-3.5 h-4.5 w-4.5 text-slate-500" />
                    <input
                      type={showLoginPassword ? 'text' : 'password'}
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      placeholder="Password"
                      className="w-full bg-slate-900/50 border border-slate-800 focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/10 rounded-full pl-12 pr-12 py-3 text-white outline-none transition-all placeholder:text-slate-600 text-sm"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowLoginPassword(!showLoginPassword)}
                      className="absolute right-4.5 top-3.5 text-slate-500 hover:text-slate-300"
                    >
                      {showLoginPassword ? <EyeOff className="h-4.5 w-4.5" /> : <Eye className="h-4.5 w-4.5" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loginLoading}
                  className="w-full bg-cyan-600 hover:bg-purple-600 disabled:bg-cyan-600/50 py-3 rounded-full font-bold text-white transition-all shadow-lg shadow-cyan-600/20 hover:shadow-purple-500/40 flex items-center justify-center gap-1.5 mt-5 hover:scale-[1.02] active:scale-[0.98] text-sm"
                >
                  {loginLoading ? 'Logging in...' : 'Log in'}
                  <ArrowRight className="h-4 w-4" />
                </button>
              </form>
            </div>

            {/* Footer switcher */}
            <div className="text-center border-t border-slate-800/40 pt-3 mt-4">
              <p className="text-xs text-slate-400">
                Don't have an account?{' '}
                <button
                  onClick={() => setIsFlipped(true)}
                  className="text-cyan-400 hover:text-cyan-300 font-semibold focus:outline-none"
                >
                  Sign Up
                </button>
              </p>
            </div>
          </div>

          {/* Back Side: Signup */}
          <div className="pinterest-card-back absolute w-full h-full bg-slate-950/30 border border-slate-800/50 shadow-[0_20px_50px_rgba(0,0,0,0.5)] rounded-[32px] backdrop-blur-xl p-6 flex flex-col justify-between">
            {/* Close Button (only if modal) */}
            {isModal && (
              <button
                type="button"
                onClick={() => navigate('/')}
                className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800/30 transition-colors z-30"
              >
                <X className="h-5 w-5" />
              </button>
            )}

            <div>
              {/* Header */}
              <div className="text-center mb-2">
                <div className="inline-flex items-center justify-center w-11 h-11 bg-cyan-600 rounded-full text-white mb-1.5 shadow-lg shadow-cyan-600/30 animate-pulse-slow">
                  <Sparkles className="h-5 w-5" />
                </div>
                <h2 className="text-lg font-bold text-white tracking-tight">Create Account</h2>
                <p className="text-[11px] text-slate-400 mt-0.5">Get detailed repo insights in seconds.</p>
              </div>

              {/* Line of words before inputs */}
              <p className="text-[10px] text-cyan-300 bg-cyan-500/5 border border-cyan-500/10 p-2 rounded-[16px] text-center leading-relaxed mb-3 theme-glow-cyan">
                Join today to audit codebase files and score README compliance.
              </p>

              {signupError && (
                <div className="p-2 bg-rose-500/10 border border-rose-500/30 rounded-full text-[10px] text-rose-400 mb-2 animate-shake text-center">
                  {signupError}
                </div>
              )}

              {/* Form */}
              <form onSubmit={handleSignupSubmit} className="space-y-2.5 mt-2" noValidate>
                <div>
                  <div className="relative">
                    <User className="absolute left-4.5 top-3 h-4 w-4 text-slate-500" />
                    <input
                      type="text"
                      value={signupName}
                      onChange={(e) => setSignupName(e.target.value)}
                      placeholder="Full Name"
                      className="w-full bg-slate-900/50 border border-slate-800 focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/10 rounded-full pl-12 pr-4 py-2.5 text-white outline-none transition-all placeholder:text-slate-600 text-sm"
                      required
                    />
                  </div>
                </div>

                <div>
                  <div className="relative">
                    <Mail className="absolute left-4.5 top-3 h-4 w-4 text-slate-500" />
                    <input
                      type="email"
                      value={signupEmail}
                      onChange={(e) => setSignupEmail(e.target.value)}
                      placeholder="Email Address"
                      className="w-full bg-slate-900/50 border border-slate-800 focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/10 rounded-full pl-12 pr-4 py-2.5 text-white outline-none transition-all placeholder:text-slate-600 text-sm"
                      required
                    />
                  </div>
                </div>

                <div>
                  <div className="relative">
                    <Lock className="absolute left-4.5 top-3 h-4 w-4 text-slate-500" />
                    <input
                      type={showSignupPassword ? 'text' : 'password'}
                      value={signupPassword}
                      onChange={(e) => setSignupPassword(e.target.value)}
                      placeholder="Create Password"
                      className="w-full bg-slate-900/50 border border-slate-800 focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/10 rounded-full pl-12 pr-12 py-2.5 text-white outline-none transition-all placeholder:text-slate-600 text-sm"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowSignupPassword(!showSignupPassword)}
                      className="absolute right-4.5 top-3 text-slate-500 hover:text-slate-300"
                    >
                      {showSignupPassword ? <EyeOff className="h-4.5 w-4.5" /> : <Eye className="h-4.5 w-4.5" />}
                    </button>
                  </div>
                </div>

                <div>
                  <div className="relative">
                    <Lock className="absolute left-4.5 top-3 h-4 w-4 text-slate-500" />
                    <input
                      type={showSignupConfirmPassword ? 'text' : 'password'}
                      value={signupConfirmPassword}
                      onChange={(e) => setSignupConfirmPassword(e.target.value)}
                      placeholder="Confirm Password"
                      className="w-full bg-slate-900/50 border border-slate-800 focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/10 rounded-full pl-12 pr-12 py-2.5 text-white outline-none transition-all placeholder:text-slate-600 text-sm"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowSignupConfirmPassword(!showSignupConfirmPassword)}
                      className="absolute right-4.5 top-3 text-slate-500 hover:text-slate-300"
                    >
                      {showSignupConfirmPassword ? <EyeOff className="h-4.5 w-4.5" /> : <Eye className="h-4.5 w-4.5" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={signupLoading}
                  className="w-full bg-cyan-600 hover:bg-purple-600 disabled:bg-cyan-600/50 py-2.5 rounded-full font-bold text-white transition-all shadow-lg shadow-cyan-600/20 hover:shadow-purple-500/40 flex items-center justify-center gap-1.5 mt-4 hover:scale-[1.02] active:scale-[0.98] text-sm"
                >
                  {signupLoading ? 'Creating...' : 'Create Account'}
                  <ArrowRight className="h-4 w-4" />
                </button>
              </form>
            </div>

            {/* Footer switcher */}
            <div className="text-center border-t border-slate-800/40 pt-3 mt-4">
              <p className="text-xs text-slate-400">
                Already have an account?{' '}
                <button
                  onClick={() => setIsFlipped(false)}
                  className="text-indigo-400 hover:text-indigo-300 font-semibold focus:outline-none"
                >
                  Login
                </button>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  if (isModal) {
    return (
      <div className="relative w-full flex items-center justify-center min-h-[560px]">
        {masonryBg}
        {cardContent}
      </div>
    );
  }

  return (
    <div className="relative min-h-[calc(100vh-4rem)] flex items-center justify-center py-6 px-4 overflow-hidden bg-slate-950">
      {/* Background Pinterest Masonry for Standalone */}
      {masonryBg}
      
      {/* Soft gradient blur overlays on top of masonry to fade the edges */}
      <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-slate-950 pointer-events-none" />
      <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-transparent to-slate-950 pointer-events-none" />
      
      {cardContent}
    </div>
  );
}
