const mongoose = require('mongoose');

const programSchema = new mongoose.Schema({
  name: { type: String, required: true },
  degree: {
    type: String,
    enum: ['Bachelor', 'Master', 'PhD', 'Diploma', 'Certificate'],
    required: true,
  },
  field: { type: String, required: true },
  duration: { type: String, required: true }, // e.g., "2 years"
  tuitionFee: { type: Number, required: true }, // annual in USD
  currency: { type: String, default: 'USD' },
  intakes: [{ type: String, enum: ['January', 'May', 'September'] }],
  requirements: {
    ieltsMin: { type: Number, default: 6.0 },
    gpaMin: { type: Number, default: 2.5 },
    workExperience: { type: Boolean, default: false },
  },
  applicationDeadline: String,
  seats: { type: Number, default: 50 },
  scholarship: { type: Boolean, default: false },
  scholarshipDetails: String,
});

const universitySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    country: { type: String, required: true },
    city: { type: String, required: true },
    ranking: { type: Number },
    worldRanking: { type: Number },
    type: { type: String, enum: ['Public', 'Private'], default: 'Public' },
    established: Number,
    website: String,
    description: String,
    images: [String],
    programs: [programSchema],
    avgLivingCost: { type: Number, default: 12000 }, // annual in USD
    acceptanceRate: { type: Number, min: 0, max: 100 },
    studentCount: Number,
    tags: [String],
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

// Indexes for fast filtering/sorting
universitySchema.index({ country: 1 });
universitySchema.index({ ranking: 1 });
universitySchema.index({ 'programs.field': 1 });
universitySchema.index({ 'programs.tuitionFee': 1 });
universitySchema.index({ 'programs.intakes': 1 });
universitySchema.index({ country: 1, ranking: 1 });
universitySchema.index({ name: 'text', description: 'text' }); // full-text search

module.exports = mongoose.model('University', universitySchema);
