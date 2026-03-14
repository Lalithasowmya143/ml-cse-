// server.js
require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const path = require("path");

const app = express();

// Render dynamic port
const PORT = process.env.PORT || 3001;

// Import user model
const User = require("./models/User");

// Middleware
app.use(cors());
app.use(express.json());

// Serve frontend files
app.use(express.static(__dirname));


// -----------------------------
// MongoDB Connection
// -----------------------------
mongoose.connect(process.env.MONGO_URI)
.then(() => {
    console.log("MongoDB connected");
})
.catch(err => {
    console.log("MongoDB error:", err.message);
});


// -----------------------------
// Signup API
// -----------------------------
app.post("/api/signup", async (req,res)=>{

    const { name,email,password } = req.body;

    try{

        const existingUser = await User.findOne({ email });

        if(existingUser){
            return res.json({
                success:false,
                message:"User already exists"
            });
        }

        const user = new User({
            name,
            email,
            password
        });

        await user.save();

        res.json({
            success:true,
            message:"Account created successfully"
        });

    }catch(error){

        res.json({
            success:false,
            error:error.message
        });

    }

});


// -----------------------------
// Signin API
// -----------------------------
app.post("/api/signin", async (req,res)=>{

    const { email,password } = req.body;

    try{

        const user = await User.findOne({ email,password });

        if(!user){
            return res.json({
                success:false,
                message:"Invalid credentials"
            });
        }

        res.json({
            success:true,
            user:{
                name:user.name,
                email:user.email
            }
        });

    }catch(error){

        res.json({
            success:false,
            error:error.message
        });

    }

});


// -----------------------------
// Message Routes
// -----------------------------
const messageRoutes = require("./routes/messages");

app.use("/api", messageRoutes);


// -----------------------------
// Homepage Route
// -----------------------------
app.get("/", (req,res)=>{
    res.sendFile(path.join(__dirname,"home.html"));
});


// -----------------------------
// Start Server
// -----------------------------
app.listen(PORT,()=>{
    console.log(`Server running on port ${PORT}`);
});