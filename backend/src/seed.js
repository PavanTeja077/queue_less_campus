const mongoose = require('mongoose');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');

dotenv.config();

const User = require('./models/User');
const Service = require('./models/Service');
const Counter = require('./models/Counter');
const Token = require('./models/Token');
const Feedback = require('./models/Feedback');

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('MongoDB Connected for Seeding');
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
};

const importData = async () => {
  try {
    await connectDB();

    await User.deleteMany();
    await Service.deleteMany();
    await Counter.deleteMany();
    await Token.deleteMany();
    await Feedback.deleteMany();

    const salt = await bcrypt.genSalt(10);
    const password = await bcrypt.hash('123456', salt);

    // Create Admin
    const admin = await User.create({
      name: 'Admin User',
      email: 'admin@queueless.com',
      password,
      role: 'admin'
    });

    // Create Staff Members
    const staffCanteen = await User.create({
      name: 'Ramesh (Canteen Staff)',
      email: 'staff1@queueless.com',
      password,
      role: 'staff'
    });

    const staffLibrary = await User.create({
      name: 'Sunita (Library Staff)',
      email: 'staff2@queueless.com',
      password,
      role: 'staff'
    });

    const staffAccounts = await User.create({
      name: 'Kiran (Accounts Staff)',
      email: 'staff3@queueless.com',
      password,
      role: 'staff'
    });

    const staffExam = await User.create({
      name: 'Priya (Exam Cell Staff)',
      email: 'staff4@queueless.com',
      password,
      role: 'staff'
    });

    // Create Students
    const student1 = await User.create({
      name: 'Pavan Teja',
      email: 'pavan@queueless.com',
      password,
      role: 'student'
    });

    const student2 = await User.create({
      name: 'Rahul Sharma',
      email: 'rahul@queueless.com',
      password,
      role: 'student'
    });

    const student3 = await User.create({
      name: 'Ananya Verma',
      email: 'ananya@queueless.com',
      password,
      role: 'student'
    });

    // Create 5 Campus Services
    const canteen = await Service.create({
      name: 'Canteen & Food Court',
      description: 'Quick meal tokens, snacks, and beverage orders.',
      prefix: 'C',
      location: 'Food Court Ground Floor',
      operatingHours: '08:30 AM - 08:00 PM',
      averageServiceTime: 2.5,
      isActive: true
    });

    const library = await Service.create({
      name: 'Central Library',
      description: 'Book issuance, returns, clearance, and study cards.',
      prefix: 'L',
      location: 'Library Block 2nd Floor',
      operatingHours: '09:00 AM - 07:00 PM',
      averageServiceTime: 3.0,
      isActive: true
    });

    const adminOffice = await Service.create({
      name: 'Administration Office',
      description: 'Certificates, bona fide letters, ID card reissue, enquiries.',
      prefix: 'A',
      location: 'Admin Block Room 102',
      operatingHours: '10:00 AM - 04:30 PM',
      averageServiceTime: 5.0,
      isActive: true
    });

    const accounts = await Service.create({
      name: 'Accounts & Fee Section',
      description: 'Fee payment receipts, scholarship verification, refund processing.',
      prefix: 'F',
      location: 'Admin Block Room 105',
      operatingHours: '09:30 AM - 04:00 PM',
      averageServiceTime: 6.0,
      isActive: true
    });

    const examCell = await Service.create({
      name: 'Examination Cell',
      description: 'Hall tickets, grade card collection, re-evaluation applications.',
      prefix: 'E',
      location: 'Main Block 1st Floor',
      operatingHours: '09:00 AM - 05:00 PM',
      averageServiceTime: 4.5,
      isActive: true
    });

    // Create Counters
    const c1 = await Counter.create({
      counterNumber: 1,
      serviceId: canteen._id,
      staffId: staffCanteen._id,
      status: 'active'
    });

    const c2 = await Counter.create({
      counterNumber: 2,
      serviceId: canteen._id,
      status: 'active'
    });

    const l1 = await Counter.create({
      counterNumber: 1,
      serviceId: library._id,
      staffId: staffLibrary._id,
      status: 'active'
    });

    const a1 = await Counter.create({
      counterNumber: 1,
      serviceId: accounts._id,
      staffId: staffAccounts._id,
      status: 'active'
    });

    const e1 = await Counter.create({
      counterNumber: 1,
      serviceId: examCell._id,
      staffId: staffExam._id,
      status: 'active'
    });

    // Create Historical completed tokens with real service durations for dynamic ETA calculation
    const now = Date.now();
    const mockHistorical = [
      { service: canteen, counter: c1, tokenNumber: 'C101', minAgo: 60, durationSec: 150 },
      { service: canteen, counter: c1, tokenNumber: 'C102', minAgo: 45, durationSec: 130 },
      { service: canteen, counter: c1, tokenNumber: 'C103', minAgo: 30, durationSec: 180 },
      { service: library, counter: l1, tokenNumber: 'L101', minAgo: 90, durationSec: 200 },
      { service: library, counter: l1, tokenNumber: 'L102', minAgo: 50, durationSec: 170 },
      { service: accounts, counter: a1, tokenNumber: 'F101', minAgo: 80, durationSec: 360 },
      { service: examCell, counter: e1, tokenNumber: 'E101', minAgo: 70, durationSec: 240 }
    ];

    for (const h of mockHistorical) {
      const created = new Date(now - h.minAgo * 60 * 1000);
      const called = new Date(created.getTime() + 60 * 1000);
      const completed = new Date(called.getTime() + h.durationSec * 1000);

      const t = await Token.create({
        tokenNumber: h.tokenNumber,
        userId: student2._id,
        serviceId: h.service._id,
        counterId: h.counter._id,
        status: 'completed',
        priority: 'normal',
        calledAt: called,
        completedAt: completed,
        serviceTimeSeconds: h.durationSec,
        estimatedWaitMinutes: Math.round(h.durationSec / 60),
        createdAt: created
      });

      await Feedback.create({
        userId: student2._id,
        tokenId: t._id,
        serviceId: h.service._id,
        rating: 5,
        comment: 'Very fast and smooth service!'
      });
    }

    console.log('✅ Rich data seeded successfully for all campus services and counters!');
    process.exit();
  } catch (error) {
    console.error('Seeding error:', error);
    process.exit(1);
  }
};

importData();
