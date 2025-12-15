import { useState } from 'react';
import api from '../api';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { UserPlus, KeyRound } from 'lucide-react';

const Register = () => {
  // Step 1 = Register Form, Step 2 = OTP Form
  const [step, setStep] = useState(1);
  
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [otp, setOtp] = useState(''); 
  
  const navigate = useNavigate();

  // STEP 1: Register API Call
  const handleRegister = async (e) => {
    e.preventDefault();
    try {
      await api.post('/users/', { name, email, password });
      toast.success("OTP Sent to Email!");
      setStep(2); // Screen change karo -> OTP Box dikhao
    } catch (err) {
      toast.error(err.response?.data?.detail || "Registration Failed");
    }
  };

  // STEP 2: Verify API Call
  const handleVerify = async (e) => {
    e.preventDefault();
    try {
      // Backend ko Email aur OTP bhejo
      await api.post(`/users/verify?email=${email}&otp=${otp}`);
      toast.success("Account Verified! Login Now.");
      navigate('/login'); // Login page pe bhej do
    } catch (err) {
      toast.error(err.response?.data?.detail || "Invalid OTP");
    }
  };

  return (
    <div className="flex justify-center items-center h-screen bg-gray-100">
      <div className="bg-white p-8 rounded shadow-md w-96">
        
        {step === 1 ? (
          // --- SCREEN 1: REGISTER FORM ---
          <form onSubmit={handleRegister}>
            <h2 className="text-2xl font-bold mb-6 text-center flex justify-center items-center gap-2">
               <UserPlus /> Register
            </h2>
            
            <input className="w-full p-2 mb-4 border rounded" type="text" placeholder="Name" value={name} onChange={e=>setName(e.target.value)} required />
            <input className="w-full p-2 mb-4 border rounded" type="email" placeholder="Email (Real one)" value={email} onChange={e=>setEmail(e.target.value)} required />
            <input className="w-full p-2 mb-4 border rounded" type="password" placeholder="Password" value={password} onChange={e=>setPassword(e.target.value)} required />
            
            <button className="w-full bg-blue-600 text-white py-2 rounded font-bold hover:bg-blue-700">
                Get OTP
            </button>
          </form>
        ) : (
          // --- SCREEN 2: OTP FORM ---
          <form onSubmit={handleVerify}>
             <h2 className="text-2xl font-bold mb-6 text-center flex justify-center items-center gap-2 text-green-600">
               <KeyRound /> Verify OTP
            </h2>
            <p className="text-sm text-center text-gray-500 mb-4">Code sent to: <br/><b>{email}</b></p>
            
            <input 
                className="w-full p-3 mb-6 border-2 border-green-500 rounded text-center text-xl tracking-widest font-mono" 
                type="text" 
                placeholder="XXXX" 
                maxLength="4"
                value={otp} 
                onChange={e=>setOtp(e.target.value)} 
                required 
            />
            
            <button className="w-full bg-green-600 text-white py-2 rounded font-bold hover:bg-green-700">
                Verify & Login
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default Register;