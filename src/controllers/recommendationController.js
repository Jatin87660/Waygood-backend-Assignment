const University = require('../models/University');
const { success } = require('../utils/apiResponse');
const { cache } = require('../config/cache');

/**
 * Recommendation Engine
 * Uses MongoDB Aggregation with scoring based on:
 * - Preferred country match
 * - Budget (tuitionFee + avgLivingCost vs budget.max)
 * - Field of study match
 * - Intake match
 * - IELTS score eligibility
 */
const getRecommendations = async (req, res) => {
  const {
    preferredCountries,
    budget,
    fieldOfStudy,
    intake,
    ieltsScore,
    degree,
    limit = 10,
  } = req.query;

  // Also accept from authenticated user's profile as defaults
  const userProfile = req.user?.profile || {};

  const countries = preferredCountries
    ? preferredCountries.split(',').map(c => c.trim())
    : userProfile.preferredCountries || [];

  const maxBudget = Number(budget) || userProfile.budget?.max || 50000;
  const field = fieldOfStudy || userProfile.fieldOfStudy || '';
  const targetIntake = intake || userProfile.preferredIntake || '';
  const ielts = Number(ieltsScore) || userProfile.ieltsScore || 6.0;
  const targetDegree = degree || '';
  const limitNum = Math.min(20, Math.max(1, parseInt(limit)));

  const cacheKey = `recommendations:${JSON.stringify({ countries, maxBudget, field, targetIntake, ielts, targetDegree, limitNum })}`;
  const cached = await cache.get(cacheKey);
  if (cached) return success(res, { recommendations: cached, fromCache: true });

  const pipeline = [
    // Only active universities
    { $match: { isActive: true } },

    // Unwind programs to score individually
    { $unwind: '$programs' },

    // Filter out programs clearly over budget
    {
      $match: {
        $expr: {
          $lte: [
            { $add: ['$programs.tuitionFee', '$avgLivingCost'] },
            maxBudget * 1.3, // 30% buffer
          ],
        },
        ...(targetDegree && { 'programs.degree': targetDegree }),
        ...(targetIntake && { 'programs.intakes': targetIntake }),
        ...(field && { 'programs.field': { $regex: field, $options: 'i' } }),
        'programs.requirements.ieltsMin': { $lte: ielts },
      },
    },

    // Score each program
    {
      $addFields: {
        score: {
          $add: [
            // Country match: +30
            {
              $cond: [
                { $in: ['$country', countries.length ? countries : ['__none__']] },
                30,
                0,
              ],
            },
            // Budget score: higher score if well within budget (0-25 pts)
            {
              $cond: [
                {
                  $lte: [
                    { $add: ['$programs.tuitionFee', '$avgLivingCost'] },
                    maxBudget,
                  ],
                },
                {
                  $multiply: [
                    {
                      $divide: [
                        { $subtract: [maxBudget, { $add: ['$programs.tuitionFee', '$avgLivingCost'] }] },
                        maxBudget,
                      ],
                    },
                    25,
                  ],
                },
                0,
              ],
            },
            // Field match: +20
            {
              $cond: [
                {
                  $regexMatch: {
                    input: '$programs.field',
                    regex: field || '.*',
                    options: 'i',
                  },
                },
                20,
                0,
              ],
            },
            // Intake match: +15
            {
              $cond: [
                targetIntake
                  ? { $in: [targetIntake, '$programs.intakes'] }
                  : true,
                15,
                0,
              ],
            },
            // IELTS comfort zone: +10 if score exceeds minimum by 0.5+
            {
              $cond: [
                { $gte: [ielts, { $add: ['$programs.requirements.ieltsMin', 0.5] }] },
                10,
                0,
              ],
            },
            // Ranking bonus: 0-10 pts (top 100 = 10, decreasing)
            {
              $cond: [
                { $and: [{ $gt: ['$ranking', 0] }, { $lte: ['$ranking', 500] }] },
                { $max: [0, { $subtract: [10, { $divide: ['$ranking', 50] }] }] },
                0,
              ],
            },
            // Scholarship bonus: +5
            { $cond: ['$programs.scholarship', 5, 0] },
          ],
        },
        totalAnnualCost: { $add: ['$programs.tuitionFee', '$avgLivingCost'] },
      },
    },

    { $sort: { score: -1 } },
    { $limit: limitNum },

    // Shape output
    {
      $project: {
        _id: 1,
        universityId: '$_id',
        universityName: '$name',
        country: 1,
        city: 1,
        ranking: 1,
        type: 1,
        program: '$programs',
        totalAnnualCost: 1,
        score: { $round: ['$score', 1] },
        matchReasons: {
          $filter: {
            input: [
              { $cond: [{ $in: ['$country', countries] }, 'Country preference match', '$$REMOVE'] },
              { $cond: ['$programs.scholarship', 'Scholarship available', '$$REMOVE'] },
            ],
            as: 'r',
            cond: { $ne: ['$$r', '$$REMOVE'] },
          },
        },
      },
    },
  ];

  const recommendations = await University.aggregate(pipeline);
  await cache.set(cacheKey, recommendations, 600); // 10 minutes

  return success(res, {
    recommendations,
    filters: { countries, maxBudget, field, targetIntake, ielts, targetDegree },
  });
};

module.exports = { getRecommendations };
