import { useState } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showOtpInput, setShowOtpInput] = useState(false);
  const [generatedOtp, setGeneratedOtp] = useState("");
  const [userOtp, setUserOtp] = useState("");
  const [tempUserData, setTempUserData] = useState(null);

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post("http://localhost:5000/api/auth/login", { email, password });
      const otp = Math.floor(100000 + Math.random() * 900000).toString();
      setGeneratedOtp(otp);
      setTempUserData(res.data);
      alert(`ConnectHub Verification Code: ${otp}`);
      setShowOtpInput(true);
    } catch (err) {
      alert(err.response?.data || "Login failed!");
    }
  };

  const handleVerifyOtp = (e) => {
    e.preventDefault();
    if (userOtp === generatedOtp) {
      localStorage.setItem("user", JSON.stringify(tempUserData));
      alert("Verification Successful! Welcome to ConnectHub.");
      window.location.replace("/");
    } else {
      alert("Galat OTP hai bhai! Firse try karo.");
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', height: '100vh', background: '#f0f2f5' }}>
      <div style={{ background: 'white', padding: '40px', borderRadius: '15px', boxShadow: '0 4px 15px rgba(0,0,0,0.1)', textAlign: 'center' }}>
        {/* Logo Section */}
        <img src="/logo.png" alt="ConnectHub Logo" style={{ width: '80px', marginBottom: '10px' }} />
        <h2 style={{ color: '#fe3c72', marginBottom: '20px' }}>ConnectHub Login</h2>
        
        {!showOtpInput ? (
          <form onSubmit={handleLogin}>
            <input type="email" placeholder="Email" required onChange={e => setEmail(e.target.value)} 
              style={{ width: '100%', padding: '10px', marginBottom: '15px', borderRadius: '5px', border: '1px solid #ddd' }} /><br/>
            <input type="password" placeholder="Password" required onChange={e => setPassword(e.target.value)} 
              style={{ width: '100%', padding: '10px', marginBottom: '20px', borderRadius: '5px', border: '1px solid #ddd' }} /><br/>
            <button type="submit" style={{ width: '100%', padding: '10px', background: '#fe3c72', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold' }}>
              Send OTP
            </button>
            <p style={{ marginTop: '15px', color: '#666' }}>
              New user? <Link to="/register" style={{ color: '#fe3c72', fontWeight: 'bold' }}>Register here</Link>
            </p>
          </form>
        ) : (
          <form onSubmit={handleVerifyOtp}>
            <p style={{ color: '#555', marginBottom: '10px' }}>Enter verification code</p>
            <input type="text" placeholder="000000" maxLength="6" onChange={e => setUserOtp(e.target.value)}
              style={{ width: '100%', padding: '12px', textAlign: 'center', fontSize: '20px', letterSpacing: '5px', borderRadius: '5px', border: '2px solid #fe3c72', marginBottom: '20px' }} /><br/>
            <button type="submit" style={{ width: '100%', padding: '10px', background: '#4CAF50', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold' }}>
              Verify & Login
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default Login;