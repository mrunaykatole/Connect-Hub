const router = require('express').Router();
const User = require('../models/User');
const bcrypt = require('bcryptjs');
const multer = require("multer");
const path = require("path");

// REGISTER
router.post('/register', async (req, res) => {
    try {
        // Password encrypt karein
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(req.body.password, salt);

        // Naya user banayein
        const newUser = new User({
            username: req.body.username,
            email: req.body.email,
            password: hashedPassword,
        });

        const user = await newUser.save();
        res.status(200).json(user);
    } catch (err) {
        res.status(500).json(err);
    }
});
// LOGIN
router.post('/login', async (req, res) => {
    try {
        // 1. User ko email se find karein
        const user = await User.findOne({ email: req.body.email });
        if (!user) return res.status(401).json("Wrong credentials!");

        // 2. Password match karein
        const validated = await bcrypt.compare(req.body.password, user.password);
        if (!validated) return res.status(401).json("Wrong credentials!");

        // 3. JWT Token generate karein
        const jwt = require('jsonwebtoken');
        const token = jwt.sign(
            { id: user._id }, 
            process.env.JWT_SECRET, 
            { expiresIn: "3d" }
        );

        // 4. Password ko hide karke baaki details aur token bhejein
        const { password, ...others } = user._doc;
        res.status(200).json({ ...others, token });

    } catch (err) {
        console.log("LOGIN ERROR:", err); // Ye line check karne ke liye hai ki terminal mein kya error aa raha hai
    res.status(500).json(err);
    }
});

// UPDATE USER PROFILE
router.put("/update/:id", async (req, res) => {
  try {
    const updatedUser = await User.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true }
    );
    res.status(200).json(updatedUser);
  } catch (err) {
    res.status(500).json(err);
  }
});



// Multer Storage Setup
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads");
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname)); // Unique naam dene ke liye
  },
});

const upload = multer({ storage: storage });

// PHOTO UPLOAD ROUTE
router.post("/upload/:id", upload.single("file"), async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { profilePic: req.file.filename }, // Database mein filename save hoga
      { new: true }
    );
    res.status(200).json(user);
  } catch (err) {
    res.status(500).json(err);
  }
});

// GET ALL USERS (Matches dikhane ke liye)
router.get("/users", async (req, res) => {
  try {
    const users = await User.find();
    res.status(200).json(users);
  } catch (err) {
    res.status(500).json(err);
  }
});

// LIKE A USER
router.put("/like/:id", async (req, res) => {
  try {
    const currentUser = await User.findById(req.body.userId);
    const targetUser = await User.findById(req.params.id);

    if (!currentUser.likedUsers.includes(req.params.id)) {
      await currentUser.updateOne({ $push: { likedUsers: req.params.id } });
      
      // Match Detection
      if (targetUser.likedUsers.includes(req.body.userId)) {
        return res.status(200).json({ message: "It's a Match!", match: true });
      }
      res.status(200).json("User Liked!");
    } else {
      res.status(400).json("Already Liked!");
    }
  } catch (err) {
    res.status(500).json(err);
  }
});

// GET MY MATCHES
router.get("/matches/:userId", async (req, res) => {
  try {
    // User ko dhoondo aur uske likedUsers ki details (username, profilePic) nikal lo
    const user = await User.findById(req.params.userId).populate("likedUsers", "username profilePic likedUsers");
    
    // Sirf unhe filter karo jinhone aapko bhi like kiya hai
    const myMatches = user.likedUsers.filter((u) => 
      u.likedUsers.includes(req.params.userId)
    );
    
    res.status(200).json(myMatches);
  } catch (err) {
    res.status(500).json(err);
  }
});

const Message = require("../models/Message");

// 1. SAVE MESSAGE (Aapke Schema ke hisaab se)
router.post("/messages", async (req, res) => {
    try {
        const newMessage = new Message({
            sender: req.body.senderId, // ObjectId bhejni hogi
            receiver: req.body.receiverId, // ObjectId bhejni hogi
            text: req.body.text
        });
        const savedMessage = await newMessage.save();
        res.status(200).json(savedMessage);
    } catch (err) {
        res.status(500).json(err);
    }
});

// 2. GET MESSAGES (Sender aur Receiver dono ke beech ki chat)
router.get("/messages/:userId/:receiverId", async (req, res) => {
    try {
        const messages = await Message.find({
            $or: [
                { sender: req.params.userId, receiver: req.params.receiverId },
                { sender: req.params.receiverId, receiver: req.params.userId }
            ]
        }).sort({ createdAt: 1 });
        res.status(200).json(messages);
    } catch (err) {
        res.status(500).json(err);
    }
});
module.exports = router;
