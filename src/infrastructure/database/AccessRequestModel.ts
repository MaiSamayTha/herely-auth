import mongoose, { Schema, Document } from 'mongoose';

export interface IAccessRequestDoc extends Document {
  name: string;
  email: string;
  company?: string;
  reason?: string;
  createdAt: Date;
}

const AccessRequestSchema: Schema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    company: {
      type: String,
      trim: true,
    },
    reason: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
    toJSON: {
      transform: (_doc, ret: any) => {
        ret.id = ret._id.toString();
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
  }
);

export const AccessRequestModel = mongoose.model<IAccessRequestDoc>(
  'AccessRequest',
  AccessRequestSchema
);
