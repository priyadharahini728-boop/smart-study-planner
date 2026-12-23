import mongoose from "mongoose";

const studySessionSchema = new mongoose.Schema({
  subject: { type: String, required: true, trim: true },
  topic: { type: String, required: true, trim: true },
  studyDate: { type: String, required: true }, // YYYY-MM-DD, kept as local calendar date
  duration: { type: Number, required: true, min: 1 },
  reminderTime: {
    type: String,
    required: true,
    match: [/^([01]\d|2[0-3]):[0-5]\d$/, "Reminder time must use HH:MM"]
  },
  status: { type: String, enum: ["Pending", "Completed"], default: "Pending" },
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true }
}, { timestamps: true });

export default mongoose.model("StudySession", studySessionSchema);
