import { NextRequest, NextResponse } from 'next/server';
import clientPromise from '@/lib/mongodb';
import {
  findEditionByDateAndCategory,
  formatExistingEdition,
} from '@/lib/edition-duplicate';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const date = searchParams.get('date');
    const category = searchParams.get('category') || 'main';

    if (!date) {
      return NextResponse.json({ error: 'Date parameter required' }, { status: 400 });
    }

    const client = await clientPromise;
    const db = client.db('tehelka_epaper');
    const existing = await findEditionByDateAndCategory(db, date, category);

    if (!existing) {
      return NextResponse.json({ exists: false });
    }

    return NextResponse.json({
      exists: true,
      edition: formatExistingEdition(existing),
    });
  } catch (error) {
    console.error('Duplicate check error:', error);
    return NextResponse.json({ error: 'Failed to check duplicate edition' }, { status: 500 });
  }
}
