//
//  SupportSheet.tsx
//  OrbitKeeps (Transcription of Hangly's SupportSheet.cs)
//
//  The creator's UPI code, shown rather than linked to.
//

import React, { useState, useEffect } from 'react';
import { AppInfo, SupportCard } from '../../utils/appIconImage';
import { sound } from '../../utils/sound';
import { Copy, Check, ExternalLink, X } from 'lucide-react';

export interface SupportSheetProps {
  isOpen: boolean;
  onClose: () => void;
  balanced?: boolean;
}

/**
 * Message block with the amount in bold, matching Hangly's MessageBlock.
 * "A size up from body text, with the amount in bold — emphasised in the sentence's
 * own size rather than set larger, so it reads as stress, not as a price tag."
 */
export const SupportMessageBlock: React.FC<{
  fontSize?: number;
  balanced?: boolean;
  className?: string;
}> = ({ fontSize = 16, balanced = false, className = '' }) => {
  const message = balanced ? SupportCard.BalancedMessage : SupportCard.Message;
  const amount = SupportCard.Amount;
  const at = message.indexOf(amount);

  if (at === -1) {
    return (
      <p style={{ fontSize: `${fontSize}px` }} className={`text-neutral-600 leading-relaxed ${className}`}>
        {message}
      </p>
    );
  }

  const before = message.slice(0, at);
  const after = message.slice(at + amount.length);

  return (
    <p
      style={{ fontSize: `${fontSize}px`, lineHeight: `${fontSize * 1.35}px` }}
      className={`text-neutral-600 text-center ${className}`}
      data-automation-id="SupportMessage"
    >
      <span>{before}</span>
      <strong className="text-neutral-900 font-extrabold tracking-tight">{amount}</strong>
      <span>{after}</span>
    </p>
  );
};

/**
 * The support sheet: a QR to scan, an address to copy, a link to open.
 *
 * Line-for-line correspondence to Hangly's SupportSheet.cs:
 * "macOS ships this as SupportSheet around CreatorUPIQR.png, and Windows ships the
 * same file. That is the whole reason this is a sheet and not a hyperlink: a UPI
 * code is scanned off the screen by a phone, so the thing that has to happen is
 * that the picture appears, not that a browser opens."
 */
export const SupportSheet: React.FC<SupportSheetProps> = ({
  isOpen,
  onClose,
  balanced = false,
}) => {
  const [copied, setCopied] = useState(false);
  const [qrMissing, setQrMissing] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      setCopied(false);
    }
  }, [isOpen]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (isOpen && e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  // Sized to the window it opens over, matching Hangly QrSide:
  // Math.clamp(available - 440, 100, 190) -> around 160px
  const qrSide = 160;

  const handleCopy = () => {
    sound.playClick();
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(AppInfo.upiId);
    }
    // Said rather than animated away: the confirmation is the point
    setCopied(true);
  };

  const handleOpenPaymentPage = () => {
    sound.playClick();
    window.open(AppInfo.supportUrl, '_blank', 'noopener,noreferrer');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-fadeIn select-none"
      onClick={onClose}
      data-automation-id="SupportSheet"
    >
      <div
        className="relative w-full max-w-[380px] bg-white border border-neutral-200 rounded-2xl p-6 shadow-2xl flex flex-col items-center text-center space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close icon top-right */}
        <button
          onClick={onClose}
          aria-label="Close"
          className="absolute top-4 right-4 w-7 h-7 rounded-lg bg-neutral-100 hover:bg-neutral-200 text-neutral-600 hover:text-neutral-900 flex items-center justify-center transition-colors"
        >
          <X size={14} />
        </button>

        {/* Title */}
        <h3 className="text-base font-bold text-neutral-900 tracking-tight">
          {SupportCard.Title}
        </h3>

        {/* Support message with ₹199 in bold */}
        <div className="max-w-[320px]">
          <SupportMessageBlock fontSize={14} balanced={balanced} />
        </div>

        {/* QR Code Container */}
        {!qrMissing ? (
          <div
            className="bg-white rounded-xl p-3 flex items-center justify-center shadow-md border border-neutral-200"
            style={{ width: `${qrSide + 24}px`, height: `${qrSide + 24}px` }}
          >
            <img
              src="/Assets/CreatorUPIQR.png"
              alt="UPI QR Code"
              style={{ width: `${qrSide}px`, height: `${qrSide}px` }}
              className="object-contain rounded-lg"
              onError={() => {
                const img = new Image();
                img.onload = () => {};
                img.onerror = () => setQrMissing(true);
                img.src = '/CreatorUPIQR.png';
              }}
            />
          </div>
        ) : (
          <div className="text-xs text-neutral-500 p-4 bg-neutral-50 rounded-xl border border-neutral-200 max-w-[300px]">
            The QR code is missing from this build. The address below still works.
          </div>
        )}

        {/* The address is the button */}
        <div className="flex flex-col items-center gap-1.5 w-full">
          <button
            type="button"
            onClick={handleCopy}
            className="group px-4 py-2 rounded-xl bg-neutral-50 hover:bg-neutral-100 border border-neutral-300 hover:border-[#90B800] text-neutral-900 font-mono text-xs flex items-center gap-2 transition-all cursor-pointer shadow-sm active:scale-95"
            title="Click to copy"
            data-automation-id="SupportUpiId"
            aria-label={`Copy UPI ID ${AppInfo.upiId}`}
          >
            <span className="text-[#6B8A00] font-bold">{AppInfo.upiId}</span>
            <Copy size={13} className="text-neutral-500 group-hover:text-neutral-900 transition-colors" />
          </button>

          {/* Copied indicator */}
          <div
            className={`text-[11px] font-semibold transition-opacity ${
              copied ? 'opacity-100 text-[#6B8A00]' : 'opacity-0'
            }`}
            data-automation-id="SupportCopied"
          >
            ✓ Copied to clipboard
          </div>
        </div>

        {/* Dialog Action Buttons */}
        <div className="flex items-center gap-2.5 w-full pt-1">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-2.5 rounded-xl bg-neutral-100 hover:bg-neutral-200 text-neutral-700 hover:text-neutral-900 text-xs font-semibold border border-neutral-200 transition-colors"
          >
            Close
          </button>

          <button
            type="button"
            onClick={handleOpenPaymentPage}
            className="flex-1 py-2.5 rounded-xl bg-[#90B800] hover:bg-[#7D9E00] text-white text-xs font-bold transition-all shadow-md flex items-center justify-center gap-1.5 active:scale-95"
          >
            <span>Open payment page</span>
            <ExternalLink size={12} strokeWidth={2.5} />
          </button>
        </div>
      </div>
    </div>
  );
};
