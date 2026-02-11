import mongoose from 'mongoose';

const ticketSchema = new mongoose.Schema({
  reporter_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  pc_ip: { type: String, required: true },
  title: { type: String, required: true },
  description: { type: String, default: '' },
  status: {
    type: String,
    enum: ['open', 'in_progress', 'resolved'],
    default: 'open',
  },
  assigned_to: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  resolution: { type: String, default: '' },
  created_at: { type: Date, default: Date.now },
  updated_at: { type: Date, default: Date.now },
  resolved_at: { type: Date, default: null },
});

ticketSchema.pre('save', function (next) {
  this.updated_at = new Date();
  if (this.status === 'resolved' && !this.resolved_at) {
    this.resolved_at = new Date();
  }
  next();
});

export default mongoose.model('Ticket', ticketSchema);
