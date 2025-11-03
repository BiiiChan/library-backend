require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Book = require('../models/Book');
const connectDB = require('../config/db');

// Connect to MongoDB
connectDB(process.env.MONGO_URI)
  .then(() => console.log('MongoDB connected for seeding...'))
  .catch(err => {
    console.error('Database connection error:', err);
    process.exit(1);
  });

const seedUsers = async () => {
  try {
    // Check if admin already exists
    const adminExists = await User.findOne({ email: 'admin@library.com' });
    
    if (!adminExists) {
      // Create admin user
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash('1234', salt);
      
      const admin = new User({
        name: 'Admin User',
        email: 'admin@library.com',
        password: hashedPassword,
        role: 'admin'
      });
      
      await admin.save();
      console.log('Admin user created successfully');
    } else {
      console.log('Admin user already exists');
    }

    // Check if regular user already exists
    const userExists = await User.findOne({ email: 'user@library.com' });
    
    if (!userExists) {
      // Create regular user
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash('1234', salt);
      
      const user = new User({
        name: 'Regular User',
        email: 'user@library.com',
        password: hashedPassword,
        role: 'user'
      });
      
      await user.save();
      console.log('Regular user created successfully');
    } else {
      console.log('Regular user already exists');
    }
  } catch (err) {
    console.error('Error seeding users:', err);
  }
};

const seedBooks = async () => {
  try {
    const books = [
      {
        title: 'The Great Gatsby',
        author: 'F. Scott Fitzgerald',
        isbn: '9780743273565',
        category: 'Classic',
        copiesTotal: 5,
        copiesAvailable: 5,
        description: 'A story of decadence and excess in the Jazz Age.'
      },
      {
        title: 'To Kill a Mockingbird',
        author: 'Harper Lee',
        isbn: '9780061120084',
        category: 'Fiction',
        copiesTotal: 3,
        copiesAvailable: 3,
        description: 'A powerful story of racial injustice and the loss of innocence.'
      },
      {
        title: '1984',
        author: 'George Orwell',
        isbn: '9780451524935',
        category: 'Dystopian',
        copiesTotal: 4,
        copiesAvailable: 4,
        description: 'A dystopian novel about totalitarianism and surveillance.'
      },
      {
        title: 'The Hobbit',
        author: 'J.R.R. Tolkien',
        isbn: '9780547928227',
        category: 'Fantasy',
        copiesTotal: 3,
        copiesAvailable: 3,
        description: 'A fantasy novel about the adventures of Bilbo Baggins.'
      },
      {
        title: 'Pride and Prejudice',
        author: 'Jane Austen',
        isbn: '9780141439518',
        category: 'Romance',
        copiesTotal: 4,
        copiesAvailable: 4,
        description: 'A romantic novel about the emotional development of Elizabeth Bennet.'
      }
    ];

    for (const bookData of books) {
      const bookExists = await Book.findOne({ isbn: bookData.isbn });
      
      if (!bookExists) {
        const book = new Book(bookData);
        await book.save();
        console.log(`Book added: ${book.title}`);
      } else {
        console.log(`Book already exists: ${bookData.title}`);
      }
    }
    
    console.log('Books seeded successfully');
  } catch (err) {
    console.error('Error seeding books:', err);
  }
};

const seedDatabase = async () => {
  try {
    await seedUsers();
    await seedBooks();
    console.log('Database seeding completed successfully');
    process.exit(0);
  } catch (err) {
    console.error('Error seeding database:', err);
    process.exit(1);
  }
};

seedDatabase();
