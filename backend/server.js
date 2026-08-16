import express from 'express';
import dns from 'dns';
dns.setServers(['8.8.8.8', '1.1.1.1']);
import mongoose from 'mongoose';
import cors from 'cors';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { User, Company, Quote, Product } from './models.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, '.env') });

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// MongoDB connection
const mongoURI = process.env.MONGODB_URI;
mongoose.connect(mongoURI)
  .then(() => console.log('Successfully connected to MongoDB Atlas!'))
  .catch(err => {
    console.error('MongoDB Atlas connection error:');
    console.error(err);
    console.log('Ensure you have configured MONGODB_URI correctly in backend/.env');
  });

// ================= AUTH ENDPOINTS =================

// Register
app.post('/api/auth/register', async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).json({ error: 'Username and password are required.' });
    }

    const normalizedUsername = username.trim().toLowerCase();
    const existingUser = await User.findOne({ username: normalizedUsername });
    if (existingUser) {
      return res.status(400).json({ error: 'Username is already taken.' });
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    const newUser = new User({
      username: normalizedUsername,
      password: passwordHash
    });

    await newUser.save();
    res.status(201).json({ message: 'User registered successfully!' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error during registration.' });
  }
});

// Login
app.post('/api/auth/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).json({ error: 'Username and password are required.' });
    }

    const normalizedUsername = username.trim().toLowerCase();
    const user = await User.findOne({ username: normalizedUsername });
    if (!user) {
      return res.status(400).json({ error: 'Invalid username or password.' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ error: 'Invalid username or password.' });
    }

    res.json({
      id: user._id,
      username: user.username
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error during login.' });
  }
});


// ================= COMPANY ENDPOINTS =================

// Get all companies for a user
app.get('/api/companies', async (req, res) => {
  try {
    const { userId } = req.query;
    if (!userId) {
      return res.status(400).json({ error: 'userId is required.' });
    }
    const companies = await Company.find({ userId }).sort({ createdAt: -1 });
    res.json(companies);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error fetching companies.' });
  }
});

// Create new company
app.post('/api/companies', async (req, res) => {
  try {
    const { userId, name, contact, phone, email, address, description } = req.body;
    if (!userId || !name) {
      return res.status(400).json({ error: 'userId and name are required.' });
    }

    const newCompany = new Company({
      userId,
      name,
      contact,
      phone,
      email,
      address,
      description
    });

    await newCompany.save();
    res.status(201).json(newCompany);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error creating company.' });
  }
});

// Update company
app.put('/api/companies/:id', async (req, res) => {
  try {
    const { name, contact, phone, email, address, description } = req.body;
    const company = await Company.findById(req.params.id);
    if (!company) {
      return res.status(404).json({ error: 'Company not found.' });
    }

    company.name = name ?? company.name;
    company.contact = contact ?? company.contact;
    company.phone = phone ?? company.phone;
    company.email = email ?? company.email;
    company.address = address ?? company.address;
    company.description = description ?? company.description;

    await company.save();
    res.json(company);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error updating company.' });
  }
});

// Delete company
app.delete('/api/companies/:id', async (req, res) => {
  try {
    const company = await Company.findById(req.params.id);
    if (!company) {
      return res.status(404).json({ error: 'Company not found.' });
    }

    // Delete company and all its quotes
    await Quote.deleteMany({ companyId: req.params.id });
    await Company.findByIdAndDelete(req.params.id);

    res.json({ message: 'Company and associated quotes deleted successfully.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error deleting company.' });
  }
});


// ================= GENERAL PRODUCT ENDPOINTS =================

// Get all general products for a user
app.get('/api/products', async (req, res) => {
  try {
    const { userId } = req.query;
    if (!userId) {
      return res.status(400).json({ error: 'userId is required.' });
    }
    const products = await Product.find({ userId }).sort({ name: 1 });
    res.json(products);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error fetching general products.' });
  }
});

// Create a new general product
app.post('/api/products', async (req, res) => {
  try {
    const { userId, name, sku, category, unit, description } = req.body;
    if (!userId || !name) {
      return res.status(400).json({ error: 'userId and name are required.' });
    }

    const newProduct = new Product({
      userId,
      name,
      sku,
      category,
      unit,
      description
    });

    await newProduct.save();
    res.status(201).json(newProduct);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error creating general product.' });
  }
});

// Update a general product
app.put('/api/products/:id', async (req, res) => {
  try {
    const { name, sku, category, unit, description } = req.body;
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ error: 'Product not found.' });
    }

    product.name = name ?? product.name;
    product.sku = sku ?? product.sku;
    product.category = category ?? product.category;
    product.unit = unit ?? product.unit;
    product.description = description ?? product.description;

    await product.save();
    res.json(product);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error updating general product.' });
  }
});

// Delete a general product
app.delete('/api/products/:id', async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ error: 'Product not found.' });
    }

    await Product.findByIdAndDelete(req.params.id);
    res.json({ message: 'General product deleted successfully.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error deleting general product.' });
  }
});


// ================= PRODUCT QUOTE ENDPOINTS =================

// Get all quotes for a company
app.get('/api/quotes/:companyId', async (req, res) => {
  try {
    const { companyId } = req.params;
    const { userId } = req.query;
    if (!userId) {
      return res.status(400).json({ error: 'userId is required.' });
    }

    const quotes = await Quote.find({ companyId, userId }).sort({ createdAt: -1 });
    res.json(quotes);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error fetching quotes.' });
  }
});

// Add quote to company
app.post('/api/quotes/:companyId', async (req, res) => {
  try {
    const { companyId } = req.params;
    const { userId, name, sku, category, price, unit, description } = req.body;
    if (!userId || !name || price === undefined) {
      return res.status(400).json({ error: 'userId, name, and price are required.' });
    }

    const newQuote = new Quote({
      userId,
      companyId,
      name,
      sku,
      category,
      price,
      unit,
      description
    });

    await newQuote.save();
    res.status(201).json(newQuote);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error creating quote.' });
  }
});

// Update quote
app.put('/api/quotes/:companyId/:id', async (req, res) => {
  try {
    const { name, sku, category, price, unit, description } = req.body;
    const quote = await Quote.findById(req.params.id);
    if (!quote) {
      return res.status(404).json({ error: 'Quote not found.' });
    }

    quote.name = name ?? quote.name;
    quote.sku = sku ?? quote.sku;
    quote.category = category ?? quote.category;
    quote.price = price ?? quote.price;
    quote.unit = unit ?? quote.unit;
    quote.description = description ?? quote.description;

    await quote.save();
    res.json(quote);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error updating quote.' });
  }
});

// Delete quote
app.delete('/api/quotes/:companyId/:id', async (req, res) => {
  try {
    const quote = await Quote.findById(req.params.id);
    if (!quote) {
      return res.status(404).json({ error: 'Quote not found.' });
    }

    await Quote.findByIdAndDelete(req.params.id);
    res.json({ message: 'Quote deleted successfully.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error deleting quote.' });
  }
});

// Overall stats endpoint (for dashboard)
app.get('/api/stats', async (req, res) => {
  try {
    const { userId } = req.query;
    if (!userId) {
      return res.status(400).json({ error: 'userId is required.' });
    }

    const totalCompanies = await Company.countDocuments({ userId });
    const totalQuotesCount = await Quote.countDocuments({ userId });
    
    // Sum prices
    const quotes = await Quote.find({ userId }, 'price');
    const totalValuation = quotes.reduce((sum, q) => sum + (q.price || 0), 0);

    // Get last 4 modified companies
    const recentCompanies = await Company.find({ userId }).sort({ updatedAt: -1 }).limit(4);
    
    // Fetch quote counts for each of the recent companies
    const recentCompaniesWithCounts = await Promise.all(recentCompanies.map(async (c) => {
      const count = await Quote.countDocuments({ companyId: c._id });
      return {
        id: c._id,
        name: c.name,
        description: c.description,
        contact: c.contact,
        quotesCount: count
      };
    }));

    res.json({
      totalCompanies,
      totalQuotesCount,
      totalValuation,
      recentCompanies: recentCompaniesWithCounts
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error fetching statistics.' });
  }
});

if (process.env.NODE_ENV !== 'production' || !process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`Server listening on port ${PORT}`);
  });
}

export default app;
