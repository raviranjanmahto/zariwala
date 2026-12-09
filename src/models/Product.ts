import mongoose, { Schema, type InferSchemaType, type Model } from 'mongoose';

const productImageSchema = new Schema(
  {
    url: { type: String, required: true, trim: true },
    publicId: { type: String, trim: true },
    alt: { type: String, trim: true },
  },
  { _id: false }
);

const productSchema = new Schema(
  {
    designNumber: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      uppercase: true,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },
    name: { type: String, required: true, trim: true },
    description: { type: String, default: '', trim: true },
    category: { type: String, required: true, trim: true, index: true },
    fabric: { type: String, required: true, trim: true, index: true },
    workType: { type: String, required: true, trim: true, index: true },
    colors: { type: [String], default: [] },
    images: { type: [productImageSchema], default: [] },
    soldAs: {
      type: String,
      enum: ['piece', 'set', 'meter', 'lot'],
      default: 'piece',
    },
    retailPrice: { type: Number, required: true, min: 0 },
    wholesalePrice: { type: Number, required: true, min: 0 },
    moq: { type: Number, required: true, min: 1, default: 6 },
    stockQty: { type: Number, required: true, min: 0, default: 0 },
    lowStockThreshold: { type: Number, required: true, min: 0, default: 5 },
    published: { type: Boolean, default: true, index: true },
    featured: { type: Boolean, default: false },
  },
  { timestamps: true }
);

productSchema.index(
  {
    designNumber: 'text',
    name: 'text',
    fabric: 'text',
    workType: 'text',
    description: 'text',
  },
  {
    weights: {
      designNumber: 10,
      name: 6,
      fabric: 3,
      workType: 3,
      description: 1,
    },
    name: 'product_search_text_idx',
  }
);

productSchema.index({ published: 1, featured: -1, createdAt: -1 });
productSchema.index({ published: 1, category: 1, retailPrice: 1 });
productSchema.index({ stockQty: 1, lowStockThreshold: 1 });

export type ProductDocument = InferSchemaType<typeof productSchema> & {
  _id: mongoose.Types.ObjectId;
};

export const Product: Model<ProductDocument> =
  (mongoose.models.Product as Model<ProductDocument>) ||
  mongoose.model<ProductDocument>('Product', productSchema);
