import { useState } from 'react';

interface BrandLogoProps {
  compact?: boolean;
  className?: string;
}

const ADAM_LOGO_URL =
  'https://adaminternasional.id/wp-content/uploads/2026/10/adam-internasional-scaled.png';

export function BrandLogo({ compact = false, className = '' }: BrandLogoProps) {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <div className={`inline-flex flex-col items-center justify-center text-center ${className}`}>
      {!imgFailed ? (
        <div className="flex items-center justify-center">
          <img
            src={ADAM_LOGO_URL}
            alt="Logo Adam Internasional"
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className={
              compact
                ? 'h-9 max-w-[160px] w-auto object-contain'
                : 'h-12 max-w-[210px] w-auto object-contain'
            }
          />
        </div>
      ) : (
        <div
          className={`rounded-lg bg-[#0F5132] text-white flex items-center justify-center border border-[#B48327]/50 ${
            compact ? 'w-9 h-9' : 'w-11 h-11'
          }`}
          aria-hidden="true"
        >
          <svg viewBox="0 0 36 36" className="w-6 h-6" fill="none">
            <polygon
              points="18,3 22,14 33,18 22,22 18,33 14,22 3,18 14,14"
              stroke="#E5C158"
              strokeWidth="1.5"
              fill="none"
            />
            <rect
              x="11"
              y="11"
              width="14"
              height="14"
              stroke="#FFFFFF"
              strokeWidth="1.2"
              transform="rotate(45 18 18)"
            />
            <circle cx="18" cy="18" r="3" fill="#E5C158" />
          </svg>
        </div>
      )}

      {!compact && (
        <div className="mt-2 flex items-center justify-center gap-2">
          <span className="h-[1px] w-3.5 bg-[#B48327]" aria-hidden="true" />
          <span className="text-[11px] font-medium text-slate-600 leading-none tracking-[0.04em] whitespace-nowrap">
            Integrated Travel Management
          </span>
          <span className="h-[1px] w-3.5 bg-[#B48327]" aria-hidden="true" />
        </div>
      )}
    </div>
  );
}
