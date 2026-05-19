import { Schema, model, Document, Types } from "mongoose";

export interface ISubCategory extends Document {
  _id: Types.ObjectId;
  name: string;
  category_id: Types.ObjectId;
}

const subCategorySchema = new Schema<ISubCategory>({
  name: { type: String, required: true, trim: true, maxlength: 80 },
  category_id: { type: Schema.Types.ObjectId, ref: "Category", required: true, index: true },
});

subCategorySchema.index({ name: 1, category_id: 1 }, { unique: true });

export const SubCategory = model<ISubCategory>("SubCategory", subCategorySchema);
