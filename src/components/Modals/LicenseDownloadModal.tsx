import React, { useState } from 'react';
import { X, KeyRound, Copy, Check, Download, AlertCircle, Loader2 } from 'lucide-react';
import { downloadOrbitKeeps, Platform } from '../../utils/download';
import { sound } from '../../utils/sound';

interface LicenseDownloadModalProps {
  isOpen: boolean;
  platform: Platform;
  onClose: () => void;
}

const PLATFORM_LABEL: Record<Platform, string> = {
  windows: 'Windows (x64)',
  'windows-installer': 'Windows Installer (.exe)',
  'windows-portable': 'Windows Portable (.exe)',
  'windows-arm64': 'Windows ARM64',
  mac: 'macOS (.dmg)',
  'mac-zip': 'macOS (.zip)',
  android: 'Android (.apk)',
  ios: 'iPad / iOS (.mobileconfig)',
};

export const LicenseDownloadModal: React.FC<LicenseDownloadModalProps> = ({
  isOpen,
  platform,
  onClose,
}) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [issuedKey, setIssuedKey] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleClose = () => {
    sound.playClick();
    setError('');
    setCopied(false);
    setIssuedKey(null);
    onClose();
  };

  const handleIssueAndDownload = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    if (!trimmedName) {
      setError('Please enter your name to get your free 1-PC key.');
      return;
    }
    if (!trimmedEmail || !trimmedEmail.includes('@')) {
      setError('Please enter a valid email address to get your free 1-PC key.');
      return;
    }

    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/license.php?action=issue', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: trimmedName, email: trimmedEmail, platform }),
      });
      const data = await res.json();
      if (!res.ok || !data?.success || !data?.key) {
        setError(data?.error || 'Could not generate a key right now. Please try again.');
        return;
      }

      setIssuedKey(data.key);
      downloadOrbitKeeps({ platform });
    } catch {
      setError('Could not connect to the key server. Please try again in a moment.');
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    if (!issuedKey) return;
    navigator.clipboard?.writeText(issuedKey).catch(() => undefined);
    setCopied(true);
    sound.playClick();
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-sm p-4"
      onClick={handleClose}
    >
      <div
        className="w-full max-w-md rounded-3xl bg-[#141822] border border-white/15 p-6 shadow-2xl space-y-5 text-left text-[#edeff5]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-[#90b800]/15 border border-[#90b800]/40 flex items-center justify-center shrink-0">
              <KeyRound size={20} className="text-[#b7e21e]" />
            </div>
            <div>
              <h3 className="text-lg font-extrabold text-[#edeff5]">
                {issuedKey ? 'Your Free Key is Ready!' : `Download for ${PLATFORM_LABEL[platform]}`}
              </h3>
              <p className="text-xs text-[#98a0b4]">
                1 unique free key = 1 PC (prevents unauthorized copies)
              </p>
            </div>
          </div>
          <button
            type="button"
            aria-label="Close"
            onClick={handleClose}
            className="p-1.5 rounded-full text-[#98a0b4] hover:text-white hover:bg-[#1b2030] transition-colors cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {!issuedKey ? (
          <form onSubmit={handleIssueAndDownload} className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="hangify-dl-name" className="block text-xs font-semibold text-[#98a0b4] uppercase tracking-wider">
                Your Name
              </label>
              <input
                id="hangify-dl-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your full name"
                autoFocus
                className="w-full rounded-xl bg-[#1b2030] border border-white/15 focus:border-[#90b800] focus:outline-none px-4 py-3 text-sm text-[#edeff5] placeholder:text-[#98a0b4]/60"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="hangify-dl-email" className="block text-xs font-semibold text-[#98a0b4] uppercase tracking-wider">
                Your Email
              </label>
              <input
                id="hangify-dl-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl bg-[#1b2030] border border-white/15 focus:border-[#90b800] focus:outline-none px-4 py-3 text-sm text-[#edeff5] placeholder:text-[#98a0b4]/60"
              />
            </div>

            {error && (
              <div className="flex items-start gap-2 rounded-xl bg-red-500/10 border border-red-500/30 px-3 py-2 text-xs text-red-200">
                <AlertCircle size={14} className="text-red-400 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-full bg-[#90b800] hover:bg-[#a2cc0a] text-[#0b0d12] font-bold text-sm flex items-center justify-center gap-2 transition-colors disabled:opacity-60 cursor-pointer"
            >
              {loading ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  <span>Generating key...</span>
                </>
              ) : (
                <>
                  <Download size={16} />
                  <span>Get Free Key &amp; Download</span>
                </>
              )}
            </button>
          </form>
        ) : (
          <div className="space-y-4">
            <p className="text-xs text-[#c5cbe0] leading-relaxed">
              Your download has started! Copy this key — Hangify will ask for it once on first
              launch to lock your copy to <strong className="text-[#edeff5]">1 PC</strong>.
            </p>

            <div className="flex items-center gap-2 rounded-2xl bg-[#1b2030] border border-[#90b800]/50 px-4 py-3">
              <code className="flex-1 text-base font-bold font-mono tracking-widest text-[#b7e21e] select-all">
                {issuedKey}
              </code>
              <button
                type="button"
                onClick={handleCopy}
                className="px-3 py-1.5 rounded-xl bg-[#90b800] hover:bg-[#a2cc0a] text-[#0b0d12] text-xs font-bold flex items-center gap-1.5 cursor-pointer shrink-0"
              >
                {copied ? <Check size={14} /> : <Copy size={14} />}
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </button>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => downloadOrbitKeeps({ platform })}
                className="flex-1 py-2.5 rounded-full bg-[#1b2030] hover:bg-[#252c40] border border-white/15 text-[#edeff5] text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Download size={14} />
                <span>Download Again</span>
              </button>
              <button
                type="button"
                onClick={handleClose}
                className="px-5 py-2.5 rounded-full bg-[#90b800] hover:bg-[#a2cc0a] text-[#0b0d12] text-xs font-bold cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
