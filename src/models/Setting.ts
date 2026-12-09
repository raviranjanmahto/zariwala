import mongoose, { Schema, type InferSchemaType, type Model } from 'mongoose';

const settingSchema = new Schema(
  {
    key: { type: String, required: true, unique: true, default: 'shop_settings' },
    activeTheme: { type: String, required: true, trim: true },
    allowCustomerThemeSwitch: { type: Boolean },
    shopName: { type: String, trim: true },
    tagline: { type: String, trim: true },
    phone: { type: String, trim: true },
    whatsappNumber: { type: String, trim: true },
    address: { type: String, trim: true },
    googleMapsLink: { type: String, trim: true },
    gstNumber: { type: String, trim: true },
    featureToggles: {
      wholesalePricing: { type: Boolean },
      retailPricing: { type: Boolean },
      stockTracking: { type: Boolean },
      brokerMode: { type: Boolean },
      onlineOrders: { type: Boolean },
    },
  },
  { timestamps: true }
);

export type SettingDocument = InferSchemaType<typeof settingSchema> & {
  _id: mongoose.Types.ObjectId;
};

export const Setting: Model<SettingDocument> =
  (mongoose.models.Setting as Model<SettingDocument>) ||
  mongoose.model<SettingDocument>('Setting', settingSchema);
