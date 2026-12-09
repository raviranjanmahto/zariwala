import ExcelJS from 'exceljs';
import Papa from 'papaparse';
import { revalidatePath } from 'next/cache';
import { NextResponse } from 'next/server';
import { requireAdminSession } from '@/lib/admin-auth';
import { connectDB, isDatabaseConfigured } from '@/lib/db';
import { productInputSchema, slugifyText } from '@/lib/validation';
import { Product } from '@/models/Product';
import { StockLog } from '@/models/StockLog';

interface RawRow {
  [key: string]: unknown;
}

function normalizeRow(row: RawRow) {
  const get = (keys: string[]) => {
    for (const key of keys) {
      const val = row[key] ?? row[key.toLowerCase()] ?? row[key.toUpperCase()];
      if (val !== undefined && val !== null && String(val).trim() !== '') {
        return String(val).trim();
      }
    }
    return '';
  };

  const colorsStr = get(['colors', 'color', 'shades']);
  const imageStr = get(['imageUrl', 'image', 'images']);

  return {
    designNumber: get(['designNumber', 'design_number', 'designNo', 'sku']),
    name: get(['name', 'title', 'productName']),
    description: get(['description', 'desc']),
    category: get(['category', 'categorySlug']) || 'bridal-silk-sarees',
    fabric: get(['fabric', 'fabricType']) || 'Pure Banarasi Silk',
    workType: get(['workType', 'work_type', 'work']) || 'Zari Weaving',
    colors: colorsStr
      ? colorsStr
          .split(/[,|]/)
          .map((c) => c.trim())
          .filter(Boolean)
      : ['Royal Maroon'],
    images: imageStr
      ? imageStr
          .split(/[,|]/)
          .map((url) => url.trim())
          .filter(Boolean)
          .map((url) => ({ url }))
      : [],
    soldAs: (get(['soldAs', 'sold_as', 'unit']).toLowerCase() || 'piece') as
      | 'piece'
      | 'set'
      | 'meter'
      | 'lot',
    retailPrice: Number(get(['retailPrice', 'retail_price', 'retail']) || 0),
    wholesalePrice: Number(get(['wholesalePrice', 'wholesale_price', 'wholesale']) || 0),
    moq: Number(get(['moq', 'MOQ']) || 6),
    stockQty: Number(get(['stockQty', 'stock_qty', 'stock']) || 0),
    lowStockThreshold: Number(get(['lowStockThreshold', 'low_stock_threshold']) || 5),
    published: get(['published']).toLowerCase() !== 'false',
    featured: get(['featured']).toLowerCase() === 'true',
  };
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
    const formData = await request.formData();
    const file = formData.get('file');
    if (!(file instanceof File)) {
      return NextResponse.json({ error: 'Upload a .csv or .xlsx file' }, { status: 400 });
    }

    if (file.size > 5 * 1024 * 1024) {
      return NextResponse.json({ error: 'File exceeds 5MB limit' }, { status: 400 });
    }

    const fileName = file.name.toLowerCase();
    const rows: RawRow[] = [];

    if (fileName.endsWith('.csv')) {
      const text = await file.text();
      const parsed = Papa.parse<RawRow>(text, {
        header: true,
        skipEmptyLines: true,
      });
      rows.push(...parsed.data);
    } else if (fileName.endsWith('.xlsx')) {
      const arrayBuffer = await file.arrayBuffer();
      const workbook = new ExcelJS.Workbook();
      await workbook.xlsx.load(arrayBuffer);
      const worksheet = workbook.worksheets[0];
      if (!worksheet) {
        return NextResponse.json({ error: 'Excel workbook has no sheets' }, { status: 400 });
      }
      const headers: string[] = [];
      worksheet.getRow(1).eachCell((cell, colNumber) => {
        headers[colNumber] = String(cell.value ?? '').trim();
      });
      worksheet.eachRow((row, rowNumber) => {
        if (rowNumber === 1) return;
        const obj: RawRow = {};
        row.eachCell((cell, colNumber) => {
          const header = headers[colNumber];
          if (header) {
            obj[header] = cell.value;
          }
        });
        if (Object.keys(obj).length > 0) {
          rows.push(obj);
        }
      });
    } else {
      return NextResponse.json(
        { error: 'Unsupported format. Please upload a .csv or .xlsx file.' },
        { status: 400 }
      );
    }

    if (rows.length > 500) {
      return NextResponse.json(
        { error: 'Maximum 500 rows per bulk import file.' },
        { status: 400 }
      );
    }

    await connectDB();

    let createdCount = 0;
    let updatedCount = 0;
    const errors: Array<{ row: number; message: string }> = [];

    for (let i = 0; i < rows.length; i++) {
      const normalized = normalizeRow(rows[i]);
      const validated = productInputSchema.safeParse(normalized);
      if (!validated.success) {
        errors.push({
          row: i + 2,
          message: validated.error.issues[0]?.message || 'Validation failed',
        });
        continue;
      }

      const data = validated.data;
      const slug = `${slugifyText(data.name)}-${slugifyText(data.designNumber)}`;
      const existing = await Product.findOne({ designNumber: data.designNumber });

      if (existing) {
        const prevQty = existing.stockQty;
        existing.set({ ...data, slug });
        await existing.save();
        updatedCount++;

        if (prevQty !== existing.stockQty) {
          await StockLog.create({
            productId: existing._id,
            designNumber: existing.designNumber,
            productName: existing.name,
            change: existing.stockQty - prevQty,
            previousQty: prevQty,
            newQty: existing.stockQty,
            reason: 'import',
            note: `Bulk import (${file.name})`,
            actorEmail: session.user.email || 'admin',
          });
        }
      } else {
        const created = await Product.create({ ...data, slug });
        createdCount++;
        if (created.stockQty > 0) {
          await StockLog.create({
            productId: created._id,
            designNumber: created.designNumber,
            productName: created.name,
            change: created.stockQty,
            previousQty: 0,
            newQty: created.stockQty,
            reason: 'import',
            note: `Bulk import (${file.name})`,
            actorEmail: session.user.email || 'admin',
          });
        }
      }
    }

    revalidatePath('/');
    revalidatePath('/catalog');
    revalidatePath('/admin');

    return NextResponse.json({
      ok: true,
      totalRows: rows.length,
      created: createdCount,
      updated: updatedCount,
      errors,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Bulk import failed' },
      { status: 500 }
    );
  }
}
