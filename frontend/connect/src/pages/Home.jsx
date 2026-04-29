import React, { useEffect, useState } from 'react';
import axios from 'axios';
import ChatBox from './ChatBox';

const Home = () => {
    const [users, setUsers] = useState([]);
    const [matches, setMatches] = useState([]);
    const [loading, setLoading] = useState(true);
    const [currentChat, setCurrentChat] = useState(null);
    const [file, setFile] = useState(null);
    
    // Bio ke liye state aur User data handle karna
    const userString = localStorage.getItem("user");
    const currentUser = userString ? JSON.parse(userString) : null;
    const [bio, setBio] = useState(currentUser?.bio || "");

    useEffect(() => {
        if (!currentUser) {
            window.location.replace("/login");
            return;
        }

        const fetchData = async () => {
            try {
                const resUsers = await axios.get("http://localhost:5000/api/auth/users");
                setUsers(resUsers.data.filter(u => u._id !== currentUser?._id));

                const resMatches = await axios.get(`http://localhost:5000/api/auth/matches/${currentUser?._id}`);
                setMatches(resMatches.data);

                setLoading(false);
            } catch (err) {
                console.error("Data fetching error:", err);
                setLoading(false);
            }
        };
        fetchData();
    }, [currentUser?._id]);

    const handleUpload = async () => {
        if (!file) return alert("Please select a photo first!");
        
        const data = new FormData();
        data.append("file", file);

        try {
            const res = await axios.post(`http://localhost:5000/api/auth/upload/${currentUser._id}`, data);
            
            const updatedUser = { ...currentUser, profilePic: res.data.profilePic };
            localStorage.setItem("user", JSON.stringify(updatedUser));
            
            alert("Profile Picture Updated! 📸");
            window.location.reload();
        } catch (err) {
            console.log(err);
            alert("Upload failed!");
        }
    };

    const handleUpdateBio = async () => {
        try {
            const res = await axios.put(`http://localhost:5000/api/auth/update/${currentUser._id}`, {
                bio: bio
            });
            
            const updatedUser = { ...currentUser, bio: res.data.bio };
            localStorage.setItem("user", JSON.stringify(updatedUser));
            
            alert("Bio Updated! ✨");
        } catch (err) {
            console.log(err);
            alert("Update failed!");
        }
    };

    const handleLike = async (targetId) => {
        try {
            const res = await axios.put(`http://localhost:5000/api/auth/like/${targetId}`, {
                userId: currentUser?._id
            });
            if (res.data.match) {
                alert("🔥 It's a Match! Ab aap chat kar sakte hain.");
                window.location.reload();
            } else {
                alert("Liked! ❤️");
            }
            setUsers(users.filter(u => u._id !== targetId));
        } catch (err) {
            console.log(err);
        }
    };

    const handleLogout = () => {
        localStorage.removeItem("user");
        window.location.replace("/login");
    };

    if (!currentUser) return null;

    return (
        <div style={{ minHeight: '100vh', background: '#f8f9fa' }}>
            {/* Navbar Section with Logo */}
            <nav style={{ padding: '10px 50px', background: 'white', display: 'flex', justifyContent: 'space-between', alignItems: 'center', boxShadow: '0 2px 10px rgba(0,0,0,0.1)', position: 'sticky', top: 0, zIndex: 100 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <img src="/logo.png" alt="ConnectHub Logo" style={{ width: '45px', height: '45px' }} />
                    <h1 style={{ color: '#fe3c72', margin: 0, fontWeight: 'bold', fontSize: '28px', letterSpacing: '-1px' }}>ConnectHub</h1>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                    <span style={{ fontWeight: '600', color: '#444' }}>Hi, {currentUser.username} 👋</span>
                    <button onClick={handleLogout} style={{ background: '#f1f1f1', color: '#666', border: 'none', padding: '8px 18px', borderRadius: '8px', cursor: 'pointer', fontWeight: '600', transition: '0.3s' }}>Logout</button>
                </div>
            </nav>

            {/* Profile & Bio Management Section */}
            <div style={{ padding: '30px 50px', background: 'white', margin: '30px 50px', borderRadius: '20px', boxShadow: '0 10px 30px rgba(0,0,0,0.05)', display: 'flex', flexDirection: 'column', gap: '25px' }}>
                <h2 style={{ margin: 0, color: '#333', fontSize: '22px' }}>Profile Settings</h2>
                
                <div style={{ display: 'flex', alignItems: 'center', gap: '30px', flexWrap: 'wrap' }}>
                    {/* Photo Preview */}
                    <div style={{ width: '100px', height: '100px', borderRadius: '50%', overflow: 'hidden', background: '#f0f0f0', border: '3px solid #fe3c72', boxShadow: '0 4px 10px rgba(254, 60, 114, 0.2)' }}>
                        <img 
                            src={currentUser.profilePic ? `http://localhost:5000/uploads/${currentUser.profilePic}` : "https://cdn-icons-png.flaticon.com/512/149/149071.png"} 
                            alt="me" 
                            style={{ width: '100%', height: '100%', objectFit: 'cover' }} 
                        />
                    </div>
                    
                    {/* Upload Controls */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                        <h4 style={{ margin: 0, color: '#555' }}>Change Profile Picture</h4>
                        <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                            <input type="file" onChange={(e) => setFile(e.target.files[0])} style={{ fontSize: '14px', color: '#888' }} />
                            <button onClick={handleUpload} style={{ background: '#fe3c72', color: 'white', border: 'none', padding: '10px 20px', borderRadius: '10px', cursor: 'pointer', fontWeight: 'bold', boxShadow: '0 4px 15px rgba(254, 60, 114, 0.3)' }}>Upload</button>
                        </div>
                    </div>
                </div>

                <hr style={{ border: '0', height: '1px', background: '#eee' }} />

                {/* Bio Field */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    <h4 style={{ margin: 0, color: '#555' }}>Your Bio</h4>
                    <textarea 
                        value={bio} 
                        onChange={(e) => setBio(e.target.value)}
                        placeholder="Tell the world something interesting about yourself..."
                        style={{ width: '100%', padding: '15px', borderRadius: '12px', border: '1px solid #ddd', minHeight: '80px', outline: 'none', fontFamily: 'inherit', resize: 'none', fontSize: '15px', backgroundColor: '#fafafa' }}
                    />
                    <button onClick={handleUpdateBio} style={{ alignSelf: 'flex-start', background: '#fe3c72', color: 'white', border: 'none', padding: '12px 30px', borderRadius: '10px', cursor: 'pointer', fontWeight: 'bold', boxShadow: '0 4px 15px rgba(254, 60, 114, 0.3)' }}>Save Bio</button>
                </div>
            </div>

            {/* Matches Section */}
            <div style={{ padding: '0 50px 30px' }}>
                <h3 style={{ color: '#333', marginBottom: '15px', display: 'flex', alignItems: 'center', gap: '10px' }}>Your Matches <span style={{ fontSize: '14px', background: '#fe3c72', color: 'white', padding: '2px 10px', borderRadius: '20px' }}>{matches.length}</span></h3>
                <div style={{ display: 'flex', gap: '20px', overflowX: 'auto', padding: '10px 5px' }}>
                    {matches.length > 0 ? matches.map(m => (
                        <div key={m._id} onClick={() => setCurrentChat(m)} style={{ textAlign: 'center', cursor: 'pointer', transition: '0.3s', transform: 'scale(1)' }}>
                            <div style={{ width: '75px', height: '75px', borderRadius: '50%', background: 'linear-gradient(45deg, #fe3c72, #ff7854)', border: '3px solid white', boxShadow: '0 5px 15px rgba(0,0,0,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontSize: '26px', overflow: 'hidden' }}>
                                {m.profilePic ? 
                                    <img src={`http://localhost:5000/uploads/${m.profilePic}`} alt="p" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> 
                                    : m.username[0].toUpperCase()
                                }
                            </div>
                            <p style={{ fontSize: '13px', fontWeight: '600', marginTop: '8px', color: '#444' }}>{m.username}</p>
                        </div>
                    )) : <p style={{ color: '#999', fontSize: '14px', fontStyle: 'italic' }}>No matches yet. Start liking profiles! ❤️</p>}
                </div>
            </div>

            <hr style={{ border: '0', height: '1px', background: '#ddd', margin: '0 50px' }} />

            {/* Suggestions Section */}
            <div style={{ padding: '40px 50px' }}>
                <h3 style={{ textAlign: 'center', color: '#333', marginBottom: '30px', fontSize: '24px' }}>Discover New People 🌍</h3>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '30px', justifyContent: 'center' }}>
                    {loading ? <p>Finding perfect matches for you...</p> :
                        users.length > 0 ? users.map(u => (
                            <div key={u._id} style={{ width: '280px', background: 'white', borderRadius: '25px', padding: '30px', boxShadow: '0 15px 35px rgba(0,0,0,0.05)', textAlign: 'center', border: '1px solid #f0f0f0' }}>
                                <div style={{ width: '120px', height: '120px', borderRadius: '50%', background: '#f7f7f7', margin: '0 auto 20px', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', border: '4px solid #fff', boxShadow: '0 8px 20px rgba(0,0,0,0.1)' }}>
                                    {u.profilePic ? 
                                        <img src={`http://localhost:5000/uploads/${u.profilePic}`} alt="p" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> 
                                        : <span style={{fontSize: '50px'}}>👤</span>
                                    }
                                </div>
                                <h3 style={{ margin: '0 0 10px 0', color: '#333', fontSize: '22px' }}>{u.username}</h3>
                                <p style={{ fontSize: '14px', color: '#777', minHeight: '45px', lineHeight: '1.5', padding: '0 10px' }}>{u.bio || "Looking for a meaningful connection... ✨"}</p>
                                
                                <div style={{ display: 'flex', justifyContent: 'center', gap: '20px', marginTop: '25px' }}>
                                    <button onClick={() => setUsers(users.filter(item => item._id !== u._id))} style={{ background: '#fff', border: '1px solid #ddd', color: '#888', width: '60px', height: '60px', borderRadius: '50%', fontSize: '22px', cursor: 'pointer', boxShadow: '0 5px 15px rgba(0,0,0,0.05)' }}>✖</button>
                                    <button onClick={() => handleLike(u._id)} style={{ background: '#fe3c72', border: 'none', color: 'white', width: '60px', height: '60px', borderRadius: '50%', fontSize: '22px', cursor: 'pointer', boxShadow: '0 8px 20px rgba(254, 60, 114, 0.3)' }}>❤️</button>
                                </div>
                            </div>
                        )) : <h3>Oops! No more profiles in your area. 🌍</h3>}
                </div>
            </div>

            {/* Chat Overlay */}
            {currentChat && (
                <ChatBox
                    receiver={currentChat}
                    currentUser={currentUser}
                    onClose={() => setCurrentChat(null)}
                />
            )}
        </div>
    );
};

export default Home;