import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Trash2, ExternalLink, Calendar, GitPullRequest, ShieldAlert, AlertCircle } from 'lucide-react';
import API from '../api';

export default function History() {
  const navigate = useNavigate();
  const [history, setHistory] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all'); // all, active, inactive
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleteLoading, setDeleteLoading] = useState(null);

  const fetchHistory = async (query = '') => {
    try {
      setLoading(true);
      const url = query ? `/history?search=${encodeURIComponent(query)}` : '/history';
      const response = await API.get(url);
      setHistory(response.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch analysis history.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchHistory(searchQuery);
  };

  const handleViewDetails = (record) => {
    // Redirect to results, parsing CSV strings to lists first to match results page format
    navigate('/results', { state: { report: record } });
  };

  const handleDelete = async (id, e) => {
    e.stopPropagation(); // Avoid triggering row view details click
    if (!window.confirm('Are you sure you want to delete this repository analysis from your history?')) {
      return;
    }

    setDeleteLoading(id);
    try {
      await API.delete(`/history/${id}`);
      setHistory(history.filter((item) => item.id !== id));
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete record.');
    } finally {
      setDeleteLoading(null);
    }
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } catch (e) {
      return dateStr;
    }
  };

  const getBadgeColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'active': return 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20';
      case 'moderate': return 'text-amber-400 bg-amber-500/10 border-amber-500/20';
      default: return 'text-rose-400 bg-rose-500/10 border-rose-500/20';
    }
  };

  const filteredHistory = history.filter((item) => {
    if (statusFilter === 'all') return true;
    if (statusFilter === 'active') return item.repositoryStatus?.toLowerCase() === 'active';
    if (statusFilter === 'inactive') {
      return item.repositoryStatus?.toLowerCase() === 'inactive' || item.repositoryStatus?.toLowerCase() === 'moderate';
    }
    return true;
  });

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-slate-900 py-10 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6 mb-8">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">Analysis History</h1>
            <p className="text-sm text-slate-400 mt-1">Review all your previously evaluated GitHub repositories.</p>

            {/* Status Filters */}
            <div className="flex gap-2 mt-4">
              {[
                { label: 'All Statuses', value: 'all' },
                { label: 'Active', value: 'active' },
                { label: 'Deactive', value: 'inactive' }
              ].map((pill) => (
                <button
                  key={pill.value}
                  type="button"
                  onClick={() => setStatusFilter(pill.value)}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                    statusFilter === pill.value
                      ? 'bg-indigo-600 border-indigo-500 text-white shadow-lg shadow-indigo-600/20'
                      : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {pill.label}
                </button>
              ))}
            </div>
          </div>

          {/* Search Bar */}
          <form onSubmit={handleSearchSubmit} className="flex max-w-md w-full gap-2 self-end md:self-auto">
            <div className="relative flex-grow">
              <Search className="absolute left-3 top-2.5 h-4.5 w-4.5 text-slate-500" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  if (e.target.value === '') {
                    fetchHistory('');
                  }
                }}
                placeholder="Search by repo or owner name..."
                className="w-full bg-slate-900 border border-slate-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded-xl pl-10 pr-4 py-2 text-white outline-none transition-all placeholder:text-slate-600 text-sm"
              />
            </div>
            <button
              type="submit"
              className="bg-indigo-600 hover:bg-indigo-500 px-4 py-2 rounded-xl text-sm font-medium text-white transition-colors"
            >
              Search
            </button>
          </form>
        </div>

        {/* Content */}
        {error && (
          <div className="p-4 bg-rose-500/10 border border-rose-500/30 rounded-2xl text-sm text-rose-400 flex items-center gap-2 mb-6">
            <AlertCircle className="h-5 w-5 shrink-0" />
            {error}
          </div>
        )}

        {loading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <div className="w-10 h-10 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin mb-4" />
            <p className="text-slate-400 text-sm">Loading history records...</p>
          </div>
        ) : history.length === 0 ? (
          <div className="glass-panel py-20 rounded-3xl border border-slate-800 text-center">
            <GitPullRequest className="h-12 w-12 text-slate-600 mx-auto mb-4" />
            <h3 className="text-lg font-bold text-white mb-1">No Analyses Yet</h3>
            <p className="text-sm text-slate-400 max-w-sm mx-auto mb-6">Enter a repository URL on the dashboard to generate your first quality report card.</p>
            <button
              onClick={() => navigate('/')}
              className="bg-indigo-600 hover:bg-indigo-500 px-5 py-2.5 rounded-xl text-sm font-medium text-white transition-colors"
            >
              Analyze Now
            </button>
          </div>
        ) : filteredHistory.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredHistory.map((record) => (
              <div
                key={record.id}
                onClick={() => handleViewDetails(record)}
                className="glass-panel glass-panel-hover p-6 rounded-2xl border border-slate-800 cursor-pointer transition-all flex flex-col justify-between group"
              >
                <div>
                  {/* Top Bar */}
                  <div className="flex justify-between items-start gap-2 mb-3">
                    <span className="text-xs text-slate-500 flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5" />
                      {formatDate(record.analyzedAt)}
                    </span>
                    <span className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold border ${getBadgeColor(record.repositoryStatus)}`}>
                      {record.repositoryStatus}
                    </span>
                  </div>

                  {/* Title */}
                  <h3 className="text-base font-bold text-white group-hover:text-indigo-400 transition-colors break-all mb-1">
                    {record.repoOwner} / {record.repoName}
                  </h3>
                  <p className="text-xs text-slate-400 line-clamp-2 mb-4">
                    {record.description || 'No description provided.'}
                  </p>
                </div>

                {/* Score Indicators & Delete Actions */}
                <div className="border-t border-slate-800/60 pt-4 flex items-center justify-between">
                  <div className="flex gap-4">
                    <div className="flex flex-col">
                      <span className="text-[10px] text-slate-500 uppercase tracking-wider">Structure</span>
                      <span className="text-sm font-bold text-white">{record.structureScore}%</span>
                    </div>
                    <div className="flex flex-col">
                      <span className="text-[10px] text-slate-500 uppercase tracking-wider">Docs</span>
                      <span className="text-sm font-bold text-white">{record.documentationScore}%</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={(e) => handleDelete(record.id, e)}
                      disabled={deleteLoading === record.id}
                      className="p-2 text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors"
                      title="Delete Record"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                    <span className="p-2 text-slate-400 group-hover:text-indigo-400 rounded-lg transition-colors">
                      <ExternalLink className="h-4 w-4" />
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="glass-panel py-20 rounded-3xl border border-slate-800 text-center animate-fade-in">
            <ShieldAlert className="h-12 w-12 text-slate-600 mx-auto mb-4" />
            <h3 className="text-lg font-bold text-white mb-1">No Matching Records</h3>
            <p className="text-sm text-slate-400 max-w-sm mx-auto mb-6">No repository matches the selected status filter in your history.</p>
          </div>
        )}

      </div>
    </div>
  );
}
