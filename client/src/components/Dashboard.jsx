import React, { useState } from 'react';
import { Sparkles, FileText, Briefcase, ChevronRight, Clock, ArrowRight } from 'lucide-react';

export default function Dashboard({ setActiveTab, resumes, applications, onStartCopilot }) {
  const [filterStage, setFilterStage] = useState('All');

  const activeApps = applications.filter(a => a.status !== 'Rejected');
  const interviews = applications.filter(a => a.status === 'Interview');
  const offers = applications.filter(a => a.status === 'Offer');
  
  const avgScore = Math.round(
    applications.reduce((acc, curr) => acc + (curr.matchScore || 0), 0) / (applications.length || 1)
  );

  const filteredApplications = filterStage === 'All'
    ? applications
    : applications.filter(a => a.status === filterStage);

  // Company Initials Helper
  const getInitials = (name) => {
    if (!name) return 'CO';
    const parts = name.trim().split(' ');
    if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
    return name.slice(0, 2).toUpperCase();
  };

  return (
    <div className="space-y-6">
      {/* Hero Banner - Linear / Notion Editorial Style */}
      <div className="rounded-xl editorial-panel p-6 border border-[#242832] bg-[#161920] space-y-4">
        <div className="max-w-3xl space-y-3">
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded bg-[#182419] text-[#8ea88f] border border-[#39533a] text-xs font-medium">
            <Sparkles className="w-3.5 h-3.5 text-[#8ea88f]" />
            AI Application Pipeline Active
          </div>
          <h1 className="text-2xl md:text-3xl font-semibold tracking-tight text-[#e2e8f0] leading-snug">
            Land more interviews with your AI Job Application <span className="text-[#8ea88f]">Copilot</span>
          </h1>
          <p className="text-slate-400 text-sm leading-relaxed">
            Parse job descriptions, run ATS matching, generate tailored cover letters & recruiter messages, and track applications with precision.
          </p>
          <div className="flex flex-wrap gap-3 pt-1">
            {/* Primary Action: Solid Muted Sage Accent */}
            <button
              onClick={() => {
                onStartCopilot();
                setActiveTab('copilot');
              }}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md bg-[#587b5a] hover:bg-[#678b69] text-white text-xs font-medium transition-colors shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8ea88f]"
            >
              Tailor Resume for Job
            </button>

            {/* Secondary Action: Subtle Outline */}
            <button
              onClick={() => setActiveTab('resumes')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md bg-transparent hover:bg-[#1c2029] text-slate-300 text-xs font-medium border border-[#242832] transition-colors"
            >
              Manage Resumes ({resumes.length})
            </button>
          </div>
        </div>
      </div>

      {/* Top Grid: 2x2 Stats Cards + Funnel Activity Card */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* 2x2 Minimal Stats Grid (No colored circles / icons) */}
        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="editorial-card p-5 rounded-xl border border-[#242832] space-y-2">
            <p className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">Active Applications</p>
            <h3 className="text-3xl font-semibold text-[#e2e8f0]">{activeApps.length}</h3>
            <p className="text-xs text-amber-400 font-medium">
              {interviews.length} in interview phase
            </p>
          </div>

          <div className="editorial-card p-5 rounded-xl border border-[#242832] space-y-2">
            <p className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">Avg ATS Match Score</p>
            <h3 className="text-3xl font-semibold text-[#e2e8f0]">{avgScore}%</h3>
            <p className="text-xs text-[#8ea88f]">
              Target threshold: &gt; 80%
            </p>
          </div>

          <div className="editorial-card p-5 rounded-xl border border-[#242832] space-y-2">
            <p className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">Job Offers</p>
            <h3 className="text-3xl font-semibold text-[#8ea88f]">{offers.length}</h3>
            <p className="text-xs text-slate-400">
              {offers.length === 0 ? "You're close! Tailor next application." : `${offers.length} offers received`}
            </p>
          </div>

          <div className="editorial-card p-5 rounded-xl border border-[#242832] space-y-2">
            <p className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">Master Resumes</p>
            <h3 className="text-3xl font-semibold text-[#e2e8f0]">{resumes.length}</h3>
            <p className="text-xs text-slate-400">Target profiles ready</p>
          </div>
        </div>

        {/* Right Funnel Activity Card */}
        <div className="lg:col-span-5 editorial-panel p-5 rounded-xl border border-[#242832] flex flex-col justify-between space-y-4">
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-[#242832] pb-3">
              <h3 className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
                Pipeline Conversion
              </h3>
              <span className="text-xs text-slate-400 flex items-center gap-1">
                <Clock className="w-3 h-3 text-[#8ea88f]" /> Avg 4 days to response
              </span>
            </div>

            {/* Funnel Progress Bars */}
            <div className="space-y-3 text-xs">
              <div className="space-y-1">
                <div className="flex justify-between text-slate-300">
                  <span>Applications</span>
                  <span className="font-mono text-[#e2e8f0]">{applications.length}</span>
                </div>
                <div className="w-full bg-[#0f1115] h-1.5 rounded-full overflow-hidden">
                  <div className="bg-[#587b5a] h-full w-full" />
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-slate-300">
                  <span>Interviews</span>
                  <span className="font-mono text-amber-400">{interviews.length}</span>
                </div>
                <div className="w-full bg-[#0f1115] h-1.5 rounded-full overflow-hidden">
                  <div 
                    className="bg-amber-500/80 h-full transition-all"
                    style={{ width: `${Math.max(10, (interviews.length / (applications.length || 1)) * 100)}%` }}
                  />
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-slate-300">
                  <span>Offers</span>
                  <span className="font-mono text-[#8ea88f]">{offers.length}</span>
                </div>
                <div className="w-full bg-[#0f1115] h-1.5 rounded-full overflow-hidden">
                  <div 
                    className="bg-[#8ea88f] h-full transition-all"
                    style={{ width: `${Math.max(5, (offers.length / (applications.length || 1)) * 100)}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="p-3 rounded bg-[#0f1115] border border-[#242832] text-xs text-slate-400 flex items-center justify-between">
            <span>Tailored resumes improve conversion rate</span>
            <button 
              onClick={() => setActiveTab('copilot')}
              className="text-[#8ea88f] font-medium hover:underline flex items-center gap-0.5"
            >
              Start <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Bottom Section: Recent Applications & Master Resumes */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Applications List */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#242832] pb-3">
            <h3 className="text-sm font-semibold text-slate-200">
              Recent Applications
            </h3>

            {/* Understated Filter Chips */}
            <div className="flex items-center gap-1 bg-[#0f1115] p-1 rounded border border-[#242832] text-xs">
              {['All', 'Applied', 'Interview', 'Offer'].map(stage => (
                <button
                  key={stage}
                  onClick={() => setFilterStage(stage)}
                  className={`px-2.5 py-0.5 rounded font-medium transition-all ${
                    filterStage === stage ? 'bg-[#242832] text-white' : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {stage}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2.5">
            {filteredApplications.slice(0, 4).map((app) => (
              <div 
                key={app.id}
                className="editorial-card p-3.5 rounded-lg border border-[#242832] hover:bg-[#1c2029] transition-colors flex items-center justify-between relative overflow-hidden"
              >
                <div className="flex items-center gap-3">
                  {/* Subtle Initials Avatar */}
                  <div className="w-8 h-8 rounded bg-[#242832] text-slate-300 flex items-center justify-center font-mono text-xs font-medium">
                    {getInitials(app.company)}
                  </div>

                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <h4 className="font-semibold text-slate-100 text-xs">{app.company}</h4>
                      <span className="text-xs text-slate-400">• {app.jobTitle}</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-slate-400">
                      <span>Applied: {app.appliedDate}</span>
                      <span>•</span>
                      <span className="text-[#8ea88f] font-mono">Match: {app.matchScore}%</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  {/* Soft Muted Badges */}
                  <span className={`px-2.5 py-0.5 rounded text-xs font-medium ${
                    app.status === 'Offer' ? 'bg-[#16281e] text-[#34d399] border border-[#234230]' :
                    app.status === 'Interview' ? 'bg-[#2d2415] text-[#eab308] border border-[#42351e]' :
                    app.status === 'Applied' ? 'bg-[#182419] text-[#8ea88f] border border-[#283c29]' :
                    'bg-[#2b181b] text-[#f87171] border border-[#4a2428]'
                  }`}>
                    {app.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Master Resumes Card */}
        <div className="space-y-4">
          <div className="flex items-center justify-between border-b border-[#242832] pb-3">
            <h3 className="text-sm font-semibold text-slate-200">
              Master Resumes
            </h3>
            <button 
              onClick={() => setActiveTab('resumes')}
              className="text-xs text-[#8ea88f] font-medium hover:underline"
            >
              + Add Version
            </button>
          </div>

          <div className="space-y-2.5">
            {resumes.map((res) => (
              <div 
                key={res.id} 
                className="editorial-card p-3.5 rounded-lg border border-[#242832] space-y-2"
              >
                <div className="flex items-center justify-between">
                  <h4 className="font-semibold text-slate-100 text-xs">{res.title}</h4>
                  <span className="text-[10px] font-mono text-[#8ea88f] bg-[#182419] px-2 py-0.5 rounded border border-[#283c29]">
                    {res.skills?.length || 0} skills
                  </span>
                </div>
                <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">{res.summary}</p>

                <div className="flex flex-wrap items-center gap-1 pt-1">
                  {(res.skills || []).slice(0, 3).map((s, idx) => (
                    <span key={idx} className="text-[10px] bg-[#0f1115] text-slate-300 px-2 py-0.5 rounded border border-[#242832]">
                      {s}
                    </span>
                  ))}
                  {(res.skills || []).length > 3 && (
                    <span className="text-[10px] text-slate-400 pl-1 font-mono">
                      +{(res.skills || []).length - 3} more
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
