import mongoose from 'mongoose';
import { revalidatePath } from 'next/cache';
import { NextResponse } from 'next/server';
import { requireAdminSession } from '@/lib/admin-auth';
import { serializeProduct } from '@/lib/catalog';
import { deleteImageFromCloudinary } from '@/lib/cloudinary';
import { connectDB, isDatabaseConfigured } from '@/lib/db';
import { productInputSchema, slugifyText } from '@/lib/validation';
import { Product } from '@/models/Product';
import { StockLog } from '@/models/StockLog';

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
    return NextResponse.json({ error: 'Invalid product ID' }, { status: 400 });
  }

  try {
    const body = await request.json();
    const parsed = productInputSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid product payload' },
        { status: 400 }
      );
    }

    await connectDB();
    const existing = await Product.findById(id);
    if (!existing) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }

    const previousQty = existing.stockQty;
    const slug = `${slugifyText(parsed.data.name)}-${slugifyText(parsed.data.designNumber)}`;

    existing.set({
      ...parsed.data,
      slug,
    });
    await existing.save();

    if (previousQty !== existing.stockQty) {
      await StockLog.create({
        productId: existing._id,
        designNumber: existing.designNumber,
        productName: existing.name,
        change: existing.stockQty - previousQty,
        previousQty,
        newQty: existing.stockQty,
        reason: 'adjustment',
        note: 'Updated via product editor',
        actorEmail: session.user.email || 'admin',
      });
    }

    revalidatePath('/');
    revalidatePath('/catalog');
    revalidatePath(`/product/${existing.slug}`);
    revalidatePath('/admin');

    return NextResponse.json({
      product: serializeProduct(existing.toObject() as unknown as Record<string, unknown>),
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to update product' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request, context: RouteContext) {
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
    return NextResponse.json({ error: 'Invalid product ID' }, { status: 400 });
  }

  await connectDB();
  const product = await Product.findByIdAndDelete(id).lean();
  if (!product) {
    return NextResponse.json({ error: 'Product not found' }, { status: 404 });
  }

  for (const image of product.images ?? []) {
    if (image.publicId) {
      await deleteImageFromCloudinary(image.publicId).catch(() => undefined);
    }
  }

  revalidatePath('/');
  revalidatePath('/catalog');
  revalidatePath('/admin');

  return NextResponse.json({ ok: true });
}
