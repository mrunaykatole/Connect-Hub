const router = require('express').Router();
const Message = require('../models/Message');

// 1. Message SEND karne ke liye
router.post("/", async (req, res) => {
    const newMessage = new Message(req.body);
    try {
        const savedMessage = await newMessage.save();
        res.status(200).json(savedMessage);
    } catch (err) {
        res.status(500).json(err);
    }
});

// 2. Do users ke beech ki CHAT fetch karne ke liye
router.get("/:userId/:otherId", async (req, res) => {
    try {
        const messages = await Message.find({
            $or: [
                { sender: req.params.userId, receiver: req.params.otherId },
                { sender: req.params.otherId, receiver: req.params.userId }
            ]
        }).sort({ createdAt: 1 });
        res.status(200).json(messages);
    } catch (err) {
        res.status(500).json(err);
    }
});

module.exports = router;