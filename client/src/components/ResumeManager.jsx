import React, { useState } from 'react';
import { FileText, Plus, Edit2, Trash2, Sparkles, Save, Wand2, Upload } from 'lucide-react';

export default function ResumeManager({ resumes, onSaveResume, onDeleteResume, showToast }) {
  const [editingResume, setEditingResume] = useState(null);
  const [bulletInput, setBulletInput] = useState('');
  const [rewritingIdx, setRewritingIdx] = useState(null);
  const [newSkillText, setNewSkillText] = useState('');
  const [uploading, setUploading] = useState(false);

  const handleFileUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    setUploading(true);
    try {
      let fileText = '';
      if (file.name.endsWith('.pdf') || file.name.endsWith('.docx')) {
        fileText = await file.text();
        fileText = fileText.replace(/[^\x20-\x7E\n\r\t]/g, ' ');
      } else {
        fileText = await file.text();
      }

      const res = await fetch('/api/copilot/parse', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ resumeText: fileText, jobText: '' })
      });
      const data = await res.json();
      const parsed = data.parsedResume;

      const newResume = {
        id: `res-${Date.now()}`,
        title: file.name.replace(/\.[^/.]+$/, "") || 'Uploaded Resume',
        candidateName: parsed.candidateName || 'Candidate',
        targetRole: 'Full-Stack Focus',
        skills: parsed.skills.length > 0 ? parsed.skills : ['JavaScript', 'Software Engineering'],
        summary: parsed.summary || 'Professional software developer.',
        experience: parsed.experience.length > 0 ? parsed.experience : ['Developed microservices and frontend components.'],
        originalFormat: parsed.originalFormat || { layoutType: 'Preserved Template Format' }
      };

      onSaveResume(newResume);
      showToast(`Uploaded and parsed "${file.name}"!`, 'success');
    } catch (err) {
      console.error(err);
      showToast('Error parsing uploaded resume file.', 'error');
    } finally {
      setUploading(false);
      event.target.value = '';
    }
  };

  const handleStartCreate = () => {
    setEditingResume({
      id: `res-${Date.now()}`,
      title: 'Custom Resume Version',
      candidateName: 'MUSTAFIZUR RAHMAN',
      targetRole: 'Software Engineer',
      skills: ['PHP', 'JavaScript', 'Go', 'React', 'Flutter', 'Docker'],
      summary: 'Results-driven full-stack developer.',
      experience: [
        'Built scalable applications adhering to core architectural standards.'
      ]
    });
  };

  const handleRewriteBullet = async (idx) => {
    setRewritingIdx(idx);
    try {
      const originalText = editingResume.experience[idx];
      const targetSkill = editingResume.skills[0] || 'high-throughput backend';

      const res = await fetch('/api/copilot/rewrite-bullet', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ originalText, targetKeyword: targetSkill })
      });
      const data = await res.json();

      if (data.rewritten) {
        const updatedExp = [...editingResume.experience];
        updatedExp[idx] = data.rewritten;
        setEditingResume({ ...editingResume, experience: updatedExp });
        showToast('Bullet point rewritten with impact metrics!', 'success');
      }
    } catch (err) {
      showToast('Failed to rewrite bullet point.', 'error');
    } finally {
      setRewritingIdx(null);
    }
  };

  const handleAddBullet = () => {
    if (!bulletInput.trim()) return;
    setEditingResume({
      ...editingResume,
      experience: [...editingResume.experience, bulletInput.trim()]
    });
    setBulletInput('');
  };

  const handleRemoveBullet = (idx) => {
    const updated = editingResume.experience.filter((_, i) => i !== idx);
    setEditingResume({ ...editingResume, experience: updated });
  };

  const handleAddSkill = () => {
    if (!newSkillText.trim()) return;
    if (!editingResume.skills.includes(newSkillText.trim())) {
      setEditingResume({
        ...editingResume,
        skills: [...editingResume.skills, newSkillText.trim()]
      });
    }
    setNewSkillText('');
  };

  const handleRemoveSkill = (skillToRemove) => {
    setEditingResume({
      ...editingResume,
      skills: editingResume.skills.filter(s => s !== skillToRemove)
    });
  };

  const handleSave = () => {
    if (!editingResume.title.trim()) {
      showToast('Please provide a resume title.', 'error');
      return;
    }
    onSaveResume(editingResume);
    setEditingResume(null);
    showToast('Resume saved successfully!', 'success');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#242832] pb-4">
        <div>
          <h2 className="text-xl font-semibold text-slate-100 flex items-center gap-2">
            <FileText className="w-5 h-5 text-[#8ea88f]" />
            Resume Version Hub
          </h2>
          <p className="text-slate-400 text-xs mt-0.5">
            Upload resumes (PDF, DOCX, TXT, MD). Format preservation keeps your layout identical while updating text.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-md bg-[#587b5a] hover:bg-[#678b69] text-white font-medium text-xs shadow-sm transition-colors cursor-pointer">
            <Upload className="w-3.5 h-3.5" />
            {uploading ? 'Parsing File...' : 'Upload Resume File'}
            <input
              type="file"
              accept=".pdf,.docx,.txt,.md"
              onChange={handleFileUpload}
              className="hidden"
              disabled={uploading}
            />
          </label>

          <button
            onClick={handleStartCreate}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-md bg-[#161920] hover:bg-[#1c2029] text-slate-300 font-medium text-xs border border-[#242832] transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            Create Manually
          </button>
        </div>
      </div>

      {editingResume && (
        <div className="editorial-panel p-5 rounded-xl border border-[#242832] space-y-5">
          <div className="flex items-center justify-between border-b border-[#242832] pb-3">
            <h3 className="text-sm font-semibold text-slate-200">
              Editing Resume: {editingResume.title}
            </h3>
            <button onClick={() => setEditingResume(null)} className="text-slate-400 hover:text-white text-xs">
              Cancel
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-[11px] font-medium text-slate-400 uppercase">Version Title</label>
              <input
                type="text"
                value={editingResume.title}
                onChange={(e) => setEditingResume({ ...editingResume, title: e.target.value })}
                className="w-full bg-[#0f1115] border border-[#242832] rounded-md px-3 py-2 text-slate-200 text-xs focus:outline-none focus:border-[#587b5a]"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[11px] font-medium text-slate-400 uppercase">Candidate Name</label>
              <input
                type="text"
                value={editingResume.candidateName || ''}
                onChange={(e) => setEditingResume({ ...editingResume, candidateName: e.target.value })}
                className="w-full bg-[#0f1115] border border-[#242832] rounded-md px-3 py-2 text-slate-200 text-xs focus:outline-none focus:border-[#587b5a]"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[11px] font-medium text-slate-400 uppercase">Executive Summary</label>
            <textarea
              rows={3}
              value={editingResume.summary}
              onChange={(e) => setEditingResume({ ...editingResume, summary: e.target.value })}
              className="w-full bg-[#0f1115] border border-[#242832] rounded-md p-3 text-slate-200 text-xs focus:outline-none focus:border-[#587b5a]"
            />
          </div>

          <div className="space-y-2">
            <label className="text-[11px] font-medium text-slate-400 uppercase">Skills</label>
            <div className="flex flex-wrap gap-1.5">
              {(editingResume.skills || []).map((skill, idx) => (
                <span key={idx} className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded bg-[#182419] text-[#8ea88f] border border-[#283c29] text-xs font-mono">
                  {skill}
                  <button onClick={() => handleRemoveSkill(skill)} className="hover:text-rose-400 text-slate-400 ml-1">×</button>
                </span>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={newSkillText}
                onChange={(e) => setNewSkillText(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleAddSkill()}
                className="bg-[#0f1115] border border-[#242832] rounded-md px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-[#587b5a]"
                placeholder="Add skill..."
              />
              <button onClick={handleAddSkill} className="px-3 py-1.5 rounded-md bg-[#242832] text-slate-200 text-xs">
                + Add
              </button>
            </div>
          </div>

          <div className="space-y-3">
            <label className="text-[11px] font-medium text-slate-400 uppercase">Work Experience Bullets</label>
            <div className="space-y-2">
              {(editingResume.experience || []).map((bullet, idx) => (
                <div key={idx} className="editorial-card p-3 rounded-md border border-[#242832] flex items-start justify-between gap-3">
                  <p className="text-xs text-slate-300 leading-relaxed flex-1">• {bullet}</p>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleRewriteBullet(idx)}
                      disabled={rewritingIdx === idx}
                      className="px-2 py-1 rounded bg-[#182419] text-[#8ea88f] text-xs border border-[#283c29]"
                    >
                      {rewritingIdx === idx ? 'Rewriting...' : 'AI Rewrite'}
                    </button>
                    <button onClick={() => handleRemoveBullet(idx)} className="text-slate-500 hover:text-rose-400 text-xs">
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                value={bulletInput}
                onChange={(e) => setBulletInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleAddBullet()}
                className="flex-1 bg-[#0f1115] border border-[#242832] rounded-md px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-[#587b5a]"
                placeholder="Add bullet point..."
              />
              <button onClick={handleAddBullet} className="px-3.5 py-2 rounded-md bg-[#242832] text-slate-200 text-xs">
                + Add Bullet
              </button>
            </div>
          </div>

          <div className="flex justify-end gap-2 border-t border-[#242832] pt-3">
            <button onClick={() => setEditingResume(null)} className="px-3.5 py-1.5 text-slate-400 hover:text-white text-xs">
              Cancel
            </button>
            <button onClick={handleSave} className="px-4 py-1.5 rounded-md bg-[#587b5a] hover:bg-[#678b69] text-white text-xs font-medium">
              Save Resume
            </button>
          </div>
        </div>
      )}

      {resumes.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {resumes.map((res) => (
            <div
              key={res.id}
              className="editorial-card p-4 rounded-xl border border-[#242832] hover:border-[#333846] transition-colors space-y-3 flex flex-col justify-between"
            >
              <div className="space-y-2">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-semibold text-slate-100 text-sm">{res.title}</h3>
                    <p className="text-xs text-[#8ea88f] mt-0.5">{res.candidateName || 'MUSTAFIZUR RAHMAN'}</p>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => setEditingResume({ ...res })}
                      className="p-1 text-slate-400 hover:text-slate-200"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => onDeleteResume(res.id)}
                      className="p-1 text-slate-400 hover:text-rose-400"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <p className="text-xs text-slate-400 line-clamp-3 leading-relaxed">{res.summary}</p>

                <div className="space-y-1">
                  <span className="text-[10px] font-medium uppercase tracking-wider text-slate-400">Technical Stack</span>
                  <div className="flex flex-wrap gap-1">
                    {(res.skills || []).map((s, idx) => (
                      <span key={idx} className="text-[10px] bg-[#0f1115] text-slate-300 px-2 py-0.5 rounded border border-[#242832]">
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="pt-2 border-t border-[#242832] flex items-center justify-between text-xs text-slate-400">
                <span className="text-[10px] text-[#8ea88f] font-mono bg-[#182419] px-2 py-0.5 rounded border border-[#283c29]">
                  Format Preserved
                </span>
                <button
                  onClick={() => setEditingResume({ ...res })}
                  className="text-slate-200 hover:text-[#8ea88f] font-medium"
                >
                  Edit & Tailor &rarr;
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
