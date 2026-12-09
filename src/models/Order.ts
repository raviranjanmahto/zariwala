import mongoose, { Schema, type InferSchemaType, type Model } from 'mongoose';

const orderItemSchema = new Schema(
  {
    productId: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
    designNumber: { type: String, required: true, trim: true },
    name: { type: String, required: true, trim: true },
    color: { type: String, default: '', trim: true },
    soldAs: {
      type: String,
      enum: ['piece', 'set', 'meter', 'lot'],
      default: 'piece',
    },
    pricingTier: {
      type: String,
      enum: ['retail', 'wholesale'],
      default: 'retail',
    },
    unitPrice: { type: Number, required: true, min: 0 },
    quantity: { type: Number, required: true, min: 1 },
    lineTotal: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

const orderSchema = new Schema(
  {
    orderNumber: { type: String, required: true, unique: true, trim: true },
    customerId: { type: Schema.Types.ObjectId, ref: 'Customer' },
    customerName: { type: String, required: true, trim: true },
    customerCity: { type: String, required: true, trim: true },
    customerPhone: { type: String, default: '', trim: true },
    businessName: { type: String, default: '', trim: true },
    brokerName: { type: String, default: '', trim: true },
    note: { type: String, default: '', trim: true },
    items: { type: [orderItemSchema], required: true },
    totalAmount: { type: Number, required: true, min: 0 },
    status: {
      type: String,
      enum: ['New', 'Confirmed', 'Dispatched', 'Done'],
      default: 'New',
      index: true,
    },
    whatsappMessage: { type: String, default: '' },
  },
  { timestamps: true }
);

orderSchema.index({ createdAt: -1 });
orderSchema.index({ customerId: 1, createdAt: -1 });

export type OrderDocument = InferSchemaType<typeof orderSchema> & {
  _id: mongoose.Types.ObjectId;
};

export const Order: Model<OrderDocument> =
  (mongoose.models.Order as Model<OrderDocument>) ||
  mongoose.model<OrderDocument>('Order', orderSchema);
