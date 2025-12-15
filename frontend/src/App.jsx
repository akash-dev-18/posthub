import { Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, AuthContext } from './context/AuthContext';
import { useContext } from 'react';

// Saare Components Import kar rahe hain
import Profile from './components/Profile';
import Navbar from './components/Navbar';
import Login from './components/Login';
import Register from './components/Register';
import Feed from './components/Feed';
import CreatePost from './components/CreatePost';
import AdminPanel from './components/Admin';

// --- Security Guard (Protected Route) ---
// Ye check karega ki banda login hai ya nahi.
// Agar login nahi hai, to seedha Login page pe bhej dega.
const ProtectedRoute = ({ children }) => {
  const { user, loading } = useContext(AuthContext);
  
  if (loading) return <div className="p-4 text-center">Loading...</div>;
  
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

function App() {
  return (
    // 1. AuthProvider pure app ko wrap karega taaki login data sabko mile
    <AuthProvider>
      <div className="min-h-screen bg-gray-50 text-gray-900">
        
        {/* 2. Navbar har page pe dikhega */}
        <Navbar />
        
        {/* 3. Notifications ke liye */}
        <Toaster position="top-right" />
        
        {/* 4. Routing Logic - Yahan decide hoga kya dikhana hai */}
        <Routes>
          {/* Public Routes - Koi bhi dekh sakta hai */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/" element={<Feed />} />
          
          {/* Private Routes - Sirf Login user dekh sakta hai */}
          <Route 
            path="/create-post" 
            element={
              <ProtectedRoute>
                <CreatePost />
              </ProtectedRoute>
            } 
          />
          
          <Route 
            path="/admin" 
            element={
              <ProtectedRoute>
                <AdminPanel />
              </ProtectedRoute>
            } 
          />

          <Route 
  path="/profile" 
  element={
    <ProtectedRoute>
      <Profile />
    </ProtectedRoute>
  } 
/>

        </Routes>
      </div>
    </AuthProvider>
  );
}

export default App;