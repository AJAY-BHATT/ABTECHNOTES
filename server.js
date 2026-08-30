require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const multer = require("multer");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 10000;

app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));

const mongoUri = process.env.MONGODB_URI || "mongodb+srv://ajaybhatt1028_db_user:nRYugYCM7lKBIYVe@cluster0.xm0r7uy.mongodb.net";

if (!mongoUri) {
  console.warn("MONGODB_URI is not set. Add it in Render Environment Variables.");
}

mongoose.connect(mongoUri)
  .then(() => console.log("MongoDB connected"))
  .catch(err => console.error("MongoDB connection error:", err.message));

const noteSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  className: { type: String, enum: ["10", "11", "12"], required: true },
  fileName: { type: String, required: true },
  contentType: { type: String, default: "application/pdf" },
  data: { type: Buffer, required: true },
  createdAt: { type: Date, default: Date.now }
});

const Note = mongoose.model("Note", noteSchema);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 20 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype === "application/pdf") cb(null, true);
    else cb(new Error("Only PDF files are allowed."));
  }
});

function adminAuth(req, res, next) {
  const user = req.headers["x-admin-username"];
  const pass = req.headers["x-admin-password"];

  const expectedUser = process.env.ADMIN_USERNAME || "abtech11223344";
  const expectedPass = process.env.ADMIN_PASSWORD || "11223344";

  if (user === expectedUser && pass === expectedPass) return next();
  return res.status(401).json({ message: "Invalid admin credentials." });
}

app.get("/api/notes", async (req, res) => {
  try {
    const className = String(req.query.class || "");
    if (!["10", "11", "12"].includes(className)) {
      return res.status(400).json({ message: "Select class 10, 11 or 12." });
    }

    const notes = await Note.find({ className })
      .select("-data")
      .sort({ createdAt: -1 });

    res.json(notes);
  } catch (err) {
    res.status(500).json({ message: "Unable to load notes." });
  }
});

app.get("/api/notes/:id", async (req, res) => {
  try {
    const note = await Note.findById(req.params.id);
    if (!note) return res.status(404).send("Note not found.");

    res.setHeader("Content-Type", note.contentType || "application/pdf");
    res.setHeader("Content-Disposition", `inline; filename="${encodeURIComponent(note.fileName)}"`);
    res.send(note.data);
  } catch (err) {
    res.status(404).send("Note not found.");
  }
});

app.get("/api/admin/notes", adminAuth, async (req, res) => {
  try {
    const notes = await Note.find().select("-data").sort({ createdAt: -1 });
    res.json(notes);
  } catch (err) {
    res.status(500).json({ message: "Unable to load admin notes." });
  }
});

app.post("/api/admin/notes", adminAuth, upload.single("pdf"), async (req, res) => {
  try {
    const { title, className } = req.body;

    if (!title || !["10", "11", "12"].includes(className)) {
      return res.status(400).json({ message: "Title and valid class are required." });
    }

    if (!req.file) {
      return res.status(400).json({ message: "Please select a PDF file." });
    }

    const note = await Note.create({
      title,
      className,
      fileName: req.file.originalname,
      contentType: req.file.mimetype,
      data: req.file.buffer
    });

    res.status(201).json({
      message: "Note uploaded successfully.",
      note: {
        _id: note._id,
        title: note.title,
        className: note.className,
        fileName: note.fileName,
        createdAt: note.createdAt
      }
    });
  } catch (err) {
    res.status(500).json({ message: err.message || "Upload failed." });
  }
});

app.delete("/api/admin/notes/:id", adminAuth, async (req, res) => {
  try {
    const deleted = await Note.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: "Note not found." });
    res.json({ message: "Note deleted." });
  } catch (err) {
    res.status(500).json({ message: "Delete failed." });
  }
});

app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.use((err, req, res, next) => {
  if (err) return res.status(400).json({ message: err.message });
  next();
});

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));