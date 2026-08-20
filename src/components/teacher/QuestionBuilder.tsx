import React from 'react';
import { Question } from '../../types';
import { Plus, Trash2, CheckCircle2, HelpCircle, Image as ImageIcon, Sparkles } from 'lucide-react';

interface QuestionBuilderProps {
  questions: Question[];
  onChange: (questions: Question[]) => void;
}

export const QuestionBuilder: React.FC<QuestionBuilderProps> = ({ questions, onChange }) => {
  const handleAddQuestion = () => {
    const newId = `q_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`;
    const newQ: Question = {
      id: newId,
      type: 'multiple_choice',
      text: '',
      imageUrl: '',
      options: [
        { id: `opt_${Date.now()}_1`, text: '' },
        { id: `opt_${Date.now()}_2`, text: '' },
        { id: `opt_${Date.now()}_3`, text: '' },
        { id: `opt_${Date.now()}_4`, text: '' },
      ],
      correctAnswer: '',
      explanation: '',
      points: 1,
    };
    onChange([...questions, newQ]);
  };

  const handleUpdateQuestion = (index: number, updates: Partial<Question>) => {
    const updated = [...questions];
    updated[index] = { ...updated[index], ...updates };
    onChange(updated);
  };

  const handleDeleteQuestion = (index: number) => {
    if (questions.length <= 1 && !confirm('هل أنت متأكد من حذف هذا السؤال؟')) return;
    const updated = questions.filter((_, i) => i !== index);
    onChange(updated);
  };

  const handleAddOption = (qIndex: number) => {
    const q = questions[qIndex];
    const opts = q.options || [];
    const newOptId = `opt_${Date.now()}_${opts.length + 1}`;
    const updatedOpts = [...opts, { id: newOptId, text: '' }];
    handleUpdateQuestion(qIndex, { options: updatedOpts });
  };

  const handleUpdateOption = (qIndex: number, optIndex: number, text: string) => {
    const q = questions[qIndex];
    const opts = [...(q.options || [])];
    opts[optIndex] = { ...opts[optIndex], text };
    handleUpdateQuestion(qIndex, { options: opts });
  };

  const handleDeleteOption = (qIndex: number, optIndex: number) => {
    const q = questions[qIndex];
    const opts = (q.options || []).filter((_, i) => i !== optIndex);
    handleUpdateQuestion(qIndex, { options: opts });
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between border-b border-slate-800 pb-2">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-amber-400" />
          <h4 className="text-xs font-bold text-slate-200">
            بنك أسئلة الامتحان ({questions.length} سؤال)
          </h4>
        </div>
        <button
          type="button"
          onClick={handleAddQuestion}
          className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 shadow-sm"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>إضافة سؤال جديد</span>
        </button>
      </div>

      {questions.length === 0 ? (
        <div className="text-center py-6 text-slate-500 bg-slate-950/50 rounded-xl border border-dashed border-slate-800 space-y-2">
          <HelpCircle className="w-8 h-8 mx-auto text-slate-600" />
          <p className="text-xs">لم تتم إضافة أي أسئلة بعد. اضغط على الزر أعلاه لإضافة أول سؤال.</p>
        </div>
      ) : (
        <div className="space-y-4 max-h-[50vh] overflow-y-auto pr-1">
          {questions.map((q, qIndex) => (
            <div
              key={q.id || qIndex}
              className="bg-slate-950/80 border border-slate-800 hover:border-slate-700 transition-colors p-4 rounded-2xl space-y-3 relative group"
            >
              {/* Question Header */}
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-indigo-600/30 border border-indigo-500/40 text-indigo-300 font-bold text-xs flex items-center justify-center font-mono">
                    {qIndex + 1}
                  </span>
                  <select
                    value={q.type}
                    onChange={(e) => {
                      const type = e.target.value as any;
                      let options = q.options;
                      if (type === 'true_false') {
                        options = [
                          { id: 'opt_true', text: 'صح' },
                          { id: 'opt_false', text: 'خطأ' },
                        ];
                      } else if (type === 'multiple_choice' && (!options || options.length === 0)) {
                        options = [
                          { id: 'opt_1', text: '' },
                          { id: 'opt_2', text: '' },
                          { id: 'opt_3', text: '' },
                          { id: 'opt_4', text: '' },
                        ];
                      }
                      handleUpdateQuestion(qIndex, { type, options });
                    }}
                    className="bg-slate-900 border border-slate-700 text-slate-200 text-xs rounded-lg px-2.5 py-1 outline-none font-medium"
                  >
                    <option value="multiple_choice">اختيار من متعدد</option>
                    <option value="true_false">صح أو خطأ</option>
                    <option value="short_answer">سؤال مقالي / نصي</option>
                  </select>
                </div>

                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-1.5">
                    <label className="text-[11px] text-slate-400">الدرجة:</label>
                    <input
                      type="number"
                      min={1}
                      max={100}
                      value={q.points || 1}
                      onChange={(e) => handleUpdateQuestion(qIndex, { points: Number(e.target.value) || 1 })}
                      className="w-14 bg-slate-900 border border-slate-700 rounded-lg px-2 py-0.5 text-xs text-white text-center font-mono"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={() => handleDeleteQuestion(qIndex)}
                    className="text-slate-400 hover:text-rose-400 p-1 rounded-lg hover:bg-slate-900 transition-colors"
                    title="حذف السؤال"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Question Text */}
              <div>
                <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                  نص السؤال: <span className="text-rose-400">*</span>
                </label>
                <textarea
                  rows={2}
                  required
                  value={q.text}
                  onChange={(e) => handleUpdateQuestion(qIndex, { text: e.target.value })}
                  placeholder="اكتب نص السؤال هنا بدقة..."
                  className="w-full bg-slate-900 border border-slate-700 focus:border-indigo-500 rounded-xl p-2.5 text-xs text-white outline-none"
                />
              </div>

              {/* Image URL (Optional) */}
              <div>
                <div className="flex items-center gap-1.5 text-[11px] text-slate-400 mb-1">
                  <ImageIcon className="w-3.5 h-3.5" />
                  <span>رابط صورة توضيحية للسؤال (اختياري):</span>
                </div>
                <input
                  type="url"
                  value={q.imageUrl || ''}
                  onChange={(e) => handleUpdateQuestion(qIndex, { imageUrl: e.target.value })}
                  placeholder="https://example.com/math-diagram.png"
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-1.5 text-xs text-white font-mono outline-none"
                />
              </div>

              {/* Options Section */}
              {q.type === 'multiple_choice' && (
                <div className="space-y-2 pt-1 border-t border-slate-900">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-slate-300">
                      الخيارات (حدد الاختيار الصحيح عبر الزر الدائري):
                    </span>
                    <button
                      type="button"
                      onClick={() => handleAddOption(qIndex)}
                      className="text-[11px] text-indigo-400 hover:text-indigo-300 font-semibold flex items-center gap-1"
                    >
                      <Plus className="w-3 h-3" />
                      <span>إضافة اختيار</span>
                    </button>
                  </div>

                  <div className="space-y-2">
                    {(q.options || []).map((opt, optIndex) => {
                      const isCorrect = q.correctAnswer === opt.id || q.correctAnswer === opt.text;
                      return (
                        <div key={opt.id || optIndex} className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleUpdateQuestion(qIndex, { correctAnswer: opt.id })}
                            className={`p-1 rounded-full border transition-all ${
                              isCorrect
                                ? 'bg-emerald-500 border-emerald-400 text-white'
                                : 'border-slate-700 bg-slate-900 text-transparent hover:border-emerald-500'
                            }`}
                            title="تعيين كإجابة صحيحة"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                          </button>

                          <input
                            type="text"
                            required
                            value={opt.text}
                            onChange={(e) => handleUpdateOption(qIndex, optIndex, e.target.value)}
                            placeholder={`الخيار ${optIndex + 1}`}
                            className={`flex-1 bg-slate-900 border ${
                              isCorrect ? 'border-emerald-500/60 bg-emerald-950/20' : 'border-slate-700'
                            } rounded-xl px-3 py-1.5 text-xs text-white outline-none`}
                          />

                          {(q.options || []).length > 2 && (
                            <button
                              type="button"
                              onClick={() => handleDeleteOption(qIndex, optIndex)}
                              className="text-slate-500 hover:text-rose-400 p-1"
                              title="حذف هذا الخيار"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {q.type === 'true_false' && (
                <div className="space-y-2 pt-1 border-t border-slate-900">
                  <span className="text-[11px] font-bold text-slate-300 block">الإجابة الصحيحة:</span>
                  <div className="grid grid-cols-2 gap-3">
                    {['opt_true', 'opt_false'].map((id) => {
                      const label = id === 'opt_true' ? 'صح' : 'خطأ';
                      const isCorrect = q.correctAnswer === id || q.correctAnswer === label;
                      return (
                        <button
                          key={id}
                          type="button"
                          onClick={() => handleUpdateQuestion(qIndex, { correctAnswer: id })}
                          className={`p-2.5 rounded-xl border text-xs font-bold transition-all flex items-center justify-center gap-2 ${
                            isCorrect
                              ? 'bg-emerald-600/30 border-emerald-500 text-emerald-300'
                              : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-600'
                          }`}
                        >
                          <CheckCircle2 className={`w-4 h-4 ${isCorrect ? 'text-emerald-400' : 'text-slate-600'}`} />
                          <span>{label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {q.type === 'short_answer' && (
                <div className="space-y-1.5 pt-1 border-t border-slate-900">
                  <label className="block text-[11px] font-semibold text-slate-300">
                    نموذج الإجابة الصحيحة (للمطابقة):
                  </label>
                  <input
                    type="text"
                    required
                    value={q.correctAnswer || ''}
                    onChange={(e) => handleUpdateQuestion(qIndex, { correctAnswer: e.target.value })}
                    placeholder="اكتب الإجابة النموذجية أو القيمة الرقمية..."
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-1.5 text-xs text-white outline-none"
                  />
                </div>
              )}

              {/* Explanation */}
              <div>
                <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                  تفسير الإجابة وشرح خطوات الحل (يظهر للطالب بعد التسليم):
                </label>
                <textarea
                  rows={2}
                  value={q.explanation || ''}
                  onChange={(e) => handleUpdateQuestion(qIndex, { explanation: e.target.value })}
                  placeholder="مثال: باستخدام القانون العام لحساب المشتقة الأولى..."
                  className="w-full bg-slate-900/60 border border-slate-800 rounded-xl p-2 text-xs text-slate-300 outline-none"
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
