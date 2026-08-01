import React, { useState } from 'react';
import { Settings, X } from 'lucide-react';

export default function SettingsModal({ isOpen, onClose, apiKey, setApiKey, apiProvider, setApiProvider, showToast }) {
  const [keyInput, setKeyInput] = useState(apiKey || '');
  const [providerInput, setProviderInput] = useState(apiProvider || 'gemini');

  if (!isOpen) return null;

  const handleSave = () => {
    setApiKey(keyInput.trim());
    setApiProvider(providerInput);
    showToast('Settings saved successfully!', 'success');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#050608]/80 backdrop-blur-sm animate-fadeIn">
      <div className="editorial-panel p-6 rounded-xl border border-[#242832] max-w-md w-full space-y-5 relative shadow-xl">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-white p-1"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="space-y-1">
          <h3 className="text-base font-semibold text-slate-100 flex items-center gap-2">
            <Settings className="w-4 h-4 text-[#8ea88f]" />
            AI Provider & Settings
          </h3>
          <p className="text-slate-400 text-xs">Configure Gemini / OpenAI API keys or rely on built-in local engine.</p>
        </div>

        <div className="space-y-3 text-xs">
          <div className="space-y-1">
            <label className="text-[11px] font-medium text-slate-400 uppercase">AI Engine Provider</label>
            <select
              value={providerInput}
              onChange={(e) => setProviderInput(e.target.value)}
              className="w-full bg-[#0f1115] border border-[#242832] rounded px-3 py-2 text-slate-200 focus:outline-none focus:border-[#587b5a]"
            >
              <option value="gemini">Google Gemini 1.5 Flash (Default)</option>
              <option value="openai">OpenAI GPT-4o</option>
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-[11px] font-medium text-slate-400 uppercase flex items-center justify-between">
              <span>API Key</span>
              <span className="text-slate-400 font-normal">Optional</span>
            </label>
            <input
              type="password"
              value={keyInput}
              onChange={(e) => setKeyInput(e.target.value)}
              className="w-full bg-[#0f1115] border border-[#242832] rounded px-3 py-2 text-slate-200 font-mono focus:outline-none focus:border-[#587b5a]"
              placeholder="Paste API key..."
            />
          </div>
        </div>

        <div className="flex justify-end gap-2 border-t border-[#242832] pt-3 text-xs">
          <button onClick={onClose} className="px-3 py-1.5 text-slate-400 hover:text-white">Close</button>
          <button onClick={handleSave} className="px-4 py-1.5 rounded bg-[#587b5a] text-white font-medium">Save Settings</button>
        </div>
      </div>
    </div>
  );
}
