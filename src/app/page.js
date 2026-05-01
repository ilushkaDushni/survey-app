'use client';

import { useState } from 'react';
import { questions } from '@/lib/questions';
import Link from 'next/link';

export default function SurveyPage() {
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  function handleRadio(qId, value) {
    setAnswers(prev => ({ ...prev, [qId]: value }));
  }

  function handleCheckbox(qId, value) {
    setAnswers(prev => {
      const current = prev[qId] || [];
      if (current.includes(value)) {
        return { ...prev, [qId]: current.filter(v => v !== value) };
      }
      return { ...prev, [qId]: [...current, value] };
    });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    for (const q of questions) {
      if (!answers[q.id] || (Array.isArray(answers[q.id]) && answers[q.id].length === 0)) {
        setError(`Ответь на вопрос: "${q.text}"`);
        return;
      }
    }

    setLoading(true);
    try {
      const res = await fetch('/api/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ answers }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Ошибка отправки');
      }
      setSubmitted(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  if (submitted) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-lg p-8 max-w-md w-full text-center">
          <div className="text-5xl mb-4 text-green-500">&#10003;</div>
          <h2 className="text-2xl font-bold mb-2">Спасибо за ответы!</h2>
          <p className="text-gray-500 mb-6">Твои ответы были записаны</p>
          <Link
            href="/results"
            className="inline-block bg-indigo-600 text-white px-6 py-3 rounded-xl font-medium hover:bg-indigo-700 transition"
          >
            Посмотреть результаты
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-8 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="bg-indigo-600 text-white rounded-t-2xl p-6">
          <h1 className="text-2xl font-bold">Использование нейросетей в учёбе</h1>
          <p className="mt-2 text-indigo-200">Ответь на 6 вопросов — это займёт пару минут</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-0">
          {questions.map((q, idx) => (
            <div
              key={q.id}
              className="bg-white border-x border-b border-gray-200 p-6"
            >
              <p className="font-semibold text-lg mb-4">
                <span className="text-indigo-600 mr-2">{idx + 1}.</span>
                {q.text}
              </p>

              <div className="space-y-3">
                {q.options.map(opt => (
                  <label
                    key={opt}
                    className="flex items-center gap-3 p-3 rounded-xl border border-gray-200 hover:border-indigo-300 hover:bg-indigo-50/50 cursor-pointer transition"
                  >
                    {q.type === 'radio' ? (
                      <input
                        type="radio"
                        name={q.id}
                        value={opt}
                        checked={answers[q.id] === opt}
                        onChange={() => handleRadio(q.id, opt)}
                        className="w-4 h-4 accent-indigo-600"
                      />
                    ) : (
                      <input
                        type="checkbox"
                        checked={(answers[q.id] || []).includes(opt)}
                        onChange={() => handleCheckbox(q.id, opt)}
                        className="w-4 h-4 accent-indigo-600 rounded"
                      />
                    )}
                    <span>{opt}</span>
                  </label>
                ))}
              </div>
            </div>
          ))}

          <div className="bg-white border-x border-b border-gray-200 rounded-b-2xl p-6">
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl mb-4">
                {error}
              </div>
            )}
            <div className="flex items-center justify-between">
              <Link href="/results" className="text-indigo-600 hover:underline text-sm">
                Результаты
              </Link>
              <button
                type="submit"
                disabled={loading}
                className="bg-indigo-600 text-white px-8 py-3 rounded-xl font-medium hover:bg-indigo-700 transition disabled:opacity-50"
              >
                {loading ? 'Отправка...' : 'Отправить'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
