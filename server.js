import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import connectDB from './config/db.js';
import authRoutes from './routes/authRoutes.js';
import productRoutes from './routes/productRoutes.js';
import adminRoutes from './routes/adminRoutes.js';

dotenv.config();
const app = express();

// Connect Database
connectDB().then(async () => {
    // Seed Admin
    const Admin = (await import('./models/Admin.js')).default;
    const adminExists = await Admin.findOne({ email: 'admin@example.com' });
    if (!adminExists) {
        await Admin.create({
            name: 'Main Admin',
            email: 'admin@example.com',
            password: 'password123'
        });
        console.log('Default Admin Created: admin@example.com / password123');
    }
});

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/admin', adminRoutes);

app.get('/', (req, res) => {
    res.send('IMS API is running...');
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
