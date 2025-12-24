'use client';

import { useState, useEffect } from 'react';
import { generalAPI } from '@/lib/api';
import LoadingSpinner from '@/components/LoadingSpinner';

export default function APITest() {
  const [healthStatus, setHealthStatus] = useState(null);
  const [apiStatus, setApiStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    testAPI();
  }, []);

  const testAPI = async () => {
    setLoading(true);
    setError('');

    try {
      const [health, api] = await Promise.all([
        generalAPI.healthCheck().catch((err) => ({ error: err.message })),
        generalAPI.apiTest().catch((err) => ({ error: err.message })),
      ]);

      setHealthStatus(health);
      setApiStatus(api);
    } catch (err) {
      setError('Failed to connect to API');
    } finally {
      setLoading(false);
    }
  };

  const endpoints = [
    { name: 'Visa Extraction', path: '/visa/extract-visa', method: 'POST' },
    { name: 'Form Autofill', path: '/forms/autofill-form', method: 'POST' },
    { name: 'Document Validator', path: '/validator/validate-document', method: 'POST' },
    { name: 'Cultural Brief', path: '/culture/cultural-brief', method: 'POST' },
    { name: 'Resume Converter', path: '/resume/convert-resume', method: 'POST' },
    { name: 'Text Translation', path: '/translate/translate-text', method: 'POST' },
    { name: 'Voice Translation', path: '/translate/translate-voice', method: 'POST' },
  ];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          🔧 API Test Dashboard
        </h1>
        <p className="text-gray-600">
          Test the backend API connection and check available endpoints
        </p>
      </div>

      {loading && (
        <div className="flex justify-center py-12">
          <LoadingSpinner size="lg" text="Testing API connection..." />
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-6 py-4 rounded-lg mb-6">
          <p className="font-medium">Connection Error</p>
          <p className="text-sm">{error}</p>
        </div>
      )}

      {!loading && (
        <div className="space-y-6">
          {/* Health Check */}
          <div className="bg-white rounded-lg shadow-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold">Backend Health Status</h2>
              <button
                onClick={testAPI}
                className="px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 transition-colors text-sm"
              >
                Refresh
              </button>
            </div>

            {healthStatus?.status === 'healthy' ? (
              <div className="flex items-center gap-3 p-4 bg-green-50 border border-green-200 rounded-lg">
                <span className="text-3xl">✅</span>
                <div>
                  <p className="font-semibold text-green-900">API is Healthy</p>
                  <p className="text-sm text-green-700">
                    Database: {healthStatus.database} | Version: {healthStatus.version}
                  </p>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-3 p-4 bg-red-50 border border-red-200 rounded-lg">
                <span className="text-3xl">❌</span>
                <div>
                  <p className="font-semibold text-red-900">API is Unavailable</p>
                  <p className="text-sm text-red-700">
                    {healthStatus?.error || 'Cannot connect to backend'}
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* API Test Results */}
          {apiStatus && (
            <div className="bg-white rounded-lg shadow-lg p-6">
              <h2 className="text-xl font-bold mb-4">Available Modules</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {apiStatus.modules && Object.entries(apiStatus.modules).map(([key, value]) => (
                  <div
                    key={key}
                    className="p-4 border border-gray-200 rounded-lg hover:border-primary-400 transition-colors"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-medium text-gray-900 capitalize">
                        {key.replace(/_/g, ' ')}
                      </span>
                      <span
                        className={`text-sm px-2 py-1 rounded ${
                          value === 'available'
                            ? 'bg-green-100 text-green-800'
                            : 'bg-gray-100 text-gray-800'
                        }`}
                      >
                        {value}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Endpoints List */}
          <div className="bg-white rounded-lg shadow-lg p-6">
            <h2 className="text-xl font-bold mb-4">API Endpoints</h2>
            <div className="space-y-3">
              {endpoints.map((endpoint, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:border-primary-400 transition-colors"
                >
                  <div>
                    <p className="font-medium text-gray-900">{endpoint.name}</p>
                    <p className="text-sm text-gray-600 font-mono">{endpoint.path}</p>
                  </div>
                  <span className="px-3 py-1 bg-blue-100 text-blue-800 text-sm font-medium rounded">
                    {endpoint.method}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Connection Info */}
          <div className="bg-gradient-to-r from-primary-50 to-purple-50 rounded-lg p-6">
            <h3 className="font-semibold text-gray-900 mb-3">Connection Information</h3>
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between">
                <dt className="text-gray-600">Backend URL:</dt>
                <dd className="font-mono text-gray-900">
                  {process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-gray-600">Frontend URL:</dt>
                <dd className="font-mono text-gray-900">
                  {typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000'}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-gray-600">API Documentation:</dt>
                <dd className="font-mono text-primary-600">
                  <a
                    href="http://localhost:8000/docs"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:underline"
                  >
                    http://localhost:8000/docs
                  </a>
                </dd>
              </div>
            </dl>
          </div>
        </div>
      )}
    </div>
  );
}

