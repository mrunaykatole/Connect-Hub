import { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { Link } from 'react-router-dom';

const Register = () => {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();
    try {
      await axios.post("http://localhost:5000/api/auth/register", {
        username, email, password
      });
      alert("Registration Successful! Now Login.");
      navigate("/login");
    } catch (err) {
      alert("Something went wrong!");
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', height: '100vh', background: '#f0f2f5' }}>
      <div style={{ background: 'white', padding: '40px', borderRadius: '15px', boxShadow: '0 4px 15px rgba(0,0,0,0.1)', textAlign: 'center' }}>
        {/* Logo Section */}
        <img src="/logo.png" alt="ConnectHub Logo" style={{ width: '80px', marginBottom: '10px' }} />
        <h2 style={{ color: '#fe3c72', marginBottom: '20px' }}>Create ConnectHub Account</h2>
        
        <form onSubmit={handleRegister}>
          <input type="text" placeholder="Username" required onChange={e => setUsername(e.target.value)} 
            style={{ width: '100%', padding: '10px', marginBottom: '15px', borderRadius: '5px', border: '1px solid #ddd' }} /><br/>
          <input type="email" placeholder="Email" required onChange={e => setEmail(e.target.value)} 
            style={{ width: '100%', padding: '10px', marginBottom: '15px', borderRadius: '5px', border: '1px solid #ddd' }} /><br/>
          <input type="password" placeholder="Password" required onChange={e => setPassword(e.target.value)} 
            style={{ width: '100%', padding: '10px', marginBottom: '20px', borderRadius: '5px', border: '1px solid #ddd' }} /><br/>
          
          <button type="submit" style={{ width: '100%', padding: '10px', background: '#fe3c72', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold' }}>
            Register
          </button>
          <p style={{ marginTop: '15px', color: '#666' }}>
            Already have an account? <Link to="/login" style={{ color: '#fe3c72', fontWeight: 'bold' }}>Login here</Link>
          </p>
        </form>
      </div>
    </div>
  );
};

export default Register;