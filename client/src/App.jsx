import React, { useState, useEffect } from 'react';
import { Sparkles, FileText, Briefcase, BarChart2, Settings, Zap, CheckCircle2, AlertCircle, Layers } from 'lucide-react';
import Dashboard from './components/Dashboard.jsx';
import ResumeManager from './components/ResumeManager.jsx';
import CopilotStudio from './components/CopilotStudio.jsx';
import ApplicationTracker from './components/ApplicationTracker.jsx';
import Analytics from './components/Analytics.jsx';
import SettingsModal from './components/SettingsModal.jsx';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [resumes, setResumes] = useState([]);
  const [applications, setApplications] = useState([]);
  const [apiKey, setApiKey] = useState(localStorage.getItem('copilot_api_key') || '');
  const [apiProvider, setApiProvider] = useState(localStorage.getItem('copilot_api_provider') || 'gemini');
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [toast, setToast] = useState(null);

  // Load initial resumes & applications from backend
  useEffect(() => {
    fetchResumes();
    fetchApplications();
  }, []);

  const fetchResumes = async () => {
    try {
      const res = await fetch('/api/resumes');
      const data = await res.json();
      setResumes(data);
    } catch (err) {
      console.error('Failed to fetch resumes:', err);
    }
  };

  const fetchApplications = async () => {
    try {
      const res = await fetch('/api/applications');
      const data = await res.json();
      setApplications(data);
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
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(resume)
      });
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
      await fetch(`/api/resumes/${id}`, { method: 'DELETE' });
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
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(app)
      });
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
      await fetch(`/api/applications/${id}`, { method: 'DELETE' });
      setApplications(prev => prev.filter(a => a.id !== id));
      showToast('Application deleted', 'info');
    } catch (err) {
      showToast('Error deleting application', 'error');
    }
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

      {/* Main Navbar - Understated Editorial Linear Style */}
      <header className="sticky top-0 z-40 bg-[#161920]/90 backdrop-blur border-b border-[#242832]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between">
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => setActiveTab('dashboard')}>
            <div className="w-7 h-7 rounded-md bg-[#587b5a] flex items-center justify-center text-white font-bold text-xs">
              <Zap className="w-4 h-4 fill-current" />
            </div>
            <div>
              <span className="font-semibold text-sm tracking-tight text-white flex items-center gap-2">
                JobCopilot <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#182419] text-[#8ea88f] border border-[#39533a] font-normal">SAGE</span>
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

          {/* Action Buttons */}
          <div className="flex items-center gap-3">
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
    </div>
  );
}
