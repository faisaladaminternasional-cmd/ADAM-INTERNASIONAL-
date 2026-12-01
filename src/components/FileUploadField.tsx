import { CheckCircle2, Eye, Upload } from 'lucide-react';
import { ChangeEvent, useState } from 'react';
import { uploadFileToServer } from '../lib/api';

interface FileUploadFieldProps {
  label: string;
  accept?: string;
  valueUrl?: string;
  valueName?: string;
  onUploaded: (res: { url: string; fileName: string }) => void;
  onPreview?: () => void;
  required?: boolean;
}

export function FileUploadField({
  label,
  accept = 'image/jpeg,image/png,image/webp,application/pdf',
  valueUrl,
  valueName,
  onUploaded,
  onPreview,
  required = false,
}: FileUploadFieldProps) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    setUploading(true);
    try {
      const res = await uploadFileToServer(file);
      onUploaded({ url: res.url, fileName: res.fileName });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal mengunggah berkas.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  return (
    <div>
      <label className="block text-xs font-medium text-slate-700 mb-1.5">
        {label} {required && <span className="text-red-600">*</span>}
      </label>
      <div className="flex flex-wrap items-center gap-2">
        <label className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-slate-800 bg-white border border-slate-300 hover:border-[#0F5132] hover:bg-emerald-50/40 rounded-lg cursor-pointer transition-colors whitespace-nowrap">
          <Upload className="w-3.5 h-3.5 text-[#0F5132]" />
          <span>{uploading ? 'Mengunggah...' : valueUrl ? 'Ganti Berkas' : 'Unggah Berkas (JPG/PNG/PDF)'}</span>
          <input
            type="file"
            accept={accept}
            onChange={handleChange}
            disabled={uploading}
            className="hidden"
          />
        </label>

        {valueName && (
          <div className="flex items-center gap-1.5 text-xs text-emerald-800 bg-emerald-50 border border-emerald-200 px-2.5 py-1.5 rounded-lg max-w-[260px]">
            <CheckCircle2 className="w-3.5 h-3.5 text-[#0F5132] shrink-0" />
            <span className="truncate">{valueName}</span>
          </div>
        )}

        {valueUrl && onPreview && (
          <button
            type="button"
            onClick={onPreview}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#0F5132] bg-emerald-50 hover:bg-emerald-100 rounded-lg transition-colors whitespace-nowrap"
          >
            <Eye className="w-3.5 h-3.5" />
            Lihat
          </button>
        )}
      </div>
      {error && <p className="text-xs text-red-600 mt-1">{error}</p>}
    </div>
  );
}
