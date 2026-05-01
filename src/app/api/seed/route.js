import { NextResponse } from 'next/server';
import clientPromise from '@/lib/mongodb';
import { questions } from '@/lib/questions';

function weightedRandom(options, weights) {
  const r = Math.random();
  let sum = 0;
  for (let i = 0; i < options.length; i++) {
    sum += weights[i];
    if (r <= sum) return options[i];
  }
  return options[options.length - 1];
}

function generateAnswer(question) {
  if (question.type === 'radio') {
    return weightedRandom(question.options, question.weights);
  }

  if (question.type === 'checkbox') {
    const selected = [];
    for (let i = 0; i < question.options.length; i++) {
      if (Math.random() < question.weights[i]) {
        selected.push(question.options[i]);
      }
    }
    // Ensure at least one is selected
    if (selected.length === 0) {
      const idx = Math.floor(Math.random() * question.options.length);
      selected.push(question.options[idx]);
    }
    // If "Не использую" is selected with other options, keep only "Не использую" sometimes
    if (question.id === 'q2') {
      const notUsing = 'Не использую нейросети для учебы';
      if (selected.includes(notUsing) && selected.length > 1) {
        if (Math.random() < 0.7) {
          return selected.filter(s => s !== notUsing);
        }
        return [notUsing];
      }
    }
    // Same for q5 "Ничего из перечисленного"
    if (question.id === 'q5') {
      const nothing = 'Ничего из перечисленного';
      if (selected.includes(nothing) && selected.length > 1) {
        if (Math.random() < 0.7) {
          return selected.filter(s => s !== nothing);
        }
        return [nothing];
      }
    }
    return selected;
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const count = Math.min(Math.max(parseInt(body.count) || 1, 1), 10000);

    const docs = [];
    for (let i = 0; i < count; i++) {
      const answers = {};
      for (const q of questions) {
        answers[q.id] = generateAnswer(q);
      }
      docs.push({
        answers,
        createdAt: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000), // random time in last 7 days
        seeded: true,
      });
    }

    const client = await clientPromise;
    const db = client.db();
    await db.collection('survey_responses').insertMany(docs);

    return NextResponse.json({ success: true, inserted: count });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE() {
  try {
    const client = await clientPromise;
    const db = client.db();
    const result = await db.collection('survey_responses').deleteMany({});
    return NextResponse.json({ success: true, deleted: result.deletedCount });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
