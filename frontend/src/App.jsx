import { Routes, Route, Navigate, Link } from 'react-router-dom';
import { useContext } from 'react';
import { AuthContext } from './context/AuthContext';

import Home from './pages/Home';
import Login from './pages/Login';
import ArticlePost from './pages/ArticlePost';
import AdminDashboard from './pages/AdminDashboard';
import ArticleDetail from './pages/ArticleDetail';

const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, loading } = useContext(AuthContext);
  if (loading) return <div>Loading...</div>;
  if (!user) return <Navigate to="/login" />;

  if (allowedRoles) {
    const hasRole = user.roles.some(role => allowedRoles.includes(role));
    if (!hasRole) return <Navigate to="/" />;
  }

  return children;
};

function App() {
  const { user, logout } = useContext(AuthContext);

  return (
    <div className="min-h-screen flex flex-col">
      {/* Navbar Placeholder */}
      <nav className="bg-dark-900 text-white p-4 flex justify-between items-center shadow-lg">
        <Link to="/" className="text-2xl font-serif font-bold tracking-wider">MAGAZINE</Link>
        <div className="space-x-4">
          <Link to="/" className="hover:text-primary-400 transition">Home</Link>
          {user ? (
            <>
              {(user.roles.includes('ROLE_ADMIN') || user.roles.includes('ROLE_AUTHOR')) && (
                <Link to="/admin" className="hover:text-primary-400 transition">Dashboard</Link>
              )}
              <button onClick={logout} className="hover:text-red-400 transition cursor-pointer">Logout</button>
            </>
          ) : (
            <Link to="/login" className="hover:text-primary-400 transition">Login</Link>
          )}
        </div>
      </nav>

      <main className="flex-grow">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/article/:id" element={<ArticleDetail />} />
          <Route path="/login" element={<Login />} />

          <Route path="/post-article" element={
            <ProtectedRoute allowedRoles={['ROLE_AUTHOR', 'ROLE_ADMIN']}>
              <ArticlePost />
            </ProtectedRoute>
          } />

          <Route path="/admin" element={
            <ProtectedRoute allowedRoles={['ROLE_ADMIN', 'ROLE_AUTHOR']}>
              <AdminDashboard />
            </ProtectedRoute>
          } />
        </Routes>
      </main>

      <footer className="bg-dark-900 text-gray-400 text-center p-4">
        &copy; 2026 Digital Magazine Platform
      </footer>
    </div>
  )
}

export default App;
