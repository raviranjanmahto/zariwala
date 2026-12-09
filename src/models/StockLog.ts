import mongoose, { Schema, type InferSchemaType, type Model } from 'mongoose';

const stockLogSchema = new Schema(
  {
    productId: { type: Schema.Types.ObjectId, ref: 'Product', required: true, index: true },
    designNumber: { type: String, required: true, trim: true, index: true },
    productName: { type: String, required: true, trim: true },
    change: { type: Number, required: true },
    previousQty: { type: Number, required: true, min: 0 },
    newQty: { type: Number, required: true, min: 0 },
    reason: {
      type: String,
      enum: ['restock', 'order', 'adjustment', 'import'],
      default: 'adjustment',
    },
    note: { type: String, default: '', trim: true },
    actorEmail: { type: String, default: 'system', trim: true },
  },
  { timestamps: true }
);

stockLogSchema.index({ productId: 1, createdAt: -1 });
stockLogSchema.index({ createdAt: -1 });

export type StockLogDocument = InferSchemaType<typeof stockLogSchema> & {
  _id: mongoose.Types.ObjectId;
};

export const StockLog: Model<StockLogDocument> =
  (mongoose.models.StockLog as Model<StockLogDocument>) ||
  mongoose.model<StockLogDocument>('StockLog', stockLogSchema);
