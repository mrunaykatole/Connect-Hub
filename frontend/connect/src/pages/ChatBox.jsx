import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { io } from "socket.io-client";

const socket = io("http://localhost:5000");

const ChatBox = ({ receiver, currentUser, onClose }) => {
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState("");

    useEffect(() => {
        socket.emit("join_room", [currentUser._id, receiver._id].sort().join("-"));

        const fetchMessages = async () => {
            try {
                // Aapke naye backend route ke hisaab se
                const res = await axios.get(`http://localhost:5000/api/auth/messages/${currentUser._id}/${receiver._id}`);
                setMessages(res.data);
            } catch (err) {
                console.log(err);
            }
        };
        fetchMessages();

        socket.on("receive_message", (data) => {
            setMessages((prev) => [...prev, data]);
        });

        return () => socket.off("receive_message");
    }, [receiver._id, currentUser._id]);

    const handleSend = async (e) => {
        e.preventDefault();
        if (!newMessage.trim()) return;

        const messageData = {
            senderId: currentUser._id,
            receiverId: receiver._id,
            text: newMessage,
            matchId: [currentUser._id, receiver._id].sort().join("-")
        };

        try {
            socket.emit("send_message", messageData);
            const res = await axios.post("http://localhost:5000/api/auth/messages", messageData);
            setMessages([...messages, res.data]);
            setNewMessage("");
        } catch (err) {
            console.log(err);
        }
    };

    return (
        <div style={{
            position: 'fixed',
            bottom: '50px',
            right: '10px',
            width: '320px',
            height: '450px',
            background: 'white',
            boxShadow: '0 0 20px rgba(0,0,0,0.5)',
            borderRadius: '15px 15px 0 0',
            display: 'flex',
            flexDirection: 'column',
            zIndex: 999999, // Sabse upar
            border: '1px solid #ccc'
        }}>
            {/* Header */}
            <div style={{ background: '#fe3c72', color: 'white', padding: '12px', display: 'flex', justifyContent: 'space-between', borderRadius: '15px 15px 0 0' }}>
                <span style={{fontWeight:'bold'}}>Chat with {receiver.username}</span>
                <button onClick={onClose} style={{ background: 'none', border: 'none', color: 'white', cursor: 'pointer', fontSize: '18px' }}>✕</button>
            </div>

            {/* Messages - Scrollable Area */}
            {/* Messages Area */}
<div style={{ flex: 1, padding: '15px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '10px' }}>
    {messages.map((m, index) => {
        // Check karein ki message bhejne wala current logged-in user hai ya nahi
        const isMe = m.senderId === currentUser._id || m.sender === currentUser.username;

        return (
            <div key={index} style={{
                alignSelf: isMe ? 'flex-end' : 'flex-start', // WhatsApp style left-right
                maxWidth: '75%',
                display: 'flex',
                flexDirection: 'column',
                alignItems: isMe ? 'flex-end' : 'flex-start'
            }}>
                <div style={{
                    background: isMe ? '#fe3c72' : '#ffffff', // Mera msg Pink, saamne wala White
                    color: isMe ? 'white' : 'black',
                    padding: '8px 15px',
                    borderRadius: isMe ? '15px 15px 0 15px' : '15px 15px 15px 0',
                    boxShadow: '0 2px 5px rgba(0,0,0,0.1)',
                    fontSize: '14px',
                    wordBreak: 'break-word'
                }}>
                    {m.text}
                </div>
                <span style={{ fontSize: '10px', color: '#999', marginTop: '2px' }}>
                    {isMe ? 'You' : receiver.username}
                </span>
            </div>
        );
    })}
</div>

            {/* Input - Ye hamesha bottom par dikhega */}
            <form onSubmit={handleSend} style={{ display: 'flex', padding: '10px', background: 'white', borderTop: '1px solid #eee' }}>
                <input 
                    type="text" 
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    placeholder="Type..." 
                    style={{ flex: 1, border: '1px solid #ddd', borderRadius: '20px', padding: '8px 15px', outline: 'none' }}
                />
                <button type="submit" style={{ marginLeft: '5px', background: '#fe3c72', color: 'white', border: 'none', borderRadius: '50%', width: '35px', height: '35px', cursor: 'pointer' }}>
                    ➤
                </button>
            </form>
        </div>
    );
};

export default ChatBox;