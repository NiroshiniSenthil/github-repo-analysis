import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, GitFork, Star, Eye, Calendar, Award, CheckCircle2, AlertTriangle, FileText, BookOpen, Clock, Lightbulb, ShieldCheck } from 'lucide-react';

export default function Results() {
  const location = useLocation();
  const navigate = useNavigate();
  const report = location.state?.report;

  if (!report) {
    return (
      <div className="min-h-[calc(100vh-4rem)] flex flex-col items-center justify-center bg-slate-950 p-6">
        <div className="glass-panel max-w-md w-full p-8 rounded-2xl border border-slate-800 text-center">
          <AlertTriangle className="h-12 w-12 text-amber-500 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-white mb-2">No Report Found</h3>
          <p className="text-sm text-slate-400 mb-6">You either refreshed the page or reached this route directly without analyzing a repository first.</p>
          <button
            onClick={() => navigate('/')}
            className="w-full bg-cyan-600 hover:bg-purple-600 py-3 rounded-xl font-bold text-white transition-colors hover:shadow-lg hover:shadow-purple-500/20"
          >
            Go to Landing Page
          </button>
        </div>
      </div>
    );
  }

  // Formatting date strings
  const formatDate = (dateStr) => {
    if (!dateStr) return 'N/A';
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
    } catch (e) {
      return dateStr;
    }
  };

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'active':
        return 'text-emerald-400 bg-emerald-500/10 border-emerald-500/25';
      case 'moderate':
        return 'text-amber-400 bg-amber-500/10 border-amber-500/25';
      default:
        return 'text-rose-400 bg-rose-500/10 border-rose-500/25';
    }
  };

  // Helper to draw circular progress ring
  const CircularProgress = ({ score, colorClass, label }) => {
    const radius = 40;
    const circumference = 2 * Math.PI * radius;
    const strokeDashoffset = circumference - (score / 100) * circumference;

    return (
      <div className="flex flex-col items-center">
        <div className="relative">
          <svg className="w-28 h-28 transform -rotate-90">
            {/* Background ring */}
            <circle
              cx="56"
              cy="56"
              r={radius}
              className="stroke-slate-800"
              strokeWidth="8"
              fill="transparent"
            />
            {/* Foreground progress ring */}
            <circle
              cx="56"
              cy="56"
              r={radius}
              stroke="currentColor"
              className={`${colorClass} transition-all duration-1000 ease-out`}
              strokeWidth="8"
              fill="transparent"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
            />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-3xl font-black text-white theme-text-glow-cyan">{score}<span className="text-sm text-slate-400">/100</span></span>
          </div>
        </div>
        <span className="text-sm font-bold text-slate-300 tracking-wider uppercase mt-3">{label}</span>
      </div>
    );
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-slate-950 py-10 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        {/* Back Button */}
        <button
          onClick={() => navigate('/')}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-400 hover:text-white transition-colors mb-6 group"
        >
          <ArrowLeft className="h-4.5 w-4.5 transform group-hover:-translate-x-0.5 transition-transform" />
          Back to Dashboard
        </button>

        {/* Header Title Section */}
        <div className="layout-highlight-panel p-6 sm:p-8 rounded-3xl mb-8 backdrop-blur-md">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
            <div className="space-y-2.5">
              <span className="text-sm font-bold text-cyan-400 tracking-widest uppercase theme-text-glow-cyan">Repository Analysis Report</span>
              <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight break-all">
                {report.repoOwner} / {report.repoName}
              </h1>
              <p className="text-base text-slate-300 max-w-2xl leading-relaxed">{report.description || 'No description provided for this repository.'}</p>
            </div>
            
            {/* Quick Actions */}
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold border ${getStatusColor(report.repositoryStatus)}`}>
                <Clock className="h-3.5 w-3.5 mr-1" />
                {report.repositoryStatus} Status
              </span>
              <a
                href={report.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-slate-900 border border-slate-800 hover:border-slate-700 hover:bg-slate-800/50 px-4.5 py-2 rounded-xl text-sm font-medium text-slate-300 hover:text-white transition-all flex items-center gap-1.5"
              >
                <FileText className="h-4 w-4" />
                GitHub Repo
              </a>
            </div>
          </div>

          {/* Quick Stats Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 mt-8 pt-8 border-t border-slate-800/50">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-cyan-500/10 rounded-xl text-cyan-400 shadow-md shadow-cyan-500/5">
                <Star className="h-6 w-6" />
              </div>
              <div className="flex flex-col">
                <span className="text-sm font-medium text-slate-400">Stars</span>
                <span className="text-lg font-black text-white">{report.starsCount ?? 0}</span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="p-3 bg-purple-500/10 rounded-xl text-purple-400 shadow-md shadow-purple-500/5">
                <GitFork className="h-6 w-6" />
              </div>
              <div className="flex flex-col">
                <span className="text-sm font-medium text-slate-400">Forks</span>
                <span className="text-lg font-black text-white">{report.forksCount ?? 0}</span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="p-3 bg-sky-500/10 rounded-xl text-sky-400 shadow-md shadow-sky-500/5">
                <Eye className="h-6 w-6" />
              </div>
              <div className="flex flex-col">
                <span className="text-sm font-medium text-slate-400">Watchers</span>
                <span className="text-lg font-black text-white">{report.watchersCount ?? 0}</span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="p-3 bg-emerald-500/10 rounded-xl text-emerald-400 shadow-md shadow-emerald-500/5">
                <Award className="h-6 w-6" />
              </div>
              <div className="flex flex-col">
                <span className="text-sm font-medium text-slate-400">License</span>
                <span className="text-lg font-black text-white truncate max-w-[120px]">{report.licenseName || 'None'}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Dashboard Body Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Left Columns (Overview & Validation Modules) */}
          <div className="lg:col-span-2 space-y-8">
            
            {/* Scores Overview Card */}
            <div className="layout-highlight-panel p-6 sm:p-8 rounded-3xl backdrop-blur-md">
              <h3 className="text-xl font-extrabold text-white mb-6 flex items-center gap-2">
                <Award className="text-cyan-400 h-6 w-6" />
                Score Summary
              </h3>
              <div className="flex flex-col sm:flex-row items-center justify-around gap-8 py-4">
                <CircularProgress
                  score={report.structureScore}
                  colorClass={report.structureScore >= 80 ? 'text-emerald-500' : report.structureScore >= 50 ? 'text-amber-500' : 'text-rose-500'}
                  label="Structure Score"
                />
                <CircularProgress
                  score={report.documentationScore}
                  colorClass={report.documentationScore >= 80 ? 'text-emerald-500' : report.documentationScore >= 50 ? 'text-amber-500' : 'text-rose-500'}
                  label="Documentation Score"
                />
              </div>
            </div>

            {/* Structure Validation Details */}
            <div className="layout-highlight-panel p-6 sm:p-8 rounded-3xl backdrop-blur-md">
              <h3 className="text-xl font-extrabold text-white mb-6 flex items-center gap-2">
                <FileText className="text-cyan-400 h-6 w-6" />
                Project Structure Validation
              </h3>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {/* Found Files */}
                <div className="space-y-3">
                  <span className="text-sm font-bold text-emerald-400 tracking-wider uppercase flex items-center gap-1.5">
                    <CheckCircle2 className="h-4.5 w-4.5" />
                    Found Files ({report.foundFiles?.length ?? 0})
                  </span>
                  {report.foundFiles?.length > 0 ? (
                    <div className="flex flex-wrap gap-2.5">
                      {report.foundFiles.map((file) => (
                        <span key={file} className="text-sm font-mono font-semibold px-3 py-2 rounded-xl border border-slate-800 bg-slate-950 text-slate-200 shadow-md">
                          {file}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-slate-500 italic">No structural files detected</p>
                  )}
                </div>

                {/* Missing Files */}
                <div className="space-y-3">
                  <span className="text-sm font-bold text-rose-400 tracking-wider uppercase flex items-center gap-1.5">
                    <AlertTriangle className="h-4.5 w-4.5" />
                    Missing Files ({report.missingFiles?.length ?? 0})
                  </span>
                  {report.missingFiles?.length > 0 ? (
                    <div className="flex flex-wrap gap-2.5">
                      {report.missingFiles.map((file) => (
                        <span key={file} className="text-sm font-mono font-semibold px-3 py-2 rounded-xl border border-rose-500/10 bg-rose-500/5 text-rose-300 shadow-md">
                          {file}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-slate-500 italic">No missing files detected</p>
                  )}
                </div>
              </div>
            </div>

            {/* Documentation Analysis Details */}
            <div className="layout-highlight-panel p-6 sm:p-8 rounded-3xl backdrop-blur-md">
              <h3 className="text-xl font-extrabold text-white mb-6 flex items-center gap-2">
                <BookOpen className="text-cyan-400 h-6 w-6" />
                README Documentation Analysis
              </h3>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {/* Found Sections */}
                <div className="space-y-3">
                  <span className="text-sm font-bold text-emerald-400 tracking-wider uppercase flex items-center gap-1.5">
                    <CheckCircle2 className="h-4.5 w-4.5" />
                    Found Sections ({report.foundReadmeSections?.length ?? 0})
                  </span>
                  {report.foundReadmeSections?.length > 0 ? (
                    <ul className="space-y-2.5">
                      {report.foundReadmeSections.map((section) => (
                        <li key={section} className="text-sm text-slate-200 flex items-center gap-2.5">
                          <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                          {section}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-sm text-slate-500 italic">No sections detected (or README is missing)</p>
                  )}
                </div>

                {/* Missing Sections */}
                <div className="space-y-3">
                  <span className="text-sm font-bold text-rose-400 tracking-wider uppercase flex items-center gap-1.5">
                    <AlertTriangle className="h-4.5 w-4.5" />
                    Missing Sections ({report.missingReadmeSections?.length ?? 0})
                  </span>
                  {report.missingReadmeSections?.length > 0 ? (
                    <ul className="space-y-2.5">
                      {report.missingReadmeSections.map((section) => (
                        <li key={section} className="text-sm text-slate-300 flex items-center gap-2.5">
                          <AlertTriangle className="h-4 w-4 text-rose-400" />
                          {section}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-sm text-slate-500 italic">No missing README sections detected</p>
                  )}
                </div>
              </div>
            </div>

          </div>

          {/* Right Column (Activity & Recommendations Engine) */}
          <div className="space-y-8">
            
            {/* Activity Summary */}
            <div className="layout-highlight-panel p-6 rounded-3xl backdrop-blur-md">
              <h3 className="text-lg font-extrabold text-white mb-4 flex items-center gap-2">
                <Clock className="text-cyan-400 h-5 w-5" />
                Repository Activity
              </h3>
              <div className="space-y-4">
                <div className="flex justify-between items-start py-2.5 border-b border-slate-800/40">
                  <span className="text-sm text-slate-300 mt-1">Languages Used</span>
                  <div className="flex flex-wrap gap-1.5 justify-end max-w-[200px]">
                    {report.primaryLanguage ? (
                      report.primaryLanguage.split(', ').map((lang) => (
                        <span key={lang} className="text-xs font-bold text-white px-2.5 py-1 rounded bg-cyan-500/10 border border-cyan-500/20">
                          {lang}
                        </span>
                      ))
                    ) : (
                      <span className="text-sm font-semibold text-slate-500">Unknown</span>
                    )}
                  </div>
                </div>
                <div className="flex justify-between items-center py-2.5 border-b border-slate-800/40">
                  <span className="text-sm text-slate-300">Last Commit Date</span>
                  <span className="text-sm font-bold text-white">{formatDate(report.lastCommitDate)}</span>
                </div>
                <div className="flex justify-between items-center py-2.5 border-b border-slate-800/40">
                  <span className="text-sm text-slate-300">Created Date</span>
                  <span className="text-sm font-bold text-white">{formatDate(report.createdDate)}</span>
                </div>
                <div className="flex justify-between items-center py-2.5">
                  <span className="text-sm text-slate-300">Last Updated (GitHub)</span>
                  <span className="text-sm font-bold text-white">{formatDate(report.lastUpdatedDate)}</span>
                </div>
              </div>
            </div>

            {/* Recommendations Module */}
            <div className="layout-highlight-panel p-6 rounded-3xl backdrop-blur-md">
              <h3 className="text-lg font-extrabold text-white mb-4 flex items-center gap-2">
                <Lightbulb className="text-cyan-400 h-5 w-5" />
                Recommendations Engine
              </h3>
              
              {report.recommendations?.length > 0 ? (
                <div className="space-y-3.5">
                  {report.recommendations.map((recommendation, index) => (
                    <div key={index} className="flex gap-3 p-4 rounded-xl border border-amber-500/20 bg-amber-500/5 text-slate-200 text-sm leading-relaxed shadow-sm hover:border-amber-500/35 transition-all">
                      <ShieldCheck className="h-5 w-5 text-amber-400 shrink-0 mt-0.5" />
                      <span>{recommendation}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-6 text-slate-400">
                  <CheckCircle2 className="h-10 w-10 text-emerald-500 mx-auto mb-2" />
                  <p className="text-sm">Your repository matches all checklist items perfectly! No recommendations needed.</p>
                </div>
              )}
            </div>

          </div>

        </div>
      </div>
    </div>
  );
}
