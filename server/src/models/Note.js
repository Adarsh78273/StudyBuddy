import mongoose from 'mongoose';

const noteSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  title: { type: String, required: true, trim: true, minlength: 1, maxlength: 120 },
  subject: { type: String, trim: true, maxlength: 60, default: 'General' },
  content: { type: String, required: true, trim: true, minlength: 1, maxlength: 20_000 },
}, { timestamps: true });

noteSchema.index({ user: 1, updatedAt: -1 });
export default mongoose.model('Note', noteSchema);
