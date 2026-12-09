import mongoose from 'mongoose';
import { revalidatePath } from 'next/cache';
import { NextResponse } from 'next/server';
import { auth } from '@/auth';
import { requireAdminSession } from '@/lib/admin-auth';
import { serializeProduct } from '@/lib/catalog';
import { connectDB, isDatabaseConfigured } from '@/lib/db';
import { stockAdjustmentSchema } from '@/lib/validation';
import { Product } from '@/models/Product';
import { StockLog } from '@/models/StockLog';

export async function GET() {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ error: 'MONGODB_URI not configured' }, { status: 503 });
  }

  await connectDB();
  const [products, logs] = await Promise.all([
    Product.find().sort({ stockQty: 1, designNumber: 1 }).limit(200).lean(),
    StockLog.find().sort({ createdAt: -1 }).limit(80).lean(),
  ]);

  return NextResponse.json({
    products: products.map((p) => serializeProduct(p as unknown as Record<string, unknown>)),
    logs: logs.map((log) => ({
      id: log._id.toString(),
      productId: log.productId.toString(),
      designNumber: log.designNumber,
      productName: log.productName,
      change: log.change,
      previousQty: log.previousQty,
      newQty: log.newQty,
      reason: log.reason,
      note: log.note ?? '',
      actorEmail: log.actorEmail ?? 'admin',
      createdAt: log.createdAt ? new Date(log.createdAt).toISOString() : new Date().toISOString(),
    })),
  });
}

export async function POST(request: Request) {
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

  try {
    const body = await request.json();
    const parsed = stockAdjustmentSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid stock adjustment' },
        { status: 400 }
      );
    }

    if (!mongoose.Types.ObjectId.isValid(parsed.data.productId)) {
      return NextResponse.json({ error: 'Invalid product ID' }, { status: 400 });
    }

    await connectDB();
    const product = await Product.findById(parsed.data.productId);
    if (!product) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }

    const previousQty = product.stockQty;
    const newQty = Math.max(0, previousQty + parsed.data.change);
    product.stockQty = newQty;
    await product.save();

    const log = await StockLog.create({
      productId: product._id,
      designNumber: product.designNumber,
      productName: product.name,
      change: newQty - previousQty,
      previousQty,
      newQty,
      reason: parsed.data.reason,
      note: parsed.data.note,
      actorEmail: session.user.email || 'admin',
    });

    revalidatePath('/admin');
    revalidatePath('/admin/stock');
    revalidatePath('/catalog');

    return NextResponse.json({
      ok: true,
      stockQty: newQty,
      log: {
        id: log._id.toString(),
        productId: log.productId.toString(),
        designNumber: log.designNumber,
        productName: log.productName,
        change: log.change,
        previousQty: log.previousQty,
        newQty: log.newQty,
        reason: log.reason,
        note: log.note ?? '',
        actorEmail: log.actorEmail ?? 'admin',
        createdAt: log.createdAt ? new Date(log.createdAt).toISOString() : new Date().toISOString(),
      },
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Stock adjustment failed' },
      { status: 500 }
    );
  }
}
