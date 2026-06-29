import React, { useState, useEffect } from 'react';
import { Shield, Users, BarChart3, List, Trash2, Calendar, Search, Award, AlertCircle, CheckCircle2 } from 'lucide-react';
import API from '../api';

export default function Admin() {
  const [activeTab, setActiveTab] = useState('stats'); // stats, users, logs
  const [stats, setStats] = useState(null);
  const [usersList, setUsersList] = useState([]);
  const [globalLogs, setGlobalLogs] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionLoading, setActionLoading] = useState(null);

  const fetchStats = async () => {
    try {
      const response = await API.get('/admin/stats');
      setStats(response.data);
    } catch (err) {
      setError('Failed to fetch platform statistics.');
    }
  };

  const fetchUsers = async () => {
    try {
      const response = await API.get('/admin/users');
      setUsersList(response.data);
    } catch (err) {
      setError('Failed to fetch user list.');
    }
  };

  const fetchLogs = async (query = '') => {
    try {
      const url = query ? `/admin/history?search=${encodeURIComponent(query)}` : '/admin/history';
      const response = await API.get(url);
      setGlobalLogs(response.data);
    } catch (err) {
      setError('Failed to fetch global analysis logs.');
    }
  };

  const loadTabData = async (tab) => {
    setLoading(true);
    setError('');
    
    if (tab === 'stats') {
      await fetchStats();
    } else if (tab === 'users') {
      await fetchUsers();
    } else if (tab === 'logs') {
      await fetchLogs(searchQuery);
    }
    
    setLoading(false);
  };

  useEffect(() => {
    loadTabData(activeTab);
  }, [activeTab]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchLogs(searchQuery);
  };

  const handleDeleteUser = async (userId) => {
    const adminEmail = localStorage.getItem('email');
    const user = usersList.find(u => u.id === userId);

    if (user?.email === adminEmail) {
      alert('You cannot delete your own logged-in admin account.');
      return;
    }

    if (!window.confirm(`Are you sure you want to delete user ${user?.fullName}? This will also delete ALL their repository analysis history records.`)) {
      return;
    }

    setActionLoading(userId);
    try {
      await API.delete(`/admin/users/${userId}`);
      setUsersList(usersList.filter(u => u.id !== userId));
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete user.');
    } finally {
      setActionLoading(null);
    }
  };

  const handleDeleteLog = async (logId) => {
    if (!window.confirm('Are you sure you want to delete this repository analysis record permanently?')) {
      return;
    }

    setActionLoading(logId);
    try {
      await API.delete(`/admin/history/${logId}`);
      setGlobalLogs(globalLogs.filter(log => log.id !== logId));
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete record.');
    } finally {
      setActionLoading(null);
    }
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return 'N/A';
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString();
    } catch (e) {
      return dateStr;
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-slate-900 py-10 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        
        {/* Header */}
        <div className="flex items-center gap-3 border-b border-slate-900 pb-6 mb-8">
          <div className="p-3 bg-indigo-500/10 rounded-2xl text-indigo-400">
            <Shield className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">Admin Dashboard</h1>
            <p className="text-sm text-slate-400 mt-1">Platform management, aggregated metrics, and global database moderation.</p>
          </div>
        </div>

        {error && (
          <div className="p-4 bg-rose-500/10 border border-rose-500/30 rounded-2xl text-sm text-rose-400 flex items-center gap-2 mb-6">
            <AlertCircle className="h-5 w-5 shrink-0" />
            {error}
          </div>
        )}

        {/* Tabs Bar */}
        <div className="flex gap-2 border-b border-slate-900 mb-8 pb-px">
          <button
            onClick={() => setActiveTab('stats')}
            className={`flex items-center gap-1.5 px-4 py-3 border-b-2 font-medium text-sm transition-all ${
              activeTab === 'stats' ? 'border-indigo-500 text-indigo-400' : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <BarChart3 className="h-4 w-4" />
            System Statistics
          </button>
          <button
            onClick={() => setActiveTab('users')}
            className={`flex items-center gap-1.5 px-4 py-3 border-b-2 font-medium text-sm transition-all ${
              activeTab === 'users' ? 'border-indigo-500 text-indigo-400' : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Users className="h-4 w-4" />
            User Accounts
          </button>
          <button
            onClick={() => setActiveTab('logs')}
            className={`flex items-center gap-1.5 px-4 py-3 border-b-2 font-medium text-sm transition-all ${
              activeTab === 'logs' ? 'border-indigo-500 text-indigo-400' : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <List className="h-4 w-4" />
            Global Logs
          </button>
        </div>

        {/* Tab Contents */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <div className="w-10 h-10 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin mb-4" />
            <p className="text-slate-400 text-sm">Fetching tab details...</p>
          </div>
        ) : (
          <div>
            {/* STATS TAB */}
            {activeTab === 'stats' && stats && (
              <div className="space-y-8 animate-fade-in">
                {/* Stats Counters Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  <div className="glass-panel p-6 rounded-2xl border border-slate-800">
                    <span className="text-xs text-slate-500 uppercase font-semibold tracking-wider">Total Users</span>
                    <h3 className="text-3xl font-extrabold text-white mt-2">{stats.totalUsers}</h3>
                  </div>

                  <div className="glass-panel p-6 rounded-2xl border border-slate-800">
                    <span className="text-xs text-slate-500 uppercase font-semibold tracking-wider">Total Repository Scans</span>
                    <h3 className="text-3xl font-extrabold text-white mt-2">{stats.totalAnalyses}</h3>
                  </div>

                  <div className="glass-panel p-6 rounded-2xl border border-slate-800">
                    <span className="text-xs text-slate-500 uppercase font-semibold tracking-wider">Avg Structure Score</span>
                    <h3 className="text-3xl font-extrabold text-indigo-400 mt-2">{stats.avgStructureScore}%</h3>
                  </div>

                  <div className="glass-panel p-6 rounded-2xl border border-slate-800">
                    <span className="text-xs text-slate-500 uppercase font-semibold tracking-wider">Avg Documentation Score</span>
                    <h3 className="text-3xl font-extrabold text-purple-400 mt-2">{stats.avgDocumentationScore}%</h3>
                  </div>
                </div>

                {/* Aggregated Breakdowns */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  {/* Language Distribution */}
                  <div className="glass-panel p-6 rounded-2xl border border-slate-800">
                    <h3 className="text-base font-bold text-white mb-6">Top Languages Analyzed</h3>
                    {Object.keys(stats.languageStats || {}).length > 0 ? (
                      <div className="space-y-4">
                        {Object.entries(stats.languageStats).map(([lang, count]) => {
                          const percentage = stats.totalAnalyses > 0 ? Math.round((count / stats.totalAnalyses) * 100) : 0;
                          return (
                            <div key={lang} className="space-y-1.5">
                              <div className="flex justify-between text-xs font-medium">
                                <span className="text-slate-300">{lang}</span>
                                <span className="text-slate-500">{count} scans ({percentage}%)</span>
                              </div>
                              <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden border border-slate-900">
                                <div className="bg-indigo-500 h-full rounded-full" style={{ width: `${percentage}%` }} />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <p className="text-xs text-slate-500 italic py-6 text-center">No language data available</p>
                    )}
                  </div>

                  {/* Status Distribution */}
                  <div className="glass-panel p-6 rounded-2xl border border-slate-800">
                    <h3 className="text-base font-bold text-white mb-6">Repository Status Distribution</h3>
                    {Object.keys(stats.statusStats || {}).length > 0 ? (
                      <div className="space-y-4">
                        {Object.entries(stats.statusStats).map(([status, count]) => {
                          const percentage = stats.totalAnalyses > 0 ? Math.round((count / stats.totalAnalyses) * 100) : 0;
                          const getBarColor = (s) => {
                            if (s.toLowerCase() === 'active') return 'bg-emerald-500';
                            if (s.toLowerCase() === 'moderate') return 'bg-amber-500';
                            return 'bg-rose-500';
                          };
                          return (
                            <div key={status} className="space-y-1.5">
                              <div className="flex justify-between text-xs font-medium">
                                <span className="text-slate-300 capitalize">{status.toLowerCase()}</span>
                                <span className="text-slate-500">{count} repos ({percentage}%)</span>
                              </div>
                              <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden border border-slate-900">
                                <div className={`${getBarColor(status)} h-full rounded-full`} style={{ width: `${percentage}%` }} />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <p className="text-xs text-slate-500 italic py-6 text-center">No status data available</p>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* USERS TAB */}
            {activeTab === 'users' && (
              <div className="glass-panel rounded-2xl border border-slate-800 overflow-hidden animate-fade-in">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-800 bg-slate-900/40 text-xs font-bold text-slate-400 uppercase tracking-wider">
                        <th className="p-4">Name</th>
                        <th className="p-4">Email</th>
                        <th className="p-4">Role</th>
                        <th className="p-4">Created Date</th>
                        <th className="p-4 text-center">Analyses Count</th>
                        <th className="p-4 text-center">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="text-sm text-slate-300 divide-y divide-slate-800/50">
                      {usersList.map((user) => (
                        <tr key={user.id} className="hover:bg-slate-900/20 transition-colors">
                          <td className="p-4 font-semibold text-white">{user.fullName}</td>
                          <td className="p-4 font-mono text-xs">{user.email}</td>
                          <td className="p-4">
                            <span className={`text-[10px] px-2 py-0.5 rounded border ${
                              user.role === 'ROLE_ADMIN' ? 'text-indigo-400 border-indigo-500/20 bg-indigo-500/5' : 'text-slate-400 border-slate-800'
                            }`}>
                              {user.role.replace('ROLE_', '')}
                            </span>
                          </td>
                          <td className="p-4 text-xs text-slate-500">{formatDate(user.createdAt)}</td>
                          <td className="p-4 text-center font-bold">{user.totalAnalyses}</td>
                          <td className="p-4 text-center">
                            <button
                              onClick={() => handleDeleteUser(user.id)}
                              disabled={actionLoading === user.id}
                              className="p-2 text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors disabled:opacity-50"
                              title="Delete User"
                            >
                              <Trash2 className="h-4.5 w-4.5" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* LOGS TAB */}
            {activeTab === 'logs' && (
              <div className="space-y-6 animate-fade-in">
                {/* Search Bar for logs specifically */}
                <form onSubmit={handleSearchSubmit} className="flex max-w-md gap-2">
                  <div className="relative flex-grow">
                    <Search className="absolute left-3 top-2.5 h-4.5 w-4.5 text-slate-500" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => {
                        setSearchQuery(e.target.value);
                        if (e.target.value === '') {
                          fetchLogs('');
                        }
                      }}
                      placeholder="Search email, repo name, owner..."
                      className="w-full bg-slate-900 border border-slate-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded-xl pl-10 pr-4 py-2 text-white outline-none transition-all placeholder:text-slate-600 text-sm"
                    />
                  </div>
                  <button
                    type="submit"
                    className="bg-indigo-600 hover:bg-indigo-500 px-5 py-2 rounded-xl text-sm font-medium text-white transition-colors"
                  >
                    Filter Logs
                  </button>
                </form>

                {/* Logs Table */}
                <div className="glass-panel rounded-2xl border border-slate-800 overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-slate-800 bg-slate-900/40 text-xs font-bold text-slate-400 uppercase tracking-wider">
                          <th className="p-4">Owner / Repo Name</th>
                          <th className="p-4">Language</th>
                          <th className="p-4 text-center">Structure</th>
                          <th className="p-4 text-center">Docs</th>
                          <th className="p-4 text-center">Status</th>
                          <th className="p-4">Analyzed At</th>
                          <th className="p-4 text-center">Action</th>
                        </tr>
                      </thead>
                      <tbody className="text-sm text-slate-300 divide-y divide-slate-800/50">
                        {globalLogs.map((log) => (
                          <tr key={log.id} className="hover:bg-slate-900/20 transition-colors">
                            <td className="p-4">
                              <div className="flex flex-col">
                                <span className="font-semibold text-white break-all">{log.repoOwner} / {log.repoName}</span>
                                <span className="text-[10px] text-slate-500 break-all">{log.repoUrl}</span>
                              </div>
                            </td>
                            <td className="p-4">
                              <span className="text-xs px-2 py-0.5 rounded bg-slate-800 text-slate-400 font-mono">
                                {log.primaryLanguage || 'Unknown'}
                              </span>
                            </td>
                            <td className="p-4 text-center font-semibold text-white">{log.structureScore}%</td>
                            <td className="p-4 text-center font-semibold text-white">{log.documentationScore}%</td>
                            <td className="p-4 text-center">
                              <span className={`text-[10px] px-2 py-0.5 rounded font-semibold border ${
                                log.repositoryStatus?.toLowerCase() === 'active' ? 'text-emerald-400 border-emerald-500/20 bg-emerald-500/5' :
                                log.repositoryStatus?.toLowerCase() === 'moderate' ? 'text-amber-400 border-amber-500/20 bg-amber-500/5' :
                                'text-rose-400 border-rose-500/20 bg-rose-500/5'
                              }`}>
                                {log.repositoryStatus}
                              </span>
                            </td>
                            <td className="p-4 text-xs text-slate-500">{formatDate(log.analyzedAt)}</td>
                            <td className="p-4 text-center">
                              <button
                                onClick={() => handleDeleteLog(log.id)}
                                disabled={actionLoading === log.id}
                                className="p-2 text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors disabled:opacity-50"
                                title="Delete Log Record"
                              >
                                <Trash2 className="h-4.5 w-4.5" />
                              </button>
                            </td>
                          </tr>
                        ))}
                        {globalLogs.length === 0 && (
                          <tr>
                            <td colSpan="7" className="p-8 text-center text-slate-500 italic">No analysis logs found in the platform database.</td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

      </div>
    </div>
  );
}
