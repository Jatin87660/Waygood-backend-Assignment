const mongoose = require('mongoose');

// Valid status transitions
const STATUS_TRANSITIONS = {
  Applied: ['Reviewing', 'Withdrawn'],
  Reviewing: ['DocumentsRequested', 'Accepted', 'Rejected'],
  DocumentsRequested: ['Reviewing', 'Withdrawn'],
  Accepted: ['Enrolled', 'Declined'],
  Rejected: [],
  Withdrawn: [],
  Enrolled: [],
  Declined: [],
};

const statusHistorySchema = new mongoose.Schema({
  status: { type: String, required: true },
  changedAt: { type: Date, default: Date.now },
  changedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  note: String,
});

const applicationSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    university: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'University',
      required: true,
    },
    programId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
    },
    programName: String, // snapshot at time of application
    intake: {
      type: String,
      enum: ['January', 'May', 'September'],
      required: true,
    },
    status: {
      type: String,
      enum: Object.keys(STATUS_TRANSITIONS),
      default: 'Applied',
    },
    statusHistory: [statusHistorySchema],
    documents: [
      {
        name: String,
        url: String,
        uploadedAt: { type: Date, default: Date.now },
        verified: { type: Boolean, default: false },
      },
    ],
    personalStatement: String,
    counselor: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    notes: String,
    tuitionFeeSnapshot: Number, // fee at time of application
    priority: {
      type: String,
      enum: ['High', 'Medium', 'Low'],
      default: 'Medium',
    },
  },
  { timestamps: true }
);

// Compound unique index to prevent duplicate applications
applicationSchema.index({ student: 1, university: 1, programId: 1 }, { unique: true });
applicationSchema.index({ student: 1, status: 1 });
applicationSchema.index({ status: 1 });
applicationSchema.index({ university: 1 });

// Static method to check valid transition
applicationSchema.statics.isValidTransition = function (from, to) {
  const allowed = STATUS_TRANSITIONS[from];
  return allowed && allowed.includes(to);
};

applicationSchema.statics.STATUS_TRANSITIONS = STATUS_TRANSITIONS;

// Pre-save: snapshot programName & fee
applicationSchema.pre('save', async function (next) {
  if (this.isNew && !this.programName) {
    const University = mongoose.model('University');
    const uni = await University.findById(this.university);
    if (uni) {
      const prog = uni.programs.id(this.programId);
      if (prog) {
        this.programName = prog.name;
        this.tuitionFeeSnapshot = prog.tuitionFee;
      }
    }
  }
  next();
});

module.exports = mongoose.model('Application', applicationSchema);
