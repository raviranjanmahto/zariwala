export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

function cleanWhatsAppDigits(whatsappNumber: string): string {
  return whatsappNumber.replace(/[^\d]/g, '');
}

export function buildWhatsAppUrl(whatsappNumber: string, message: string): string {
  const digits = cleanWhatsAppDigits(whatsappNumber);
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function buildSingleProductWhatsAppMessage(params: {
  shopName: string;
  designNumber: string;
  productName: string;
  color?: string;
  soldAs: string;
  pricingTier: 'retail' | 'wholesale';
  unitPrice: number;
  quantity: number;
  productUrl?: string;
}): string {
  const lines = [
    `Namaste ${params.shopName},`,
    `I would like to order / inquire about:`,
    ``,
    `Design No: ${params.designNumber}`,
    `Product: ${params.productName}`,
    params.color ? `Color: ${params.color}` : null,
    `Rate Tier: ${params.pricingTier === 'wholesale' ? 'Wholesale' : 'Retail'} (${formatINR(params.unitPrice)} / ${params.soldAs})`,
    `Quantity: ${params.quantity} ${params.soldAs}`,
    `Estimated Total: ${formatINR(params.unitPrice * params.quantity)}`,
    params.productUrl ? `Link: ${params.productUrl}` : null,
  ].filter((line): line is string => line !== null);

  return lines.join('\n');
}

export function buildShareProductWhatsAppUrl(params: {
  shopName: string;
  designNumber: string;
  productName: string;
  retailPrice: number;
  wholesalePrice: number;
  moq: number;
  soldAs: string;
  productUrl: string;
}): string {
  const message = [
    `${params.shopName} — Design ${params.designNumber}`,
    `${params.productName}`,
    `Retail: ${formatINR(params.retailPrice)} / ${params.soldAs}`,
    `Wholesale: ${formatINR(params.wholesalePrice)} / ${params.soldAs} (MOQ ${params.moq})`,
    `View details: ${params.productUrl}`,
  ].join('\n');

  return `https://wa.me/?text=${encodeURIComponent(message)}`;
}

export function buildCartOrderWhatsAppMessage(params: {
  shopName: string;
  orderNumber: string;
  customerName: string;
  customerCity: string;
  customerPhone?: string;
  businessName?: string;
  brokerName?: string;
  note?: string;
  items: Array<{
    designNumber: string;
    name: string;
    color?: string;
    soldAs: string;
    pricingTier: 'retail' | 'wholesale';
    unitPrice: number;
    quantity: number;
    lineTotal: number;
  }>;
  totalAmount: number;
}): string {
  const itemLines = params.items.map(
    (item, idx) =>
      `${idx + 1}. [${item.designNumber}] ${item.name}${item.color ? ` (${item.color})` : ''}\n   ${item.quantity} ${item.soldAs} × ${formatINR(item.unitPrice)} (${item.pricingTier}) = ${formatINR(item.lineTotal)}`
  );

  const lines = [
    `*New Order — ${params.shopName}*`,
    `Order Ref: *${params.orderNumber}*`,
    ``,
    `Buyer: ${params.customerName}`,
    `City: ${params.customerCity}`,
    params.customerPhone ? `Phone: ${params.customerPhone}` : null,
    params.businessName ? `Firm / Boutique: ${params.businessName}` : null,
    params.brokerName ? `Broker / Reference: ${params.brokerName}` : null,
    ``,
    `*Order Items:*`,
    ...itemLines,
    ``,
    `*Estimated Total: ${formatINR(params.totalAmount)}*`,
    params.note ? `Note: ${params.note}` : null,
  ].filter((line): line is string => line !== null);

  return lines.join('\n');
}
