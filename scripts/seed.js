require('dotenv').config();
const mongoose = require('mongoose');
const University = require('../src/models/University');
const User = require('../src/models/User');

const universities = [
  {
    name: 'University of Toronto',
    country: 'Canada',
    city: 'Toronto',
    ranking: 1,
    worldRanking: 21,
    type: 'Public',
    established: 1827,
    website: 'https://www.utoronto.ca',
    description: 'One of Canada\'s top research universities, located in the heart of Toronto.',
    avgLivingCost: 15000,
    acceptanceRate: 43,
    studentCount: 97000,
    tags: ['research', 'diverse', 'urban'],
    programs: [
      {
        name: 'MSc Computer Science',
        degree: 'Master',
        field: 'Computer Science',
        duration: '2 years',
        tuitionFee: 22000,
        intakes: ['September'],
        requirements: { ieltsMin: 7.0, gpaMin: 3.0, workExperience: false },
        applicationDeadline: 'December 1',
        seats: 80,
        scholarship: true,
        scholarshipDetails: 'Graduate research assistantships available',
      },
      {
        name: 'MBA',
        degree: 'Master',
        field: 'Business Administration',
        duration: '2 years',
        tuitionFee: 35000,
        intakes: ['September'],
        requirements: { ieltsMin: 7.0, gpaMin: 3.2, workExperience: true },
        applicationDeadline: 'January 15',
        seats: 120,
        scholarship: true,
        scholarshipDetails: 'Merit-based scholarships up to $15,000',
      },
      {
        name: 'BSc Data Science',
        degree: 'Bachelor',
        field: 'Data Science',
        duration: '4 years',
        tuitionFee: 38000,
        intakes: ['September'],
        requirements: { ieltsMin: 6.5, gpaMin: 2.8 },
        seats: 200,
        scholarship: false,
      },
    ],
  },
  {
    name: 'University of Melbourne',
    country: 'Australia',
    city: 'Melbourne',
    ranking: 1,
    worldRanking: 33,
    type: 'Public',
    established: 1853,
    website: 'https://www.unimelb.edu.au',
    description: 'Australia\'s leading university and a global top 50 institution.',
    avgLivingCost: 18000,
    acceptanceRate: 70,
    studentCount: 52000,
    tags: ['research', 'global', 'diverse'],
    programs: [
      {
        name: 'Master of Information Technology',
        degree: 'Master',
        field: 'Information Technology',
        duration: '2 years',
        tuitionFee: 28000,
        intakes: ['January', 'May'],
        requirements: { ieltsMin: 6.5, gpaMin: 2.8 },
        applicationDeadline: 'October 31',
        seats: 100,
        scholarship: true,
        scholarshipDetails: 'Melbourne International Scholarship',
      },
      {
        name: 'Master of Engineering',
        degree: 'Master',
        field: 'Engineering',
        duration: '2 years',
        tuitionFee: 32000,
        intakes: ['January', 'September'],
        requirements: { ieltsMin: 6.5, gpaMin: 3.0 },
        seats: 90,
        scholarship: false,
      },
    ],
  },
  {
    name: 'University of Edinburgh',
    country: 'UK',
    city: 'Edinburgh',
    ranking: 1,
    worldRanking: 22,
    type: 'Public',
    established: 1583,
    website: 'https://www.ed.ac.uk',
    description: 'One of the world\'s top universities, with a rich history of research and innovation.',
    avgLivingCost: 14000,
    acceptanceRate: 46,
    studentCount: 40000,
    tags: ['historic', 'research', 'arts'],
    programs: [
      {
        name: 'MSc Artificial Intelligence',
        degree: 'Master',
        field: 'Artificial Intelligence',
        duration: '1 year',
        tuitionFee: 26000,
        intakes: ['September'],
        requirements: { ieltsMin: 6.5, gpaMin: 3.0 },
        seats: 60,
        scholarship: true,
        scholarshipDetails: 'Edinburgh Global Research Scholarships',
      },
      {
        name: 'LLM International Law',
        degree: 'Master',
        field: 'Law',
        duration: '1 year',
        tuitionFee: 22000,
        intakes: ['September'],
        requirements: { ieltsMin: 7.0, gpaMin: 3.2 },
        seats: 40,
        scholarship: false,
      },
    ],
  },
  {
    name: 'TU Munich',
    country: 'Germany',
    city: 'Munich',
    ranking: 1,
    worldRanking: 37,
    type: 'Public',
    established: 1868,
    website: 'https://www.tum.de',
    description: 'Germany\'s leading technical university with strong industry partnerships.',
    avgLivingCost: 12000,
    acceptanceRate: 8,
    studentCount: 45000,
    tags: ['engineering', 'technology', 'affordable'],
    programs: [
      {
        name: 'MSc Robotics',
        degree: 'Master',
        field: 'Robotics',
        duration: '2 years',
        tuitionFee: 3000,
        intakes: ['January', 'September'],
        requirements: { ieltsMin: 6.5, gpaMin: 3.0 },
        seats: 50,
        scholarship: true,
        scholarshipDetails: 'DAAD Scholarships available',
      },
      {
        name: 'MSc Data Engineering',
        degree: 'Master',
        field: 'Data Science',
        duration: '2 years',
        tuitionFee: 3000,
        intakes: ['September'],
        requirements: { ieltsMin: 6.0, gpaMin: 2.8 },
        seats: 60,
        scholarship: false,
      },
    ],
  },
  {
    name: 'National University of Singapore',
    country: 'Singapore',
    city: 'Singapore',
    ranking: 1,
    worldRanking: 8,
    type: 'Public',
    established: 1905,
    website: 'https://www.nus.edu.sg',
    description: 'Asia\'s leading global university, ranked #1 in Asia consistently.',
    avgLivingCost: 16000,
    acceptanceRate: 25,
    studentCount: 40000,
    tags: ['research', 'asia', 'technology'],
    programs: [
      {
        name: 'MSc Computer Science',
        degree: 'Master',
        field: 'Computer Science',
        duration: '1 year',
        tuitionFee: 18000,
        intakes: ['January', 'September'],
        requirements: { ieltsMin: 6.0, gpaMin: 3.0 },
        seats: 100,
        scholarship: true,
        scholarshipDetails: 'NUS Research Scholarship',
      },
      {
        name: 'MBA',
        degree: 'Master',
        field: 'Business Administration',
        duration: '1 year',
        tuitionFee: 45000,
        intakes: ['September'],
        requirements: { ieltsMin: 7.0, gpaMin: 3.2, workExperience: true },
        seats: 80,
        scholarship: false,
      },
    ],
  },
  {
    name: 'University of British Columbia',
    country: 'Canada',
    city: 'Vancouver',
    ranking: 2,
    worldRanking: 34,
    type: 'Public',
    established: 1908,
    website: 'https://www.ubc.ca',
    description: 'A global centre for research and teaching on the west coast of Canada.',
    avgLivingCost: 16000,
    acceptanceRate: 52,
    studentCount: 66000,
    tags: ['research', 'diverse', 'nature'],
    programs: [
      {
        name: 'MEng Electrical Engineering',
        degree: 'Master',
        field: 'Electrical Engineering',
        duration: '16 months',
        tuitionFee: 19000,
        intakes: ['September'],
        requirements: { ieltsMin: 6.5, gpaMin: 3.0 },
        seats: 70,
        scholarship: true,
        scholarshipDetails: 'International Leader of Tomorrow Award',
      },
      {
        name: 'BSc Computer Science',
        degree: 'Bachelor',
        field: 'Computer Science',
        duration: '4 years',
        tuitionFee: 34000,
        intakes: ['September'],
        requirements: { ieltsMin: 6.5, gpaMin: 2.8 },
        seats: 300,
        scholarship: false,
      },
    ],
  },
];

const users = [
  {
    name: 'Admin User',
    email: 'admin@waygood.com',
    password: 'Admin@1234',
    role: 'admin',
  },
  {
    name: 'Sarah Counselor',
    email: 'counselor@waygood.com',
    password: 'Counselor@1234',
    role: 'counselor',
  },
  {
    name: 'Rahul Student',
    email: 'student@waygood.com',
    password: 'Student@1234',
    role: 'student',
    profile: {
      country: 'India',
      preferredCountries: ['Canada', 'UK'],
      budget: { min: 0, max: 40000 },
      fieldOfStudy: 'Computer Science',
      preferredIntake: 'September',
      ieltsScore: 7.0,
      educationLevel: 'Postgraduate',
    },
  },
];

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');

    // Clear existing data
    await Promise.all([
      University.deleteMany({}),
      User.deleteMany({}),
    ]);
    console.log('Cleared existing data');

    // Insert universities
    const insertedUniversities = await University.insertMany(universities);
    console.log(`✅ Seeded ${insertedUniversities.length} universities`);

    // Insert users
    for (const u of users) {
      await User.create(u);
    }
    console.log(`✅ Seeded ${users.length} users`);

    console.log('\n── Seed credentials ──────────────────────');
    console.log('Admin:     admin@waygood.com / Admin@1234');
    console.log('Counselor: counselor@waygood.com / Counselor@1234');
    console.log('Student:   student@waygood.com / Student@1234');
    console.log('──────────────────────────────────────────\n');

    process.exit(0);
  } catch (err) {
    console.error('Seed failed:', err);
    process.exit(1);
  }
};

seed();
