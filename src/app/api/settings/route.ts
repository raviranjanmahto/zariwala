import { revalidatePath } from 'next/cache';
import { NextResponse } from 'next/server';
import { requireAdminSession } from '@/lib/admin-auth';
import { connectDB, isDatabaseConfigured } from '@/lib/db';
import { getEffectiveShopSettings } from '@/lib/settings';
import { settingsUpdateSchema } from '@/lib/validation';
import { Setting } from '@/models/Setting';

export async function GET() {
  const settings = await getEffectiveShopSettings();
  return NextResponse.json({ settings });
}

export async function PATCH(request: Request) {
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
    const parsed = settingsUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid settings payload' },
        { status: 400 }
      );
    }

    await connectDB();
    await Setting.findOneAndUpdate(
      { key: 'shop_settings' },
      { $set: { key: 'shop_settings', ...parsed.data } },
      { upsert: true, returnDocument: 'after' }
    );

    revalidatePath('/', 'layout');
    const updated = await getEffectiveShopSettings();
    return NextResponse.json({ ok: true, settings: updated });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to save settings' },
      { status: 500 }
    );
  }
}
