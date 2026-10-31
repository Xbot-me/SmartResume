import React, { useState, useRef } from 'react';
import { Sparkles, FileText, CheckCircle2, AlertTriangle, Wand2, Copy, Download, Save, Zap, ArrowRight, ShieldCheck, Check, Clock } from 'lucide-react';
import html2pdf from 'html2pdf.js';

export default function CopilotStudio({ resumes, onSaveResume, onSaveApplication, showToast, apiKey }) {
  const [selectedResumeId, setSelectedResumeId] = useState(resumes[0]?.id || '');
  const [jobTitle, setJobTitle] = useState('Senior Backend / Full-Stack Engineer');
  const [companyName, setCompanyName] = useState('Stripe');
  const [jobText, setJobText] = useState(`Senior Full-Stack / Backend Engineer - Stripe

Requirements:
- 5+ years of experience with Go, Node.js, PHP, React, and Next.js
- Production experience with Flutter mobile apps and API backend design
- Hands-on expertise with Docker, Kubernetes, CI/CD pipelines, and Redis
- Deep understanding of database query optimization (MySQL / PostgreSQL at 200k+ scale)
- Experience handling high-concurrency microservices, DDoS security mitigation, and real-time WebSockets`);

  const [loading, setLoading] = useState(false);
  const [activeStep, setActiveStep] = useState(1); // 1: Input, 2: Document View & Analytics

  // Pipeline Output States
  const [parsedData, setParsedData] = useState(null);
  const [matchResult, setMatchResult] = useState(null);
  const [copilotAssets, setCopilotAssets] = useState(null);
  const [tailoredSkills, setTailoredSkills] = useState([]);
  const [isSavedToHub, setIsSavedToHub] = useState(false);

  const documentRef = useRef(null);

  const selectedResume = resumes.find(r => r.id === selectedResumeId) || resumes[0];

  const handleRunPipeline = async () => {
    if (!jobText.trim()) {
      showToast('Please paste a job description.', 'error');
      return;
    }

    setLoading(true);
    setIsSavedToHub(false);
    try {
      const parseRes = await fetch('/api/copilot/parse', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          resumeText: selectedResume ? `${selectedResume.summary}\n${(selectedResume.skills || []).join(', ')}\n${(selectedResume.experience || []).join('\n')}` : jobText,
          jobText,
          companyName,
          jobTitle
        })
      });
      const parseResult = await parseRes.json();
      setParsedData(parseResult);

      const matchRes = await fetch('/api/copilot/match', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          resume: parseResult.parsedResume,
          job: parseResult.parsedJob
        })
      });
      const matchData = await matchRes.json();
      setMatchResult(matchData);

      const genRes = await fetch('/api/copilot/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          resume: parseResult.parsedResume,
          job: parseResult.parsedJob,
          matchResult: matchData,
          apiKey
        })
      });
      const genAssets = await genRes.json();
      setCopilotAssets(genAssets);

      const mergedSkills = Array.from(new Set([
        ...(selectedResume?.skills || ['PHP', 'JavaScript', 'Go', 'React', 'Flutter', 'Docker']),
        ...(matchData?.missingSkills || [])
      ]));
      setTailoredSkills(mergedSkills);

      setActiveStep(2);
      showToast('Resume content tailored & formatted successfully!', 'success');
    } catch (err) {
      console.error(err);
      showToast('Pipeline execution failed.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleApplyToResumeHub = () => {
    if (!selectedResume || !copilotAssets) return;
    
    const updatedResume = {
      ...selectedResume,
      summary: copilotAssets.optimizedSummary,
      skills: tailoredSkills,
      experience: copilotAssets.tailoredBullets,
      updatedAt: new Date().toISOString()
    };

    onSaveResume(updatedResume);
    setIsSavedToHub(true);
    showToast('Customized resume saved to Resume Hub!', 'success');
  };

  const handleSaveToTracker = () => {
    if (!matchResult) return;
    onSaveApplication({
      company: companyName,
      jobTitle: jobTitle,
      status: 'Applied',
      matchScore: matchResult.score,
      resumeVersionId: selectedResumeId || 'res-custom',
      missingKeywords: matchResult.missingSkills,
      notes: `Customized Resume for ${companyName}. Score: ${matchResult.score}%`
    });
    showToast('Saved to Application Tracker!', 'success');
  };

  const handleDownloadPDF = () => {
    const element = document.getElementById('custom-resume-document');
    if (!element) {
      showToast('Resume document view not found.', 'error');
      return;
    }

    showToast('Generating PDF document download...', 'info');
    const filename = `${(selectedResume?.candidateName || 'MUSTAFIZUR_RAHMAN').replace(/\s+/g, '_')}_${companyName.replace(/\s+/g, '_')}_Resume.pdf`;

    const opt = {
      margin: [0.35, 0.4, 0.35, 0.4],
      filename: filename,
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: { scale: 2, useCORS: true, logging: false },
      jsPDF: { unit: 'in', format: 'letter', orientation: 'portrait' }
    };

    html2pdf().set(opt).from(element).save().then(() => {
      showToast('PDF downloaded successfully!', 'success');
    }).catch(err => {
      console.error(err);
      showToast('PDF download failed.', 'error');
    });
  };

  const handleCopyText = (text, label) => {
    navigator.clipboard.writeText(text);
    showToast(`${label} copied to clipboard!`, 'success');
  };

  return (
    <div className="space-y-6">
      {/* Studio Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#242832] pb-4">
        <div>
          <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded bg-[#182419] text-[#8ea88f] border border-[#283c29] text-xs font-medium mb-1">
            <ShieldCheck className="w-3.5 h-3.5" /> Content Customizer & PDF Generator
          </div>
          <h2 className="text-xl md:text-2xl font-semibold text-slate-100">AI Application Copilot Studio</h2>
          <p className="text-slate-400 text-xs mt-0.5">
            Tailor resume text, insert missing keywords, and download a clean PDF document tailored for your target role.
          </p>
        </div>

        {activeStep === 2 && (
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setActiveStep(1)}
              className="px-3 py-1.5 rounded-md bg-[#161920] hover:bg-[#1c2029] text-slate-300 text-xs border border-[#242832]"
            >
              ← Edit Target Job
            </button>
            <button
              onClick={handleApplyToResumeHub}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
                isSavedToHub ? 'bg-[#182419] text-[#8ea88f] border border-[#283c29]' : 'bg-[#242832] hover:bg-[#333846] text-slate-200 border border-[#333846]'
              }`}
            >
              {isSavedToHub ? 'Saved to Hub' : 'Apply to Hub'}
            </button>
            <button
              onClick={handleSaveToTracker}
              className="px-3 py-1.5 rounded-md bg-[#242832] hover:bg-[#333846] text-slate-200 text-xs border border-[#333846]"
            >
              Save to Tracker
            </button>
            <button
              onClick={handleDownloadPDF}
              className="px-4 py-1.5 rounded-md bg-[#587b5a] hover:bg-[#678b69] text-white text-xs font-medium transition-colors shadow-sm"
            >
              Download PDF
            </button>
          </div>
        )}
      </div>

      {/* STEP 1: INPUT FORM */}
      {activeStep === 1 && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 space-y-4 editorial-panel p-5 rounded-xl border border-[#242832]">
            <h3 className="text-sm font-semibold text-slate-200 border-b border-[#242832] pb-2">
              1. Base Resume & Target Company
            </h3>

            <div className="space-y-1">
              <label className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">Base Resume</label>
              {resumes.length > 0 ? (
                <select
                  value={selectedResumeId}
                  onChange={(e) => setSelectedResumeId(e.target.value)}
                  className="w-full bg-[#0f1115] border border-[#242832] rounded-md px-3 py-2 text-slate-200 text-xs focus:outline-none focus:border-[#587b5a]"
                >
                  {resumes.map(r => (
                    <option key={r.id} value={r.id}>{r.title} ({r.candidateName || 'Candidate'})</option>
                  ))}
                </select>
              ) : (
                <div className="p-2.5 rounded bg-[#0f1115] border border-[#242832] text-xs text-slate-400">
                  Preloaded Profile: <strong className="text-slate-200">MUSTAFIZUR RAHMAN</strong>
                </div>
              )}
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">Company Name</label>
              <input
                type="text"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                className="w-full bg-[#0f1115] border border-[#242832] rounded-md px-3 py-2 text-slate-200 text-xs focus:outline-none focus:border-[#587b5a]"
                placeholder="e.g. Stripe, Vercel"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">Target Job Title</label>
              <input
                type="text"
                value={jobTitle}
                onChange={(e) => setJobTitle(e.target.value)}
                className="w-full bg-[#0f1115] border border-[#242832] rounded-md px-3 py-2 text-slate-200 text-xs focus:outline-none focus:border-[#587b5a]"
                placeholder="e.g. Senior Backend Engineer"
              />
            </div>

            <div className="p-3 rounded bg-[#182419] border border-[#283c29] text-xs text-[#8ea88f] space-y-1">
              <span className="font-semibold block">Format Preservation Guarantee</span>
              <p className="text-[11px] text-slate-300 leading-relaxed">The copilot modifies only text bullet content, keywords, and summary sections. Your original template structure remains completely intact.</p>
            </div>
          </div>

          <div className="lg:col-span-7 space-y-4 editorial-panel p-5 rounded-xl border border-[#242832] flex flex-col justify-between">
            <div className="space-y-2">
              <h3 className="text-sm font-semibold text-slate-200 border-b border-[#242832] pb-2">
                2. Target Job Description Requirements
              </h3>
              <textarea
                rows={11}
                value={jobText}
                onChange={(e) => setJobText(e.target.value)}
                className="w-full bg-[#0f1115] border border-[#242832] rounded-md p-3 text-slate-200 text-xs font-mono focus:outline-none focus:border-[#587b5a] leading-relaxed"
                placeholder="Paste job description..."
              />
            </div>

            <button
              onClick={handleRunPipeline}
              disabled={loading}
              className="w-full py-3 rounded-md bg-[#587b5a] hover:bg-[#678b69] text-white font-medium text-xs flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
            >
              {loading ? (
                <>Generating Tailored Resume & PDF...</>
              ) : (
                <>Tailor Resume & Generate PDF Document &rarr;</>
              )}
            </button>
          </div>
        </div>
      )}

      {/* STEP 2: PIPELINE RESULTS & PAPER DOCUMENT VIEW */}
      {activeStep === 2 && matchResult && copilotAssets && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
            <div className="md:col-span-4 editorial-panel p-5 rounded-xl border border-[#242832] flex flex-col items-center justify-center text-center space-y-2">
              <span className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">ATS Match Score</span>
              <div className="text-4xl font-mono font-semibold text-[#8ea88f]">
                {matchResult.score}%
              </div>
              <span className="text-xs text-slate-300">Customization Complete</span>
            </div>

            <div className="md:col-span-8 editorial-panel p-5 rounded-xl border border-[#242832] space-y-2.5">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-semibold text-slate-200">
                  Target Keywords Merged Into Resume
                </h4>
                <button
                  onClick={handleDownloadPDF}
                  className="px-2.5 py-1 rounded bg-[#587b5a] hover:bg-[#678b69] text-white text-xs font-medium"
                >
                  Download PDF
                </button>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {matchResult.missingSkills.map((skill, idx) => (
                  <span key={idx} className="px-2 py-0.5 rounded bg-[#182419] text-[#8ea88f] border border-[#283c29] text-xs font-mono">
                    + {skill}
                  </span>
                ))}
              </div>

              <p className="text-xs text-slate-400 pt-1 border-t border-[#242832]">
                Your document below has been updated with metric bullet points and key skills tailored for <strong>{companyName}</strong>.
              </p>
            </div>
          </div>

          {/* MAIN CUSTOMIZED RESUME PAPER DOCUMENT CONTAINER */}
          <div className="editorial-panel p-5 rounded-xl border border-[#242832] space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#242832] pb-3">
              <h3 className="text-sm font-semibold text-slate-200">
                Customized Resume Document Preview
              </h3>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleCopyText(`${selectedResume?.candidateName || 'MUSTAFIZUR RAHMAN'}\n${copilotAssets.optimizedSummary}\n\nSKILLS:\n${tailoredSkills.join(', ')}\n\nEXPERIENCE:\n${copilotAssets.tailoredBullets.join('\n')}`, 'Full Resume Text')}
                  className="px-2.5 py-1 rounded bg-[#0f1115] text-slate-300 text-xs border border-[#242832] flex items-center gap-1"
                >
                  <Copy className="w-3.5 h-3.5" /> Copy Text
                </button>
                <button
                  onClick={handleDownloadPDF}
                  className="px-3 py-1 rounded bg-[#587b5a] hover:bg-[#678b69] text-white text-xs font-medium flex items-center gap-1"
                >
                  <Download className="w-3.5 h-3.5" /> Download PDF
                </button>
              </div>
            </div>

            {/* WHITE PAPER ATS RESUME RENDERER */}
            <div className="overflow-x-auto p-4 bg-[#0f1115] rounded border border-[#242832]">
              <div
                id="custom-resume-document"
                ref={documentRef}
                className="bg-white text-slate-900 p-8 sm:p-12 rounded shadow-lg max-w-4xl mx-auto font-sans leading-relaxed text-sm space-y-6"
                style={{ minHeight: '1050px', color: '#0f172a' }}
              >
                {/* CANDIDATE HEADER */}
                <div className="border-b border-slate-300 pb-4 space-y-1">
                  <h1 className="text-2xl sm:text-3xl font-extrabold uppercase tracking-tight text-slate-900">
                    {selectedResume?.candidateName || 'MUSTAFIZUR RAHMAN'}
                  </h1>
                  <p className="text-xs sm:text-sm font-semibold text-slate-700">
                    {selectedResume?.candidateSubTitle || `${jobTitle} — Web & Mobile App Development`}
                  </p>
                  <p className="text-xs text-slate-600 flex flex-wrap gap-2 pt-1">
                    <span>Dhaka, Bangladesh</span> • 
                    {selectedResume?.contact?.phone && <><span>{selectedResume.contact.phone}</span> • </>}
                    <span className="text-slate-800 font-medium">mustafizur.dev101@gmail.com</span> • 
                    <span className="text-slate-800 font-medium">mustafizur.dev</span> • 
                    <span>github.com/Xbot-me</span>
                  </p>
                </div>

                {/* SUMMARY */}
                <div className="space-y-1.5">
                  <h2 className="text-xs font-bold uppercase tracking-wider text-slate-800 border-b border-slate-200 pb-1">
                    PROFESSIONAL SUMMARY
                  </h2>
                  <p className="text-xs text-slate-700 leading-relaxed font-normal">
                    {copilotAssets.optimizedSummary}
                  </p>
                </div>

                {/* TECHNICAL SKILLS */}
                <div className="space-y-1.5">
                  <h2 className="text-xs font-bold uppercase tracking-wider text-slate-800 border-b border-slate-200 pb-1">
                    TECHNICAL SKILLS (ATS OPTIMIZED FOR {companyName.toUpperCase()})
                  </h2>
                  <div className="text-xs text-slate-700 space-y-1">
                    <p><strong>Core Technical Stack:</strong> {tailoredSkills.join(' • ')}</p>
                    <p><strong>Mobile & Frontend:</strong> Flutter, Riverpod, React, Next.js, TypeScript, Vite, Tailwind CSS</p>
                    <p><strong>Backend & Infrastructure:</strong> Go, Node.js, PHP, REST API, WebSocket, LiveKit, Docker, Kubernetes, Redis, MySQL, PostgreSQL, CI/CD</p>
                  </div>
                </div>

                {/* EXPERIENCE */}
                <div className="space-y-2.5">
                  <h2 className="text-xs font-bold uppercase tracking-wider text-slate-800 border-b border-slate-200 pb-1">
                    PROFESSIONAL EXPERIENCE
                  </h2>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-slate-900">Webmaster & Full-Stack Developer — kpopusaonline.com</span>
                      <span className="text-slate-500 font-medium">2020 — Present</span>
                    </div>

                    <ul className="list-disc pl-5 text-xs text-slate-700 space-y-1.5">
                      {copilotAssets.tailoredBullets.map((bullet, idx) => (
                        <li key={idx} className="leading-relaxed">{bullet}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="space-y-1 pt-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-slate-900">Freelance Full-Stack & WordPress Developer — Fiverr (200+ Projects)</span>
                      <span className="text-slate-500 font-medium">2018 — Present</span>
                    </div>
                    <ul className="list-disc pl-5 text-xs text-slate-700 space-y-1">
                      <li>Delivered 200+ freelance client projects spanning WordPress/WooCommerce development, custom PHP backend solutions, and performance optimization.</li>
                      <li>Managed direct client relationships independently — requirements gathering, architecture scoping, and post-launch support.</li>
                    </ul>
                  </div>
                </div>

                {/* PROJECTS */}
                <div className="space-y-1.5">
                  <h2 className="text-xs font-bold uppercase tracking-wider text-slate-800 border-b border-slate-200 pb-1">
                    NOTABLE PROJECTS
                  </h2>
                  <ul className="list-disc pl-5 text-xs text-slate-700 space-y-1">
                    <li><strong>K-LUXE (Flutter)</strong> — K-pop merchandise mobile app with Riverpod state management, custom Next.js BFF, and full payment flow.</li>
                    <li><strong>PashuCare (Next.js)</strong> — Bilingual vet-finder and appointment booking platform with SQLite backend and Leaflet maps.</li>
                    <li><strong>Video Visitation System (Go + React/Vite)</strong> — Correctional facility platform with Go backend, LiveKit SFU, and WebSocket chat.</li>
                    <li><strong>PulseDeploy</strong> — Open-source modular Bash toolkit for VPS/EC2 server setup with ShellCheck CI.</li>
                    <li><strong>PerfKit</strong> — Web performance analysis tool combining Lighthouse audits with AI insights (React/Vite + Node.js).</li>
                  </ul>
                </div>

                {/* EDUCATION */}
                <div className="space-y-1.5">
                  <h2 className="text-xs font-bold uppercase tracking-wider text-slate-800 border-b border-slate-200 pb-1">
                    EDUCATION & CERTIFICATIONS
                  </h2>
                  <div className="text-xs text-slate-700 space-y-0.5">
                    <p><strong>BSc in Computer Science & Engineering</strong> — Daffodil International University (Graduated 2020)</p>
                    <p><strong>Advanced Web Application Development</strong> — CoderTrust</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* TAILORED COVER LETTER & RECRUITER OUTREACH */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="editorial-panel p-5 rounded-xl border border-[#242832] space-y-3">
              <div className="flex items-center justify-between border-b border-[#242832] pb-2">
                <h3 className="font-semibold text-slate-200 text-xs">
                  Tailored Cover Letter
                </h3>
                <button
                  onClick={() => handleCopyText(copilotAssets.coverLetter, 'Cover Letter')}
                  className="px-2 py-0.5 rounded bg-[#0f1115] text-xs text-slate-300 border border-[#242832]"
                >
                  Copy Cover Letter
                </button>
              </div>
              <pre className="p-3 bg-[#0f1115] rounded border border-[#242832] text-xs text-slate-300 whitespace-pre-wrap font-sans leading-relaxed">
                {copilotAssets.coverLetter}
              </pre>
            </div>

            <div className="space-y-5">
              <div className="editorial-panel p-5 rounded-xl border border-[#242832] space-y-3">
                <div className="flex items-center justify-between border-b border-[#242832] pb-2">
                  <h4 className="font-semibold text-slate-200 text-xs">
                    LinkedIn Recruiter Message
                  </h4>
                  <button
                    onClick={() => handleCopyText(copilotAssets.recruiterMessage, 'Recruiter Message')}
                    className="px-2 py-0.5 rounded bg-[#0f1115] text-xs text-slate-300 border border-[#242832]"
                  >
                    Copy DM
                  </button>
                </div>
                <p className="p-3 bg-[#0f1115] rounded border border-[#242832] text-xs text-slate-300 font-mono">
                  {copilotAssets.recruiterMessage}
                </p>
              </div>

              <div className="editorial-panel p-5 rounded-xl border border-[#242832] space-y-2.5">
                <h4 className="font-semibold text-slate-200 text-xs border-b border-[#242832] pb-2">
                  Interview Preparation Tips
                </h4>
                <div className="space-y-2">
                  {copilotAssets.interviewPrep.map((item, idx) => (
                    <div key={idx} className="p-2.5 bg-[#0f1115] rounded border border-[#242832] space-y-1 text-xs">
                      <span className="font-medium text-slate-200 block">Q: {item.question}</span>
                      <p className="text-slate-400">💡 {item.tip}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
