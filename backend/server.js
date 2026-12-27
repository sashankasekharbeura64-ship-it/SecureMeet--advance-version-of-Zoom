require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { User, Meeting } = require("./models");
const face = require("./face");

const app = express();
app.use(express.json({ limit: "3mb" }));

const fail = (res, status, error) => res.status(status).json({ error });
const session = u => ({ name: u.name, token: jwt.sign({ id: u.id }, process.env.JWT_SECRET, { expiresIn: "8h" }) });

app.post("/api/register", async (req, res) => {
  const { name, email, password, image, consent } = req.body;
  if (!consent) return fail(res, 400, "Consent is required to store face data");
  if (!name || !email || !password || password.length < 8) return fail(res, 400, "Fill all fields; password needs 8+ characters");
  if (await User.findOne({ email: String(email).toLowerCase() })) return fail(res, 409, "Email already registered");
  const user = await User.create({
    name, email, password: await bcrypt.hash(password, 10),
    face: face.encrypt(await face.embed(image))
  });
  res.json(session(user));
});

app.post("/api/login", async (req, res) => {
  const user = await User.findOne({ email: String(req.body.email).toLowerCase() });
  if (!user || !(await bcrypt.compare(String(req.body.password), user.password))) return fail(res, 401, "Wrong email or password");
  res.json(session(user));
});

// everything below needs login
app.use("/api", (req, res, next) => {
  try {
    req.userId = jwt.verify((req.headers.authorization || "").slice(7), process.env.JWT_SECRET).id;
    next();
  } catch { fail(res, 401, "Please log in again"); }
});

app.post("/api/meetings", async (req, res) => {
  const { title, number, passcode, limit } = req.body;
  const m = await Meeting.create({ title, passcode, limit: limit || 10, number: String(number).replace(/\D/g, ""), host: req.userId });
  res.json({ id: m.id });
});

app.get("/api/meetings", async (req, res) => {
  res.json(await Meeting.find({ host: req.userId }).populate("participants.user", "name email"));
});

app.post("/api/meetings/:id/verify", async (req, res) => {
  const m = await Meeting.findById(req.params.id);
  if (!m) return fail(res, 404, "Meeting not found");
  const user = await User.findById(req.userId);
  if (!face.matches(await face.embed(req.body.image), face.decrypt(user.face))) return fail(res, 403, "Face did not match. Try better light or ask the host.");
  const p = m.participants.find(p => p.user.equals(req.userId));
  if (p) p.verifiedAt = new Date();
  else m.participants.push({ user: req.userId, verifiedAt: new Date() });
  await m.save();
  res.json({ status: p ? p.status : "pending" });
});

app.post("/api/meetings/:id/decision", async (req, res) => {
  const m = await Meeting.findOne({ _id: req.params.id, host: req.userId });
  const p = m?.participants.find(p => p.user.equals(req.body.userId));
  if (!p) return fail(res, 404, "Request not found");
  const approve = req.body.approve === true;
  if (approve && p.status !== "approved" && m.participants.filter(x => x.status === "approved").length >= m.limit) return fail(res, 409, "Participant limit reached");
  p.status = approve ? "approved" : "rejected";
  await m.save();
  res.json({ status: p.status });
});

// meeting details leave the server only for verified AND approved users
app.post("/api/meetings/:id/join", async (req, res) => {
  const m = await Meeting.findById(req.params.id);
  const p = m?.participants.find(p => p.user.equals(req.userId));
  if (!p || p.status !== "approved") return fail(res, 403, "Waiting for host approval");
  if (Date.now() - p.verifiedAt > 10 * 60 * 1000) return fail(res, 403, "Verify your face again");
  const iat = Math.floor(Date.now() / 1000) - 30, exp = iat + 2 * 60 * 60;
  const appKey = process.env.ZOOM_CLIENT_ID;
  const signature = jwt.sign(
    { appKey, sdkKey: appKey, mn: m.number, role: 0, iat, exp, tokenExp: exp },
    process.env.ZOOM_CLIENT_SECRET, { algorithm: "HS256" }
  );
  res.json({ signature, meetingNumber: m.number, password: m.passcode });
});

app.use((err, req, res, next) => {
  console.error(err.message);
  fail(res, err.status || 500, err.status ? err.message : "Server error");
});

mongoose.connect(process.env.MONGO_URI).then(() => {
  const port = process.env.PORT || 5000;
  app.listen(port, () => console.log(`SecureMeet API on port ${port}`));
});
