const { body } = require('express-validator');
const Application = require('../models/Application');
const University = require('../models/University');
const { success, error, paginated } = require('../utils/apiResponse');

// Validation rules
const applyRules = [
  body('universityId').isMongoId().withMessage('Valid university ID required'),
  body('programId').isMongoId().withMessage('Valid program ID required'),
  body('intake').isIn(['January', 'May', 'September']).withMessage('Valid intake required'),
];

const updateStatusRules = [
  body('status').notEmpty().withMessage('Status is required'),
  body('note').optional().isString(),
];

// POST /api/applications
const apply = async (req, res) => {
  const { universityId, programId, intake, personalStatement, priority } = req.body;

  // Verify university & program exist
  const university = await University.findById(universityId);
  if (!university) return error(res, 'University not found', 404);

  const program = university.programs.id(programId);
  if (!program) return error(res, 'Program not found', 404);

  // Check intake availability
  if (!program.intakes.includes(intake)) {
    return error(res, `Intake '${intake}' is not available for this program`, 400);
  }

  // Duplicate check (also enforced by DB unique index)
  const existing = await Application.findOne({
    student: req.user._id,
    university: universityId,
    programId,
  });
  if (existing) {
    return error(res, 'You have already applied to this program', 409, [
      { applicationId: existing._id, status: existing.status },
    ]);
  }

  const application = await Application.create({
    student: req.user._id,
    university: universityId,
    programId,
    intake,
    personalStatement,
    priority: priority || 'Medium',
    statusHistory: [{ status: 'Applied', changedBy: req.user._id }],
  });

  await application.populate('university', 'name country city');
  return success(res, { application }, 'Application submitted successfully', 201);
};

// GET /api/applications (student sees their own; counselor/admin sees all)
const getApplications = async (req, res) => {
  const { status, page = 1, limit = 10, sort = '-createdAt' } = req.query;

  const filter = {};
  if (req.user.role === 'student') filter.student = req.user._id;
  if (status) filter.status = status;

  const pageNum = parseInt(page);
  const limitNum = Math.min(50, parseInt(limit));
  const skip = (pageNum - 1) * limitNum;

  const sortObj = {};
  const sortField = sort.startsWith('-') ? sort.slice(1) : sort;
  sortObj[sortField] = sort.startsWith('-') ? -1 : 1;

  const [applications, total] = await Promise.all([
    Application.find(filter)
      .populate('university', 'name country city')
      .populate('student', 'name email')
      .sort(sortObj)
      .skip(skip)
      .limit(limitNum)
      .lean(),
    Application.countDocuments(filter),
  ]);

  return paginated(res, applications, {
    total, page: pageNum, limit: limitNum, pages: Math.ceil(total / limitNum),
  });
};

// GET /api/applications/:id
const getApplication = async (req, res) => {
  const application = await Application.findById(req.params.id)
    .populate('university', 'name country city programs')
    .populate('student', 'name email profile');

  if (!application) return error(res, 'Application not found', 404);

  // Students can only see their own
  if (req.user.role === 'student' && application.student._id.toString() !== req.user._id.toString()) {
    return error(res, 'Not authorized to view this application', 403);
  }

  return success(res, { application });
};

// PATCH /api/applications/:id/status
const updateStatus = async (req, res) => {
  const { status, note } = req.body;
  const application = await Application.findById(req.params.id);
  if (!application) return error(res, 'Application not found', 404);

  // Students can only withdraw their own
  if (req.user.role === 'student') {
    if (application.student.toString() !== req.user._id.toString()) {
      return error(res, 'Not authorized', 403);
    }
    if (status !== 'Withdrawn') {
      return error(res, 'Students can only withdraw their application', 403);
    }
  }

  // Validate transition
  if (!Application.isValidTransition(application.status, status)) {
    return error(
      res,
      `Invalid transition: ${application.status} → ${status}`,
      400,
      { allowedTransitions: Application.STATUS_TRANSITIONS[application.status] }
    );
  }

  application.status = status;
  application.statusHistory.push({
    status,
    changedBy: req.user._id,
    note,
  });

  await application.save();
  return success(res, { application }, 'Application status updated');
};

// GET /api/applications/stats (counselor/admin)
const getStats = async (req, res) => {
  const stats = await Application.aggregate([
    {
      $group: {
        _id: '$status',
        count: { $sum: 1 },
      },
    },
    { $sort: { count: -1 } },
  ]);

  const totalByUniversity = await Application.aggregate([
    {
      $group: {
        _id: '$university',
        total: { $sum: 1 },
        accepted: { $sum: { $cond: [{ $eq: ['$status', 'Accepted'] }, 1, 0] } },
      },
    },
    { $sort: { total: -1 } },
    { $limit: 10 },
    { $lookup: { from: 'universities', localField: '_id', foreignField: '_id', as: 'university' } },
    { $unwind: '$university' },
    {
      $project: {
        universityName: '$university.name',
        country: '$university.country',
        total: 1,
        accepted: 1,
        acceptanceRate: { $multiply: [{ $divide: ['$accepted', '$total'] }, 100] },
      },
    },
  ]);

  return success(res, { byStatus: stats, topUniversities: totalByUniversity });
};

module.exports = {
  apply, getApplications, getApplication, updateStatus, getStats,
  applyRules, updateStatusRules,
};
