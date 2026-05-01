import { NextResponse } from 'next/server';
import clientPromise from '@/lib/mongodb';
import { questions } from '@/lib/questions';

export async function GET() {
  try {
    const client = await clientPromise;
    const db = client.db();
    const responses = await db.collection('survey_responses').find({}).toArray();

    const total = responses.length;
    const results = {};

    for (const q of questions) {
      const counts = {};
      for (const opt of q.options) {
        counts[opt] = 0;
      }

      for (const resp of responses) {
        const answer = resp.answers?.[q.id];
        if (!answer) continue;

        if (q.type === 'radio') {
          if (counts[answer] !== undefined) counts[answer]++;
        } else if (q.type === 'checkbox' && Array.isArray(answer)) {
          for (const a of answer) {
            if (counts[a] !== undefined) counts[a]++;
          }
        }
      }

      results[q.id] = { question: q.text, type: q.type, counts };
    }

    return NextResponse.json({ total, results });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
