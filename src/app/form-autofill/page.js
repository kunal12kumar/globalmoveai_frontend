'use client';

import { useState } from 'react';
import FileUpload from '@/components/FileUpload';
import OutputCard from '@/components/OutputCard';
import LoadingSpinner from '@/components/LoadingSpinner';
import ProtectedRoute from '@/components/ProtectedRoute';
import { formsAPI } from '@/lib/api';
import { extractErrorMessage } from '@/utils/errorHandler';

function FormAutofillContent() {
  const [formFile, setFormFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [advancedResult, setAdvancedResult] = useState(null);
  const [riskAnalysis, setRiskAnalysis] = useState(null);
  const [error, setError] = useState('');
  const [useAdvanced, setUseAdvanced] = useState(false);
  const [userProfile, setUserProfile] = useState({
    full_name: '',
    date_of_birth: '',
    nationality: '',
    passport_number: '',
    email: '',
    phone: '',
    address: '',
    occupation: '',
  });

  const handleProfileChange = (field, value) => {
    setUserProfile((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formFile) {
      setError('Please upload a form');
      return;
    }

    setLoading(true);
    setError('');
    setResult(null);
    setAdvancedResult(null);
    setRiskAnalysis(null);

    try {
      const formData = new FormData();
      formData.append('form_file', formFile);
      formData.append('user_profile', JSON.stringify(userProfile));

      // Always perform basic autofill first to get a stable filled_data structure
      const basicResponse = await formsAPI.autofillForm(formData);
      
      // Validate response and filter out any error objects
      if (basicResponse && typeof basicResponse === 'object') {
        // Check if response itself is an error object
        if ('type' in basicResponse && 'msg' in basicResponse) {
          throw new Error(basicResponse.msg || 'Invalid response from server');
        }
        
        // Filter out any error objects from arrays in the response
        const cleanResponse = { ...basicResponse };
        Object.keys(cleanResponse).forEach(key => {
          if (Array.isArray(cleanResponse[key])) {
            cleanResponse[key] = cleanResponse[key]
              .filter(item => !(typeof item === 'object' && item !== null && 'type' in item && 'msg' in item))
              .map(item => {
                // Recursively clean nested objects
                if (typeof item === 'object' && item !== null) {
                  const cleaned = { ...item };
                  Object.keys(cleaned).forEach(k => {
                    if (Array.isArray(cleaned[k])) {
                      cleaned[k] = cleaned[k].filter(i => 
                        !(typeof i === 'object' && i !== null && 'type' in i && 'msg' in i)
                      );
                    }
                  });
                  return cleaned;
                }
                return item;
              });
          }
        });
        setResult(cleanResponse);
      } else {
        setResult(basicResponse);
      }

      // If advanced mode is enabled, call advanced endpoint using extracted fields
      if (useAdvanced && basicResponse.extracted_fields) {
        const formFields = Object.entries(basicResponse.extracted_fields).map(
          ([name, value]) => ({
            name,
            detected_value: value,
          })
        );

        const advanced = await formsAPI.advancedAutofill(
          formFields,
          userProfile,
          true // dry_run
        );

        setAdvancedResult(advanced);

        // Optional: run risk analysis using advanced filled data and visa rules from basic result
        if (basicResponse.filled_data && basicResponse.extracted_fields) {
          try {
            const risk = await formsAPI.analyzeFormRisks(
              basicResponse.filled_data,
              basicResponse.extracted_fields
            );
            setRiskAnalysis(risk.analysis);
          } catch (riskErr) {
            console.error('Error analyzing form risks:', riskErr);
          }
        }
      }
    } catch (err) {
      setError(extractErrorMessage(err, 'Error autofilling form'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          ✍️ AI Form Autofill Tool
        </h1>
        <p className="text-gray-600">
          Automatically fill visa and immigration forms using your profile data
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* User Profile Section */}
        <div className="bg-white rounded-lg shadow-lg p-6">
          <h2 className="text-xl font-semibold mb-4">Your Profile</h2>
          <div className="space-y-4">
            {Object.keys(userProfile).map((field) => (
              <div key={field}>
                <label className="block text-sm font-medium text-gray-700 mb-1 capitalize">
                  {field.replace(/_/g, ' ')}
                </label>
                <input
                  type="text"
                  value={userProfile[field]}
                  onChange={(e) => handleProfileChange(field, e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  placeholder={`Enter ${field.replace(/_/g, ' ')}`}
                />
              </div>
            ))}
          </div>
        </div>

        {/* Form Upload Section */}
        <div className="bg-white rounded-lg shadow-lg p-6">
          <h2 className="text-xl font-semibold mb-4">Upload Form</h2>
          <form onSubmit={handleSubmit} className="space-y-6">
            <FileUpload
              onFileSelect={setFormFile}
              accept=".pdf,.png,.jpg,.jpeg"
              label="Upload Form Document"
            />

            <div className="flex items-center justify-between">
              <label className="flex items-center space-x-2 text-sm text-gray-700">
                <input
                  type="checkbox"
                  checked={useAdvanced}
                  onChange={(e) => setUseAdvanced(e.target.checked)}
                  className="h-4 w-4 text-primary-600 border-gray-300 rounded focus:ring-primary-500"
                />
                <span>Use Advanced AI Autofill & Risk Analysis</span>
              </label>
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md text-sm">
                {typeof error === 'string' ? error : JSON.stringify(error)}
              </div>
            )}

            <button
              type="submit"
              disabled={loading || !formFile}
              className="w-full py-3 bg-primary-600 text-white rounded-md hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed font-medium transition-colors"
            >
              {loading ? 'Processing...' : 'Autofill Form'}
            </button>
          </form>
        </div>
      </div>

      {loading && (
        <div className="flex justify-center py-12">
          <LoadingSpinner size="lg" text="Analyzing form and filling fields..." />
        </div>
      )}

      {result && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <OutputCard title="Filled Data (Basic)" data={result.filled_data} type="key-value" />
            <div className="space-y-6">
              <OutputCard
                title="Unfilled Fields (Basic)"
                data={result.unfilled_fields}
                type="list"
              />
              <div className="bg-white rounded-lg shadow-md p-6">
                <h3 className="font-semibold text-lg mb-2">Basic Confidence Score</h3>
                <div className="flex items-center gap-3">
                  <div className="flex-1 bg-gray-200 rounded-full h-3">
                    <div
                      className="bg-primary-600 h-3 rounded-full transition-all"
                      style={{ width: `${(result.confidence_score || 0) * 100}%` }}
                    />
                  </div>
                  <span className="font-bold text-primary-600">
                    {((result.confidence_score || 0) * 100).toFixed(0)}%
                  </span>
                </div>
              </div>
            </div>
          </div>

          {advancedResult && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <OutputCard
                title="Advanced Filled Data"
                data={advancedResult.filled_data}
                type="key-value"
              />
              <div className="space-y-6">
                <OutputCard
                  title="Advanced Unfilled Fields"
                  data={advancedResult.unfilled_fields}
                  type="list"
                />
                <OutputCard
                  title="AI Context Notes"
                  data={advancedResult.context_notes}
                  type="key-value"
                />
                <div className="bg-white rounded-lg shadow-md p-6">
                  <h3 className="font-semibold text-lg mb-2">Advanced Overall Confidence</h3>
                  <div className="flex items-center gap-3">
                    <div className="flex-1 bg-gray-200 rounded-full h-3">
                      <div
                        className="bg-primary-600 h-3 rounded-full transition-all"
                        style={{ width: `${(advancedResult.overall_confidence || 0) * 100}%` }}
                      />
                    </div>
                    <span className="font-bold text-primary-600">
                      {((advancedResult.overall_confidence || 0) * 100).toFixed(0)}%
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {riskAnalysis && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <OutputCard
                title="Form Risk Analysis"
                data={{
                  'Risk Score': riskAnalysis.risk_score,
                  'Rejection Probability': riskAnalysis.rejection_probability,
                }}
                type="key-value"
              />
              <div className="space-y-6">
                <OutputCard
                  title="Risky Answers"
                  data={riskAnalysis.risky_answers}
                  type="list"
                />
                <OutputCard
                  title="Recommendations"
                  data={riskAnalysis.recommendations}
                  type="list"
                />
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function FormAutofill() {
  return (
    <ProtectedRoute>
      <FormAutofillContent />
    </ProtectedRoute>
  );
}

