import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { User, Calendar, ArrowLeft, Tag } from 'lucide-react';

export default function ArticleDetail() {
  const { id } = useParams();
  const [article, setArticle] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get(`/api/articles/${id}`)
      .then(res => {
        setArticle(res.data);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-pulse flex flex-col items-center">
          <div className="h-12 w-12 bg-primary-200 rounded-full mb-4"></div>
          <div className="text-gray-500 font-medium">Loading article...</div>
        </div>
      </div>
    );
  }

  if (!article) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50">
        <h2 className="text-3xl font-bold text-dark-900 mb-4">Article Not Found</h2>
        <Link to="/" className="text-primary-600 hover:text-primary-500 flex items-center gap-2">
          <ArrowLeft className="w-5 h-5" /> Back to Home
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-gray-50 min-h-screen pb-20">
      {/* Hero Section */}
      <div className="relative w-full h-[50vh] bg-dark-900">
        {article.coverImageUrl ? (
          <img 
            src={article.coverImageUrl} 
            alt={article.title} 
            className="w-full h-full object-cover opacity-60"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-r from-dark-900 to-primary-900 opacity-80"></div>
        )}
        
        <div className="absolute inset-0 bg-gradient-to-t from-dark-900 via-transparent to-transparent"></div>
        
        <div className="absolute bottom-0 left-0 w-full p-8 md:p-16 max-w-5xl mx-auto">
          <div className="mb-4 inline-flex items-center space-x-2 bg-primary-600/90 backdrop-blur-sm text-white px-4 py-1.5 rounded-full text-sm font-semibold tracking-wider uppercase">
            <Tag className="w-4 h-4" />
            <span>{article.category?.name || 'Uncategorized'}</span>
          </div>
          <h1 className="text-4xl md:text-6xl font-serif font-bold text-white leading-tight mb-6 drop-shadow-lg">
            {article.title}
          </h1>
          <div className="flex flex-wrap items-center gap-6 text-gray-300 font-medium">
            <div className="flex items-center space-x-2 bg-white/10 backdrop-blur-md px-4 py-2 rounded-lg">
              <User className="w-5 h-5 text-primary-400" />
              <span>{article.author?.username}</span>
            </div>
            <div className="flex items-center space-x-2 bg-white/10 backdrop-blur-md px-4 py-2 rounded-lg">
              <Calendar className="w-5 h-5 text-primary-400" />
              <span>{new Date(article.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Content Section */}
      <div className="max-w-4xl mx-auto -mt-8 relative z-10 px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-2xl shadow-xl p-8 md:p-12 border border-gray-100">
          <Link to="/" className="inline-flex items-center text-gray-500 hover:text-primary-600 transition-colors mb-8 group">
            <ArrowLeft className="w-5 h-5 mr-2 group-hover:-translate-x-1 transition-transform" />
            Back to Articles
          </Link>
          
          <div className="prose prose-lg prose-primary max-w-none text-gray-800 leading-relaxed font-sans whitespace-pre-wrap">
            {article.content}
          </div>
        </div>
      </div>
    </div>
  );
}
