import { NextResponse } from 'next/server';
import { requireAdminSession } from '@/lib/admin-auth';
import { isCloudinaryConfigured, uploadImageBufferToCloudinary } from '@/lib/cloudinary';

const ALLOWED_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/avif']);
const MAX_SIZE_BYTES = 5 * 1024 * 1024;

export async function POST(request: Request) {
  const { session, forbidden } = await requireAdminSession(request);
  if (forbidden) {
    return NextResponse.json({ error: 'Invalid request origin' }, { status: 403 });
  }
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  if (!isCloudinaryConfigured()) {
    return NextResponse.json(
      {
        error:
          'Cloudinary is not configured. Add CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET to environment variables.',
      },
      { status: 503 }
    );
  }

  try {
    const formData = await request.formData();
    const files = formData.getAll('files').filter((f): f is File => f instanceof File);

    if (files.length === 0) {
      return NextResponse.json({ error: 'No image files provided' }, { status: 400 });
    }

    const uploaded: Array<{ url: string; publicId: string; alt: string }> = [];

    for (const file of files) {
      if (!ALLOWED_TYPES.has(file.type)) {
        return NextResponse.json(
          { error: `Unsupported image type: ${file.type}. Use JPG, PNG, WebP, or AVIF.` },
          { status: 400 }
        );
      }
      if (file.size > MAX_SIZE_BYTES) {
        return NextResponse.json(
          { error: `${file.name} exceeds the 5MB upload limit.` },
          { status: 400 }
        );
      }

      const buffer = Buffer.from(await file.arrayBuffer());
      const result = await uploadImageBufferToCloudinary(buffer);
      uploaded.push({
        url: result.url,
        publicId: result.publicId,
        alt: file.name.replace(/\.[^.]+$/, ''),
      });
    }

    return NextResponse.json({ images: uploaded }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Image upload failed' },
      { status: 500 }
    );
  }
}
