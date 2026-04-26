import mongoose, { Schema, model, models } from 'mongoose';

const IssueSchema = new Schema({
  title: { type: String, required: true },
  status: { type: String, enum: ['Backlog', 'In Progress', 'Done'], default: 'Backlog' },
  assigneeId: { type: String, required: true }, // Links to Developer.id
  type: { type: String, enum: ['Feature', 'Task', 'Bug'], default: 'Task' },
  createdAt: { type: Date, default: Date.now },
  inProgressAt: Date,
  completedAt: Date,
});

const Issue = models.Issue || model('Issue', IssueSchema);
export default Issue;