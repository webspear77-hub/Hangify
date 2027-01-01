import React, { useState } from 'react';
import { KeyRound, ShieldCheck, ExternalLink, AlertCircle, Loader2 } from 'lucide-react';

const OFFICIAL_SITE = 'https://dainty-lightskyblue-gull-75.hostingersite.com/';

interface ActivationScreenProps {
  initialError?: string;
  onActivated: () => void;
}

export const ActivationScreen: React.FC<ActivationScreenProps> = ({
  initialError = '',
  onActivated,
}) => {
  const [key, setKey] = useState('');
  const [error, setError] = useState(initialError);
  const [loading, setLoading] = useState(false);

  const handleActivate = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = key.trim().toUpperCase();
    if (!cleaned) {
      setError('Please enter your activation key from the Hangify website.');
      return;
    }

    setLoading(true);
    setError('');
    try {
      const native = (window as any).orbitkeepsNative;
      const result = await native?.activateLicense?.(cleaned);
      if (result && result.success) {
        onActivated();
        return;
      }
      setError(result?.error || 'Could not activate this key. Please check your internet connection and try again.');
    } catch {
      setError('Could not reach the Hangify activation server. Check your internet connection.');
    } finally {
      setLoading(false);
    }
  };

  const openWebsite = () => {
    const native = (window as any).orbitkeepsNative;
    if (native?.openExternal) {
      native.openExternal(OFFICIAL_SITE);
    } else {
      window.open(OFFICIAL_SITE, '_blank', 'noopener');
    }
  };

  return (
    <div className="site-theme-bs min-h-screen w-full flex items-center justify-center p-6 text-[#edeff5]">
      <div className="w-full max-w-md rounded-3xl bg-[#141822] border border-white/10 shadow-2xl p-8 space-y-6">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-[#90b800]/15 border border-[#90b800]/40 flex items-center justify-center shrink-0">
            <KeyRound size={22} className="text-[#b7e21e]" />
          </div>
          <div>
            <h1 className="text-xl font-extrabold tracking-tight text-[#edeff5]">
              Activate Hangify
            </h1>
            <p className="text-xs text-[#98a0b4]">
              Enter your free 1-PC key from the official website
            </p>
          </div>
        </div>

        <p className="text-sm text-[#c5cbe0] leading-relaxed">
          To keep Hangify genuine and prevent unauthorized copies, each installation unlocks on{' '}
          <strong className="text-[#edeff5]">1 PC only</strong> using a free activation key issued
          when you download from the official website.
        </p>

        <form onSubmit={handleActivate} className="space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="hangify-license-key" className="block text-xs font-semibold text-[#98a0b4] uppercase tracking-wider">
              Activation Key
            </label>
            <input
              id="hangify-license-key"
              type="text"
              value={key}
              onChange={(e) => setKey(e.target.value.toUpperCase())}
              placeholder="HG-XXXX-XXXX-XXXX"
              autoFocus
              className="w-full rounded-xl bg-[#1b2030] border border-white/15 focus:border-[#90b800] focus:outline-none px-4 py-3 text-sm font-mono tracking-widest text-[#edeff5] placeholder:text-[#98a0b4]/60"
            />
          </div>

          {error && (
            <div className="flex items-start gap-2.5 rounded-xl bg-red-500/10 border border-red-500/30 px-3.5 py-2.5 text-xs text-red-200 leading-relaxed">
              <AlertCircle size={15} className="text-red-400 shrink-0 mt-0.5" />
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
                <span>Activating...</span>
              </>
            ) : (
              <>
                <ShieldCheck size={16} />
                <span>Activate This PC</span>
              </>
            )}
          </button>
        </form>

        <div className="pt-4 border-t border-white/10 text-center space-y-2">
          <p className="text-xs text-[#98a0b4]">
            Don&apos;t have a key, or received this file from someone else?
          </p>
          <button
            type="button"
            onClick={openWebsite}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#b7e21e] hover:underline cursor-pointer"
          >
            <span>Get your free key on Hangify&apos;s official website</span>
            <ExternalLink size={13} />
          </button>
        </div>
      </div>
    </div>
  );
};
