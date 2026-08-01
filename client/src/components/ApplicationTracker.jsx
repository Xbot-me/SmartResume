import React, { useState } from 'react';
import { Briefcase, Plus, Trash2, Calendar, Filter } from 'lucide-react';

const STAGES = ['Saved', 'Applied', 'Interview', 'Offer', 'Rejected'];

export default function ApplicationTracker({ applications, resumes, onSaveApplication, onDeleteApplication, showToast }) {
  const [editingApp, setEditingApp] = useState(null);
  const [filterStage, setFilterStage] = useState('All');

  const handleStartCreate = () => {
    setEditingApp({
      id: `app-${Date.now()}`,
      company: '',
      jobTitle: '',
      status: 'Applied',
      matchScore: 85,
      resumeVersionId: resumes[0]?.id || '',
      jobUrl: '',
      notes: '',
      appliedDate: new Date().toISOString().split('T')[0]
    });
  };

  const handleStageChange = (app, newStage) => {
    const updated = { ...app, status: newStage };
    onSaveApplication(updated);
    showToast(`Updated application status to ${newStage}!`, 'success');
  };

  const handleSaveModal = () => {
    if (!editingApp.company.trim() || !editingApp.jobTitle.trim()) {
      showToast('Please provide company name and job title.', 'error');
      return;
    }
    onSaveApplication(editingApp);
    setEditingApp(null);
    showToast('Application saved to tracker!', 'success');
  };

  const getInitials = (name) => {
    if (!name) return 'CO';
    const parts = name.trim().split(' ');
    if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
    return name.slice(0, 2).toUpperCase();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#242832] pb-4">
        <div>
          <h2 className="text-xl font-semibold text-slate-100 flex items-center gap-2">
            <Briefcase className="w-5 h-5 text-[#8ea88f]" />
            Application Workflow Tracker
          </h2>
          <p className="text-slate-400 text-xs mt-0.5">
            Track applications from Applied → Interview → Offer with ATS score context.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1 bg-[#0f1115] border border-[#242832] rounded px-1.5 py-1 text-xs">
            <Filter className="w-3 h-3 text-slate-400 ml-1" />
            <button
              onClick={() => setFilterStage('All')}
              className={`px-2 py-0.5 rounded text-xs font-medium ${filterStage === 'All' ? 'bg-[#242832] text-white' : 'text-slate-400 hover:text-slate-200'}`}
            >
              All ({applications.length})
            </button>
            {STAGES.map(stage => {
              const count = applications.filter(a => a.status === stage).length;
              return (
                <button
                  key={stage}
                  onClick={() => setFilterStage(stage)}
                  className={`px-2 py-0.5 rounded text-xs font-medium ${filterStage === stage ? 'bg-[#242832] text-white' : 'text-slate-400 hover:text-slate-200'}`}
                >
                  {stage} ({count})
                </button>
              );
            })}
          </div>

          <button
            onClick={handleStartCreate}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#587b5a] hover:bg-[#678b69] text-white text-xs font-medium"
          >
            <Plus className="w-3.5 h-3.5" /> Add Application
          </button>
        </div>
      </div>

      {editingApp && (
        <div className="editorial-panel p-5 rounded-xl border border-[#242832] space-y-4 max-w-xl mx-auto">
          <h3 className="text-sm font-semibold text-slate-200 border-b border-[#242832] pb-2">Add / Edit Job Application</h3>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-[11px] text-slate-400 font-medium uppercase">Company</label>
              <input
                type="text"
                value={editingApp.company}
                onChange={(e) => setEditingApp({ ...editingApp, company: e.target.value })}
                className="w-full bg-[#0f1115] border border-[#242832] rounded px-3 py-1.5 text-xs text-slate-200"
                placeholder="e.g. Stripe"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[11px] text-slate-400 font-medium uppercase">Job Title</label>
              <input
                type="text"
                value={editingApp.jobTitle}
                onChange={(e) => setEditingApp({ ...editingApp, jobTitle: e.target.value })}
                className="w-full bg-[#0f1115] border border-[#242832] rounded px-3 py-1.5 text-xs text-slate-200"
                placeholder="e.g. Senior Backend Engineer"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-[11px] text-slate-400 font-medium uppercase">Stage Status</label>
              <select
                value={editingApp.status}
                onChange={(e) => setEditingApp({ ...editingApp, status: e.target.value })}
                className="w-full bg-[#0f1115] border border-[#242832] rounded px-3 py-1.5 text-xs text-slate-200"
              >
                {STAGES.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-[11px] text-slate-400 font-medium uppercase">ATS Match Score (%)</label>
              <input
                type="number"
                value={editingApp.matchScore}
                onChange={(e) => setEditingApp({ ...editingApp, matchScore: Number(e.target.value) })}
                className="w-full bg-[#0f1115] border border-[#242832] rounded px-3 py-1.5 text-xs text-slate-200"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[11px] text-slate-400 font-medium uppercase">Notes & Interview Details</label>
            <textarea
              rows={3}
              value={editingApp.notes}
              onChange={(e) => setEditingApp({ ...editingApp, notes: e.target.value })}
              className="w-full bg-[#0f1115] border border-[#242832] rounded p-2.5 text-xs text-slate-200"
              placeholder="Recruiter contact details..."
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button onClick={() => setEditingApp(null)} className="px-3 py-1 text-xs text-slate-400">Cancel</button>
            <button onClick={handleSaveModal} className="px-4 py-1 rounded bg-[#587b5a] text-white text-xs font-medium">
              Save Application
            </button>
          </div>
        </div>
      )}

      {/* Stage Columns */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        {STAGES.map((stage) => {
          const stageApps = applications.filter(a => a.status === stage);
          return (
            <div key={stage} className="editorial-panel p-3.5 rounded-xl border border-[#242832] space-y-3 min-h-[400px] flex flex-col justify-between">
              <div className="space-y-3">
                <div className="flex items-center justify-between border-b border-[#242832] pb-2">
                  <h3 className="font-medium text-slate-300 text-xs uppercase tracking-wider flex items-center gap-1.5">
                    {stage}
                  </h3>
                  <span className="text-[10px] font-mono text-[#8ea88f] bg-[#0f1115] px-2 py-0.5 rounded border border-[#242832]">
                    {stageApps.length}
                  </span>
                </div>

                <div className="space-y-2.5">
                  {stageApps.map((app) => (
                    <div
                      key={app.id}
                      className="editorial-card p-3 rounded-lg border border-[#242832] space-y-2"
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-2">
                          <div className="w-6 h-6 rounded bg-[#242832] text-slate-300 flex items-center justify-center font-mono text-[10px] font-medium">
                            {getInitials(app.company)}
                          </div>
                          <div>
                            <h4 className="font-semibold text-slate-100 text-xs">{app.company}</h4>
                            <p className="text-[10px] text-slate-400">{app.jobTitle}</p>
                          </div>
                        </div>
                        <button
                          onClick={() => onDeleteApplication(app.id)}
                          className="text-slate-500 hover:text-rose-400 p-0.5"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>

                      <div className="flex items-center justify-between text-[10px] text-slate-400">
                        <span className="text-[#8ea88f] font-mono">
                          Match: {app.matchScore}%
                        </span>
                        <span>{app.appliedDate}</span>
                      </div>

                      {/* Soft Status Selector */}
                      <div className="pt-1.5 border-t border-[#242832] flex items-center justify-between gap-1 text-[10px]">
                        <span className="text-slate-500">Move:</span>
                        <div className="flex items-center gap-1">
                          {STAGES.filter(s => s !== stage).slice(0, 2).map(s => (
                            <button
                              key={s}
                              onClick={() => handleStageChange(app, s)}
                              className="px-1.5 py-0.5 rounded bg-[#0f1115] hover:bg-[#1c2029] text-slate-300 border border-[#242832]"
                            >
                              {s}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {stageApps.length === 0 && (
                <div className="text-center py-8 text-slate-600 text-xs italic">
                  No applications in {stage}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
