const University = require('../models/University');
const { success, error, paginated } = require('../utils/apiResponse');
const { cache } = require('../config/cache');

// GET /api/universities
const getUniversities = async (req, res) => {
  const {
    country, field, intake, degree,
    minFee, maxFee, search,
    sort = '-ranking', page = 1, limit = 10,
    scholarship,
  } = req.query;

  const filter = { isActive: true };

  if (country) filter.country = { $in: country.split(',').map(c => new RegExp(c.trim(), 'i')) };
  if (search) filter.$text = { $search: search };
  if (scholarship === 'true') filter['programs.scholarship'] = true;

  // Program-level filters via elemMatch
  if (field || intake || degree || minFee || maxFee) {
    const progMatch = {};
    if (field) progMatch.field = new RegExp(field, 'i');
    if (intake) progMatch.intakes = intake;
    if (degree) progMatch.degree = degree;
    if (minFee || maxFee) {
      progMatch.tuitionFee = {};
      if (minFee) progMatch.tuitionFee.$gte = Number(minFee);
      if (maxFee) progMatch.tuitionFee.$lte = Number(maxFee);
    }
    filter.programs = { $elemMatch: progMatch };
  }

  const pageNum = Math.max(1, parseInt(page));
  const limitNum = Math.min(50, Math.max(1, parseInt(limit)));
  const skip = (pageNum - 1) * limitNum;

  // Build sort
  const sortObj = {};
  const sortField = sort.startsWith('-') ? sort.slice(1) : sort;
  sortObj[sortField] = sort.startsWith('-') ? -1 : 1;

  const [universities, total] = await Promise.all([
    University.find(filter).sort(sortObj).skip(skip).limit(limitNum).lean(),
    University.countDocuments(filter),
  ]);

  return paginated(res, universities, {
    total,
    page: pageNum,
    limit: limitNum,
    pages: Math.ceil(total / limitNum),
  });
};

// GET /api/universities/:id
const getUniversity = async (req, res) => {
  const university = await University.findById(req.params.id).lean();
  if (!university) return error(res, 'University not found', 404);
  return success(res, { university });
};

// GET /api/universities/:id/programs
const getPrograms = async (req, res) => {
  const { field, degree, intake, minFee, maxFee } = req.query;

  const university = await University.findById(req.params.id).lean();
  if (!university) return error(res, 'University not found', 404);

  let programs = university.programs;
  if (field) programs = programs.filter(p => new RegExp(field, 'i').test(p.field));
  if (degree) programs = programs.filter(p => p.degree === degree);
  if (intake) programs = programs.filter(p => p.intakes.includes(intake));
  if (minFee) programs = programs.filter(p => p.tuitionFee >= Number(minFee));
  if (maxFee) programs = programs.filter(p => p.tuitionFee <= Number(maxFee));

  return success(res, { programs, universityName: university.name });
};

// GET /api/universities/countries
const getCountries = async (req, res) => {
  const cacheKey = 'universities:countries';
  const cached = await cache.get(cacheKey);
  if (cached) return success(res, { countries: cached });

  const countries = await University.distinct('country', { isActive: true });
  await cache.set(cacheKey, countries.sort(), 3600); // 1 hour
  return success(res, { countries: countries.sort() });
};

// GET /api/universities/fields
const getFields = async (req, res) => {
  const cacheKey = 'universities:fields';
  const cached = await cache.get(cacheKey);
  if (cached) return success(res, { fields: cached });

  const fields = await University.distinct('programs.field', { isActive: true });
  await cache.set(cacheKey, fields.sort(), 3600);
  return success(res, { fields: fields.sort() });
};

module.exports = { getUniversities, getUniversity, getPrograms, getCountries, getFields };
