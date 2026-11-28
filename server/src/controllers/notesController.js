import mongoose from 'mongoose';
import Note from '../models/Note.js';
import { AppError } from '../lib/AppError.js';
import { asyncHandler } from '../lib/asyncHandler.js';

export const listNotes = asyncHandler(async (request, response) => {
  const query = {};
  if (typeof request.query.subject === 'string' && request.query.subject.trim()) query.subject = request.query.subject.trim();
  if (typeof request.query.search === 'string' && request.query.search.trim()) {
    const safeSearch = request.query.search.trim().slice(0, 100).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    query.$or = [{ title: { $regex: safeSearch, $options: 'i' } }, { content: { $regex: safeSearch, $options: 'i' } }, { subject: { $regex: safeSearch, $options: 'i' } }];
  }
  const notes = await Note.find({ user: request.user._id, ...query }).sort({ updatedAt: -1 }).limit(100);
  response.json({ notes });
});

export const createNote = asyncHandler(async (request, response) => {
  const { title, content } = request.body;
  const subject = typeof request.body.subject === 'string' ? request.body.subject.trim() : 'General';
  if (typeof title !== 'string' || !title.trim()) throw new AppError(400, 'A note title is required.');
  if (typeof content !== 'string' || !content.trim()) throw new AppError(400, 'Note content is required.');
  const note = await Note.create({ user: request.user._id, title: title.trim(), subject, content: content.trim() });
  response.status(201).json({ note });
});

export const getNote = asyncHandler(async (request, response) => {
  if (!mongoose.isValidObjectId(request.params.id)) throw new AppError(400, 'The note ID is invalid.');
  const note = await Note.findOne({ _id: request.params.id, user: request.user._id });
  if (!note) throw new AppError(404, 'Note not found.');
  response.json({ note });
});

export const updateNote = asyncHandler(async (request, response) => {
  if (!mongoose.isValidObjectId(request.params.id)) throw new AppError(400, 'The note ID is invalid.');
  const updates = {};
  for (const key of ['title', 'subject', 'content']) {
    if (request.body[key] !== undefined) {
      if (typeof request.body[key] !== 'string' || !request.body[key].trim()) throw new AppError(400, `${key} must be a non-empty string.`);
      updates[key] = request.body[key].trim();
    }
  }
  if (!Object.keys(updates).length) throw new AppError(400, 'Provide at least one field to update.');
  const note = await Note.findOneAndUpdate({ _id: request.params.id, user: request.user._id }, updates, { new: true, runValidators: true });
  if (!note) throw new AppError(404, 'Note not found.');
  response.json({ note });
});

export const deleteNote = asyncHandler(async (request, response) => {
  if (!mongoose.isValidObjectId(request.params.id)) throw new AppError(400, 'The note ID is invalid.');
  const note = await Note.findOneAndDelete({ _id: request.params.id, user: request.user._id });
  if (!note) throw new AppError(404, 'Note not found.');
  response.json({ message: 'Note deleted.' });
});
