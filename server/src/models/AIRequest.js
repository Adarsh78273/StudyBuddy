import mongoose from 'mongoose';

const aiRequestSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  note: { type: mongoose.Schema.Types.ObjectId, ref: 'Note', default: null },
  type: { type: String, enum: ['summary', 'questions'], required: true },
  status: { type: String, enum: ['success', 'failure'], required: true },
  result: { type: String, maxlength: 30_000, default: '' },
  errorMessage: { type: String, maxlength: 500, default: '' },
  durationMs: { type: Number, min: 0, default: 0 },
}, { timestamps: true });

aiRequestSchema.index({ user: 1, createdAt: -1 });
aiRequestSchema.index({ createdAt: -1 });
export default mongoose.model('AIRequest', aiRequestSchema);
