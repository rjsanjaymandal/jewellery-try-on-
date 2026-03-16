import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { History, Sparkles } from 'lucide-react';

export default function Navbar() {
  const { profile } = useAuth();

  return (
    <nav className="bg-white border-b border-gray-100 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          <Link to="/" className="flex items-center space-x-2">
            <Sparkles className="w-8 h-8 text-indigo-600" />
            <span className="text-xl font-bold bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent">
              Jewelry Try-On
            </span>
          </Link>

          <div className="flex items-center space-x-4">
            <Link 
              to="/history" 
              className="p-2 text-gray-500 hover:text-indigo-600 transition-colors"
              title="My Try-Ons"
            >
              <History className="w-5 h-5" />
            </Link>
          </div>

        </div>
      </div>
    </nav>
  );
}
