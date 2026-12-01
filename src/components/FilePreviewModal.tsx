import { ExternalLink, FileText, X } from 'lucide-react';
import { isSafeMediaUrl } from '../lib/api';

interface FilePreviewModalProps {
  open: boolean;
  title: string;
  fileUrl: string;
  fileName?: string;
  onClose: () => void;
}

export function FilePreviewModal({
  open,
  title,
  fileUrl,
  fileName,
  onClose,
}: FilePreviewModalProps) {
  if (!open) return null;

  const safe = isSafeMediaUrl(fileUrl);
  const isPdf =
    fileUrl.toLowerCase().includes('.pdf') || (fileName || '').toLowerCase().endsWith('.pdf');

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 no-print">
      <div className="bg-white border border-slate-200 rounded-xl w-full max-w-3xl overflow-hidden shadow-xl">
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-200">
          <div className="min-w-0">
            <h3 className="font-display font-semibold text-slate-900 text-base truncate">
              {title}
            </h3>
            {fileName && <p className="text-xs text-slate-500 truncate">{fileName}</p>}
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {safe && (
              <a
                href={fileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                Buka Tab Baru
              </a>
            )}
            <button
              type="button"
              onClick={onClose}
              className="p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors"
              aria-label="Tutup pratinjau"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="p-5 bg-slate-50 max-h-[75vh] overflow-auto flex items-center justify-center min-h-[320px]">
          {!safe ? (
            <div className="text-center py-10 text-slate-500">
              <FileText className="w-10 h-10 mx-auto mb-2 text-slate-400" />
              <p className="text-sm font-medium text-slate-700">
                Berkas digital belum diunggah
              </p>
              <p className="text-xs text-slate-500 mt-1">
                {fileName ? `Catatan berkas: ${fileName}` : 'Silakan unggah berkas JPG, PNG, atau PDF.'}
              </p>
            </div>
          ) : isPdf ? (
            <iframe
              src={fileUrl}
              title={title}
              className="w-full h-[65vh] rounded-lg border border-slate-200 bg-white"
            />
          ) : (
            <img
              src={fileUrl}
              alt={title}
              referrerPolicy="no-referrer"
              className="max-h-[65vh] w-auto object-contain rounded-lg border border-slate-200 bg-white"
            />
          )}
        </div>
      </div>
    </div>
  );
}
