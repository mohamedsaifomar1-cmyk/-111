import React, { useState, useEffect } from 'react';
import { api } from '../../lib/api';
import { MediaItem } from '../../types';
import {
  Upload,
  Trash2,
  Copy,
  Check,
  FileText,
  Image as ImageIcon,
  Video,
  File,
  RefreshCw,
  Plus,
  ExternalLink,
} from 'lucide-react';

interface MediaLibraryManagerProps {
  onSelectMedia?: (url: string) => void;
}

export const MediaLibraryManager: React.FC<MediaLibraryManagerProps> = ({ onSelectMedia }) => {
  const [mediaItems, setMediaItems] = useState<MediaItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isUploading, setIsUploading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    loadMedia();
  }, []);

  const loadMedia = async () => {
    setIsLoading(true);
    try {
      const res = await api.teacher.getMedia();
      if (res.media) setMediaItems(res.media);
    } catch (err) {
      console.error('Failed to load media:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const fileUrl = reader.result as string;
        let fileType: 'image' | 'pdf' | 'video' | 'document' | 'other' = 'other';
        if (file.type.startsWith('image/')) fileType = 'image';
        else if (file.type.includes('pdf')) fileType = 'pdf';
        else if (file.type.startsWith('video/')) fileType = 'video';
        else fileType = 'document';

        const res = await api.teacher.uploadMedia({
          name: file.name,
          url: fileUrl,
          fileType,
          sizeBytes: file.size,
        });

        const item = res.mediaItem || res.media;
        if (item) {
          setMediaItems((prev) => [item, ...prev]);
        }
      } catch (err) {
        console.error('Upload failed:', err);
        alert('فشل رفع الملف، يرجى التأكد من حجم الملف وصيغته.');
      } finally {
        setIsUploading(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleAddPreset = async (preset: { name: string; url: string; fileType: 'image' | 'pdf' }) => {
    setIsUploading(true);
    try {
      const res = await api.teacher.uploadMedia({
        name: preset.name,
        url: preset.url,
        fileType: preset.fileType,
        sizeBytes: 150000,
      });
      const item = res.mediaItem || res.media;
      if (item) {
        setMediaItems((prev) => [item, ...prev]);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsUploading(false);
    }
  };

  const educationalPresets = [
    { name: 'غلاف كورس الرياضيات والتفاضل', url: 'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?w=800&auto=format&fit=crop&q=80', fileType: 'image' as const },
    { name: 'غلاف كورس الفيزياء المتقدمة', url: 'https://images.unsplash.com/photo-1636466497217-26a8cbeaf0aa?w=800&auto=format&fit=crop&q=80', fileType: 'image' as const },
    { name: 'غلاف كورس الكيمياء العضوية', url: 'https://images.unsplash.com/photo-1532094349884-543bc11b234d?w=800&auto=format&fit=crop&q=80', fileType: 'image' as const },
    { name: 'غلاف كورس الأحياء والجيولوجيا', url: 'https://images.unsplash.com/photo-1530210124550-912dc1381cb8?w=800&auto=format&fit=crop&q=80', fileType: 'image' as const },
    { name: 'صورة المعلم الاحترافية', url: 'https://images.unsplash.com/photo-1568602471122-7832951cc4c5?w=600&auto=format&fit=crop&q=80', fileType: 'image' as const },
    { name: 'بانر المنصة الرقمية الحديث', url: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=1200&auto=format&fit=crop&q=80', fileType: 'image' as const },
  ];

  const handleDelete = async (id: string) => {
    if (!confirm('هل أنت متأكد من حذف هذا الملف من المكتبة؟')) return;
    try {
      await api.teacher.deleteMedia(id);
      setMediaItems((prev) => prev.filter((m) => m.id !== id));
    } catch (err) {
      console.error('Failed to delete media:', err);
    }
  };

  const copyToClipboard = (url: string, id: string) => {
    navigator.clipboard.writeText(url);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2500);
  };

  const [directUrlInput, setDirectUrlInput] = useState('');
  const [directNameInput, setDirectNameInput] = useState('');
  const [showUrlInput, setShowUrlInput] = useState(false);

  const handleAddDirectUrl = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!directUrlInput.trim()) return;
    setIsUploading(true);
    try {
      const res = await api.teacher.uploadMedia({
        name: directNameInput.trim() || 'صورة مخصصة',
        url: directUrlInput.trim(),
        fileType: 'image',
        sizeBytes: 50000,
      });
      const item = res.mediaItem || res.media;
      if (item) {
        setMediaItems((prev) => [item, ...prev]);
        if (onSelectMedia) onSelectMedia(item.url);
      }
      setDirectUrlInput('');
      setDirectNameInput('');
      setShowUrlInput(false);
    } catch (err) {
      console.error(err);
      alert('حدث خطأ أثناء حفظ رابط الصورة.');
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-6 shadow-2xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <h2 className="text-xl font-black text-white">مكتبة الوسائط والملفات (Media & Storage)</h2>
          <p className="text-xs text-slate-400">
            ارفع صور المذكرات، ملفات الـ PDF، واللوجو لاستخدامها في الكورسات وواجهة المنصة.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowUrlInput(!showUrlInput)}
            className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold rounded-xl border border-slate-700 transition-colors flex items-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>إضافة برابط مباشر</span>
          </button>

          <button
            onClick={loadMedia}
            className="p-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl transition-colors"
            title="تحديث"
          >
            <RefreshCw className="w-4 h-4" />
          </button>

          <label className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold px-4 py-2.5 rounded-xl cursor-pointer shadow-md transition-all flex items-center gap-2">
            {isUploading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
            <span>{isUploading ? 'جارٍ الرفع...' : 'رفع ملف من الجهاز'}</span>
            <input type="file" className="hidden" onChange={handleFileUpload} />
          </label>
        </div>
      </div>

      {/* Direct URL Form */}
      {showUrlInput && (
        <form onSubmit={handleAddDirectUrl} className="bg-slate-950/80 p-4 rounded-2xl border border-indigo-500/40 space-y-3 animate-in fade-in">
          <div className="text-xs font-bold text-indigo-300 flex items-center gap-1.5">
            <Plus className="w-3.5 h-3.5" />
            <span>إضافة صورة أو ملف عبر رابط مباشر (URL)</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              placeholder="اسم الملف (مثال: غلاف مذكرة الجبر)"
              value={directNameInput}
              onChange={(e) => setDirectNameInput(e.target.value)}
              className="bg-slate-900 border border-slate-700 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
            />
            <input
              type="url"
              required
              placeholder="https://example.com/image.jpg"
              value={directUrlInput}
              onChange={(e) => setDirectUrlInput(e.target.value)}
              className="bg-slate-900 border border-slate-700 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowUrlInput(false)}
              className="px-3 py-1.5 rounded-lg bg-slate-800 text-slate-300 text-xs hover:bg-slate-700"
            >
              إلغاء
            </button>
            <button
              type="submit"
              disabled={isUploading}
              className="px-4 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-md flex items-center gap-1.5"
            >
              <Check className="w-3.5 h-3.5" />
              <span>حفظ في المكتبة</span>
            </button>
          </div>
        </form>
      )}

      {/* Presets Bar */}
      <div className="bg-slate-950/60 p-4 rounded-2xl border border-slate-800 space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-slate-300">أغلفة وصور تعليمية جاهزة للاستخدام الفوري:</span>
          <span className="text-[11px] text-indigo-400">انقر للإضافة إلى مكتبتك</span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2">
          {educationalPresets.map((preset, idx) => (
            <button
              key={idx}
              onClick={() => handleAddPreset(preset)}
              className="text-right p-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-indigo-500/50 transition-all text-[11px] flex flex-col gap-1.5 group"
            >
              <div className="aspect-video w-full rounded-lg overflow-hidden bg-slate-950">
                <img src={preset.url} alt={preset.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
              </div>
              <span className="text-slate-300 font-medium truncate">{preset.name}</span>
            </button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <div className="text-center py-12 text-slate-400 text-xs flex items-center justify-center gap-2">
          <RefreshCw className="w-4 h-4 animate-spin text-indigo-400" />
          <span>جارٍ تحميل ملفات المكتبة...</span>
        </div>
      ) : mediaItems.length === 0 ? (
        <div className="text-center py-16 text-slate-500 space-y-3 bg-slate-950/40 rounded-2xl border border-dashed border-slate-800">
          <ImageIcon className="w-10 h-10 mx-auto text-slate-600" />
          <p className="text-xs">لا توجد ملفات مرفوعة حالياً في مكتبة الوسائط.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {mediaItems.map((item) => (
            <div
              key={item.id}
              className="bg-slate-950 border border-slate-800 hover:border-indigo-500/50 rounded-2xl overflow-hidden flex flex-col justify-between transition-all group"
            >
              <div className="relative aspect-square w-full bg-slate-900 flex items-center justify-center overflow-hidden">
                {item.fileType === 'image' ? (
                  <img src={item.url} alt={item.name} className="w-full h-full object-cover" />
                ) : item.fileType === 'pdf' ? (
                  <FileText className="w-12 h-12 text-rose-400" />
                ) : (
                  <File className="w-12 h-12 text-indigo-400" />
                )}

                {/* Overlay actions */}
                <div className="absolute inset-0 bg-slate-950/70 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                  <button
                    onClick={() => copyToClipboard(item.url, item.id)}
                    className="p-2 bg-slate-800 hover:bg-slate-700 text-white rounded-lg transition-colors"
                    title="نسخ الرابط"
                  >
                    {copiedId === item.id ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                  </button>
                  <button
                    onClick={() => handleDelete(item.id)}
                    className="p-2 bg-rose-900/80 hover:bg-rose-800 text-rose-200 rounded-lg transition-colors"
                    title="حذف الملف"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="p-3 space-y-2">
                <div>
                  <h4 className="text-xs font-bold text-white truncate" title={item.name}>
                    {item.name}
                  </h4>
                  <div className="flex items-center justify-between text-[10px] text-slate-400 font-mono mt-0.5">
                    <span>{(item.sizeBytes / 1024).toFixed(0)} KB</span>
                    <span>{item.fileType.toUpperCase()}</span>
                  </div>
                </div>

                {onSelectMedia && (
                  <button
                    type="button"
                    onClick={() => onSelectMedia(item.url)}
                    className="w-full py-1.5 px-2 bg-indigo-600/90 hover:bg-indigo-600 text-white rounded-lg text-xs font-bold transition-colors flex items-center justify-center gap-1 shadow"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>اختيار واستخدام</span>
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
