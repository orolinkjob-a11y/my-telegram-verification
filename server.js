const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs'); // Node's built-in tool to handle real computer files
const app = express();

app.use(express.json());
app.use(express.static('.'));
app.use('/uploads', express.static('uploads'));

// Setup where to store incoming screenshots
const storage = multer.diskStorage({
    destination: './uploads/',
    filename: (req, file, cb) => {
        cb(null, Date.now() + path.extname(file.originalname));
    }
});
const upload = multer({ storage: storage });

const DB_FILE = './database.json';

// Helper function: Read data from the permanent file
function readDatabase() {
    if (!fs.existsSync(DB_FILE)) {
        return []; // If file doesn't exist yet, return an empty array
    }
    const rawData = fs.readFileSync(DB_FILE);
    return JSON.parse(rawData);
}

// Helper function: Write data to the permanent file
function writeDatabase(data) {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
}

// 1. PUBLIC DOOR: Users submit their details here
app.post('/api/submit', upload.single('receipt'), (req, res) => {
    const currentSubmissions = readDatabase(); // Load existing database records

    const newSubmission = {
        name: req.body.name,
        telegram: req.body.telegram,
        receiptUrl: req.file ? `/uploads/${req.file.filename}` : null
    };
    
    currentSubmissions.push(newSubmission); // Add new entry to array
    writeDatabase(currentSubmissions); // Save back to the hard drive file!

    res.json({ success: true, message: "🚀 Details received! Admin will verify your Telegram access shortly." });
});

// 2. SECRET DOOR: Only fetched when you visit the admin panel
app.get('/api/admin/submissions', (req, res) => {
    const currentSubmissions = readDatabase();
    res.json(currentSubmissions);
});

app.listen(3000, () => {
    console.log("🔥 Professional System Online!");
    console.log("Client Form: http://localhost:3000/index.html");
    console.log("Secret Admin: http://localhost:3000/admin.html");
});

// Tell the server to use the Cloud's port, or default to 3000 if running locally
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`🔥 Professional System Online on port ${PORT}!`);
});