import { NextResponse } from 'next/server';
import clientPromise from '@/lib/mongodb';
import { questions } from '@/lib/questions';

export async function POST(request) {
  try {
    const body = await request.json();
    const { answers } = body;

    if (!answers || typeof answers !== 'object') {
      return NextResponse.json({ error: 'Invalid answers' }, { status: 400 });
    }

    // Validate each answer
    for (const q of questions) {
      const answer = answers[q.id];
      if (answer === undefined || answer === null) {
        return NextResponse.json({ error: `Missing answer for ${q.id}` }, { status: 400 });
      }
      if (q.type === 'radio' && !q.options.includes(answer)) {
        return NextResponse.json({ error: `Invalid answer for ${q.id}` }, { status: 400 });
      }
      if (q.type === 'checkbox') {
        if (!Array.isArray(answer) || answer.length === 0) {
          return NextResponse.json({ error: `Invalid answer for ${q.id}` }, { status: 400 });
        }
        for (const a of answer) {
          if (!q.options.includes(a)) {
            return NextResponse.json({ error: `Invalid option in ${q.id}` }, { status: 400 });
          }
        }
      }
    }

    const client = await clientPromise;
    const db = client.db();
    await db.collection('survey_responses').insertOne({
      answers,
      createdAt: new Date(),
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
