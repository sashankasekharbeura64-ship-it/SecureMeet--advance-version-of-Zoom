const { Schema, model } = require("mongoose");

const User = model("User", new Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true },
  face: { type: String, required: true } // encrypted embedding
}));

const Meeting = model("Meeting", new Schema({
  title: { type: String, required: true },
  host: { type: Schema.Types.ObjectId, ref: "User" },
  number: { type: String, required: true },
  passcode: String,
  limit: { type: Number, default: 10, min: 1 },
  participants: [{
    user: { type: Schema.Types.ObjectId, ref: "User" },
    status: { type: String, enum: ["pending", "approved", "rejected"], default: "pending" },
    verifiedAt: Date
  }]
}));

module.exports = { User, Meeting };
