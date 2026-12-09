import mongoose from 'mongoose';
import { revalidatePath } from 'next/cache';
import { NextResponse } from 'next/server';
import { requireAdminSession } from '@/lib/admin-auth';
import { connectDB, isDatabaseConfigured } from '@/lib/db';
import { orderStatusUpdateSchema } from '@/lib/validation';
import { Order } from '@/models/Order';

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, context: RouteContext) {
  const { session, forbidden } = await requireAdminSession(request);
  if (forbidden) {
    return NextResponse.json({ error: 'Invalid request origin' }, { status: 403 });
  }
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ error: 'MONGODB_URI not configured' }, { status: 503 });
  }

  const { id } = await context.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return NextResponse.json({ error: 'Invalid order ID' }, { status: 400 });
  }

  try {
    const body = await request.json();
    const parsed = orderStatusUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid order status' }, { status: 400 });
    }

    await connectDB();
    const updated = await Order.findByIdAndUpdate(
      id,
      { $set: { status: parsed.data.status } },
      { returnDocument: 'after' }
    ).lean();

    if (!updated) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }

    revalidatePath('/admin');
    revalidatePath('/admin/orders');

    return NextResponse.json({ ok: true, status: updated.status });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to update order status' },
      { status: 500 }
    );
  }
}
