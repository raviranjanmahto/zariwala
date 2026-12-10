import mongoose from 'mongoose';
import { revalidatePath } from 'next/cache';
import { NextResponse } from 'next/server';
import { auth } from '@/auth';
import { connectDB, isDatabaseConfigured } from '@/lib/db';
import { checkOrderRateLimit } from '@/lib/rate-limit';
import { getEffectiveShopSettings } from '@/lib/settings';
import { orderCreateSchema } from '@/lib/validation';
import { buildCartOrderWhatsAppMessage, buildWhatsAppUrl } from '@/lib/whatsapp';
import { Customer } from '@/models/Customer';
import { Order } from '@/models/Order';
import { Product } from '@/models/Product';
import { StockLog } from '@/models/StockLog';

function generateOrderNumber(): string {
  const now = new Date();
  const y = now.getFullYear().toString().slice(-2);
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `ORD-${y}${m}${d}-${rand}`;
}

export async function GET() {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  if (!isDatabaseConfigured()) {
    return NextResponse.json({ error: 'MONGODB_URI not configured' }, { status: 503 });
  }

  await connectDB();
  const orders = await Order.find().sort({ createdAt: -1 }).limit(100).lean();
  return NextResponse.json({
    orders: orders.map((order) => ({
      id: order._id.toString(),
      orderNumber: order.orderNumber,
      customerName: order.customerName,
      customerCity: order.customerCity,
      customerPhone: order.customerPhone ?? '',
      businessName: order.businessName ?? '',
      brokerName: order.brokerName ?? '',
      note: order.note ?? '',
      items: order.items.map((item) => ({
        productId: item.productId.toString(),
        designNumber: item.designNumber,
        name: item.name,
        color: item.color ?? '',
        soldAs: item.soldAs,
        pricingTier: item.pricingTier,
        unitPrice: item.unitPrice,
        quantity: item.quantity,
        lineTotal: item.lineTotal,
      })),
      totalAmount: order.totalAmount,
      status: order.status,
      whatsappMessage: order.whatsappMessage ?? '',
      createdAt: order.createdAt ? new Date(order.createdAt).toISOString() : new Date().toISOString(),
    })),
  });
}

export async function POST(request: Request) {
  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { error: 'Database is not configured. Set MONGODB_URI to enable order saving.' },
      { status: 503 }
    );
  }

  const forwardedFor = request.headers.get('x-forwarded-for') ?? 'local';
  const clientIp = forwardedFor.split(',')[0]?.trim() || 'local';
  if (!checkOrderRateLimit(clientIp)) {
    return NextResponse.json(
      { error: 'Too many order requests. Please wait a few minutes.' },
      { status: 429 }
    );
  }

  try {
    const body = await request.json();
    const parsed = orderCreateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid order data' },
        { status: 400 }
      );
    }

    await connectDB();
    const settings = await getEffectiveShopSettings();

    const productIds = parsed.data.items
      .map((item) => item.productId)
      .filter((id) => mongoose.Types.ObjectId.isValid(id));

    const dbProducts = await Product.find({
      _id: { $in: productIds },
      published: true,
    }).lean();

    const productMap = new Map(dbProducts.map((p) => [p._id.toString(), p]));
    if (productMap.size === 0) {
      return NextResponse.json(
        { error: 'Selected products are no longer available.' },
        { status: 400 }
      );
    }

    const orderItems = [];
    let totalAmount = 0;

    for (const reqItem of parsed.data.items) {
      const prod = productMap.get(reqItem.productId);
      if (!prod) {
        return NextResponse.json(
          { error: 'One or more products in your cart are unavailable.' },
          { status: 400 }
        );
      }

      const useWholesale =
        settings.featureToggles.wholesalePricing &&
        (reqItem.quantity >= prod.moq || !settings.featureToggles.retailPricing);

      const pricingTier: 'retail' | 'wholesale' = useWholesale ? 'wholesale' : 'retail';
      const unitPrice = useWholesale ? prod.wholesalePrice : prod.retailPrice;
      const lineTotal = unitPrice * reqItem.quantity;
      totalAmount += lineTotal;

      orderItems.push({
        productId: prod._id,
        designNumber: prod.designNumber,
        name: prod.name,
        color: reqItem.color,
        soldAs: prod.soldAs,
        pricingTier,
        unitPrice,
        quantity: reqItem.quantity,
        lineTotal,
      });
    }

    const orderNumber = generateOrderNumber();

    // Upsert customer record by phone or name+city
    const customerFilter = parsed.data.customerPhone
      ? { phone: parsed.data.customerPhone }
      : {
          name: parsed.data.customerName,
          city: parsed.data.customerCity,
        };

    const customer = await Customer.findOneAndUpdate(
      customerFilter,
      {
        $set: {
          name: parsed.data.customerName,
          city: parsed.data.customerCity,
          phone: parsed.data.customerPhone || '',
          businessName: parsed.data.businessName || '',
          lastOrderAt: new Date(),
        },
        $inc: {
          totalOrders: 1,
          totalSpent: totalAmount,
        },
      },
      { upsert: true, returnDocument: 'after' }
    );

    const whatsappMessage = buildCartOrderWhatsAppMessage({
      shopName: settings.shopName,
      orderNumber,
      customerName: parsed.data.customerName,
      customerCity: parsed.data.customerCity,
      customerPhone: parsed.data.customerPhone,
      businessName: parsed.data.businessName,
      brokerName: parsed.data.brokerName,
      note: parsed.data.note,
      items: orderItems,
      totalAmount,
    });

    await Order.create({
      orderNumber,
      customerId: customer._id,
      customerName: parsed.data.customerName,
      customerCity: parsed.data.customerCity,
      customerPhone: parsed.data.customerPhone,
      businessName: parsed.data.businessName,
      brokerName: parsed.data.brokerName,
      note: parsed.data.note,
      items: orderItems,
      totalAmount,
      status: 'New',
      whatsappMessage,
    });

    // Deduct stock and record audit logs when stockTracking is enabled
    if (settings.featureToggles.stockTracking) {
      for (const item of orderItems) {
        const prodDoc = await Product.findById(item.productId);
        if (prodDoc) {
          const previousQty = prodDoc.stockQty;
          const newQty = Math.max(0, previousQty - item.quantity);
          prodDoc.stockQty = newQty;
          await prodDoc.save();

          await StockLog.create({
            productId: prodDoc._id,
            designNumber: prodDoc.designNumber,
            productName: prodDoc.name,
            change: newQty - previousQty,
            previousQty,
            newQty,
            reason: 'order',
            note: `WhatsApp Order ${orderNumber} (${parsed.data.customerName}, ${parsed.data.customerCity})`,
            actorEmail: 'customer-order',
          });
        }
      }
    }

    revalidatePath('/admin');
    revalidatePath('/admin/orders');
    revalidatePath('/admin/customers');
    revalidatePath('/admin/stock');

    const whatsappUrl = buildWhatsAppUrl(settings.whatsappNumber, whatsappMessage);
    return NextResponse.json(
      { ok: true, orderNumber, totalAmount, whatsappUrl },
      { status: 201 }
    );
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to create order' },
      { status: 500 }
    );
  }
}
