import React, { useState, useEffect } from 'react';
import { api } from '../../lib/api';
import { Announcement } from '../../types';
import {
  Megaphone,
  Plus,
  Trash2,
  Edit,
  Pin,
  CheckCircle2,
  RefreshCw,
  Sparkles,
} from 'lucide-react';

export const AnnouncementsManager: React.FC = () => {
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [form, setForm] = useState({
    title: '',
    content: '',
    badge: 'تنبيه هام',
    pinned: true,
  });

  useEffect(() => {
    loadAnnouncements();
  }, []);

  const loadAnnouncements = async () => {
    setIsLoading(true);
    try {
      const res = await api.teacher.getAnnouncements();
      if (res.announcements) setAnnouncements(res.announcements);
    } catch (err) {
      console.error('Failed to load announcements:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingId) {
        await api.teacher.updateAnnouncement(editingId, form);
      } else {
        await api.teacher.createAnnouncement(form);
      }
      setShowModal(false);
      setEditingId(null);
      setForm({ title: '', content: '', badge: 'تنبيه هام', pinned: true });
      loadAnnouncements();
    } catch (err) {
      console.error('Failed to save announcement:', err);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('هل أنت متأكد من حذف هذا الإعلان؟')) return;
    try {
      await api.teacher.deleteAnnouncement(id);
      setAnnouncements((prev) => prev.filter((a) => a.id !== id));
    } catch (err) {
      console.error('Failed to delete announcement:', err);
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-6 shadow-2xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <h2 className="text-xl font-black text-white">شريط وإشعارات الإعلانات العامة (Announcements)</h2>
          <p className="text-xs text-slate-400">
            انشر تنبيهات مواعيد الامتحانات، مواعيد نزول الحصص الجديدة، وتنبيهات الاشتراك للطلاب.
          </p>
        </div>

        <button
          onClick={() => {
            setEditingId(null);
            setForm({ title: '', content: '', badge: 'تنبيه هام', pinned: true });
            setShowModal(true);
          }}
          className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow-md transition-all flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          <span>إضافة إعلان جديد</span>
        </button>
      </div>

      {isLoading ? (
        <div className="text-center py-12 text-slate-400 text-xs">جارٍ التحميل...</div>
      ) : announcements.length === 0 ? (
        <div className="text-center py-16 text-slate-500 text-xs">لا توجد إعلانات منشورة حالياً.</div>
      ) : (
        <div className="space-y-3">
          {announcements.map((ann) => (
            <div
              key={ann.id}
              className="bg-slate-950 border border-slate-800 p-4 sm:p-5 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 group"
            >
              <div className="space-y-1.5 flex-1">
                <div className="flex items-center gap-2">
                  <span className="bg-amber-500/20 text-amber-300 border border-amber-500/30 text-[10px] font-bold px-2 py-0.5 rounded">
                    {ann.badge || 'إعلان'}
                  </span>
                  {ann.pinned && (
                    <span className="bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 text-[10px] font-bold px-2 py-0.5 rounded flex items-center gap-1">
                      <Pin className="w-3 h-3" /> مثبت في الرئيسية
                    </span>
                  )}
                  <h4 className="text-sm font-bold text-white">{ann.title}</h4>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">{ann.content}</p>
                <span className="text-[10px] text-slate-500 font-mono">
                  {new Date(ann.createdAt).toLocaleDateString('ar-EG')}
                </span>
              </div>

              <div className="flex items-center gap-2 self-end sm:self-center">
                <button
                  onClick={() => {
                    setEditingId(ann.id);
                    setForm({
                      title: ann.title,
                      content: ann.content,
                      badge: ann.badge || 'تنبيه هام',
                      pinned: ann.pinned,
                    });
                    setShowModal(true);
                  }}
                  className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs"
                >
                  <Edit className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => handleDelete(ann.id)}
                  className="p-2 bg-rose-950/60 hover:bg-rose-900 text-rose-300 rounded-lg text-xs"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-lg w-full p-6 space-y-4 shadow-2xl">
            <h3 className="text-base font-bold text-white">
              {editingId ? 'تعديل الإعلان' : 'إنشاء إعلان جديد للطلاب'}
            </h3>

            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">عنوان الإعلان</label>
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="مثال: موعد الامتحان الشامل الأول"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-xs text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">شارة التمييز (Badge)</label>
                <input
                  type="text"
                  value={form.badge}
                  onChange={(e) => setForm({ ...form, badge: e.target.value })}
                  placeholder="مثال: تنبيه هام، امتحان جديد، بث مباشر"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-xs text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">تفاصيل الإعلان</label>
                <textarea
                  rows={3}
                  required
                  value={form.content}
                  onChange={(e) => setForm({ ...form, content: e.target.value })}
                  placeholder="نص الإعلان الذي سيظهر للطلاب..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-xs text-white"
                />
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="pinned"
                  checked={form.pinned}
                  onChange={(e) => setForm({ ...form, pinned: e.target.checked })}
                  className="rounded bg-slate-950 border-slate-700 text-indigo-600 focus:ring-0"
                />
                <label htmlFor="pinned" className="text-xs text-slate-300 font-semibold cursor-pointer">
                  تثبيت الإعلان في أعلى الصفحة الرئيسية
                </label>
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="bg-slate-800 hover:bg-slate-700 text-slate-300 px-4 py-2 rounded-xl text-xs"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold px-5 py-2 rounded-xl text-xs"
                >
                  نشر الإعلان
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
