const mongoose = require('mongoose');
const { Schema, model } = mongoose;

const User = model('User', new Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['user', 'admin'], default: 'user' }
}, { timestamps: true }));

const Item = model('Item', new Schema({
  title: { type: String, required: true, trim: true },
  category: { type: String, required: true },
  description: { type: String, required: true },
  location: { type: String, required: true },
  date: { type: Date, required: true },
  type: { type: String, enum: ['lost', 'found'], required: true },
  status: { type: String, enum: ['open', 'claimed', 'returned'], default: 'open' },
  image: String,
  owner: { type: Schema.Types.ObjectId, ref: 'User', required: true }
}, { timestamps: true }));

const Claim = model('Claim', new Schema({
  item: { type: Schema.Types.ObjectId, ref: 'Item', required: true },
  claimant: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  message: { type: String, required: true },
  status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' }
}, { timestamps: true }));

module.exports = { User, Item, Claim };