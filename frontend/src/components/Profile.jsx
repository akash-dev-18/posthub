import { useEffect, useState, useContext } from 'react';
import api, { API_URL } from '../api';
import { AuthContext } from '../context/AuthContext';
import { User, Mail, Shield, Trash2, Calendar } from 'lucide-react';
import toast from 'react-hot-toast';

const Profile = () => {
  const { user } = useContext(AuthContext);
  const [profileData, setProfileData] = useState(null);
  const [myPosts, setMyPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      if (!user?.email) return;

      try {
        // 1. User ki details lao
        const userRes = await api.get(`/users/${user.email}`);
        setProfileData(userRes.data);

        // 2. Sirf 'Mere' posts lao
        const postsRes = await api.get('/posts/me');
        setMyPosts(postsRes.data);
      } catch (err) {
        console.error(err);
        toast.error("Profile load nahi ho paya");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [user]);

  const handleDelete = async (id) => {
    if (!confirm("Pakka delete karna hai?")) return;
    try {
      await api.delete(`/posts/${id}`);
      setMyPosts(myPosts.filter(post => post.id !== id));
      toast.success("Post Deleted");
    } catch (err) {
      toast.error("Delete failed");
    }
  };

  if (loading) return <div className="text-center mt-10">Loading Profile...</div>;

  return (
    <div className="max-w-4xl mx-auto py-8 px-4">
      
      {/* --- User Info Card --- */}
      {profileData && (
        <div className="bg-white p-6 rounded-xl shadow-md border border-gray-200 mb-8 flex flex-col md:flex-row items-center gap-6">
          <div className="w-24 h-24 bg-gray-200 rounded-full flex items-center justify-center text-gray-500">
            <User size={48} />
          </div>
          <div className="flex-1 text-center md:text-left space-y-2">
            <h2 className="text-3xl font-bold text-gray-800">{profileData.name}</h2>
            
            <div className="flex items-center justify-center md:justify-start gap-2 text-gray-600">
              <Mail size={18} /> {profileData.email}
            </div>
            
            <div className="flex items-center justify-center md:justify-start gap-2 text-blue-600 font-medium bg-blue-50 w-fit px-3 py-1 rounded-full mx-auto md:mx-0">
              <Shield size={16} /> Role: {profileData.role_name.toUpperCase()}
            </div>
            
            <div className="text-sm text-gray-400">
               Member since: {new Date(profileData.created_at).toLocaleDateString()}
            </div>
          </div>
        </div>
      )}

      {/* --- My Posts Section --- */}
      <h3 className="text-2xl font-bold mb-4 border-b pb-2">My Posts ({myPosts.length})</h3>
      
      <div className="grid md:grid-cols-2 gap-6">
        {myPosts.length > 0 ? (
          myPosts.map((post) => (
            <div key={post.id} className="bg-white rounded-lg shadow border overflow-hidden flex flex-col">
              {post.photo && (
                <img 
                  src={`${API_URL}/${post.photo}`} 
                  alt="Post" 
                  className="w-full h-40 object-cover"
                />
              )}
              <div className="p-4 flex-1">
                <h4 className="font-bold text-lg mb-2">{post.title}</h4>
                <p className="text-gray-600 text-sm line-clamp-3">{post.content}</p>
              </div>
              <div className="p-4 bg-gray-50 border-t flex justify-between items-center">
                <span className="text-xs text-gray-500 flex items-center gap-1">
                    <Calendar size={14}/> {new Date(post.created_at).toLocaleDateString()}
                </span>
                <button 
                  onClick={() => handleDelete(post.id)} 
                  className="text-red-500 hover:text-red-700 bg-red-100 p-2 rounded-full"
                  title="Delete Post"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            </div>
          ))
        ) : (
          <p className="text-gray-500 col-span-2 text-center py-10">You haven't posted anything yet.</p>
        )}
      </div>

    </div>
  );
};

export default Profile;