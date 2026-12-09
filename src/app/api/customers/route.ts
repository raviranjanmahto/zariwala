import { NextResponse } from 'next/server';
import { auth } from '@/auth';
import { connectDB, isDatabaseConfigured } from '@/lib/db';
import { Customer } from '@/models/Customer';

export async function GET() {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ error: 'MONGODB_URI not configured' }, { status: 503 });
  }

  await connectDB();
  const docs = await Customer.find().sort({ lastOrderAt: -1 }).limit(200).lean();

  return NextResponse.json({
    customers: docs.map((c) => ({
      id: c._id.toString(),
      name: c.name,
      city: c.city,
      phone: c.phone ?? '',
      businessName: c.businessName ?? '',
      totalOrders: c.totalOrders ?? 0,
      totalSpent: c.totalSpent ?? 0,
      lastOrderAt: c.lastOrderAt ? new Date(c.lastOrderAt).toISOString() : new Date().toISOString(),
      notes: c.notes ?? '',
    })),
  });
}
