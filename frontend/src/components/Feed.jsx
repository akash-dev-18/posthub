import { useEffect, useState, useContext } from 'react';
import api, { API_URL } from '../api';
import { Trash2, User, PlayCircle } from 'lucide-react'; // Icon update
import toast from 'react-hot-toast';
import { AuthContext } from '../context/AuthContext';

const Feed = () => {
  const [posts, setPosts] = useState([]);
  const { user } = useContext(AuthContext);

  const fetchPosts = async () => {
    try {
      const res = await api.get('/posts/');
      setPosts(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (id) => {
    if(!confirm("Pakka delete karna hai?")) return;
    try {
      await api.delete(`/posts/${id}`);
      setPosts(posts.filter(post => post.id !== id));
      toast.success("Post Deleted");
    } catch (err) {
      toast.error("Permission denied");
    }
  };

  // --- HELPER FUNCTION: Check karne ke liye ki file video hai ya photo ---
  const isVideo = (filename) => {
    if (!filename) return false;
    const ext = filename.split('.').pop().toLowerCase();
    return ['mp4', 'webm', 'ogg', 'mov'].includes(ext);
  };

  useEffect(() => {
    fetchPosts();
  }, []);

  return (
    <div className="max-w-2xl mx-auto py-8 px-4">
      <h2 className="text-2xl font-bold mb-6 text-gray-800">Latest Feed</h2>
      <div className="space-y-6">
        {posts.map((post) => (
          <div key={post.id} className="bg-white rounded-lg shadow-md overflow-hidden border border-gray-200">
            
            {/* --- MEDIA DISPLAY LOGIC --- */}
            {post.photo && (
    <div className="w-full bg-black flex justify-center items-center">
        {isVideo(post.photo) ? (
            // --- VIDEO PLAYER UPDATE ---
            <video 
                controls       // User rok sake ya awaaz khol sake
                autoPlay       // 1. Khud chalega
                muted          // 2. Awaaz band rahegi (Browser Policy)
                loop           // 3. Loop mein chalega
                playsInline    // Mobile browsers ke liye zaroori hai
                className="w-full h-96 object-contain"
            >
                <source src={`${API_URL}/${post.photo}`} type="video/mp4" />
                Your browser does not support the video tag.
            </video>
            // ---------------------------
        ) : (
            <img 
                src={`${API_URL}/${post.photo}`} 
                alt="Post" 
                className="w-full h-auto object-cover"
            />
        )}
    </div>
)}
            {/* --------------------------- */}

            <div className="p-4">
              <div className="flex justify-between items-start">
                <h3 className="text-xl font-semibold">{post.title}</h3>
                
                {user && user.email === post.owner?.email && (
                    <button onClick={() => handleDelete(post.id)} className="text-red-500 hover:text-red-700">
                        <Trash2 size={20} />
                    </button>
                )}
              </div>
              
              <p className="text-gray-600 mt-2 whitespace-pre-wrap">{post.content}</p>
              
              <div className="mt-4 pt-3 border-t flex items-center gap-2 text-sm text-gray-500">
                <div className="flex items-center gap-1">
                    <User size={16} /> 
                    <span>Posted by:</span>
                </div>
                <span className="font-bold text-blue-600">
                    {post.owner ? post.owner.name : "Unknown"}
                </span>
                <span className="text-xs text-gray-400 ml-auto">
                    {new Date(post.created_at).toLocaleDateString()}
                </span>
              </div>
            </div>
          </div>
        ))}
        {posts.length === 0 && <p className="text-center text-gray-500">No posts yet.</p>}
      </div>
    </div>
  );
};

export default Feed;