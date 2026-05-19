import { Schema, model, Document, Types } from "mongoose";

export interface IPrompt extends Document {
  _id: Types.ObjectId;
  user_id: Types.ObjectId;
  category_id: Types.ObjectId;
  sub_category_id: Types.ObjectId;
  prompt: string;
  response: string;
  created_at: Date;
}

const promptSchema = new Schema<IPrompt>({
  user_id: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
  category_id: { type: Schema.Types.ObjectId, ref: "Category", required: true, index: true },
  sub_category_id: { type: Schema.Types.ObjectId, ref: "SubCategory", required: true, index: true },
  prompt: { type: String, required: true, maxlength: 2000 },
  response: { type: String, required: true },
  created_at: { type: Date, default: Date.now, index: true },
});

export const Prompt = model<IPrompt>("Prompt", promptSchema);
