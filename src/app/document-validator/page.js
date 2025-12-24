'use client';

import { useState } from 'react';
import FileUpload from '@/components/FileUpload';
import OutputCard from '@/components/OutputCard';
import LoadingSpinner from '@/components/LoadingSpinner';
import ProtectedRoute from '@/components/ProtectedRoute';
import { validatorAPI } from '@/lib/api';

function DocumentValidatorContent() {
  const [file, setFile] = useState(null);
  const [documentType, setDocumentType] = useState('passport');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!file) {
      setError('Please upload a document');
      return;
    }

    setLoading(true);
    setError('');
    setResult(null);

    try {
      const formData = new FormData();
      formData.append('document_file', file);
      formData.append('document_type', documentType);

      const response = await validatorAPI.validateDocument(formData);
      setResult(response);
    } catch (err) {
      setError(err.response?.data?.detail || 'Error validating document');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          ✅ Document Validator
        </h1>
        <p className="text-gray-600">
          Validate passports, IDs, and visa documents for completeness and accuracy
        </p>
      </div>

      <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Document Type
            </label>
            <select
              value={documentType}
              onChange={(e) => setDocumentType(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            >
              <option value="passport">Passport</option>
              <option value="id">National ID</option>
              <option value="visa">Visa</option>
              <option value="other">Other Document</option>
            </select>
          </div>

          <FileUpload
            onFileSelect={setFile}
            accept=".pdf,.png,.jpg,.jpeg"
            label="Upload Document"
          />

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading || !file}
            className="w-full py-3 bg-primary-600 text-white rounded-md hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed font-medium transition-colors"
          >
            {loading ? 'Validating...' : 'Validate Document'}
          </button>
        </form>
      </div>

      {loading && (
        <div className="flex justify-center py-12">
          <LoadingSpinner size="lg" text="Validating document with AI..." />
        </div>
      )}

      {result && (
        <div className="space-y-6">
          {/* Validation Status */}
          <div className={`rounded-lg shadow-md p-6 ${result.is_valid ? 'bg-green-50 border border-green-200' : 'bg-yellow-50 border border-yellow-200'}`}>
            <div className="flex items-center gap-3 mb-3">
              <span className="text-4xl">{result.is_valid ? '✅' : '⚠️'}</span>
              <div>
                <h3 className="text-xl font-bold">
                  {result.is_valid ? 'Document is Valid' : 'Issues Found'}
                </h3>
                <p className="text-sm text-gray-600">
                  Confidence: {(result.confidence_score * 100).toFixed(0)}%
                </p>
              </div>
            </div>
            {result.summary && (
              <p className="text-gray-700 mt-2">{result.summary}</p>
            )}
          </div>

          {/* Issues */}
          {result.issues && result.issues.length > 0 && (
            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-lg font-semibold mb-4">Issues Detected</h3>
              <div className="space-y-4">
                {result.issues.map((issue, index) => (
                  <div key={index} className="border-l-4 border-yellow-400 pl-4 py-2">
                    <h4 className="font-medium text-gray-900">{issue.field}</h4>
                    <p className="text-sm text-gray-600 mt-1">{issue.description}</p>
                    {issue.suggestion && (
                      <p className="text-sm text-primary-600 mt-1">
                        💡 {issue.suggestion}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Extracted Fields */}
          {result.extracted_fields && Object.keys(result.extracted_fields).length > 0 && (
            <OutputCard
              title="Extracted Information"
              data={result.extracted_fields}
              type="key-value"
            />
          )}
        </div>
      )}
    </div>
  );
}

export default function DocumentValidator() {
  return (
    <ProtectedRoute>
      <DocumentValidatorContent />
    </ProtectedRoute>
  );
}

