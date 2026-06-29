import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { LayoutDashboard, History, ShieldAlert, LogOut, Key, User, Menu, X, Eye, EyeOff } from 'lucide-react';
import API from '../api';

export default function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [showOldPassword, setShowOldPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmNewPassword, setShowConfirmNewPassword] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const token = localStorage.getItem('token');
  const role = localStorage.getItem('role');
  const fullName = localStorage.getItem('fullName');

  const handleLogout = () => {
    localStorage.clear();
    navigate('/');
    setIsMenuOpen(false);
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    if (!oldPassword || !newPassword || !confirmNewPassword) {
      setError('All password fields are required');
      setLoading(false);
      return;
    }

    if (newPassword !== confirmNewPassword) {
      setError('New passwords do not match');
      setLoading(false);
      return;
    }

    try {
      await API.post('/users/change-password', {
        oldPassword,
        newPassword,
        confirmNewPassword,
      });
      setSuccess('Password changed successfully!');
      setOldPassword('');
      setNewPassword('');
      setConfirmNewPassword('');
      setShowOldPassword(false);
      setShowNewPassword(false);
      setShowConfirmNewPassword(false);
      setTimeout(() => {
        setIsModalOpen(false);
        setSuccess('');
      }, 2000);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to change password. Make sure old password is correct.');
    } finally {
      setLoading(false);
    }
  };

  const isActive = (path) => location.pathname === path;

  return (
    <>
      <nav className="sticky top-0 z-40 w-full border-b border-slate-800 bg-slate-950/70 backdrop-blur-md">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            {/* Logo */}
            <div className="flex items-center">
              <Link to="/" className="flex items-center gap-2 text-xl font-bold tracking-wider text-cyan-400">
                <span className="bg-gradient-to-r from-cyan-400 via-sky-400 to-purple-500 bg-clip-text text-transparent theme-text-glow-cyan">GitInsight</span>
              </Link>
            </div>

            {/* Desktop Navigation */}
            {token ? (
              <div className="hidden md:flex items-center gap-6">
                <Link
                  to="/"
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    isActive('/') ? 'text-cyan-400 bg-cyan-500/10 border border-cyan-500/20 theme-glow-cyan' : 'text-slate-300 hover:text-white hover:bg-slate-800/50'
                  }`}
                >
                  <LayoutDashboard className="h-4 w-4" />
                  Analyze
                </Link>
                <Link
                  to="/history"
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    isActive('/history') ? 'text-cyan-400 bg-cyan-500/10 border border-cyan-500/20 theme-glow-cyan' : 'text-slate-300 hover:text-white hover:bg-slate-800/50'
                  }`}
                >
                  <History className="h-4 w-4" />
                  History
                </Link>
                {role === 'ROLE_ADMIN' && (
                  <Link
                    to="/admin"
                    className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                      isActive('/admin') ? 'text-cyan-400 bg-cyan-500/10 border border-cyan-500/20 theme-glow-cyan' : 'text-slate-300 hover:text-white hover:bg-slate-800/50'
                    }`}
                  >
                    <ShieldAlert className="h-4 w-4" />
                    Admin Panel
                  </Link>
                )}

                {/* User Dropdown */}
                <div className="h-6 w-px bg-slate-800" />
                
                <div className="flex items-center gap-4">
                  <div className="flex flex-col text-right">
                    <span className="text-sm font-semibold text-slate-200">{fullName}</span>
                    <span className="text-xs text-slate-400 capitalize">{role?.replace('ROLE_', '').toLowerCase()}</span>
                  </div>
                  <button
                    onClick={() => setIsModalOpen(true)}
                    className="p-2 text-slate-400 hover:text-cyan-400 hover:bg-slate-800/50 rounded-lg transition-colors"
                    title="Change Password"
                  >
                    <Key className="h-4 w-4" />
                  </button>
                  <button
                    onClick={handleLogout}
                    className="flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 rounded-lg transition-colors"
                  >
                    <LogOut className="h-4 w-4" />
                    Log Out
                  </button>
                </div>
              </div>
            ) : (
              <div className="hidden md:flex items-center gap-4">
                <Link
                  to="/auth"
                  className="px-4 py-2 text-sm font-medium text-slate-300 hover:text-white transition-colors"
                >
                  Log In
                </Link>
                <Link
                  to="/auth?signup=true"
                  className="bg-cyan-600 hover:bg-purple-600 px-4 py-2 rounded-lg text-sm font-medium transition-all shadow-lg shadow-cyan-600/20 hover:shadow-purple-600/30 hover:scale-[1.02]"
                >
                  Sign Up
                </Link>
              </div>
            )}

            {/* Mobile Menu Button */}
            <div className="md:hidden">
              <button
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                className="p-2 text-slate-400 hover:text-white hover:bg-slate-800/50 rounded-lg transition-colors"
              >
                {isMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Navigation Dropdown */}
        {isMenuOpen && token && (
          <div className="md:hidden border-t border-slate-800 bg-slate-950 px-4 pt-2 pb-4 space-y-1">
            <Link
              to="/"
              onClick={() => setIsMenuOpen(false)}
              className={`flex items-center gap-2 px-3 py-2.5 rounded-lg text-base font-medium ${
                isActive('/') ? 'text-cyan-400 bg-cyan-500/10 border-l-2 border-cyan-400' : 'text-slate-300 hover:text-white hover:bg-slate-800/50'
              }`}
            >
              <LayoutDashboard className="h-5 w-5" />
              Analyze Repo
            </Link>
            <Link
              to="/history"
              onClick={() => setIsMenuOpen(false)}
              className={`flex items-center gap-2 px-3 py-2.5 rounded-lg text-base font-medium ${
                isActive('/history') ? 'text-cyan-400 bg-cyan-500/10 border-l-2 border-cyan-400' : 'text-slate-300 hover:text-white hover:bg-slate-800/50'
              }`}
            >
              <History className="h-5 w-5" />
              My History
            </Link>
            {role === 'ROLE_ADMIN' && (
              <Link
                to="/admin"
                onClick={() => setIsMenuOpen(false)}
                className={`flex items-center gap-2 px-3 py-2.5 rounded-lg text-base font-medium ${
                  isActive('/admin') ? 'text-cyan-400 bg-cyan-500/10 border-l-2 border-cyan-400' : 'text-slate-300 hover:text-white hover:bg-slate-800/50'
                }`}
              >
                <ShieldAlert className="h-5 w-5" />
                Admin Panel
              </Link>
            )}
            <div className="border-t border-slate-800 my-2 pt-2" />
            <div className="px-3 py-2 flex items-center justify-between">
              <div className="flex flex-col">
                <span className="text-sm font-semibold text-slate-200">{fullName}</span>
                <span className="text-xs text-slate-400 capitalize">{role?.replace('ROLE_', '').toLowerCase()}</span>
              </div>
              <button
                onClick={() => {
                  setIsMenuOpen(false);
                  setIsModalOpen(true);
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-slate-300 hover:text-cyan-400 border border-slate-800 hover:border-cyan-500/30 rounded-lg transition-colors"
              >
                <Key className="h-3.5 w-3.5" />
                Change Password
              </button>
            </div>
            <button
              onClick={handleLogout}
              className="flex w-full items-center gap-2 px-3 py-2.5 text-base font-medium text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 rounded-lg transition-colors"
            >
              <LogOut className="h-5 w-5" />
              Log Out
            </button>
          </div>
        )}
      </nav>

      {/* Change Password Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="w-full max-w-md border border-slate-800 bg-slate-900 rounded-2xl shadow-2xl p-6 relative">
            <button
              onClick={() => {
                setIsModalOpen(false);
                setShowOldPassword(false);
                setShowNewPassword(false);
                setShowConfirmNewPassword(false);
                setOldPassword('');
                setNewPassword('');
                setConfirmNewPassword('');
                setError('');
                setSuccess('');
              }}
              className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 hover:bg-slate-800 rounded-lg transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
            <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
              <Key className="text-cyan-400 h-5 w-5" />
              Change Password
            </h3>

            {error && (
              <div className="mb-4 p-3 bg-rose-500/10 border border-rose-500/30 rounded-lg text-sm text-rose-400">
                {error}
              </div>
            )}
            {success && (
              <div className="mb-4 p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-lg text-sm text-emerald-400">
                {success}
              </div>
            )}

            <form onSubmit={handlePasswordChange} className="space-y-4" noValidate>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Old Password</label>
                <div className="relative">
                  <input
                    type={showOldPassword ? 'text' : 'password'}
                    value={oldPassword}
                    onChange={(e) => setOldPassword(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 rounded-lg pl-3.5 pr-10 py-2 text-white outline-none transition-all"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowOldPassword(!showOldPassword)}
                    className="absolute right-3 top-2.5 text-slate-500 hover:text-slate-300"
                  >
                    {showOldPassword ? <EyeOff className="h-4.5 w-4.5" /> : <Eye className="h-4.5 w-4.5" />}
                  </button>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">New Password</label>
                <div className="relative">
                  <input
                    type={showNewPassword ? 'text' : 'password'}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 rounded-lg pl-3.5 pr-10 py-2 text-white outline-none transition-all"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPassword(!showNewPassword)}
                    className="absolute right-3 top-2.5 text-slate-500 hover:text-slate-300"
                  >
                    {showNewPassword ? <EyeOff className="h-4.5 w-4.5" /> : <Eye className="h-4.5 w-4.5" />}
                  </button>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Confirm New Password</label>
                <div className="relative">
                  <input
                    type={showConfirmNewPassword ? 'text' : 'password'}
                    value={confirmNewPassword}
                    onChange={(e) => setConfirmNewPassword(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 rounded-lg pl-3.5 pr-10 py-2 text-white outline-none transition-all"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmNewPassword(!showConfirmNewPassword)}
                    className="absolute right-3 top-2.5 text-slate-500 hover:text-slate-300"
                  >
                    {showConfirmNewPassword ? <EyeOff className="h-4.5 w-4.5" /> : <Eye className="h-4.5 w-4.5" />}
                  </button>
                </div>
              </div>
              <div className="pt-2 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setIsModalOpen(false);
                    setShowOldPassword(false);
                    setShowNewPassword(false);
                    setShowConfirmNewPassword(false);
                    setOldPassword('');
                    setNewPassword('');
                    setConfirmNewPassword('');
                    setError('');
                    setSuccess('');
                  }}
                  className="px-4 py-2 border border-slate-800 hover:border-slate-700 text-sm font-medium text-slate-300 hover:text-white rounded-lg transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="bg-cyan-600 hover:bg-purple-600 disabled:bg-cyan-600/50 px-4 py-2 rounded-lg text-sm font-medium text-white transition-colors flex items-center gap-1 hover:shadow-lg hover:shadow-purple-500/20"
                >
                  {loading ? 'Updating...' : 'Update Password'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
