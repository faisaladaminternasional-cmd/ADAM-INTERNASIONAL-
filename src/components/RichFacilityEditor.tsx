import {
  AlignCenter,
  AlignJustify,
  AlignLeft,
  AlignRight,
  ArrowDown,
  ArrowUp,
  Bold,
  Eye,
  Heading2,
  ImagePlus,
  Italic,
  List,
  ListOrdered,
  Pencil,
  Printer,
  Trash2,
  Type,
  Underline,
} from 'lucide-react';
import { ChangeEvent, useState } from 'react';
import { isSafeMediaUrl, uploadFileToServer } from '../lib/api';
import { BlockAlign, RichBlock } from '../types/crm';

interface RichFacilityEditorProps {
  blocks: RichBlock[];
  onChange?: (next: RichBlock[]) => void;
  readOnly?: boolean;
  packageTitle?: string;
  packageSubtitle?: string;
}

const SAMPLE_FLYERS = [
  {
    label: 'Flyer Masjidil Haram Makkah',
    url: '/src/assets/images/flyer_makkah_haram_1796124744388.jpg',
  },
  {
    label: 'Flyer Masjid Nabawi Madinah',
    url: '/src/assets/images/flyer_madinah_nabawi_1796124745306.jpg',
  },
];

export function RichFacilityRenderer({
  blocks,
  packageTitle,
  packageSubtitle,
}: {
  blocks: RichBlock[];
  packageTitle?: string;
  packageSubtitle?: string;
}) {
  let numberedCounter = 0;

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-8 max-w-[780px] mx-auto shadow-xs space-y-3 print-only-container">
      {packageTitle && (
        <div className="border-b border-slate-200 pb-4 mb-5 text-center">
          <div className="text-xs font-medium text-[#0F5132]">
            Adam Internasional · Program Perjalanan Umroh
          </div>
          <h2 className="font-display text-2xl font-bold text-slate-900 mt-1">
            {packageTitle}
          </h2>
          {packageSubtitle && (
            <p className="text-sm text-slate-600 mt-1">{packageSubtitle}</p>
          )}
        </div>
      )}

      {blocks.length === 0 && (
        <p className="text-sm text-slate-400 text-center py-8">
          Belum ada konten fasilitas paket.
        </p>
      )}

      {blocks.map((block) => {
        const alignClass =
          block.align === 'center'
            ? 'text-center'
            : block.align === 'right'
              ? 'text-right'
              : block.align === 'justify'
                ? 'text-justify'
                : 'text-left';

        if (block.type !== 'numbered') {
          numberedCounter = 0;
        }

        if (block.type === 'image') {
          const width = Math.min(100, Math.max(30, block.widthPercent || 85));
          const justifyFlex =
            block.align === 'center'
              ? 'justify-center'
              : block.align === 'right'
                ? 'justify-end'
                : 'justify-start';
          return (
            <div key={block.id} className={`py-2 flex ${justifyFlex}`}>
              <figure style={{ width: `${width}%` }} className="space-y-1.5">
                {isSafeMediaUrl(block.imageUrl) ? (
                  <img
                    src={block.imageUrl}
                    alt={block.caption || 'Flyer Paket Umroh'}
                    referrerPolicy="no-referrer"
                    className="w-full h-auto rounded-lg border border-slate-200 object-cover"
                  />
                ) : (
                  <div className="w-full h-40 rounded-lg border border-dashed border-slate-300 bg-slate-50 flex items-center justify-center text-xs text-slate-500">
                    Gambar Flyer
                  </div>
                )}
                {block.caption && (
                  <figcaption className={`text-xs text-slate-500 ${alignClass}`}>
                    {block.caption}
                  </figcaption>
                )}
              </figure>
            </div>
          );
        }

        const styleClasses = [
          alignClass,
          block.bold ? 'font-bold' : '',
          block.italic ? 'italic' : '',
          block.underline ? 'underline' : '',
        ]
          .filter(Boolean)
          .join(' ');

        if (block.type === 'heading') {
          return (
            <h3
              key={block.id}
              className={`font-display text-lg text-slate-900 pt-2 ${styleClasses}`}
            >
              {block.text}
            </h3>
          );
        }

        if (block.type === 'bullet') {
          return (
            <div key={block.id} className={`flex items-start gap-2.5 text-sm text-slate-800 leading-relaxed ${alignClass}`}>
              <span className="mt-2 w-1.5 h-1.5 rounded-full bg-[#0F5132] shrink-0" />
              <span className={`flex-1 ${styleClasses}`}>{block.text}</span>
            </div>
          );
        }

        if (block.type === 'numbered') {
          numberedCounter += 1;
          return (
            <div key={block.id} className={`flex items-start gap-2.5 text-sm text-slate-800 leading-relaxed ${alignClass}`}>
              <span className="font-mono text-xs font-semibold text-[#0F5132] mt-0.5 shrink-0 tabular-nums">
                {numberedCounter}.
              </span>
              <span className={`flex-1 ${styleClasses}`}>{block.text}</span>
            </div>
          );
        }

        return (
          <p key={block.id} className={`text-sm text-slate-800 leading-relaxed ${styleClasses}`}>
            {block.text}
          </p>
        );
      })}
    </div>
  );
}

export function RichFacilityEditor({
  blocks,
  onChange,
  readOnly = false,
  packageTitle,
  packageSubtitle,
}: RichFacilityEditorProps) {
  const [previewMode, setPreviewMode] = useState(readOnly);
  const [selectedId, setSelectedId] = useState<string | null>(blocks[0]?.id || null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');

  const selectedBlock = blocks.find((b) => b.id === selectedId) || blocks[0] || null;

  const updateBlocks = (next: RichBlock[]) => {
    onChange?.(next);
  };

  const updateSelected = (patch: Partial<RichBlock>) => {
    if (!selectedBlock) return;
    updateBlocks(blocks.map((b) => (b.id === selectedBlock.id ? { ...b, ...patch } : b)));
  };

  const addBlock = (type: RichBlock['type'], imageUrl?: string, caption?: string) => {
    const newBlock: RichBlock = {
      id: `blk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      type,
      align: type === 'heading' || type === 'image' ? 'center' : 'left',
      text: type === 'heading' ? 'JUDUL BAGIAN BARU' : type === 'image' ? undefined : '',
      bold: type === 'heading',
      imageUrl,
      caption,
      widthPercent: type === 'image' ? 80 : undefined,
    };
    const next = [...blocks, newBlock];
    updateBlocks(next);
    setSelectedId(newBlock.id);
  };

  const moveBlock = (id: string, dir: -1 | 1) => {
    const idx = blocks.findIndex((b) => b.id === id);
    const target = idx + dir;
    if (idx === -1 || target < 0 || target >= blocks.length) return;
    const copy = [...blocks];
    const [item] = copy.splice(idx, 1);
    copy.splice(target, 0, item);
    updateBlocks(copy);
  };

  const deleteBlock = (id: string) => {
    const next = blocks.filter((b) => b.id !== id);
    updateBlocks(next);
    if (selectedId === id) {
      setSelectedId(next[0]?.id || null);
    }
  };

  const handleImageUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError('');
    setUploading(true);
    try {
      const res = await uploadFileToServer(file);
      addBlock('image', res.url, file.name);
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Gagal unggah gambar flyer.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  if (readOnly) {
    return (
      <RichFacilityRenderer
        blocks={blocks}
        packageTitle={packageTitle}
        packageSubtitle={packageSubtitle}
      />
    );
  }

  return (
    <div className="border border-slate-200 rounded-xl bg-slate-50 overflow-hidden">
      {/* MS-Word-like Ribbon Toolbar */}
      <div className="bg-white border-b border-slate-200 p-2.5 flex flex-wrap items-center justify-between gap-2 no-print">
        <div className="flex flex-wrap items-center gap-1">
          {!previewMode && (
            <>
              <button
                type="button"
                onClick={() => addBlock('heading')}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 rounded-md"
                title="Tambah Judul"
              >
                <Heading2 className="w-3.5 h-3.5" />
                Judul
              </button>
              <button
                type="button"
                onClick={() => addBlock('paragraph')}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 rounded-md"
                title="Tambah Paragraf"
              >
                <Type className="w-3.5 h-3.5" />
                Paragraf
              </button>
              <button
                type="button"
                onClick={() => addBlock('bullet')}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 rounded-md"
                title="Tambah Bullet List"
              >
                <List className="w-3.5 h-3.5" />
                Bullet
              </button>
              <button
                type="button"
                onClick={() => addBlock('numbered')}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 rounded-md"
                title="Tambah Numbered List"
              >
                <ListOrdered className="w-3.5 h-3.5" />
                Nomor
              </button>

              <span className="h-5 w-px bg-slate-200 mx-1" />

              {selectedBlock && selectedBlock.type !== 'image' && (
                <>
                  <button
                    type="button"
                    onClick={() => updateSelected({ bold: !selectedBlock.bold })}
                    className={`p-1.5 rounded-md ${
                      selectedBlock.bold
                        ? 'bg-[#0F5132] text-white'
                        : 'text-slate-700 hover:bg-slate-100'
                    }`}
                    title="Bold"
                  >
                    <Bold className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => updateSelected({ italic: !selectedBlock.italic })}
                    className={`p-1.5 rounded-md ${
                      selectedBlock.italic
                        ? 'bg-[#0F5132] text-white'
                        : 'text-slate-700 hover:bg-slate-100'
                    }`}
                    title="Italic"
                  >
                    <Italic className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => updateSelected({ underline: !selectedBlock.underline })}
                    className={`p-1.5 rounded-md ${
                      selectedBlock.underline
                        ? 'bg-[#0F5132] text-white'
                        : 'text-slate-700 hover:bg-slate-100'
                    }`}
                    title="Underline"
                  >
                    <Underline className="w-3.5 h-3.5" />
                  </button>
                  <span className="h-5 w-px bg-slate-200 mx-1" />
                </>
              )}

              {selectedBlock && (
                <>
                  {(
                    [
                      ['left', AlignLeft, 'Rata Kiri (Left)'],
                      ['center', AlignCenter, 'Rata Tengah (Center)'],
                      ['right', AlignRight, 'Rata Kanan (Right)'],
                      ...(selectedBlock.type !== 'image'
                        ? [['justify', AlignJustify, 'Rata Kanan-Kiri (Justify)']]
                        : []),
                    ] as [BlockAlign, typeof AlignLeft, string][]
                  ).map(([alignVal, IconComp, title]) => (
                    <button
                      key={alignVal}
                      type="button"
                      onClick={() => updateSelected({ align: alignVal })}
                      className={`p-1.5 rounded-md ${
                        selectedBlock.align === alignVal
                          ? 'bg-[#0F5132] text-white'
                          : 'text-slate-700 hover:bg-slate-100'
                      }`}
                      title={title}
                    >
                      <IconComp className="w-3.5 h-3.5" />
                    </button>
                  ))}
                  <span className="h-5 w-px bg-slate-200 mx-1" />
                </>
              )}

              <label className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-[#0F5132] bg-emerald-50 hover:bg-emerald-100 rounded-md cursor-pointer">
                <ImagePlus className="w-3.5 h-3.5" />
                <span>{uploading ? 'Mengunggah...' : 'Sisipkan Gambar Flyer'}</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleImageUpload}
                  disabled={uploading}
                  className="hidden"
                />
              </label>

              <select
                value=""
                onChange={(e) => {
                  const found = SAMPLE_FLYERS.find((f) => f.url === e.target.value);
                  if (found) addBlock('image', found.url, found.label);
                }}
                className="text-xs border border-slate-200 rounded-md px-2 py-1.5 bg-white text-slate-700"
              >
                <option value="">+ Aset Flyer</option>
                {SAMPLE_FLYERS.map((f) => (
                  <option key={f.url} value={f.url}>
                    {f.label}
                  </option>
                ))}
              </select>
            </>
          )}
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {previewMode && (
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md"
            >
              <Printer className="w-3.5 h-3.5" />
              Cetak / PDF
            </button>
          )}
          <div className="flex items-center bg-slate-100 p-0.5 rounded-lg">
            <button
              type="button"
              onClick={() => setPreviewMode(false)}
              className={`inline-flex items-center gap-1.5 px-3 py-1 text-xs font-medium rounded-md transition-colors ${
                !previewMode ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
              }`}
            >
              <Pencil className="w-3 h-3" />
              Editor Dokumen
            </button>
            <button
              type="button"
              onClick={() => setPreviewMode(true)}
              className={`inline-flex items-center gap-1.5 px-3 py-1 text-xs font-medium rounded-md transition-colors ${
                previewMode ? 'bg-white text-[#0F5132] shadow-xs' : 'text-slate-600'
              }`}
            >
              <Eye className="w-3 h-3" />
              Preview Flyer
            </button>
          </div>
        </div>
      </div>

      {uploadError && (
        <div className="px-4 py-2 bg-red-50 border-b border-red-200 text-xs text-red-700">
          {uploadError}
        </div>
      )}

      {/* Document Canvas */}
      <div className="p-5 max-h-[520px] overflow-y-auto">
        {previewMode ? (
          <RichFacilityRenderer
            blocks={blocks}
            packageTitle={packageTitle}
            packageSubtitle={packageSubtitle}
          />
        ) : (
          <div className="bg-white border border-slate-200 rounded-xl p-6 max-w-[780px] mx-auto shadow-xs space-y-2.5">
            {blocks.length === 0 && (
              <div className="text-center py-8 text-xs text-slate-500">
                Klik tombol <strong>Judul</strong>, <strong>Paragraf</strong>, <strong>Bullet</strong>, atau{' '}
                <strong>Sisipkan Gambar Flyer</strong> di atas untuk menyusun fasilitas paket.
              </div>
            )}

            {blocks.map((block, idx) => {
              const isSelected = selectedBlock?.id === block.id;
              const alignClass =
                block.align === 'center'
                  ? 'text-center'
                  : block.align === 'right'
                    ? 'text-right'
                    : block.align === 'justify'
                      ? 'text-justify'
                      : 'text-left';

              return (
                <div
                  key={block.id}
                  onClick={() => setSelectedId(block.id)}
                  className={`group rounded-lg p-2.5 border transition-colors ${
                    isSelected
                      ? 'border-[#0F5132] bg-emerald-50/20'
                      : 'border-transparent hover:border-slate-200'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span className="text-[11px] font-medium text-slate-500">
                      {block.type === 'heading'
                        ? 'Judul'
                        : block.type === 'bullet'
                          ? 'Bullet Poin'
                          : block.type === 'numbered'
                            ? 'Poin Bernomor'
                            : block.type === 'image'
                              ? 'Gambar Flyer'
                              : 'Paragraf'}{' '}
                      · {block.align}
                    </span>
                    <div className="flex items-center gap-1 opacity-75 group-hover:opacity-100">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          moveBlock(block.id, -1);
                        }}
                        disabled={idx === 0}
                        className="p-1 text-slate-500 hover:text-slate-900 disabled:opacity-30"
                        title="Naik"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          moveBlock(block.id, 1);
                        }}
                        disabled={idx === blocks.length - 1}
                        className="p-1 text-slate-500 hover:text-slate-900 disabled:opacity-30"
                        title="Turun"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          deleteBlock(block.id);
                        }}
                        className="p-1 text-slate-500 hover:text-red-600"
                        title="Hapus blok"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {block.type === 'image' ? (
                    <div className="space-y-2">
                      <div
                        className={`flex ${
                          block.align === 'center'
                            ? 'justify-center'
                            : block.align === 'right'
                              ? 'justify-end'
                              : 'justify-start'
                        }`}
                      >
                        {isSafeMediaUrl(block.imageUrl) && (
                          <img
                            src={block.imageUrl}
                            alt={block.caption || 'Flyer'}
                            referrerPolicy="no-referrer"
                            style={{ width: `${block.widthPercent || 80}%` }}
                            className="rounded-lg border border-slate-200 max-h-64 object-cover"
                          />
                        )}
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <input
                          type="text"
                          value={block.caption || ''}
                          onChange={(e) => {
                            const val = e.target.value;
                            updateBlocks(
                              blocks.map((b) => (b.id === block.id ? { ...b, caption: val } : b))
                            );
                          }}
                          placeholder="Keterangan / caption gambar..."
                          className="px-2.5 py-1.5 text-xs border border-slate-200 rounded-md bg-white"
                        />
                        <div className="flex items-center gap-2 text-xs text-slate-600">
                          <span>Lebar:</span>
                          <input
                            type="range"
                            min={40}
                            max={100}
                            value={block.widthPercent || 80}
                            onChange={(e) => {
                              const w = Number(e.target.value);
                              updateBlocks(
                                blocks.map((b) =>
                                  b.id === block.id ? { ...b, widthPercent: w } : b
                                )
                              );
                            }}
                            className="flex-1"
                          />
                          <span className="font-mono tabular-nums">{block.widthPercent || 80}%</span>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <textarea
                      rows={block.type === 'paragraph' ? 3 : 1}
                      value={block.text || ''}
                      onChange={(e) => {
                        const val = e.target.value;
                        updateBlocks(
                          blocks.map((b) => (b.id === block.id ? { ...b, text: val } : b))
                        );
                      }}
                      placeholder="Ketik teks di sini..."
                      className={`w-full px-2.5 py-1.5 text-sm border border-slate-200 rounded-md bg-white focus:outline-none focus:border-[#0F5132] ${alignClass} ${
                        block.bold ? 'font-bold' : ''
                      } ${block.italic ? 'italic' : ''} ${block.underline ? 'underline' : ''} ${
                        block.type === 'heading' ? 'text-base font-display' : ''
                      }`}
                    />
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
