import React, { useState, useEffect } from 'react';
import { Sparkles, FileText, Briefcase, BarChart2, Settings, Zap, CheckCircle2, AlertCircle, Lock, LogOut, User } from 'lucide-react';
import Dashboard from './components/Dashboard.jsx';
import ResumeManager from './components/ResumeManager.jsx';
import CopilotStudio from './components/CopilotStudio.jsx';
import ApplicationTracker from './components/ApplicationTracker.jsx';
import Analytics from './components/Analytics.jsx';
import SettingsModal from './components/SettingsModal.jsx';
import AuthModal from './components/AuthModal.jsx';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [resumes, setResumes] = useState([]);
  const [applications, setApplications] = useState([]);
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('copilot_auth_token') || '');
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [apiKey, setApiKey] = useState(localStorage.getItem('copilot_api_key') || '');
  const [apiProvider, setApiProvider] = useState(localStorage.getItem('copilot_api_provider') || 'gemini');
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [toast, setToast] = useState(null);

  // Check auth session on load
  useEffect(() => {
    checkSession();
  }, [token]);

  const checkSession = async () => {
    try {
      const authToken = token || localStorage.getItem('copilot_auth_token');
      if (!authToken) {
        // Auto-login default user for seamless experience
        handleAutoLoginDefault();
        return;
      }

      const res = await fetch('/api/auth/me', {
        headers: { Authorization: `Bearer ${authToken}` }
      });
      if (res.ok) {
        const data = await res.json();
        setUser(data.user);
        fetchResumes(authToken);
        fetchApplications(authToken);
      } else {
        handleAutoLoginDefault();
      }
    } catch (err) {
      handleAutoLoginDefault();
    }
  };

  const handleAutoLoginDefault = async () => {
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'mustafizur.dev101@gmail.com', password: 'password123' })
      });
      if (res.ok) {
        const data = await res.json();
        setUser(data.user);
        setToken(data.token);
        localStorage.setItem('copilot_auth_token', data.token);
        fetchResumes(data.token);
        fetchApplications(data.token);
      }
    } catch (err) {
      console.error('Auto login default failed:', err);
    }
  };

  const getAuthHeaders = (overrideToken) => {
    const activeToken = overrideToken || token || localStorage.getItem('copilot_auth_token');
    return {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${activeToken}`
    };
  };

  const fetchResumes = async (overrideToken) => {
    try {
      const res = await fetch('/api/resumes', { headers: getAuthHeaders(overrideToken) });
      if (res.ok) {
        const data = await res.json();
        setResumes(data);
      }
    } catch (err) {
      console.error('Failed to fetch resumes:', err);
    }
  };

  const fetchApplications = async (overrideToken) => {
    try {
      const res = await fetch('/api/applications', { headers: getAuthHeaders(overrideToken) });
      if (res.ok) {
        const data = await res.json();
        setApplications(data);
      }
    } catch (err) {
      console.error('Failed to fetch applications:', err);
    }
  };

  const showToast = (message, type = 'info') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  const handleSaveResume = async (resume) => {
    try {
      const res = await fetch('/api/resumes', {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(resume)
      });
      if (res.status === 401) {
        setIsAuthOpen(true);
        return;
      }
      const saved = await res.json();
      setResumes(prev => {
        const idx = prev.findIndex(r => r.id === saved.id);
        if (idx >= 0) {
          const updated = [...prev];
          updated[idx] = saved;
          return updated;
        }
        return [saved, ...prev];
      });
    } catch (err) {
      showToast('Error saving resume', 'error');
    }
  };

  const handleDeleteResume = async (id) => {
    try {
      await fetch(`/api/resumes/${id}`, {
        method: 'DELETE',
        headers: getAuthHeaders()
      });
      setResumes(prev => prev.filter(r => r.id !== id));
      showToast('Resume deleted', 'info');
    } catch (err) {
      showToast('Error deleting resume', 'error');
    }
  };

  const handleSaveApplication = async (app) => {
    try {
      const res = await fetch('/api/applications', {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(app)
      });
      if (res.status === 401) {
        setIsAuthOpen(true);
        return;
      }
      const saved = await res.json();
      setApplications(prev => {
        const idx = prev.findIndex(a => a.id === saved.id);
        if (idx >= 0) {
          const updated = [...prev];
          updated[idx] = saved;
          return updated;
        }
        return [saved, ...prev];
      });
    } catch (err) {
      showToast('Error saving application', 'error');
    }
  };

  const handleDeleteApplication = async (id) => {
    try {
      await fetch(`/api/applications/${id}`, {
        method: 'DELETE',
        headers: getAuthHeaders()
      });
      setApplications(prev => prev.filter(a => a.id !== id));
      showToast('Application deleted', 'info');
    } catch (err) {
      showToast('Error deleting application', 'error');
    }
  };

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
    } catch (e) {}
    localStorage.removeItem('copilot_auth_token');
    setUser(null);
    setToken('');
    setResumes([]);
    setApplications([]);
    showToast('Logged out successfully.', 'info');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#0f1115] text-[#e2e8f0] font-sans">
      {/* Toast Notification */}
      {toast && (
        <div className={`fixed top-5 right-5 z-50 px-4 py-3 rounded-lg border text-xs font-medium flex items-center gap-2 shadow-lg ${
          toast.type === 'success' ? 'bg-[#182419] border-[#39533a] text-[#8ea88f]' :
          toast.type === 'error' ? 'bg-[#2b181b] border-[#4a2428] text-[#f87171]' :
          'bg-[#161920] border-[#242832] text-slate-200'
        }`}>
          {toast.type === 'success' ? <CheckCircle2 className="w-4 h-4 text-[#8ea88f]" /> : <AlertCircle className="w-4 h-4 text-amber-400" />}
          {toast.message}
        </div>
      )}

      {/* Main Navbar */}
      <header className="sticky top-0 z-40 bg-[#161920]/90 backdrop-blur border-b border-[#242832]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between">
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => setActiveTab('dashboard')}>
            <div className="w-7 h-7 rounded-md bg-[#587b5a] flex items-center justify-center text-white font-bold text-xs">
              <Zap className="w-4 h-4 fill-current" />
            </div>
            <div>
              <span className="font-semibold text-sm tracking-tight text-white flex items-center gap-2">
                JobCopilot <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#182419] text-[#8ea88f] border border-[#39533a] font-normal">POSTGRES + AUTH</span>
              </span>
            </div>
          </div>

          {/* Understated Navigation */}
          <nav className="hidden md:flex items-center gap-1 text-xs">
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`px-3 py-1.5 rounded-md font-medium transition-all flex items-center gap-1.5 ${
                activeTab === 'dashboard' ? 'bg-[#242832] text-white border border-[#333846]' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Dashboard
            </button>
            <button
              onClick={() => setActiveTab('copilot')}
              className={`px-3 py-1.5 rounded-md font-medium transition-all flex items-center gap-1.5 ${
                activeTab === 'copilot' ? 'bg-[#242832] text-white border border-[#333846]' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Copilot Studio
            </button>
            <button
              onClick={() => setActiveTab('resumes')}
              className={`px-3 py-1.5 rounded-md font-medium transition-all flex items-center gap-1.5 ${
                activeTab === 'resumes' ? 'bg-[#242832] text-white border border-[#333846]' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Resumes ({resumes.length})
            </button>
            <button
              onClick={() => setActiveTab('tracker')}
              className={`px-3 py-1.5 rounded-md font-medium transition-all flex items-center gap-1.5 ${
                activeTab === 'tracker' ? 'bg-[#242832] text-white border border-[#333846]' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Tracker ({applications.length})
            </button>
            <button
              onClick={() => setActiveTab('analytics')}
              className={`px-3 py-1.5 rounded-md font-medium transition-all flex items-center gap-1.5 ${
                activeTab === 'analytics' ? 'bg-[#242832] text-white border border-[#333846]' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Analytics
            </button>
          </nav>

          {/* User Auth Profile / Login Button */}
          <div className="flex items-center gap-2 text-xs">
            {user ? (
              <div className="flex items-center gap-2">
                <span className="text-slate-300 font-medium hidden sm:inline">{user.fullName || user.email}</span>
                <button
                  onClick={handleLogout}
                  className="p-1.5 rounded-md hover:bg-[#242832] text-slate-400 hover:text-rose-400 border border-[#242832]"
                  title="Logout"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <button
                onClick={() => setIsAuthOpen(true)}
                className="px-3 py-1.5 rounded-md bg-[#587b5a] hover:bg-[#678b69] text-white font-medium flex items-center gap-1"
              >
                <Lock className="w-3 h-3" /> Sign In
              </button>
            )}

            <button
              onClick={() => setIsSettingsOpen(true)}
              className="p-1.5 rounded-md hover:bg-[#242832] text-slate-400 hover:text-slate-200 transition-all border border-[#242832]"
              title="Settings"
            >
              <Settings className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {activeTab === 'dashboard' && (
          <Dashboard
            setActiveTab={setActiveTab}
            resumes={resumes}
            applications={applications}
            onStartCopilot={() => setActiveTab('copilot')}
          />
        )}

        {activeTab === 'copilot' && (
          <CopilotStudio
            resumes={resumes}
            onSaveResume={handleSaveResume}
            onSaveApplication={handleSaveApplication}
            showToast={showToast}
            apiKey={apiKey}
          />
        )}

        {activeTab === 'resumes' && (
          <ResumeManager
            resumes={resumes}
            onSaveResume={handleSaveResume}
            onDeleteResume={handleDeleteResume}
            showToast={showToast}
          />
        )}

        {activeTab === 'tracker' && (
          <ApplicationTracker
            applications={applications}
            resumes={resumes}
            onSaveApplication={handleSaveApplication}
            onDeleteApplication={handleDeleteApplication}
            showToast={showToast}
          />
        )}

        {activeTab === 'analytics' && (
          <Analytics applications={applications} resumes={resumes} />
        )}
      </main>

      {/* Settings Modal */}
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        apiKey={apiKey}
        setApiKey={(key) => {
          setApiKey(key);
          localStorage.setItem('copilot_api_key', key);
        }}
        apiProvider={apiProvider}
        setApiProvider={(provider) => {
          setApiProvider(provider);
          localStorage.setItem('copilot_api_provider', provider);
        }}
        showToast={showToast}
      />

      {/* Auth Modal */}
      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        onAuthSuccess={(userData, userToken) => {
          setUser(userData);
          setToken(userToken);
          fetchResumes(userToken);
          fetchApplications(userToken);
        }}
        showToast={showToast}
      />
    </div>
  );
}
