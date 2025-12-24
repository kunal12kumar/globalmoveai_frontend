'use client';

import { useState, useEffect } from 'react';
import { translateAPI } from '@/lib/api';
import LoadingSpinner from '@/components/LoadingSpinner';
import OutputCard from '@/components/OutputCard';
import ProtectedRoute from '@/components/ProtectedRoute';

function TranslatorContent() {
  const [text, setText] = useState('');
  const [sourceLanguage, setSourceLanguage] = useState('en');
  const [targetLanguage, setTargetLanguage] = useState('es');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);
  const [languages, setLanguages] = useState([]);
  const [voiceMode, setVoiceMode] = useState(false);

  useEffect(() => {
    loadLanguages();
  }, []);

  const loadLanguages = async () => {
    try {
      const response = await translateAPI.getSupportedLanguages();
      if (response.languages) {
        setLanguages(response.languages);
      }
    } catch (err) {
      console.error('Error loading languages:', err);
    }
  };

  const handleTranslate = async (e) => {
    e.preventDefault();
    if (!text.trim()) {
      setError('Please enter text to translate');
      return;
    }

    setError('');
    setLoading(true);
    setResult(null);

    try {
      let response;
      if (voiceMode) {
        response = await translateAPI.translateVoice(text, sourceLanguage, targetLanguage);
      } else {
        response = await translateAPI.translateText(text, sourceLanguage, targetLanguage);
      }
      
      setResult(response);
    } catch (err) {
      setError(err.response?.data?.detail || 'Translation failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const swapLanguages = () => {
    const temp = sourceLanguage;
    setSourceLanguage(targetLanguage);
    setTargetLanguage(temp);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">
          🗣️ Voice Translator
        </h1>
        <p className="text-lg text-gray-600">
          Translate text between multiple languages with AI-powered translation
        </p>
      </div>

      <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
        <form onSubmit={handleTranslate} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Text to Translate
            </label>
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Enter text to translate..."
              rows={6}
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              required
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Source Language
              </label>
              <select
                value={sourceLanguage}
                onChange={(e) => setSourceLanguage(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              >
                {languages.map((lang) => (
                  <option key={lang.code} value={lang.code}>
                    {lang.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-end">
              <button
                type="button"
                onClick={swapLanguages}
                className="w-full px-4 py-2 bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200 transition-colors"
                title="Swap languages"
              >
                ⇄ Swap
              </button>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Target Language
              </label>
              <select
                value={targetLanguage}
                onChange={(e) => setTargetLanguage(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              >
                {languages.map((lang) => (
                  <option key={lang.code} value={lang.code}>
                    {lang.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex items-center">
            <input
              type="checkbox"
              id="voiceMode"
              checked={voiceMode}
              onChange={(e) => setVoiceMode(e.target.checked)}
              className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
            />
            <label htmlFor="voiceMode" className="ml-2 block text-sm text-gray-700">
              Generate voice output (requires ElevenLabs API)
            </label>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading || !text.trim()}
            className="w-full py-3 bg-primary-600 text-white rounded-md hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed font-medium transition-colors"
          >
            {loading ? 'Translating...' : voiceMode ? 'Translate & Generate Voice' : 'Translate'}
          </button>
        </form>
      </div>

      {loading && (
        <div className="flex justify-center py-12">
          <LoadingSpinner size="lg" text="Translating with AI..." />
        </div>
      )}

      {result && (
        <div className="space-y-6">
          <OutputCard
            title="Translation Result"
            data={{
              'Original Text': result.original_text,
              'Translated Text': result.translated_text,
              'Source Language': languages.find(l => l.code === result.source_language)?.name || result.source_language,
              'Target Language': languages.find(l => l.code === result.target_language)?.name || result.target_language,
            }}
            type="key-value"
          />

          {result.audio_url && (
            <div className="bg-white rounded-lg shadow-lg p-6">
              <h3 className="text-lg font-semibold mb-4">Audio Output</h3>
              <audio controls className="w-full">
                <source src={`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'}${result.audio_url}`} type="audio/mpeg" />
                Your browser does not support the audio element.
              </audio>
            </div>
          )}

          {result.audio_error && (
            <div className="bg-yellow-50 border border-yellow-200 text-yellow-700 px-4 py-3 rounded-md">
              {result.audio_error}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function Translator() {
  return (
    <ProtectedRoute>
      <TranslatorContent />
    </ProtectedRoute>
  );
}

