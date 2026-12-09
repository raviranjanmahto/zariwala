import { revalidatePath } from 'next/cache';
import { NextResponse } from 'next/server';
import { auth } from '@/auth';
import { requireAdminSession } from '@/lib/admin-auth';
import { serializeProduct } from '@/lib/catalog';
import { connectDB, isDatabaseConfigured } from '@/lib/db';
import { productInputSchema, sanitizeRegex, slugifyText } from '@/lib/validation';
import { Product } from '@/models/Product';
import { StockLog } from '@/models/StockLog';

export async function GET(request: Request) {
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ error: 'MONGODB_URI not configured' }, { status: 503 });
  }

  const { searchParams } = new URL(request.url);
  const scope = searchParams.get('scope');
  const q = searchParams.get('q')?.trim();
  const category = searchParams.get('category')?.trim();

  let includeUnpublished = false;
  if (scope === 'admin') {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    includeUnpublished = true;
  }

  await connectDB();

  const filter: Record<string, unknown> = includeUnpublished ? {} : { published: true };
  if (category) filter.category = category;
  if (q) {
    const regex = new RegExp(sanitizeRegex(q), 'i');
    filter.$or = [{ designNumber: regex }, { name: regex }, { fabric: regex }];
  }

  const docs = await Product.find(filter).sort({ createdAt: -1 }).limit(200).lean();
  return NextResponse.json({
    products: docs.map((doc) => serializeProduct(doc as unknown as Record<string, unknown>)),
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
    const parsed = productInputSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid product payload' },
        { status: 400 }
      );
    }

    await connectDB();

    const slug = `${slugifyText(parsed.data.name)}-${slugifyText(parsed.data.designNumber)}`;
    const existing = await Product.findOne({
      $or: [{ designNumber: parsed.data.designNumber }, { slug }],
    }).lean();

    if (existing) {
      return NextResponse.json(
        { error: `Design number ${parsed.data.designNumber} already exists.` },
        { status: 409 }
      );
    }

    const created = await Product.create({
      ...parsed.data,
      slug,
    });

    if (created.stockQty > 0) {
      await StockLog.create({
        productId: created._id,
        designNumber: created.designNumber,
        productName: created.name,
        change: created.stockQty,
        previousQty: 0,
        newQty: created.stockQty,
        reason: 'restock',
        note: 'Initial stock on product creation',
        actorEmail: session.user.email || 'admin',
      });
    }

    revalidatePath('/');
    revalidatePath('/catalog');
    revalidatePath('/admin');

    return NextResponse.json(
      { product: serializeProduct(created.toObject() as unknown as Record<string, unknown>) },
      { status: 201 }
    );
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to create product' },
      { status: 500 }
    );
  }
}
