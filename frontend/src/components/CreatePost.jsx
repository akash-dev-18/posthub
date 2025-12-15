import { useState } from 'react';
import api from '../api';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Upload, FileText, Image as ImageIcon } from 'lucide-react';

const CreatePost = () => {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [file, setFile] = useState(null);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const formData = new FormData();
    formData.append('title', title);
    formData.append('content', content);
    if (file) {
      formData.append('photo', file);
    }

    try {
      await api.post('/posts/', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      toast.success("Post created successfully!");
      navigate('/');
    } catch (err) {
      toast.error("Failed to create post");
    }
  };

  return (
    <div className="max-w-lg mx-auto mt-10 p-6 bg-white rounded-xl shadow-md">
      <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
        <FileText /> Create New Post
      </h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium">Title</label>
          <input 
            type="text" 
            required
            className="w-full p-2 border rounded mt-1"
            value={title} 
            onChange={(e) => setTitle(e.target.value)} 
          />
        </div>
        <div>
          <label className="block text-sm font-medium">Content</label>
          <textarea 
            required
            className="w-full p-2 border rounded mt-1 h-32"
            value={content} 
            onChange={(e) => setContent(e.target.value)} 
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Image (Optional)</label>
          <div className="flex items-center gap-2">
            <label className="cursor-pointer bg-gray-100 px-4 py-2 rounded border hover:bg-gray-200 flex items-center gap-2">
              <ImageIcon size={18} /> Choose File
              <input type="file" className="hidden" onChange={(e) => setFile(e.target.files[0])} />
            </label>
            <span className="text-sm text-gray-500">{file ? file.name : "No file chosen"}</span>
          </div>
        </div>
        <button type="submit" className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700 flex justify-center items-center gap-2">
          <Upload size={18} /> Publish Post
        </button>
      </form>
    </div>
  );
};

export default CreatePost;