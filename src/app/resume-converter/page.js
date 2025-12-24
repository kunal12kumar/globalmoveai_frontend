'use client';

import { useState, useEffect } from 'react';
import FileUpload from '@/components/FileUpload';
import OutputCard from '@/components/OutputCard';
import LoadingSpinner from '@/components/LoadingSpinner';
import ProtectedRoute from '@/components/ProtectedRoute';
import { resumeAPI } from '@/lib/api';

function ResumeConverterContent() {
  const [file, setFile] = useState(null);
  const [targetCountry, setTargetCountry] = useState('');
  const [instructions, setInstructions] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [countries, setCountries] = useState([]);

  useEffect(() => {
    loadCountries();
  }, []);

  const loadCountries = async () => {
    try {
      const response = await resumeAPI.getSupportedCountries();
      setCountries(response.countries || []);
    } catch (err) {
      console.error('Error loading countries:', err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!file) {
      setError('Please upload a resume');
      return;
    }

    if (!targetCountry) {
      setError('Please select a target country');
      return;
    }

    setLoading(true);
    setError('');
    setResult(null);

    try {
      const formData = new FormData();
      formData.append('resume_file', file);
      formData.append('target_country', targetCountry);
      if (instructions) {
        formData.append('additional_instructions', instructions);
      }

      const response = await resumeAPI.convertResume(formData);
      setResult(response);
    } catch (err) {
      setError(err.response?.data?.detail || 'Error converting resume');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          📝 Resume Converter for Global Markets
        </h1>
        <p className="text-gray-600">
          Convert your resume to match the format and expectations of any country
        </p>
      </div>

      <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
        <form onSubmit={handleSubmit} className="space-y-6">
          <FileUpload
            onFileSelect={setFile}
            accept=".pdf,.doc,.docx,.txt"
            label="Upload Resume"
          />

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Target Country
            </label>
            <select
              value={targetCountry}
              onChange={(e) => setTargetCountry(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            >
              <option value="">Select a country...</option>
              {countries.map((country) => (
                <option key={country} value={country}>
                  {country}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Additional Instructions (Optional)
            </label>
            <textarea
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
              rows={3}
              placeholder="Any specific requirements or preferences..."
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
            disabled={loading || !file || !targetCountry}
            className="w-full py-3 bg-primary-600 text-white rounded-md hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed font-medium transition-colors"
          >
            {loading ? 'Converting...' : 'Convert Resume'}
          </button>
        </form>
      </div>

      {loading && (
        <div className="flex justify-center py-12">
          <LoadingSpinner size="lg" text="Converting resume with AI..." />
        </div>
      )}

      {result && (
        <div className="space-y-6">
          {/* Guidelines */}
          {result.guidelines && (
            <div className="bg-blue-50 rounded-lg shadow-md p-6">
              <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
                <span>📋</span>
                {result.target_country} Resume Guidelines
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="font-medium text-gray-700">Typical Length:</span>
                  <p className="text-gray-600">{result.guidelines.typical_length}</p>
                </div>
                <div>
                  <span className="font-medium text-gray-700">Photo Required:</span>
                  <p className="text-gray-600">
                    {result.guidelines.photo ? 'Yes' : 'No'}
                  </p>
                </div>
                <div>
                  <span className="font-medium text-gray-700">Date Format:</span>
                  <p className="text-gray-600">{result.guidelines.date_format}</p>
                </div>
                <div>
                  <span className="font-medium text-gray-700">Focus:</span>
                  <p className="text-gray-600">{result.guidelines.focus}</p>
                </div>
              </div>
            </div>
          )}

          {/* Converted Resume */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-lg font-semibold mb-4">Converted Resume</h3>
            <div className="bg-gray-50 p-6 rounded-lg">
              <pre className="whitespace-pre-wrap text-sm text-gray-800 font-mono">
                {result.converted_text}
              </pre>
            </div>
          </div>

          {/* Recommendations */}
          {result.recommendations && result.recommendations.length > 0 && (
            <OutputCard
              title="💡 Recommendations"
              data={result.recommendations}
              type="list"
            />
          )}

          {/* Summary */}
          {result.summary && (
            <div className="bg-green-50 border border-green-200 rounded-lg p-6">
              <h3 className="font-semibold text-green-900 mb-2">Summary of Changes</h3>
              <p className="text-green-800">{result.summary}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function ResumeConverter() {
  return (
    <ProtectedRoute>
      <ResumeConverterContent />
    </ProtectedRoute>
  );
}

