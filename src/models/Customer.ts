import mongoose, { Schema, type InferSchemaType, type Model } from 'mongoose';

const customerSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    city: { type: String, required: true, trim: true, index: true },
    phone: { type: String, default: '', trim: true, index: true },
    businessName: { type: String, default: '', trim: true },
    totalOrders: { type: Number, default: 1, min: 0 },
    totalSpent: { type: Number, default: 0, min: 0 },
    lastOrderAt: { type: Date, default: Date.now },
    notes: { type: String, default: '', trim: true },
  },
  { timestamps: true }
);

customerSchema.index({ lastOrderAt: -1 });
customerSchema.index({ name: 1, city: 1 });

export type CustomerDocument = InferSchemaType<typeof customerSchema> & {
  _id: mongoose.Types.ObjectId;
};

export const Customer: Model<CustomerDocument> =
  (mongoose.models.Customer as Model<CustomerDocument>) ||
  mongoose.model<CustomerDocument>('Customer', customerSchema);
