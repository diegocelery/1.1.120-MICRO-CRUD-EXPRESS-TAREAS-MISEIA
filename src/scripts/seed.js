require('dotenv').config();

const mongoose = require('mongoose');
const { faker } = require('@faker-js/faker');
const User = require('../models/User');
const Task = require('../models/Task');
const { TASK_PRIORITY, TASK_STATUS } = require('../config/constants');

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('✅ Connected to MongoDB');
  } catch (error) {
    console.error('❌ MongoDB connection error:', error.message);
    process.exit(1);
  }
};

const seedDatabase = async () => {
  try {
    console.log('🌱 Starting database seed...\n');

    await User.deleteMany({});
    await Task.deleteMany({});
    console.log('🗑️  Cleared existing data');

    const users = [];
    console.log('👥 Creating users...');
    for (let i = 0; i < 3; i++) {
      const user = await User.create({
        name: faker.person.fullName(),
        email: faker.internet.email(),
        password: 'password123',
      });
      users.push(user);
      console.log(`   ✓ Created user: ${user.email}`);
    }

    console.log('\n📝 Creating tasks...');
    let taskCount = 0;

    for (const user of users) {
      const tasksPerUser = faker.number.int({ min: 8, max: 15 });

      for (let i = 0; i < tasksPerUser; i++) {
        const task = await Task.create({
          userId: user._id,
          title: faker.lorem.sentence().slice(0, 50),
          description: faker.lorem.paragraph(),
          priority: faker.helpers.arrayElement(Object.values(TASK_PRIORITY)),
          status: faker.helpers.arrayElement(Object.values(TASK_STATUS)),
          dueDate: faker.date.future(),
          tags: faker.helpers.multiple(
            () => faker.commerce.department(),
            { count: faker.number.int({ min: 0, max: 3 }) }
          ),
        });
        taskCount++;
      }
      console.log(`   ✓ Created ${tasksPerUser} tasks for ${user.email}`);
    }

    console.log(`\n📊 Seed Summary:`);
    console.log(`   Users created: ${users.length}`);
    console.log(`   Tasks created: ${taskCount}`);
    console.log('\n✨ Database seed completed successfully!');

    console.log('\n🔓 Test Credentials:');
    users.forEach(user => {
      console.log(`   Email: ${user.email}`);
      console.log(`   Password: password123\n`);
    });
  } catch (error) {
    console.error('❌ Seed error:', error.message);
    process.exit(1);
  } finally {
    await mongoose.disconnect();
    console.log('\n✅ Disconnected from MongoDB');
  }
};

connectDB().then(seedDatabase);
