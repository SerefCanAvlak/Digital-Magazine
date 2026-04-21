import { useState, useContext, useEffect } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { LayoutDashboard, FolderPlus, Trash2, PenTool, UserPlus, Edit2, X, FileText, Image as ImageIcon, Save } from 'lucide-react';
import ArticlePost from './ArticlePost';

export default function AdminDashboard() {
  const { user } = useContext(AuthContext);
  const [categories, setCategories] = useState([]);
  const [users, setUsers] = useState([]);
  const [myArticles, setMyArticles] = useState([]);

  const [newCatName, setNewCatName] = useState('');
  const [newCatDesc, setNewCatDesc] = useState('');

  // Register Author State
  const [authUsername, setAuthUsername] = useState('');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [registerMsg, setRegisterMsg] = useState('');

  // Edit User State
  const [editingUser, setEditingUser] = useState(null);
  const [editUsername, setEditUsername] = useState('');
  const [editEmail, setEditEmail] = useState('');

  // Edit Article State
  const [editingArticle, setEditingArticle] = useState(null);
  const [editTitle, setEditTitle] = useState('');
  const [editContent, setEditContent] = useState('');
  const [editCategoryId, setEditCategoryId] = useState('');
  const [editCoverImageUrl, setEditCoverImageUrl] = useState('');

  const isAdmin = user?.roles?.includes('ROLE_ADMIN');

  const [activeTab, setActiveTab] = useState(isAdmin ? 'categories' : 'post');

  const fetchCategories = () => {
    axios.get('/api/categories')
      .then(res => setCategories(res.data))
      .catch(err => console.error(err));
  };

  const fetchUsers = () => {
    axios.get('/api/users', { headers: { Authorization: `Bearer ${user.token}` } })
      .then(res => setUsers(res.data))
      .catch(err => console.error(err));
  };

  const fetchMyArticles = () => {
    axios.get('/api/articles/mine', { headers: { Authorization: `Bearer ${user.token}` } })
      .then(res => setMyArticles(res.data))
      .catch(err => console.error(err));
  };

  useEffect(() => {
    if (isAdmin) {
      fetchCategories();
      fetchUsers();
    }
    fetchMyArticles();
  }, [isAdmin, user]);

  const handleAddCategory = async (e) => {
    e.preventDefault();
    try {
      await axios.post('/api/categories',
        { name: newCatName, description: newCatDesc },
        { headers: { Authorization: `Bearer ${user.token}` } }
      );
      setNewCatName('');
      setNewCatDesc('');
      fetchCategories();
    } catch (error) {
      console.error(error);
      alert("Error adding category.");
    }
  };

  const handleDeleteCategory = async (id) => {
    if (!window.confirm("Are you sure?")) return;
    try {
      await axios.delete(`/api/categories/${id}`, {
        headers: { Authorization: `Bearer ${user.token}` }
      });
      fetchCategories();
    } catch (error) {
      console.error(error);
    }
  };

  const handleRegisterAuthor = async (e) => {
    e.preventDefault();
    setRegisterMsg('');
    try {
      await axios.post('/api/auth/signup', {
        username: authUsername,
        email: authEmail,
        password: authPassword,
        role: 'author'
      });
      setRegisterMsg('Author registered successfully!');
      setAuthUsername('');
      setAuthEmail('');
      setAuthPassword('');
      fetchUsers();
    } catch (error) {
      setRegisterMsg('Error: ' + (error.response?.data?.message || 'Failed to register'));
    }
  };

  const handleDeleteUser = async (id) => {
    if (!window.confirm("Are you sure you want to delete this user and all their articles?")) return;
    try {
      await axios.delete(`/api/users/${id}`, {
        headers: { Authorization: `Bearer ${user.token}` }
      });
      fetchUsers();
    } catch (error) {
      alert(error.response?.data?.message || "Error deleting user");
    }
  };

  const startEditUser = (u) => {
    setEditingUser(u.id);
    setEditUsername(u.username);
    setEditEmail(u.email);
  };

  const handleEditUserSubmit = async (e, id) => {
    e.preventDefault();
    try {
      await axios.put(`/api/users/${id}`,
        { username: editUsername, email: editEmail },
        { headers: { Authorization: `Bearer ${user.token}` } }
      );
      setEditingUser(null);
      fetchUsers();
    } catch (error) {
      alert(error.response?.data?.message || "Error updating user");
    }
  };

  // Article Management Logic
  const startEditArticle = (art) => {
    setEditingArticle(art.id);
    setEditTitle(art.title);
    setEditContent(art.content);
    setEditCategoryId(art.category?.id || '');
    setEditCoverImageUrl(art.coverImageUrl || '');
    setActiveTab('edit_article_form');
  };

  const handleUpdateArticle = async (e) => {
    e.preventDefault();
    try {
      await axios.put(`/api/articles/${editingArticle}`, {
        title: editTitle,
        content: editContent,
        categoryId: parseInt(editCategoryId),
        coverImageUrl: editCoverImageUrl
      }, {
        headers: { Authorization: `Bearer ${user.token}` }
      });
      setEditingArticle(null);
      setActiveTab('manage_articles');
      fetchMyArticles();
    } catch (error) {
      console.error(error);
      alert("Error updating article");
    }
  };

  const handleDeleteArticle = async (id) => {
    if (!window.confirm("Are you sure you want to delete this article?")) return;
    try {
      await axios.delete(`/api/articles/${id}`, {
        headers: { Authorization: `Bearer ${user.token}` }
      });
      fetchMyArticles();
    } catch (error) {
      console.error(error);
    }
  };

  const handleEditFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const formData = new FormData();
    formData.append('file', file);
    try {
      const res = await axios.post('/api/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data', Authorization: `Bearer ${user.token}` }
      });
      setEditCoverImageUrl(res.data.url);
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <div className="max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
      <div className="flex items-center space-x-4 mb-8">
        <div className="bg-dark-900 p-3 rounded-xl">
          <LayoutDashboard className="w-8 h-8 text-white" />
        </div>
        <h1 className="text-4xl font-bold text-dark-900 tracking-tight">
          {isAdmin ? 'Admin Dashboard' : 'Author Dashboard'}
        </h1>
      </div>

      {/* TABS */}
      <div className="flex flex-wrap gap-2 border-b border-gray-200 mb-8">
        {isAdmin && (
          <>
            <button
              onClick={() => setActiveTab('categories')}
              className={`px-4 py-2 font-medium text-sm rounded-t-lg transition-colors ${activeTab === 'categories' ? 'bg-primary-50 text-primary-600 border-b-2 border-primary-500' : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'}`}
            >
              <div className="flex items-center space-x-2"><FolderPlus className="w-4 h-4" /> <span>Categories</span></div>
            </button>
            <button
              onClick={() => setActiveTab('register')}
              className={`px-4 py-2 font-medium text-sm rounded-t-lg transition-colors ${activeTab === 'register' ? 'bg-primary-50 text-primary-600 border-b-2 border-primary-500' : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'}`}
            >
              <div className="flex items-center space-x-2"><UserPlus className="w-4 h-4" /> <span>Author Management</span></div>
            </button>
          </>
        )}
        <button
          onClick={() => setActiveTab('manage_articles')}
          className={`px-4 py-2 font-medium text-sm rounded-t-lg transition-colors ${activeTab === 'manage_articles' ? 'bg-primary-50 text-primary-600 border-b-2 border-primary-500' : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'}`}
        >
          <div className="flex items-center space-x-2"><FileText className="w-4 h-4" /> <span>Articles</span></div>
        </button>
        <button
          onClick={() => setActiveTab('post')}
          className={`px-4 py-2 font-medium text-sm rounded-t-lg transition-colors ${activeTab === 'post' ? 'bg-primary-50 text-primary-600 border-b-2 border-primary-500' : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'}`}
        >
          <div className="flex items-center space-x-2"><PenTool className="w-4 h-4" /> <span>Share Article</span></div>
        </button>
      </div>

      {/* TAB CONTENT */}
      <div>
        {activeTab === 'categories' && isAdmin && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-1 space-y-6">
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                <h2 className="text-xl font-bold mb-4 flex items-center">
                  <FolderPlus className="w-5 h-5 mr-2 text-primary-500" /> Add Category
                </h2>
                <form onSubmit={handleAddCategory} className="space-y-4">
                  <input
                    type="text" placeholder="Category Name" value={newCatName}
                    onChange={(e) => setNewCatName(e.target.value)}
                    className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-primary-500" required
                  />
                  <textarea
                    placeholder="Description" value={newCatDesc}
                    onChange={(e) => setNewCatDesc(e.target.value)}
                    className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-primary-500"
                  />
                  <button className="w-full bg-dark-900 hover:bg-dark-800 text-white font-medium py-2 rounded-lg transition-colors">
                    Save Category
                  </button>
                </form>
              </div>
            </div>

            <div className="lg:col-span-2">
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-gray-50 border-b border-gray-200 text-gray-500 text-sm uppercase tracking-wider">
                      <th className="px-6 py-4 font-medium">ID</th>
                      <th className="px-6 py-4 font-medium">Name</th>
                      <th className="px-6 py-4 font-medium text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {categories.map(cat => (
                      <tr key={cat.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-6 py-4 text-gray-500">#{cat.id}</td>
                        <td className="px-6 py-4 font-medium text-dark-900">{cat.name}</td>
                        <td className="px-6 py-4 text-right">
                          <button onClick={() => handleDeleteCategory(cat.id)} className="text-red-500 hover:text-red-700 p-2 rounded-lg"><Trash2 className="w-5 h-5" /></button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'register' && isAdmin && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-1">
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                <h2 className="text-xl font-bold mb-4 flex items-center"><UserPlus className="w-5 h-5 mr-2 text-primary-500" /> Register New Author</h2>
                {registerMsg && (
                  <div className={`p-3 rounded-lg mb-4 text-sm ${registerMsg.includes('Error') ? 'bg-red-50 text-red-600 border-red-200' : 'bg-green-50 text-green-600 border-green-200'} border`}>
                    {registerMsg}
                  </div>
                )}
                <form onSubmit={handleRegisterAuthor} className="space-y-4">
                  <input type="text" placeholder="Username" value={authUsername} onChange={(e) => setAuthUsername(e.target.value)} className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-primary-500" required />
                  <input type="email" placeholder="Email" value={authEmail} onChange={(e) => setAuthEmail(e.target.value)} className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-primary-500" required />
                  <input type="password" placeholder="Password" value={authPassword} onChange={(e) => setAuthPassword(e.target.value)} className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-primary-500" required minLength="6" />
                  <button className="w-full bg-dark-900 hover:bg-dark-800 text-white font-medium py-2 rounded-lg transition-colors">Register Author</button>
                </form>
              </div>
            </div>
            <div className="lg:col-span-2">
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-gray-50 border-b border-gray-200 text-gray-500 text-sm uppercase tracking-wider">
                      <th className="px-6 py-4 font-medium">Role</th>
                      <th className="px-6 py-4 font-medium">Username</th>
                      <th className="px-6 py-4 font-medium">Email</th>
                      <th className="px-6 py-4 font-medium text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {users.map(u => (
                      <tr key={u.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-6 py-4"><span className="px-2 py-0.5 rounded-full text-xs font-medium bg-primary-100 text-primary-800">{u.role?.name?.replace('ROLE_', '') || 'UNKNOWN'}</span></td>
                        
                        {editingUser === u.id ? (
                          <td colSpan="2" className="px-6 py-4">
                            <form onSubmit={(e) => handleEditUserSubmit(e, u.id)} className="flex items-center space-x-2">
                              <input 
                                type="text" value={editUsername} onChange={e => setEditUsername(e.target.value)}
                                className="border border-gray-300 rounded px-2 py-1 text-sm focus:ring-primary-500 w-1/2" required
                              />
                              <input 
                                type="email" value={editEmail} onChange={e => setEditEmail(e.target.value)}
                                className="border border-gray-300 rounded px-2 py-1 text-sm focus:ring-primary-500 w-1/2" required
                              />
                              <button type="submit" className="text-green-600 hover:bg-green-50 p-1 rounded"><Save className="w-4 h-4"/></button>
                              <button type="button" onClick={() => setEditingUser(null)} className="text-gray-500 hover:bg-gray-100 p-1 rounded"><X className="w-4 h-4"/></button>
                            </form>
                          </td>
                        ) : (
                          <>
                            <td className="px-6 py-4 font-medium text-dark-900">{u.username}</td>
                            <td className="px-6 py-4 text-gray-500">{u.email}</td>
                          </>
                        )}
                        
                        <td className="px-6 py-4 text-right space-x-2">
                          {editingUser !== u.id && (
                            <>
                              <button onClick={() => startEditUser(u)} className="text-blue-500 hover:text-blue-700 p-2"><Edit2 className="w-4 h-4" /></button>
                              <button onClick={() => handleDeleteUser(u.id)} className="text-red-500 hover:text-red-700 p-2"><Trash2 className="w-4 h-4" /></button>
                            </>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'manage_articles' && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200 text-gray-500 text-sm uppercase tracking-wider">
                  <th className="px-6 py-4 font-medium">Title</th>
                  <th className="px-6 py-4 font-medium">Category</th>
                  <th className="px-6 py-4 font-medium">Author</th>
                  <th className="px-6 py-4 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {myArticles.map(art => (
                  <tr key={art.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 font-medium text-dark-900">{art.title}</td>
                    <td className="px-6 py-4 text-gray-500">{art.category?.name || 'Uncategorized'}</td>
                    <td className="px-6 py-4 text-gray-500">{art.author?.username}</td>
                    <td className="px-6 py-4 text-right space-x-2">
                      <button onClick={() => startEditArticle(art)} className="text-blue-500 hover:text-blue-700 p-2"><Edit2 className="w-4 h-4" /></button>
                      <button onClick={() => handleDeleteArticle(art.id)} className="text-red-500 hover:text-red-700 p-2"><Trash2 className="w-4 h-4" /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'edit_article_form' && (
          <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
            <div className="bg-dark-900 p-6 flex justify-between items-center">
              <div className="flex items-center space-x-4">
                <Edit2 className="text-primary-500 w-8 h-8" />
                <h2 className="text-2xl font-serif font-bold text-white">Edit Article</h2>
              </div>
              <button onClick={() => setActiveTab('manage_articles')} className="text-white hover:text-primary-500"><X className="w-6 h-6" /></button>
            </div>
            <form onSubmit={handleUpdateArticle} className="p-8 space-y-6">
              <input type="text" value={editTitle} onChange={(e) => setEditTitle(e.target.value)} className="w-full border border-gray-300 rounded-lg px-4 py-3" placeholder="Title" required />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <select value={editCategoryId} onChange={(e) => setEditCategoryId(e.target.value)} className="w-full border border-gray-300 rounded-lg px-4 py-3" required>
                  <option value="">Select Category</option>
                  {categories.map(cat => <option key={cat.id} value={cat.id}>{cat.name}</option>)}
                </select>
                <div className="flex items-center space-x-4">
                  <label className="cursor-pointer bg-gray-100 px-4 py-3 rounded-lg flex items-center space-x-2 w-full justify-center">
                    <ImageIcon className="w-5 h-5" />
                    <span>Change Image</span>
                    <input type="file" className="hidden" onChange={handleEditFileUpload} accept="image/*" />
                  </label>
                </div>
              </div>
              <textarea value={editContent} onChange={(e) => setEditContent(e.target.value)} className="w-full border border-gray-300 rounded-lg px-4 py-3 h-64" placeholder="Content" required />
              <button type="submit" className="w-full bg-primary-600 hover:bg-primary-500 text-white font-semibold rounded-lg py-3 flex items-center justify-center space-x-2">
                <Save className="w-5 h-5" />
                <span>Update Article</span>
              </button>
            </form>
          </div>
        )}

        {activeTab === 'post' && (
          <div className="-mt-12">
            <ArticlePost />
          </div>
        )}
      </div>
    </div>
  );
}
