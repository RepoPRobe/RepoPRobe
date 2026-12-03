import { model, Schema } from "mongoose";

export interface IMarketplaceEvent {
  encryptedEvent: string;
}

const marketplaceEventSchema = new Schema<IMarketplaceEvent>(
  {
    encryptedEvent: { type: String, required: true },
  },
  { strict: true, timestamps: false, versionKey: false },
);

export const MarketplaceEvent = model<IMarketplaceEvent>(
  "MarketplaceEvent",
  marketplaceEventSchema,
  "marketplace_events",
);
