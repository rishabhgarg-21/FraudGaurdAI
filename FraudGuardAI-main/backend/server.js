const express = require('express');
const fs = require('fs');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');
const { MongoMemoryServer } = require('mongodb-memory-server');

// Load env vars
dotenv.config();

// Import routes
const authRoutes = require('./routes/auth');
const transactionRoutes = require('./routes/transactions');
const expenseRoutes = require('./routes/expenses');
const dashboardRoutes = require('./routes/dashboard');

const app = express();
let memoryServer;

// Body parser
app.use(express.json());

// Enable CORS
app.use(cors());

// Simple request logger to help debug frontend connectivity
app.use((req, res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl} from ${req.ip}`);
    next();
});

async function connectDatabase() {
    const mongoUri = process.env.MONGODB_URI;
    const localDbPath = process.env.MEMORY_DB_PATH || path.join(__dirname, '.mongodb-data');

    try {
        if (mongoUri) {
            await mongoose.connect(mongoUri, {
                useNewUrlParser: true,
                useUnifiedTopology: true
            });
            console.log('MongoDB connected successfully');
            return;
        }

        // Persist in-memory Mongo data to a local folder so users survive backend restarts.
        if (!fs.existsSync(localDbPath)) {
            fs.mkdirSync(localDbPath, { recursive: true });
        }

        memoryServer = await MongoMemoryServer.create({
            instance: {
                dbPath: localDbPath
            }
        });
        await mongoose.connect(memoryServer.getUri(), {
            useNewUrlParser: true,
            useUnifiedTopology: true
        });
        console.log(`In-memory MongoDB started successfully (dbPath: ${localDbPath})`);
    } catch (error) {
        console.error('MongoDB connection error:', error);
        process.exit(1);
    }
}

// Mount routes
app.use('/api/auth', authRoutes);
app.use('/api/transactions', transactionRoutes);
app.use('/api/expenses', expenseRoutes);
app.use('/api/dashboard', dashboardRoutes);

// Basic health-check for frontend availability
app.get('/api', (req, res) => {
    res.json({ success: true, message: 'API running' });
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(err.status || 500).json({
        success: false,
        message: err.message || 'Internal server error'
    });
});

// Handle 404
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: 'Route not found'
    });
});

const PORT = process.env.PORT || 5000;

async function startServer() {
    await connectDatabase();

    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
    });
}

startServer();