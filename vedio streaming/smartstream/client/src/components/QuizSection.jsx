import React, { useState, useEffect } from 'react';
import api from '../services/api';
import {
  Award,
  CheckCircle2,
  XCircle,
  HelpCircle,
  RotateCcw,
  Sparkles,
  AlertCircle
} from 'lucide-react';

const QuizSection = ({ videoId, isAuthenticated }) => {
  const [quiz, setQuiz] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchQuiz = async () => {
      try {
        setLoading(true);
        setError(null);
        const res = await api.get(`/quizzes/video/${videoId}`);
        if (res.data.success) {
          setQuiz(res.data.quiz);
          if (res.data.previousAttempt) {
            setResult({
              score: res.data.previousAttempt.score,
              totalQuestions: res.data.previousAttempt.totalQuestions,
              correctAnswers: res.data.previousAttempt.correctAnswers,
              passed: res.data.previousAttempt.passed,
              passingScore: res.data.quiz.passingScore
            });
          }
        }
      } catch (err) {
        if (err.response?.status === 404) {
          setQuiz(null);
        } else {
          setError('Failed to load quiz');
        }
      } finally {
        setLoading(false);
      }
    };

    if (videoId) {
      fetchQuiz();
    }
  }, [videoId]);

  const handleOptionSelect = (qIdx, optIdx) => {
    if (result) return; // Prevent selection after submission
    setSelectedAnswers((prev) => ({
      ...prev,
      [qIdx]: optIdx
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      alert('Please sign in to submit your quiz and record your score.');
      return;
    }

    if (!quiz) return;

    // Verify all questions are answered
    const answersArray = quiz.questions.map((q, idx) => ({
      questionIndex: idx,
      selectedOption: selectedAnswers[idx] !== undefined ? selectedAnswers[idx] : -1
    }));

    const unanswered = answersArray.some((a) => a.selectedOption === -1);
    if (unanswered) {
      alert('Please select an answer for all questions before submitting.');
      return;
    }

    try {
      setSubmitting(true);
      const res = await api.post(`/quizzes/${quiz._id}/submit`, {
        answers: answersArray
      });

      if (res.data.success) {
        setResult(res.data.result);
        setFeedback(res.data.feedback);
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to submit quiz');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRetake = () => {
    setResult(null);
    setFeedback(null);
    setSelectedAnswers({});
  };

  if (loading) {
    return (
      <div className="p-8 text-center bg-white rounded-2xl border border-slate-200">
        <div className="animate-spin w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full mx-auto" />
        <p className="mt-2 text-xs text-slate-500">Loading module assessment...</p>
      </div>
    );
  }

  if (!quiz) {
    return (
      <div className="p-8 text-center bg-white rounded-2xl border border-slate-200">
        <div className="w-12 h-12 rounded-full bg-purple-50 text-purple-600 flex items-center justify-center mx-auto mb-3">
          <Award className="w-6 h-6" />
        </div>
        <h4 className="text-sm font-bold text-slate-800">No Assessment Assigned Yet</h4>
        <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
          The instructor has not added an interactive quiz for this specific lecture yet. Check back soon!
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden">
      {/* Quiz Header */}
      <div className="p-4 bg-gradient-to-r from-blue-50/80 via-indigo-50/50 to-purple-50/80 border-b border-slate-200 flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider bg-blue-600 text-white rounded-md">
              Knowledge Check
            </span>
            <span className="text-xs text-slate-500 font-medium">
              Passing: {quiz.passingScore}%
            </span>
          </div>
          <h3 className="text-sm font-bold text-slate-900 mt-1">{quiz.title}</h3>
        </div>

        {result && (
          <button
            onClick={handleRetake}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-blue-700 bg-white border border-blue-200 rounded-xl hover:bg-blue-50 transition-colors shadow-xs"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Retake Quiz</span>
          </button>
        )}
      </div>

      {/* Quiz Result Banner */}
      {result && (
        <div
          className={`p-4 border-b flex items-center justify-between ${
            result.passed
              ? 'bg-emerald-50/90 border-emerald-200 text-emerald-900'
              : 'bg-rose-50/90 border-rose-200 text-rose-900'
          }`}
        >
          <div className="flex items-center gap-3">
            {result.passed ? (
              <CheckCircle2 className="w-7 h-7 text-emerald-600 shrink-0" />
            ) : (
              <XCircle className="w-7 h-7 text-rose-600 shrink-0" />
            )}
            <div>
              <p className="text-sm font-bold">
                {result.passed ? 'Assessment Passed! 🎉' : 'Needs Review'}
              </p>
              <p className="text-xs text-slate-600">
                You scored <span className="font-bold">{result.score}%</span> ({result.correctAnswers} of{' '}
                {result.totalQuestions} correct)
              </p>
            </div>
          </div>

          <div
            className={`px-3 py-1 rounded-xl text-xs font-extrabold ${
              result.passed
                ? 'bg-emerald-600 text-white'
                : 'bg-rose-600 text-white'
            }`}
          >
            {result.passed ? 'PASSED' : 'TRY AGAIN'}
          </div>
        </div>
      )}

      {/* Questions Form */}
      <form onSubmit={handleSubmit} className="p-4 sm:p-5 space-y-6">
        {quiz.questions.map((q, qIdx) => {
          const feedbackItem = feedback?.find((f) => f.questionIndex === qIdx);

          return (
            <div
              key={qIdx}
              className="p-4 rounded-xl border border-slate-200/80 bg-slate-50/50 space-y-3"
            >
              <div className="flex items-start gap-2.5">
                <span className="w-6 h-6 rounded-full bg-blue-100 text-blue-700 text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                  {qIdx + 1}
                </span>
                <p className="text-xs sm:text-sm font-semibold text-slate-900 leading-snug">
                  {q.questionText}
                </p>
              </div>

              {/* Options */}
              <div className="space-y-2 pl-8">
                {q.options.map((opt, optIdx) => {
                  const isSelected = selectedAnswers[qIdx] === optIdx;

                  let optionStyle =
                    'border-slate-200 bg-white text-slate-700 hover:border-blue-300 hover:bg-blue-50/30';

                  if (feedbackItem) {
                    if (optIdx === feedbackItem.correctOptionIndex) {
                      optionStyle = 'border-emerald-500 bg-emerald-50 text-emerald-900 font-bold';
                    } else if (isSelected && !feedbackItem.isCorrect) {
                      optionStyle = 'border-rose-500 bg-rose-50 text-rose-900 line-through';
                    }
                  } else if (isSelected) {
                    optionStyle = 'border-blue-600 bg-blue-50/80 text-blue-900 font-semibold ring-1 ring-blue-600';
                  }

                  return (
                    <label
                      key={optIdx}
                      onClick={() => handleOptionSelect(qIdx, optIdx)}
                      className={`flex items-center gap-3 p-3 rounded-xl border text-xs cursor-pointer transition-all ${optionStyle}`}
                    >
                      <input
                        type="radio"
                        name={`q-${qIdx}`}
                        checked={isSelected}
                        onChange={() => {}}
                        disabled={!!result}
                        className="text-blue-600 focus:ring-blue-500 w-3.5 h-3.5"
                      />
                      <span className="flex-1">{opt}</span>
                    </label>
                  );
                })}
              </div>

              {/* Detailed Explanation upon Submission */}
              {feedbackItem && feedbackItem.explanation && (
                <div className="ml-8 mt-2.5 p-3 rounded-xl bg-blue-50 border border-blue-200/70 text-xs text-blue-900 flex items-start gap-2">
                  <HelpCircle className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold text-blue-800">Concept Explanation: </span>
                    <span>{feedbackItem.explanation}</span>
                  </div>
                </div>
              )}
            </div>
          );
        })}

        {/* Action Button */}
        {!result && (
          <div className="pt-2 flex justify-end">
            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-2.5 rounded-xl font-bold text-xs sm:text-sm text-white bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 shadow-md shadow-blue-500/20 disabled:opacity-50 transition-all cursor-pointer"
            >
              {submitting ? 'Submitting & Grading...' : 'Submit Assessment'}
            </button>
          </div>
        )}
      </form>
    </div>
  );
};

export default QuizSection;
