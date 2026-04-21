import { useState, useContext, useEffect } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { PenTool, Image as ImageIcon, Save } from 'lucide-react';

export default function ArticlePost() {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [categories, setCategories] = useState([]);
  const [coverImageUrl, setCoverImageUrl] = useState('');
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  useEffect(() => {
    axios.get('/api/categories')
      .then(res => setCategories(res.data))
      .catch(err => console.error(err));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post('/api/articles', {
        title,
        content,
        categoryId: parseInt(categoryId),
        coverImageUrl
      }, {
        headers: { Authorization: `Bearer ${user.token}` }
      });
      navigate('/');
    } catch (error) {
      console.error("Error posting article", error);
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await axios.post('/api/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          Authorization: `Bearer ${user.token}`
        }
      });
      setCoverImageUrl(res.data.url);
    } catch (error) {
      console.error("Error uploading file", error);
    }
  };

  return (
    <div className="max-w-4xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
      <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
        <div className="bg-dark-900 p-6 flex items-center space-x-4">
          <PenTool className="text-primary-500 w-8 h-8" />
          <h2 className="text-2xl font-serif font-bold text-white">Draft New Article</h2>
        </div>
        
        <form onSubmit={handleSubmit} className="p-8 space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
              placeholder="A captivating title..."
              required
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                required
              >
                <option value="">Select a category</option>
                {categories.map(cat => (
                  <option key={cat.id} value={cat.id}>{cat.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Cover Image</label>
              <div className="flex items-center space-x-4">
                <label className="cursor-pointer bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-3 rounded-lg flex items-center space-x-2 transition-colors">
                  <ImageIcon className="w-5 h-5" />
                  <span>Upload Image</span>
                  <input type="file" className="hidden" onChange={handleFileUpload} accept="image/*" />
                </label>
                {coverImageUrl && <span className="text-sm text-primary-600 font-medium">Image uploaded</span>}
              </div>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Content</label>
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-4 py-3 h-64 focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all resize-y"
              placeholder="Write your story here..."
              required
            ></textarea>
          </div>

          <div className="pt-4 border-t border-gray-100 flex justify-end">
            <button
              type="submit"
              className="bg-primary-600 hover:bg-primary-500 text-white font-semibold rounded-lg px-6 py-3 flex items-center space-x-2 transition-transform transform hover:scale-[1.02]"
            >
              <Save className="w-5 h-5" />
              <span>Publish Article</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
