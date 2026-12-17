import mongoose from "mongoose";
const schema = new mongoose.Schema(
  {
    _id: String,
    owner: { type: String, required: true },
    name: { type: String, required: true, trim: true, maxlength: 100 },
    rollNumber: {
      type: String,
      required: true,
      trim: true,
      uppercase: true,
      maxlength: 32,
    },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    },
    marks: [
      {
        _id: false,
        subject: { type: String, trim: true, required: true, maxlength: 80 },
        score: { type: Number, required: true, min: 0, max: 100 },
      },
    ],
    enrolledAt: { type: Date, default: Date.now },
    isActive: { type: Boolean, default: true },
  },
  { versionKey: false },
);
schema.index({ owner: 1, email: 1 }, { unique: true });
schema.index({ owner: 1, rollNumber: 1 }, { unique: true });
export default mongoose.model("Student", schema);
