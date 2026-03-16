import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import ImageUpload from '../components/ImageUpload';
import { JewelryCategory } from '../types';
import { generateTryOn } from '../services/geminiService';
import { db } from '../firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, ChevronDown, ChevronUp, Download, RefreshCw, AlertCircle, Loader2 } from 'lucide-react';

const CATEGORIES: JewelryCategory[] = ['Necklace', 'Earrings', 'Bracelet', 'Ring', 'Watch', 'Other'];

export default function HomePage() {
  const { user, profile, loading: authLoading, authError } = useAuth();
  const navigate = useNavigate();

  const [personImage, setPersonImage] = useState<string | null>(null);
  const [jewelryImage, setJewelryImage] = useState<string | null>(null);
  const [category, setCategory] = useState<JewelryCategory>('Necklace');
  const [advancedPrompt, setAdvancedPrompt] = useState('');
  const [showAdvanced, setShowAdvanced] = useState(false);
  
  const [resultImage, setResultImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async () => {
    if (authLoading) return;

    if (authError) {
      setError(authError);
      return;
    }

    if (!user) {
      setError('Guest session could not be initialized. Please ensure "Anonymous Auth" is enabled in your Firebase Console.');
      return;
    }

    if (!personImage || !jewelryImage) {
      setError('Please upload both a person photo and a jewelry photo.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // 1. Generate image
      const result = await generateTryOn(personImage, jewelryImage, category, advancedPrompt);
      setResultImage(result);

      // 2. Save to history
      await addDoc(collection(db, 'generations'), {
        uid: user.uid,
        personImage,
        jewelryImage,
        resultImage: result,
        category,
        prompt: advancedPrompt,
        createdAt: serverTimestamp(),
      });
    } catch (err: any) {
      setError(err.message || 'Failed to generate try-on.');
    } finally {
      setLoading(false);
    }
  };

  const downloadResult = () => {
    if (!resultImage) return;
    const link = document.createElement('a');
    link.href = resultImage;
    link.download = `try-on-${Date.now()}.png`;
    link.click();
  };

  const reset = () => {
    setResultImage(null);
    setError(null);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
      {authError && (
        <div className="mb-8 p-4 bg-red-50 border border-red-200 rounded-2xl flex items-start space-x-3 text-red-700 shadow-sm animate-in fade-in slide-in-from-top-4 duration-500">
          <AlertCircle className="w-6 h-6 flex-shrink-0 mt-0.5" />
          <div>
            <p className="font-bold">Configuration Required</p>
            <p className="text-sm opacity-90">{authError}</p>
          </div>
        </div>
      )}

      <div className="text-center mb-12">
        <motion.h1 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-4xl font-extrabold text-gray-900 sm:text-5xl mb-4"
        >
          Virtual Jewelry <span className="text-indigo-600">Try-On</span>
        </motion.h1>
        <p className="text-xl text-gray-500 max-w-2xl mx-auto">
          Upload your photo and a jewelry piece to see how it looks on you instantly.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        {/* Controls Section */}
        <div className="space-y-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <ImageUpload
              label="1. Person Photo"
              selectedImage={personImage}
              onImageSelect={setPersonImage}
              onClear={() => setPersonImage(null)}
            />
            <ImageUpload
              label="2. Jewelry Photo"
              selectedImage={jewelryImage}
              onImageSelect={setJewelryImage}
              onClear={() => setJewelryImage(null)}
            />
          </div>

          <div className="space-y-4">
            <label className="text-sm font-semibold text-gray-700 uppercase tracking-wider">
              3. Select Category
            </label>
            <div className="relative">
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as JewelryCategory)}
                className="w-full pl-4 pr-10 py-3 bg-white border border-gray-200 rounded-xl appearance-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all font-medium text-gray-700 shadow-sm"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
            </div>
          </div>

          {/* Advanced Options */}
          <div className="border border-gray-100 rounded-2xl overflow-hidden bg-white shadow-sm">
            <button
              onClick={() => setShowAdvanced(!showAdvanced)}
              className="w-full px-6 py-4 flex items-center justify-between hover:bg-gray-50 transition-colors"
            >
              <span className="font-semibold text-gray-700">Advanced Options</span>
              {showAdvanced ? <ChevronUp className="w-5 h-5 text-gray-400" /> : <ChevronDown className="w-5 h-5 text-gray-400" />}
            </button>
            <AnimatePresence>
              {showAdvanced && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="px-6 pb-6"
                >
                  <textarea
                    value={advancedPrompt}
                    onChange={(e) => setAdvancedPrompt(e.target.value.slice(0, 200))}
                    placeholder="Add custom details (e.g., 'make the necklace shorter', 'adjust lighting')..."
                    className="w-full p-4 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all text-sm"
                    rows={3}
                  />
                  <div className="flex justify-end mt-2">
                    <span className="text-xs text-gray-400">{advancedPrompt.length}/200 characters</span>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {error && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="p-4 bg-red-50 border border-red-100 rounded-xl flex items-center space-x-3 text-red-600"
            >
              <AlertCircle className="w-5 h-5 flex-shrink-0" />
              <p className="text-sm font-medium">{error}</p>
            </motion.div>
          )}

          <button
            onClick={handleGenerate}
            disabled={loading || authLoading || !personImage || !jewelryImage}
            className="w-full py-5 bg-indigo-600 text-white rounded-2xl font-bold text-lg hover:bg-indigo-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-3 shadow-xl shadow-indigo-100"
          >
            {loading || authLoading ? (
              <>
                <Loader2 className="w-6 h-6 animate-spin" />
                <span>{authLoading ? 'Initializing...' : 'Creating your look...'}</span>
              </>
            ) : (
              <>
                <Sparkles className="w-6 h-6" />
                <span>Try It On</span>
              </>
            )}
          </button>

        </div>

        {/* Result Section */}
        <div className="relative min-h-[500px] bg-gray-100 rounded-3xl overflow-hidden border-4 border-white shadow-2xl">
          <AnimatePresence mode="wait">
            {loading ? (
              <motion.div
                key="loading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 flex flex-col items-center justify-center bg-white/80 backdrop-blur-sm z-10"
              >
                <div className="relative">
                  <div className="w-20 h-20 border-4 border-indigo-100 border-t-indigo-600 rounded-full animate-spin" />
                  <Sparkles className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 text-indigo-600 animate-pulse" />
                </div>
                <p className="mt-6 text-indigo-900 font-bold text-xl">Creating your look...</p>
                <p className="text-indigo-500 text-sm mt-2">This usually takes 10-20 seconds</p>
              </motion.div>
            ) : resultImage ? (
              <motion.div
                key="result"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="w-full h-full flex flex-col"
              >
                <img
                  src={resultImage}
                  alt="Try-on result"
                  className="w-full h-full object-contain bg-gray-900"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex space-x-4">
                  <button
                    onClick={downloadResult}
                    className="bg-white text-gray-900 px-6 py-3 rounded-full font-bold shadow-xl hover:bg-gray-50 transition-all flex items-center space-x-2"
                  >
                    <Download className="w-5 h-5" />
                    <span>Download</span>
                  </button>
                  <button
                    onClick={reset}
                    className="bg-gray-900/80 text-white px-6 py-3 rounded-full font-bold backdrop-blur-md shadow-xl hover:bg-gray-900 transition-all flex items-center space-x-2"
                  >
                    <RefreshCw className="w-5 h-5" />
                    <span>Try Another</span>
                  </button>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="placeholder"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="w-full h-full flex flex-col items-center justify-center p-12 text-center"
              >
                <div className="w-24 h-24 bg-white rounded-3xl shadow-lg flex items-center justify-center mb-6">
                  <Sparkles className="w-12 h-12 text-indigo-200" />
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-2">Ready to see the result?</h3>
                <p className="text-gray-500 max-w-xs">
                  Upload your photos and click 'Try It On' to generate your virtual look.
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
