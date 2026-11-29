require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const { User, Item, Claim } = require('./models');

(async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    await Promise.all([User.deleteMany(), Item.deleteMany(), Claim.deleteMany()]);

    const admin = await User.create({
      name: 'Admin',
      email: 'admin@sai.edu',
      password: await bcrypt.hash('admin123', 10),
      role: 'admin'
    });

    const student = await User.create({
      name: 'Student One',
      email: 'student@sai.edu',
      password: await bcrypt.hash('student123', 10)
    });

    const d = (n) => new Date(Date.now() - n * 86400000);

    const rows = [
      ['Black wallet', 'Accessories', 'Leather wallet with ID card inside', 'AB-1 - Library', 'lost', 1],
      ['Blue water bottle', 'Other', 'Steel bottle with a sticker on it', 'AB-2 - Room 203', 'found', 2],
      ['Casio calculator', 'Electronics', 'Scientific calculator, name written on back', 'AB-1 - Room 102', 'lost', 3],
      ['Silver earphones', 'Electronics', 'Wired earphones in a small case', 'AB-1 - AI Lab', 'found', 3],
      ['Physics notebook', 'Books', 'Green cover, notes up to unit 3', 'AB-2 - Room 201', 'lost', 4],
      ['Lab coat', 'Clothing', 'White lab coat with a name tag', 'AB-2 - Chemistry Lab', 'found', 5],
      ['Grey hoodie', 'Clothing', 'Size M, college logo', 'AB-1 - Moot Court', 'lost', 6],
      ['Student ID card', 'Documents', 'ID card of a 2nd year student', 'AB-2 - Near Deans staff room', 'found', 7],
      ['Laptop charger', 'Electronics', 'HP charger with white cable', 'AB-2 - Robotics Lab', 'lost', 8],
      ['Prescription glasses', 'Accessories', 'Black frame, in a brown case', 'AB-1 - Back side of AB-1', 'found', 9],
      ['Umbrella', 'Other', 'Black foldable umbrella', 'AB-2 - Library', 'lost', 10]
    ];

    const items = await Item.insertMany(
      rows.map((r) => ({
        title: r[0],
        category: r[1],
        description: r[2],
        location: r[3],
        type: r[4],
        date: d(r[5]),
        owner: student._id
      }))
    );

    await Claim.create({
      item: items[1]._id,
      claimant: admin._id,
      message: 'This is my bottle, it has my name inside the lid.'
    });

    console.log('Seeded 11 items. Admin: admin@sai.edu / admin123  Student: student@sai.edu / student123');
    await mongoose.connection.close();
    process.exit(0);
  } catch (err) {
    console.error('Seed error:', err);
    process.exit(1);
  }
})();