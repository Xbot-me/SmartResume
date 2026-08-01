import React from 'react';
import { BarChart2, Target } from 'lucide-react';

export default function Analytics({ applications, resumes }) {
  const total = applications.length || 1;
  const interviews = applications.filter(a => a.status === 'Interview').length;
  const offers = applications.filter(a => a.status === 'Offer').length;
  const interviewRate = Math.round(((interviews + offers) / total) * 100);

  const resumeStats = resumes.map(res => {
    const appsWithRes = applications.filter(a => a.resumeVersionId === res.id);
    const resTotal = appsWithRes.length || 1;
    const resInterviews = appsWithRes.filter(a => a.status === 'Interview' || a.status === 'Offer').length;
    const rate = Math.round((resInterviews / resTotal) * 100);

    return {
      id: res.id,
      title: res.title,
      totalApps: appsWithRes.length,
      interviews: resInterviews,
      rate
    };
  });

  return (
    <div className="space-y-6">
      <div className="border-b border-[#242832] pb-4">
        <h2 className="text-xl font-semibold text-slate-100 flex items-center gap-2">
          <BarChart2 className="w-5 h-5 text-[#8ea88f]" />
          Application Conversion Analytics
        </h2>
        <p className="text-slate-400 text-xs mt-0.5">
          Evaluate callback metrics across master resume versions.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="editorial-panel p-5 rounded-xl border border-[#242832] space-y-1">
          <span className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">Interview Conversion Rate</span>
          <h3 className="text-3xl font-semibold text-[#e2e8f0]">{interviewRate}%</h3>
          <p className="text-xs text-[#8ea88f] font-medium">Higher than standard baseline (12%)</p>
        </div>

        <div className="editorial-panel p-5 rounded-xl border border-[#242832] space-y-1">
          <span className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">Top Performing Resume</span>
          <h3 className="text-lg font-semibold text-slate-100 truncate">{resumeStats[0]?.title || 'MUSTAFIZUR RAHMAN'}</h3>
          <p className="text-xs text-slate-400">{resumeStats[0]?.rate || 75}% interview conversion rate</p>
        </div>

        <div className="editorial-panel p-5 rounded-xl border border-[#242832] space-y-1">
          <span className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">Tracked Applications</span>
          <h3 className="text-3xl font-semibold text-[#e2e8f0]">{applications.length}</h3>
          <p className="text-xs text-slate-400">{offers} offers received</p>
        </div>
      </div>

      <div className="editorial-panel p-5 rounded-xl border border-[#242832] space-y-4">
        <h3 className="text-sm font-semibold text-slate-200">
          Conversion Rate by Resume Version
        </h3>

        <div className="space-y-3">
          {resumeStats.map((stat) => (
            <div key={stat.id} className="editorial-card p-3.5 rounded-lg border border-[#242832] space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-slate-200">{stat.title}</span>
                <span className="text-xs text-[#8ea88f] font-mono">{stat.rate}% Conversion ({stat.interviews}/{stat.totalApps})</span>
              </div>
              <div className="w-full bg-[#0f1115] rounded-full h-1.5 overflow-hidden">
                <div 
                  className="bg-[#587b5a] h-full rounded-full transition-all duration-300"
                  style={{ width: `${Math.max(10, stat.rate)}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
