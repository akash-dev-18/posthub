import { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { LogOut, User, ShieldCheck, Home, PlusSquare } from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="bg-gray-900 text-white p-4 shadow-lg">
      <div className="container mx-auto flex justify-between items-center">
        
        {/* Logo */}
        <Link to="/" className="text-xl font-bold flex items-center gap-2">
          <ShieldCheck className="text-green-500" /> SecureApp
        </Link>
        
        <div className="flex gap-6 items-center">
          {user ? (
            <>
              {/* Common Links for Everyone */}
              <Link to="/" className="flex items-center gap-1 hover:text-green-400">
                <Home size={18} /> Feed
              </Link>
              
              <Link to="/create-post" className="flex items-center gap-1 hover:text-green-400">
                <PlusSquare size={18} /> Create
              </Link>
              
              {/* PROFILE LINK (Jo gayab tha) */}
              <Link to="/profile" className="flex items-center gap-1 hover:text-green-400">
                <User size={18} /> Profile
              </Link>

              {/* ADMIN LINK (Sirf Admin ke liye) */}
              {/* Hum check kar rahe hain ki role 'admin' hai ya nahi */}
              {user && (user.role_name === 'admin' || user.role === 'admin') && (
    <Link to="/admin" className="flex items-center gap-1 hover:text-yellow-400 font-bold border border-yellow-500 px-2 rounded">
        <ShieldCheck size={18} /> Admin Panel
    </Link>
)}

              {/* LOGOUT BUTTON */}
              <button 
                onClick={handleLogout} 
                className="flex items-center gap-1 bg-red-600 px-3 py-1 rounded hover:bg-red-700 ml-4"
              >
                <LogOut size={16} /> Logout
              </button>
            </>
          ) : (
            // Not Logged In
            <div className="space-x-4">
              <Link to="/login" className="hover:text-green-400">Login</Link>
              <Link to="/register" className="bg-green-600 px-4 py-2 rounded hover:bg-green-700">Register</Link>
            </div>
          )}
        </div>
      </div>
      

    </nav>
  );
};

export default Navbar;