import express from "express";
import StudySession from "../models/StudySession.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();
router.use(authMiddleware);

// Every query includes the logged-in user's ID.
router.get("/", async (req, res) => {
  try {
    const sessions = await StudySession.find({ user: req.userId }).sort({ studyDate: 1, reminderTime: 1 });
    res.json(sessions);
  } catch (error) {
    res.status(500).json({ message: "Could not load sessions.", error: error.message });
  }
});

router.post("/", async (req, res) => {
  try {
    const { subject, topic, studyDate, duration, reminderTime } = req.body;
    if (!subject?.trim() || !topic?.trim() || !studyDate || !reminderTime || Number(duration) <= 0) {
      return res.status(400).json({ message: "Enter all fields. Duration must be greater than zero." });
    }
    const session = await StudySession.create({
      subject: subject.trim(), topic: topic.trim(), studyDate,
      duration: Number(duration), reminderTime, user: req.userId
    });
    res.status(201).json(session);
  } catch (error) {
    res.status(400).json({ message: "Could not create session.", error: error.message });
  }
});

router.put("/:id", async (req, res) => {
  try {
    const allowed = ["subject", "topic", "studyDate", "duration", "reminderTime", "status"];
    const updates = {};
    for (const key of allowed) if (req.body[key] !== undefined) updates[key] = req.body[key];
    if (updates.duration !== undefined) updates.duration = Number(updates.duration);
    const session = await StudySession.findOneAndUpdate(
      { _id: req.params.id, user: req.userId },
      updates,
      { new: true, runValidators: true }
    );
    if (!session) return res.status(404).json({ message: "Session not found." });
    res.json(session);
  } catch (error) {
    res.status(400).json({ message: "Could not update session.", error: error.message });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const session = await StudySession.findOneAndDelete({ _id: req.params.id, user: req.userId });
    if (!session) return res.status(404).json({ message: "Session not found." });
    res.json({ message: "Study session deleted." });
  } catch (error) {
    res.status(500).json({ message: "Could not delete session.", error: error.message });
  }
});

export default router;
