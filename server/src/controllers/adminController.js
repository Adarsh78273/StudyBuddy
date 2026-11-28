import AIRequest from '../models/AIRequest.js';
import User from '../models/User.js';
import { asyncHandler } from '../lib/asyncHandler.js';

export const getUsageStats = asyncHandler(async (_request, response) => {
  const since = new Date();
  since.setUTCDate(since.getUTCDate() - 29);
  since.setUTCHours(0, 0, 0, 0);
  const [totals, perUserPerDay, activeUsers] = await Promise.all([
    AIRequest.aggregate([{ $match: { createdAt: { $gte: since } } }, { $group: { _id: '$status', count: { $sum: 1 } } }]),
    AIRequest.aggregate([
      { $match: { createdAt: { $gte: since } } },
      { $group: { _id: { user: '$user', day: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt', timezone: 'UTC' } } }, requests: { $sum: 1 }, successes: { $sum: { $cond: [{ $eq: ['$status', 'success'] }, 1, 0] } }, failures: { $sum: { $cond: [{ $eq: ['$status', 'failure'] }, 1, 0] } } } },
      { $sort: { '_id.day': -1, requests: -1 } }, { $limit: 500 },
      { $lookup: { from: User.collection.name, localField: '_id.user', foreignField: '_id', as: 'user' } },
      { $unwind: { path: '$user', preserveNullAndEmptyArrays: true } },
      { $project: { _id: 0, date: '$_id.day', userId: '$_id.user', name: '$user.name', email: '$user.email', requests: 1, successes: 1, failures: 1 } },
    ]),
    User.countDocuments({ role: 'student' }),
  ]);
  const counts = Object.fromEntries(totals.map((item) => [item._id, item.count]));
  response.json({ periodDays: 30, activeUsers, totalRequests: (counts.success || 0) + (counts.failure || 0), successes: counts.success || 0, failures: counts.failure || 0, perUserPerDay });
});

export const listStudents = asyncHandler(async (_request, response) => {
  const users = await User.aggregate([
    { $match: { role: 'student' } },
    { $lookup: { from: AIRequest.collection.name, localField: '_id', foreignField: 'user', as: 'requests' } },
    { $project: { name: 1, email: 1, createdAt: 1, requestCount: { $size: '$requests' } } },
    { $sort: { createdAt: -1 } }, { $limit: 200 },
  ]);
  response.json({ users });
});
