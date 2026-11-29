import { Document, model, Schema, Types } from "mongoose";

export type SupportType = "bug" | "feature" | "feedback";
export type SupportStatus = "open" | "in_progress" | "resolved" | "closed";

export interface SupportAttachment {
  publicId: string;
}

export interface ISupportSubmission extends Document {
  referenceId: Types.ObjectId;
  email: string;
  type: SupportType;
  title: string;
  description: string;
  attachments: SupportAttachment[];
  isViewed: boolean;
  status: SupportStatus;
  createdAt: Date;
  updatedAt: Date;
}

const supportAttachmentSchema = new Schema<SupportAttachment>(
  { publicId: { type: String, required: true } },
  { _id: false },
);

const supportSubmissionSchema = new Schema<ISupportSubmission>(
  {
    referenceId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    email: {
      type: String,
      required: true,
      trim: true,
      maxlength: 254,
    },
    type: {
      type: String,
      enum: ["bug", "feature", "feedback"],
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 5000,
    },
    attachments: {
      type: [supportAttachmentSchema],
      default: [],
    },
    isViewed: {
      type: Boolean,
      default: false,
      index: true,
    },
    status: {
      type: String,
      enum: ["open", "in_progress", "resolved", "closed"],
      default: "open",
      index: true,
    },
  },
  { timestamps: true },
);

export const SupportSubmission = model<ISupportSubmission>(
  "SupportSubmission",
  supportSubmissionSchema,
);
