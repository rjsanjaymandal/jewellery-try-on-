import React, { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { db } from '../firebase';
import { collection, query, where, orderBy, onSnapshot, deleteDoc, doc } from 'firebase/firestore';
import { Generation } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { Download, Trash2, Calendar, Tag, ExternalLink, History, Sparkles } from 'lucide-react';

export default function HistoryPage() {
  const { user } = useAuth();
  const [generations, setGenerations] = useState<Generation[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedGen, setSelectedGen] = useState<Generation | null>(null);

  useEffect(() => {
    if (!user) return;

    const q = query(
      collection(db, 'generations'),
      where('uid', '==', user.uid),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const gens = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as Generation[];
      setGenerations(gens);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user]);

  const deleteGeneration = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this generation?')) {
      await deleteDoc(doc(db, 'generations', id));
      if (selectedGen?.id === id) setSelectedGen(null);
    }
  };

  const downloadImage = (url: string) => {
    const link = document.createElement('a');
    link.href = url;
    link.download = `try-on-${Date.now()}.png`;
    link.click();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[calc(100vh-4rem)]">
        <div className="w-12 h-12 border-4 border-indigo-100 border-t-indigo-600 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-12 sm:px-6 lg:px-8">
      <div className="flex items-center justify-between mb-12">
        <div>
          <h1 className="text-4xl font-extrabold text-gray-900 flex items-center space-x-3">
            <History className="w-10 h-10 text-indigo-600" />
            <span>My Try-Ons</span>
          </h1>
          <p className="text-gray-500 mt-2">Browse your history of virtual jewelry try-ons.</p>
        </div>
        <div className="bg-indigo-50 px-4 py-2 rounded-full border border-indigo-100 text-indigo-700 font-bold">
          {generations.length} Generations
        </div>
      </div>

      {generations.length === 0 ? (
        <div className="text-center py-24 bg-white rounded-3xl border border-dashed border-gray-200">
          <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-6">
            <Sparkles className="w-10 h-10 text-gray-300" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">No history yet</h2>
          <p className="text-gray-500 mb-8">Start your first virtual try-on to see it here!</p>
          <button
            onClick={() => window.location.href = '/'}
            className="bg-indigo-600 text-white px-8 py-3 rounded-xl font-bold hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100"
          >
            Try It Now
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
          {generations.map((gen) => (
            <motion.div
              key={gen.id}
              layoutId={gen.id}
              onClick={() => setSelectedGen(gen)}
              className="group relative bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all cursor-pointer border border-gray-100"
            >
              <div className="aspect-[3/4] overflow-hidden">
                <img
                  src={gen.resultImage}
                  alt={gen.category}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  referrerPolicy="no-referrer"
                />
              </div>
              <div className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center space-x-2 text-indigo-600">
                    <Tag className="w-4 h-4" />
                    <span className="text-sm font-bold">{gen.category}</span>
                  </div>
                  <span className="text-xs text-gray-400">
                    {new Date(gen.createdAt).toLocaleDateString()}
                  </span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Modal for Full Size View */}
      <AnimatePresence>
        {selectedGen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/90 backdrop-blur-sm"
            onClick={() => setSelectedGen(null)}
          >
            <motion.div
              layoutId={selectedGen.id}
              className="bg-white rounded-3xl overflow-hidden max-w-4xl w-full max-h-[90vh] flex flex-col md:flex-row shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex-1 bg-gray-900 flex items-center justify-center overflow-hidden">
                <img
                  src={selectedGen.resultImage}
                  alt={selectedGen.category}
                  className="max-w-full max-h-full object-contain"
                  referrerPolicy="no-referrer"
                />
              </div>
              <div className="w-full md:w-80 p-8 flex flex-col justify-between bg-white">
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-2xl font-bold text-gray-900">{selectedGen.category}</h2>
                    <button
                      onClick={() => deleteGeneration(selectedGen.id)}
                      className="p-2 text-gray-400 hover:text-red-600 transition-colors"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>

                  <div className="space-y-6">
                    <div className="flex items-center space-x-3 text-gray-600">
                      <Calendar className="w-5 h-5" />
                      <span className="text-sm font-medium">
                        {new Date(selectedGen.createdAt).toLocaleString()}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Person</p>
                        <img src={selectedGen.personImage} className="w-full aspect-square object-cover rounded-lg border border-gray-100" referrerPolicy="no-referrer" />
                      </div>
                      <div className="space-y-2">
                        <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Jewelry</p>
                        <img src={selectedGen.jewelryImage} className="w-full aspect-square object-cover rounded-lg border border-gray-100" referrerPolicy="no-referrer" />
                      </div>
                    </div>

                    {selectedGen.prompt && (
                      <div className="space-y-2">
                        <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Prompt</p>
                        <p className="text-sm text-gray-600 italic">"{selectedGen.prompt}"</p>
                      </div>
                    )}
                  </div>
                </div>

                <div className="mt-8 pt-8 border-t border-gray-100">
                  <button
                    onClick={() => downloadImage(selectedGen.resultImage)}
                    className="w-full bg-indigo-600 text-white py-4 rounded-xl font-bold hover:bg-indigo-700 transition-all flex items-center justify-center space-x-2 shadow-lg shadow-indigo-100"
                  >
                    <Download className="w-5 h-5" />
                    <span>Download Result</span>
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
