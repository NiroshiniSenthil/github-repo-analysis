import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Search, Github, AlertCircle, RefreshCw, Cpu, BookOpen, Clock, Lightbulb } from 'lucide-react';
import API from '../api';
import Auth from './Auth';

export default function Landing({ showAuth = false }) {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [repoUrl, setRepoUrl] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  // Loading progression states for micro-animations
  const [loadingPhase, setLoadingPhase] = useState('');
  const loadingInterval = useRef(null);

  useEffect(() => {
    const autoUrl = searchParams.get('analyzeUrl');
    if (autoUrl) {
      setRepoUrl(autoUrl);
      // Automatically trigger analysis
      triggerAnalysis(autoUrl);
    }
  }, [searchParams]);

  const triggerAnalysis = async (url) => {
    const token = localStorage.getItem('token');
    
    // Redirect if not authenticated
    if (!token) {
      localStorage.setItem('pendingRepoUrl', url);
      navigate('/auth');
      return;
    }

    // Validate URL format
    const cleanUrl = url.trim().replaceAll("/+$", "");
    const pattern = /^https:\/\/github\.com\/[a-zA-Z0-9_.-]+\/[a-zA-Z0-9_.-]+(\/?)$/;
    if (!pattern.test(cleanUrl)) {
      setError('Please enter a valid GitHub repository URL (e.g., https://github.com/owner/repo)');
      return;
    }

    setError('');
    setLoading(true);
    setLoadingPhase('Connecting to GitHub REST API...');

    // Shifting text stages for visual feedback during analysis
    const phases = [
      'Retrieving repository metadata...',
      'Listing directory structures...',
      'Analyzing Java Spring Boot structures...',
      'Checking package.json and React assets...',
      'Downloading README.md document...',
      'Scanning README headers and API sections...',
      'Fetching latest commit records...',
      'Running recommendation analysis logic...',
      'Saving quality metrics report...'
    ];

    let phaseIndex = 0;
    loadingInterval.current = setInterval(() => {
      if (phaseIndex < phases.length) {
        setLoadingPhase(phases[phaseIndex]);
        phaseIndex++;
      }
    }, 1200);

    try {
      const response = await API.post('/repo/analyze', { repoUrl: cleanUrl });
      clearInterval(loadingInterval.current);
      // Navigate to results page, passing the analysis response
      navigate('/results', { state: { report: response.data } });
    } catch (err) {
      clearInterval(loadingInterval.current);
      setError(err.response?.data?.message || 'Failed to analyze repository. Make sure the repository exists and is public.');
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!repoUrl) {
      setError('Repository URL is required');
      return;
    }
    triggerAnalysis(repoUrl);
  };

  if (loading) {
    return (
      <div className="h-[calc(100vh-4rem)] flex flex-col items-center justify-center bg-slate-900 p-6">
        <div className="relative flex flex-col items-center max-w-md w-full">
          {/* Animated Spinner with Glow */}
          <div className="relative mb-8">
            <div className="w-24 h-24 rounded-full border-4 border-cyan-500/20 border-t-cyan-500 animate-spin" />
            <div className="absolute inset-0 w-24 h-24 rounded-full border-4 border-transparent border-b-purple-500/50 animate-reverse-spin" />
            <Github className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-8 w-8 text-cyan-400" />
          </div>

          <h3 className="text-xl font-bold text-white mb-2 text-center animate-pulse">Analyzing Repository</h3>
          <p className="text-sm text-cyan-400 font-medium tracking-wide text-center min-h-[20px] transition-all">
            {loadingPhase}
          </p>

          {/* Progress bar visual aid */}
          <div className="w-full bg-slate-900 border border-slate-800 h-1.5 rounded-full overflow-hidden mt-6">
            <div className="bg-gradient-to-r from-cyan-500 to-purple-600 h-full rounded-full animate-loader-progress" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative h-[calc(100vh-4rem)] flex flex-col justify-center py-6 px-4 sm:px-6 lg:px-8 bg-slate-900 overflow-hidden">
      {/* Background radial gradients for ambient lighting */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-cyan-500/10 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-0 right-10 w-96 h-96 bg-purple-600/5 rounded-full blur-[120px] pointer-events-none" />

      <div className="max-w-3xl mx-auto w-full text-center relative z-10">
        {/* Badge */}
        <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-xs font-semibold tracking-wide uppercase mb-4 animate-bounce-slow theme-glow-cyan">
          <Github className="h-3.5 w-3.5" />
          V2.0 REST Scan Active
        </div>

        {/* Title */}
        <h1 className="text-4xl sm:text-5xl font-extrabold text-white tracking-tight mb-4 leading-tight">
          Analyze GitHub Quality in<br />
          <span className="bg-gradient-to-r from-cyan-400 via-purple-400 to-cyan-500 bg-clip-text text-transparent theme-text-glow-cyan">
            One Click
          </span>
        </h1>

        {/* Description */}
        <p className="text-sm sm:text-base text-slate-400 max-w-xl mx-auto mb-6 leading-relaxed">
          GitInsight scans your software repositories to validate codebases structure, documentation standards, and commit activity, delivering clear report grades.
        </p>

        {/* Search Input Card */}
        <div className="max-w-2xl mx-auto glass-panel p-2 rounded-2xl border border-cyan-500/30 shadow-2xl shadow-cyan-500/5 mb-6 hover:border-cyan-500/50 hover:shadow-cyan-500/10 transition-all">
          <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2">
            <div className="relative flex-grow">
              <Search className="absolute left-4 top-3.5 h-5 w-5 text-slate-500" />
              <input
                type="text"
                value={repoUrl}
                onChange={(e) => setRepoUrl(e.target.value)}
                placeholder="https://github.com/owner/repository"
                className="w-full bg-transparent border-0 focus:ring-0 text-white pl-12 pr-4 py-3 text-sm placeholder:text-slate-600 outline-none"
              />
            </div>
            <button
              type="submit"
              className="bg-cyan-600 hover:bg-purple-600 px-6 py-3 rounded-xl font-medium text-white transition-all shadow-lg shadow-cyan-600/20 hover:shadow-purple-600/30 flex items-center justify-center gap-2 hover:scale-[1.02]"
            >
              <RefreshCw className="h-4.5 w-4.5 animate-spin-slow" />
              Analyze Repository
            </button>
          </form>
        </div>

        {/* Error Message */}
        {error && (
          <div className="max-w-xl mx-auto p-3.5 bg-rose-500/10 border border-rose-500/30 rounded-xl text-sm text-rose-400 flex items-center justify-center gap-2 mb-6">
            <AlertCircle className="h-4.5 w-4.5 shrink-0" />
            {error}
          </div>
        )}

        {/* Feature Cards Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-3xl mx-auto pt-6 border-t border-slate-800">
          <div className="layout-highlight-panel p-3 rounded-xl text-center">
            <div className="inline-flex p-1.5 bg-cyan-500/10 rounded-lg text-cyan-400 mb-1.5">
              <Cpu className="h-4.5 w-4.5" />
            </div>
            <h4 className="text-xs font-bold text-white mb-0.5">Structure Audit</h4>
            <p className="text-[10px] text-slate-500">Java/Spring & React layout evaluation</p>
          </div>

          <div className="layout-highlight-panel p-3 rounded-xl text-center">
            <div className="inline-flex p-1.5 bg-purple-500/10 rounded-lg text-purple-400 mb-1.5">
              <BookOpen className="h-4.5 w-4.5" />
            </div>
            <h4 className="text-xs font-bold text-white mb-0.5">Doc Scoring</h4>
            <p className="text-[10px] text-slate-500">README sections content assessment</p>
          </div>

          <div className="layout-highlight-panel p-3 rounded-xl text-center">
            <div className="inline-flex p-1.5 bg-emerald-500/10 rounded-lg text-emerald-400 mb-1.5">
              <Clock className="h-4.5 w-4.5" />
            </div>
            <h4 className="text-xs font-bold text-white mb-0.5">Activity Rank</h4>
            <p className="text-[10px] text-slate-500">Active status by commit schedules</p>
          </div>

          <div className="layout-highlight-panel p-3 rounded-xl text-center">
            <div className="inline-flex p-1.5 bg-amber-500/10 rounded-lg text-amber-400 mb-1.5">
              <Lightbulb className="h-4.5 w-4.5" />
            </div>
            <h4 className="text-xs font-bold text-white mb-0.5">Advice Logic</h4>
            <p className="text-[10px] text-slate-500">Actionable advice to fix omissions</p>
          </div>
        </div>
      </div>

      {/* Auth Modal Overlay */}
      {showAuth && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 backdrop-blur-md p-4">
          <div className="w-full max-w-[440px] flex items-center justify-center">
            <Auth isModal={true} />
          </div>
        </div>
      )}
    </div>
  );
}
