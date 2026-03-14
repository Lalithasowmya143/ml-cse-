// server.js
// Main entry point for the Cyberbullying Detection Platform backend

require('dotenv').config();
const express  = require('express');
const mongoose = require('mongoose');
const cors     = require('cors');
const path     = require('path');

const app  = express();
const PORT = process.env.PORT || 3001;

const User = require('./models/User');


// ─────────────────────────────────────────
// Middleware
// ─────────────────────────────────────────

app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PATCH'],
  allowedHeaders: ['Content-Type']
}));

app.use(express.json());
app.use(express.static(__dirname));


// ─────────────────────────────────────────
// Connect to MongoDB
// ─────────────────────────────────────────

mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log('✅ Connected to MongoDB');
  })
  .catch((err) => {
    console.error('❌ MongoDB connection error:', err.message);
    process.exit(1);
  });


// ─────────────────────────────────────────
// User Authentication (Signup / Signin)
// ─────────────────────────────────────────

// SIGN UP
app.post("/api/signup", async (req,res)=>{

  const { name, email, password } = req.body;

  try{

    const existing = await User.findOne({ email });

    if(existing){
      return res.json({ success:false, message:"Account already exists" });
    }

    const user = new User({ name, email, password });

    await user.save();

    res.json({ success:true, message:"Account created successfully" });

  }catch(err){
    res.json({ success:false, error:err.message });
  }

});


// SIGN IN
app.post("/api/signin", async (req,res)=>{

  const { email, password } = req.body;

  try{

    const user = await User.findOne({ email, password });

    if(!user){
      return res.json({ success:false, message:"Invalid email or password" });
    }

    res.json({
      success:true,
      user:{
        name:user.name,
        email:user.email
      }
    });

  }catch(err){
    res.json({ success:false, error:err.message });
  }

});


// ─────────────────────────────────────────
// Routes
// ─────────────────────────────────────────

const messageRoutes = require('./routes/messages');
app.use('/api', messageRoutes);


// Homepage route
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'home.html'));
});


// ─────────────────────────────────────────
// Start Server
// ─────────────────────────────────────────

app.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
  console.log(`📡 API ready — waiting for frontend connections`);
});