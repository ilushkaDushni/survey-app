'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';

function Bar({ label, count, max, total }) {
  const pct = total > 0 ? ((count / total) * 100).toFixed(1) : 0;
  const width = max > 0 ? (count / max) * 100 : 0;

  return (
    <div className="mb-2">
      <div className="flex justify-between text-sm mb-1">
        <span className="truncate mr-2">{label}</span>
        <span className="text-gray-500 whitespace-nowrap">{count} ({pct}%)</span>
      </div>
      <div className="h-8 bg-gray-100 rounded-lg overflow-hidden">
        <div
          className="h-full bg-indigo-500 rounded-lg transition-all duration-500"
          style={{ width: `${width}%` }}
        />
      </div>
    </div>
  );
}

export default function ResultsPage() {
  const [data, setData] = useState(null);
  const [seedCount, setSeedCount] = useState(50);
  const [seeding, setSeeding] = useState(false);
  const [seedMsg, setSeedMsg] = useState('');

  const fetchResults = useCallback(async () => {
    const res = await fetch('/api/results');
    const json = await res.json();
    setData(json);
  }, []);

  useEffect(() => {
    fetchResults();
  }, [fetchResults]);

  async function handleSeed() {
    setSeeding(true);
    setSeedMsg('');
    try {
      const res = await fetch('/api/seed', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ count: seedCount }),
      });
      const json = await res.json();
      if (json.success) {
        setSeedMsg(`Добавлено ${json.inserted} ответов`);
        fetchResults();
      } else {
        setSeedMsg('Ошибка: ' + json.error);
      }
    } catch (err) {
      setSeedMsg('Ошибка: ' + err.message);
    } finally {
      setSeeding(false);
    }
  }

  async function handleClear() {
    if (!confirm('Удалить все ответы?')) return;
    try {
      const res = await fetch('/api/seed', {
        method: 'DELETE',
      });
      const json = await res.json();
      setSeedMsg(`Удалено ${json.deleted} ответов`);
      fetchResults();
    } catch (err) {
      setSeedMsg('Ошибка: ' + err.message);
    }
  }

  if (!data) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-400">Загрузка...</p>
      </div>
    );
  }

  const questionIds = Object.keys(data.results);

  return (
    <div className="min-h-screen py-8 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold">Результаты опроса</h1>
            <p className="text-gray-500">Всего ответов: <span className="font-semibold text-gray-900">{data.total}</span></p>
          </div>
          <Link href="/" className="text-indigo-600 hover:underline text-sm">
            Пройти опрос
          </Link>
        </div>

        {/* Seed panel */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-5 mb-6">
          <h3 className="font-semibold mb-3">Генератор ответов</h3>
          <div className="flex items-center gap-3 flex-wrap">
            <input
              type="number"
              min="1"
              max="10000"
              value={seedCount}
              onChange={e => setSeedCount(parseInt(e.target.value) || 1)}
              className="w-28 border border-gray-300 rounded-lg px-3 py-2 text-sm"
              placeholder="Кол-во"
            />
            <button
              onClick={handleSeed}
              disabled={seeding}
              className="bg-indigo-600 text-white px-5 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 transition disabled:opacity-50"
            >
              {seeding ? 'Генерация...' : 'Сгенерировать'}
            </button>
            <button
              onClick={handleClear}
              className="bg-red-50 text-red-600 px-5 py-2 rounded-lg text-sm font-medium hover:bg-red-100 transition border border-red-200"
            >
              Очистить все
            </button>
          </div>
          {seedMsg && <p className="text-sm text-green-600 mt-2">{seedMsg}</p>}
        </div>

        {/* Results */}
        <div className="space-y-6">
          {questionIds.map((qId, idx) => {
            const r = data.results[qId];
            const counts = r.counts;
            const maxCount = Math.max(...Object.values(counts), 1);

            return (
              <div key={qId} className="bg-white rounded-2xl shadow-sm border border-gray-200 p-5">
                <h3 className="font-semibold mb-4">
                  <span className="text-indigo-600 mr-2">{idx + 1}.</span>
                  {r.question}
                </h3>
                {Object.entries(counts).map(([label, count]) => (
                  <Bar
                    key={label}
                    label={label}
                    count={count}
                    max={maxCount}
                    total={r.type === 'checkbox' ? data.total : data.total}
                  />
                ))}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
