'use client';

import { useState } from 'react';
import FileUpload from '@/components/FileUpload';
import OutputCard from '@/components/OutputCard';
import LoadingSpinner from '@/components/LoadingSpinner';
import ProtectedRoute from '@/components/ProtectedRoute';
import { visaAPI } from '@/lib/api';

function VisaExtractorContent() {
  const [file, setFile] = useState(null);
  const [url, setUrl] = useState('');
  const [country, setCountry] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!file && !url) {
      setError('Please provide either a file or URL');
      return;
    }

    setLoading(true);
    setError('');
    setResult(null);

    try {
      const formData = new FormData();
      if (file) {
        formData.append('file', file);
      }
      if (url) {
        formData.append('url', url);
      }
      if (country) {
        formData.append('country', country);
      }

      const response = await visaAPI.extractVisa(formData);
      setResult(response.visa_requirements);
    } catch (err) {
      setError(err.response?.data?.detail || 'Error extracting visa requirements');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          📄 Visa Requirement Extractor
        </h1>
        <p className="text-gray-600">
          Extract visa requirements from documents or URLs using AI-powered analysis
        </p>
      </div>

      <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
        <form onSubmit={handleSubmit} className="space-y-6">
          <FileUpload
            onFileSelect={setFile}
            accept=".pdf,.png,.jpg,.jpeg"
            label="Upload Visa Document or Screenshot"
          />

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-300" />
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-2 bg-white text-gray-500">OR</span>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Enter URL
            </label>
            <input
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://example.com/visa-requirements"
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Target Country (Optional)
            </label>
            <input
              type="text"
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              placeholder="e.g., United States, Canada, United Kingdom"
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading || (!file && !url)}
            className="w-full py-3 bg-primary-600 text-white rounded-md hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed font-medium transition-colors"
          >
            {loading ? 'Extracting...' : 'Extract Visa Requirements'}
          </button>
        </form>
      </div>

      {loading && (
        <div className="flex justify-center py-12">
          <LoadingSpinner size="lg" text="Analyzing document with AI..." />
        </div>
      )}

      {result && (
        <div className="space-y-6">
          <OutputCard 
            title="Visa Requirements Summary" 
            data={result.visa_requirements || result} 
            type="key-value" 
          />
        </div>
      )}
    </div>
  );
}

export default function VisaExtractor() {
  return (
    <ProtectedRoute>
      <VisaExtractorContent />
    </ProtectedRoute>
  );
}

