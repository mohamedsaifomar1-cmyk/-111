import React, { useState, useEffect, useRef } from 'react';
import { api } from '../../lib/api';
import confetti from 'canvas-confetti';
import {
  Clock,
  CheckCircle2,
  AlertCircle,
  Award,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  RotateCcw,
  Sparkles,
  HelpCircle,
  FileText,
} from 'lucide-react';

interface ExamPlayerProps {
  examId: string;
  onFinish: () => void;
}

export const ExamPlayer: React.FC<ExamPlayerProps> = ({ examId, onFinish }) => {
  const [exam, setExam] = useState<any>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [currentQIndex, setCurrentQIndex] = useState(0);
  const [remainingSeconds, setRemainingSeconds] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isAutosaving, setIsAutosaving] = useState(false);
  const [lastAutosaveTime, setLastAutosaveTime] = useState<Date | null>(null);
  const [result, setResult] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const idempotencyKeyRef = useRef<string>(`exam_${examId}_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`);
  const timerRef = useRef<any>(null);

  // Load exam details and existing draft
  useEffect(() => {
    let mounted = true;
    setIsLoading(true);

    api.student
      .getExam(examId)
      .then((res) => {
        if (!mounted) return;
        if (res.success) {
          setExam(res.exam);
          if (res.draft) {
            setAnswers(res.draft.answers || {});
            setRemainingSeconds(res.draft.remainingSeconds || res.exam.durationMinutes * 60);
          } else {
            setRemainingSeconds(res.exam.durationMinutes * 60);
          }
        }
      })
      .catch((err) => {
        if (!mounted) return;
        setErrorMsg(err.message || 'فشل تحميل الامتحان');
      })
      .finally(() => {
        if (mounted) setIsLoading(false);
      });

    return () => {
      mounted = false;
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [examId]);

  // Live Timer Countdown
  useEffect(() => {
    if (!exam || result) return;

    timerRef.current = setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev <= 1) {
          clearInterval(timerRef.current);
          handleAutoSubmit();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [exam, result]);

  // Periodic Background Autosave (every 10s)
  useEffect(() => {
    if (!exam || result || Object.keys(answers).length === 0) return;

    const autosaveInterval = setInterval(() => {
      triggerAutosave();
    }, 10000);

    return () => clearInterval(autosaveInterval);
  }, [exam, answers, remainingSeconds, result]);

  const triggerAutosave = async () => {
    if (!exam || result || isAutosaving) return;
    setIsAutosaving(true);
    try {
      await api.student.saveExamDraft(examId, {
        answers,
        remainingSeconds,
      });
      setLastAutosaveTime(new Date());
    } catch (err) {
      console.warn('Autosave error:', err);
    } finally {
      setIsAutosaving(false);
    }
  };

  const handleSelectOption = (questionId: string, optionId: string) => {
    setAnswers((prev) => ({
      ...prev,
      [questionId]: optionId,
    }));
  };

  const handleAutoSubmit = () => {
    handleSubmit(true);
  };

  const handleSubmit = async (isForced = false) => {
    if (!exam || isSubmitting) return;

    const unansweredCount = exam.questions.length - Object.keys(answers).length;
    if (!isForced && unansweredCount > 0) {
      const confirmSubmit = confirm(
        `لديك ${unansweredCount} سؤال لم تتم الإجابة عليه بعد. هل أنت متأكد من تسليم الامتحان الآن؟`
      );
      if (!confirmSubmit) return;
    }

    setIsSubmitting(true);
    setErrorMsg(null);

    const timeSpent = exam.durationMinutes * 60 - remainingSeconds;

    try {
      const res = await api.student.submitExam(examId, {
        answers,
        timeSpentSeconds: Math.max(1, timeSpent),
        idempotencyKey: idempotencyKeyRef.current,
      });

      if (res.success) {
        setResult(res.submission);
        if (res.submission.passed) {
          confetti({
            particleCount: 100,
            spread: 80,
            origin: { y: 0.6 },
          });
        }
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'فشل تسليم الامتحان');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-12 text-center text-slate-300">
        <div className="animate-spin w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full mx-auto mb-3" />
        <p className="text-xs">جاري تهيئة قاعة الامتحان والتأكد من جلسة الحفظ التلقائي...</p>
      </div>
    );
  }

  if (errorMsg && !exam) {
    return (
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center text-rose-300">
        <AlertCircle className="w-8 h-8 text-rose-400 mx-auto mb-2" />
        <p className="text-xs">{errorMsg}</p>
        <button onClick={onFinish} className="mt-4 bg-slate-800 text-white px-4 py-2 rounded-xl text-xs">
          العودة للمنصة
        </button>
      </div>
    );
  }

  // Format time MM:SS
  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  // Result View
  if (result) {
    return (
      <div className="max-w-3xl mx-auto bg-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-8 shadow-2xl space-y-6 animate-in fade-in">
        <div className="text-center space-y-2">
          <div
            className={`w-16 h-16 rounded-2xl mx-auto flex items-center justify-center ${
              result.passed
                ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                : 'bg-rose-500/20 text-rose-400 border border-rose-500/40'
            }`}
          >
            {result.passed ? <Award className="w-8 h-8" /> : <AlertCircle className="w-8 h-8" />}
          </div>
          <h2 className="text-xl font-bold text-white">
            {result.passed ? 'مبروك! اجتزت الامتحان بنجاح' : 'للأسف، لم تحقق نسبة النجاح المطلوبة'}
          </h2>
          <p className="text-xs text-slate-400">{exam.title}</p>
        </div>

        {/* Score Card */}
        <div className="grid grid-cols-3 gap-3 bg-slate-950 p-4 rounded-xl border border-slate-800 text-center">
          <div>
            <div className="text-xs text-slate-400">الدرجة النهائية</div>
            <div className="text-xl font-bold text-white mt-1 font-mono">
              {result.score} / {result.totalPoints}
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-400">النسبة المئوية</div>
            <div
              className={`text-xl font-bold mt-1 font-mono ${
                result.passed ? 'text-emerald-400' : 'text-rose-400'
              }`}
            >
              {result.percentage}%
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-400">الوقت المستغرق</div>
            <div className="text-xl font-bold text-indigo-300 mt-1 font-mono">
              {Math.floor(result.timeSpentSeconds / 60)} دقيقة
            </div>
          </div>
        </div>

        {/* Question Explanations & Model Answers */}
        <div className="space-y-4 pt-4 border-t border-slate-800">
          <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-indigo-400" />
            <span>مراجعة الإجابات ونموذج الإجابة مع خطوات الحل:</span>
          </h3>

          <div className="space-y-4">
            {exam.questions.map((q: any, idx: number) => {
              const studentAnswer = answers[q.id];
              const isCorrect = studentAnswer === q.correctAnswer;

              return (
                <div
                  key={q.id}
                  className={`p-4 rounded-xl border ${
                    isCorrect
                      ? 'bg-emerald-950/20 border-emerald-800/60'
                      : 'bg-rose-950/20 border-rose-800/60'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <span className="font-bold text-xs text-white">
                      سؤال {idx + 1}: {q.text}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        isCorrect ? 'bg-emerald-950 text-emerald-400' : 'bg-rose-950 text-rose-400'
                      }`}
                    >
                      {isCorrect ? 'إجابة صحيحة' : 'إجابة خاطئة'}
                    </span>
                  </div>

                  {/* Options */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 my-2 text-xs">
                    {q.options.map((opt: any) => {
                      const isChosen = studentAnswer === opt.id;
                      const isTheRightOne = q.correctAnswer === opt.id;

                      let optClass = 'bg-slate-900 border-slate-800 text-slate-400';
                      if (isTheRightOne) {
                        optClass = 'bg-emerald-950/80 border-emerald-600 text-emerald-200 font-bold';
                      } else if (isChosen && !isTheRightOne) {
                        optClass = 'bg-rose-950/80 border-rose-600 text-rose-200';
                      }

                      return (
                        <div key={opt.id} className={`p-2 rounded-lg border ${optClass}`}>
                          {opt.text}
                          {isTheRightOne && ' ✓ (الإجابة النموذجية)'}
                          {isChosen && !isTheRightOne && ' ✗ (إجابتك)'}
                        </div>
                      );
                    })}
                  </div>

                  {/* Mathematical / Conceptual Explanation */}
                  {q.explanation && (
                    <div className="mt-2.5 p-2.5 bg-slate-900/90 rounded-lg border border-indigo-900/40 text-xs text-slate-300">
                      <strong className="text-indigo-400 block mb-1">خطوات الحل والشرح:</strong>
                      <p className="leading-relaxed">{q.explanation}</p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div className="flex justify-center pt-4">
          <button
            onClick={onFinish}
            className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold px-8 py-2.5 rounded-xl text-xs shadow-lg transition-all"
          >
            العودة للمنصة الرئيسية
          </button>
        </div>
      </div>
    );
  }

  const currentQ = exam.questions[currentQIndex];

  return (
    <div className="max-w-4xl mx-auto space-y-4 animate-in fade-in">
      {/* Top Floating Action Bar: Live Timer & Autosave Status */}
      <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl shadow-xl flex flex-wrap items-center justify-between gap-3 sticky top-16 z-30 backdrop-blur-md">
        <div>
          <h3 className="font-bold text-white text-sm">{exam.title}</h3>
          <div className="flex items-center gap-2 text-[11px] text-slate-400 mt-0.5">
            <span>
              سؤال {currentQIndex + 1} من {exam.questions.length}
            </span>
            <span>•</span>
            <div className="flex items-center gap-1 text-emerald-400">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>{isAutosaving ? 'جاري الحفظ التلقائي...' : 'تم الحفظ تلقائياً'}</span>
            </div>
          </div>
        </div>

        {/* Timer Badge */}
        <div className="flex items-center gap-3">
          <div
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-mono font-bold border transition-colors ${
              remainingSeconds < 300
                ? 'bg-rose-950/80 border-rose-500 text-rose-300 animate-pulse'
                : 'bg-slate-950 border-slate-700 text-amber-300'
            }`}
          >
            <Clock className="w-4 h-4 text-amber-400" />
            <span>{formatTime(remainingSeconds)}</span>
          </div>

          <button
            id="finish-exam-top-btn"
            onClick={() => handleSubmit(false)}
            disabled={isSubmitting}
            className="bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold px-4 py-1.5 rounded-xl text-xs shadow-md transition-all disabled:opacity-50"
          >
            {isSubmitting ? 'جاري التسليم...' : 'تسليم الامتحان'}
          </button>
        </div>
      </div>

      {/* Main Question Card */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6">
        {/* Question Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-800 pb-4">
          <div>
            <span className="text-xs bg-indigo-500/20 text-indigo-300 px-2.5 py-0.5 rounded-full font-bold">
              السؤال رقم {currentQIndex + 1}
            </span>
            <h4 className="text-base font-bold text-white mt-2 leading-relaxed">
              {currentQ.text}
            </h4>
          </div>
          <span className="text-xs font-mono text-slate-400 shrink-0">
            {currentQ.points} درجات
          </span>
        </div>

        {/* Choices Options */}
        <div className="space-y-3">
          {currentQ.options.map((opt: any) => {
            const isSelected = answers[currentQ.id] === opt.id;

            return (
              <label
                key={opt.id}
                onClick={() => handleSelectOption(currentQ.id, opt.id)}
                className={`flex items-center gap-3.5 p-4 rounded-xl border cursor-pointer transition-all ${
                  isSelected
                    ? 'bg-indigo-950/80 border-indigo-500 text-white shadow-md ring-1 ring-indigo-500'
                    : 'bg-slate-950/60 border-slate-800 text-slate-300 hover:bg-slate-850 hover:border-slate-700'
                }`}
              >
                <div
                  className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 ${
                    isSelected
                      ? 'border-indigo-500 bg-indigo-600 text-white'
                      : 'border-slate-600 bg-slate-900'
                  }`}
                >
                  {isSelected && <div className="w-2 h-2 rounded-full bg-white" />}
                </div>
                <span className="text-xs sm:text-sm font-medium leading-relaxed">
                  {opt.text}
                </span>
              </label>
            );
          })}
        </div>

        {/* Navigation buttons */}
        <div className="flex items-center justify-between pt-4 border-t border-slate-800">
          <button
            onClick={() => setCurrentQIndex((prev) => Math.max(0, prev - 1))}
            disabled={currentQIndex === 0}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-30 text-white text-xs font-semibold transition-colors"
          >
            <ChevronRight className="w-4 h-4" />
            <span>السؤال السابق</span>
          </button>

          {currentQIndex < exam.questions.length - 1 ? (
            <button
              onClick={() => setCurrentQIndex((prev) => Math.min(exam.questions.length - 1, prev + 1))}
              className="flex items-center gap-1.5 px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition-all shadow-md"
            >
              <span>السؤال التالي</span>
              <ChevronLeft className="w-4 h-4" />
            </button>
          ) : (
            <button
              onClick={() => handleSubmit(false)}
              disabled={isSubmitting}
              className="flex items-center gap-1.5 px-6 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-all shadow-lg shadow-emerald-600/30"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>مراجعة وتسليم الامتحان</span>
            </button>
          )}
        </div>
      </div>

      {/* Question Palette Matrix */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-lg">
        <div className="text-xs font-bold text-slate-300 mb-2.5">لوحة التنقل السريع بين الأسئلة:</div>
        <div className="flex flex-wrap gap-2">
          {exam.questions.map((q: any, i: number) => {
            const isAnswered = !!answers[q.id];
            const isCurrent = currentQIndex === i;

            return (
              <button
                key={q.id}
                onClick={() => setCurrentQIndex(i)}
                className={`w-8 h-8 rounded-lg text-xs font-mono font-bold transition-all ${
                  isCurrent
                    ? 'ring-2 ring-indigo-400 bg-indigo-600 text-white'
                    : isAnswered
                    ? 'bg-emerald-950 text-emerald-300 border border-emerald-700/60'
                    : 'bg-slate-950 text-slate-400 border border-slate-800 hover:bg-slate-800'
                }`}
              >
                {i + 1}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
