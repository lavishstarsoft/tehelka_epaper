import { NextResponse } from 'next/server';
import clientPromise from '@/lib/mongodb';
import bcrypt from 'bcryptjs';

export async function GET() {
  try {
    const client = await clientPromise;
    const db = client.db('tehelka_epaper');

    // Remove existing admin if present, then re-create with correct password
    await db.collection('admins').deleteOne({
      email: 'admin@tehelkanews.com'
    });

    // Create admin user with correct password
    const hashedPassword = await bcrypt.hash('tehelkanews@123', 12);

    await db.collection('admins').insertOne({
      name: 'Admin',
      email: 'admin@tehelkanews.com',
      password: hashedPassword,
      role: 'admin',
      createdAt: new Date(),
    });

    return NextResponse.json({
      success: true,
      message: 'Admin user created successfully',
      credentials: {
        email: 'admin@tehelkanews.com',
        password: 'tehelkanews@123'
      }
    });
  } catch (error) {
    console.error('Seed error:', error);
    return NextResponse.json({ error: 'Failed to seed admin' }, { status: 500 });
  }
}
