'use client';

import { useState } from 'react';
import ProtectedRoute from '@/components/ProtectedRoute';
import LoadingSpinner from '@/components/LoadingSpinner';
import OutputCard from '@/components/OutputCard';
import IntelligenceCard from '@/components/IntelligenceCard';
import { localConnectorAPI } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import { extractErrorMessage } from '@/utils/errorHandler';

function LocalConnectorContent() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('create-profile');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [results, setResults] = useState({});

  // Create Profile State
  const [profileData, setProfileData] = useState({
    purpose: 'work',
    interests: '',
    languages: { native: '', fluent: '', learning: '' },
    duration_of_stay: '',
    current_location: '',
    personality_type: 'ambivert',
    profession: '',
    hobbies: '',
    social_preference: 'small_group',
    budget_level: 'medium',
    looking_for: [],
    values: '',
  });

  // Find Matches State
  const [matchParams, setMatchParams] = useState({
    target_country: '',
    target_city: '',
    connection_types: [],
    available_profiles: [],
  });

  // Interest Matching State
  const [interestMatch, setInterestMatch] = useState({
    interest: '',
    available_profiles: [],
  });

  const tabs = [
    { id: 'create-profile', label: 'Create Profile', icon: '👤' },
    { id: 'find-matches', label: 'Find Matches', icon: '🎯' },
    { id: 'explain-match', label: 'Explain Match', icon: '🔍' },
    { id: 'recommendations', label: 'Recommendations', icon: '💡' },
    { id: 'interest-match', label: 'Interest Match', icon: '🎨' },
    { id: 'introduction-tips', label: 'Introduction Tips', icon: '💬' },
  ];

  const handleCreateProfile = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await localConnectorAPI.createMatchingProfile(profileData);
      setResults({ ...results, profile: response.profile });
      setError('');
    } catch (err) {
      setError(extractErrorMessage(err, 'Error creating matching profile'));
    } finally {
      setLoading(false);
    }
  };

  const handleFindMatches = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await localConnectorAPI.findConnectionMatches(
        matchParams.target_country,
        matchParams.target_city,
        matchParams.connection_types,
        matchParams.available_profiles
      );
      setResults({ ...results, matches: response.matches });
      setError('');
    } catch (err) {
      setError(extractErrorMessage(err, 'Error finding matches'));
    } finally {
      setLoading(false);
    }
  };

  const handleGetRecommendations = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await localConnectorAPI.getConnectionRecommendations(
        matchParams.target_country,
        matchParams.target_city
      );
      setResults({ ...results, recommendations: response.recommendations });
      setError('');
    } catch (err) {
      setError(extractErrorMessage(err, 'Error getting recommendations'));
    } finally {
      setLoading(false);
    }
  };

  const handleInterestMatch = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await localConnectorAPI.matchByInterest(
        interestMatch.interest,
        interestMatch.available_profiles
      );
      setResults({ ...results, interestMatches: response.matches });
      setError('');
    } catch (err) {
      setError(extractErrorMessage(err, 'Error matching by interest'));
    } finally {
      setLoading(false);
    }
  };

  const renderForm = () => {
    switch (activeTab) {
      case 'create-profile':
        return (
          <form onSubmit={handleCreateProfile} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Purpose *</label>
              <select
                value={profileData.purpose}
                onChange={(e) => setProfileData({ ...profileData, purpose: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500"
                required
              >
                <option value="tourism">Tourism</option>
                <option value="study">Study</option>
                <option value="work">Work</option>
                <option value="relocation">Relocation</option>
                <option value="other">Other</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Interests (comma-separated)</label>
              <input
                type="text"
                value={profileData.interests}
                onChange={(e) => setProfileData({ ...profileData, interests: e.target.value })}
                placeholder="e.g., photography, hiking, cooking"
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500"
              />
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Native Languages</label>
                <input
                  type="text"
                  value={profileData.languages.native}
                  onChange={(e) =>
                    setProfileData({
                      ...profileData,
                      languages: { ...profileData.languages, native: e.target.value },
                    })
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Fluent Languages</label>
                <input
                  type="text"
                  value={profileData.languages.fluent}
                  onChange={(e) =>
                    setProfileData({
                      ...profileData,
                      languages: { ...profileData.languages, fluent: e.target.value },
                    })
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Learning Languages</label>
                <input
                  type="text"
                  value={profileData.languages.learning}
                  onChange={(e) =>
                    setProfileData({
                      ...profileData,
                      languages: { ...profileData.languages, learning: e.target.value },
                    })
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Duration of Stay</label>
                <input
                  type="text"
                  value={profileData.duration_of_stay}
                  onChange={(e) => setProfileData({ ...profileData, duration_of_stay: e.target.value })}
                  placeholder="e.g., 6 months, 2 years"
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Current Location</label>
                <input
                  type="text"
                  value={profileData.current_location}
                  onChange={(e) => setProfileData({ ...profileData, current_location: e.target.value })}
                  placeholder="City, Country"
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Personality Type</label>
                <select
                  value={profileData.personality_type}
                  onChange={(e) => setProfileData({ ...profileData, personality_type: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500"
                >
                  <option value="introvert">Introvert</option>
                  <option value="extrovert">Extrovert</option>
                  <option value="ambivert">Ambivert</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Social Preference</label>
                <select
                  value={profileData.social_preference}
                  onChange={(e) => setProfileData({ ...profileData, social_preference: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500"
                >
                  <option value="solo">Solo</option>
                  <option value="small_group">Small Group</option>
                  <option value="large_group">Large Group</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Profession</label>
              <input
                type="text"
                value={profileData.profession}
                onChange={(e) => setProfileData({ ...profileData, profession: e.target.value })}
                placeholder="e.g., Software Engineer, Student"
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Hobbies (comma-separated)</label>
              <input
                type="text"
                value={profileData.hobbies}
                onChange={(e) => setProfileData({ ...profileData, hobbies: e.target.value })}
                placeholder="e.g., reading, gaming, sports"
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Values (comma-separated)</label>
              <input
                type="text"
                value={profileData.values}
                onChange={(e) => setProfileData({ ...profileData, values: e.target.value })}
                placeholder="e.g., honesty, creativity, adventure"
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-primary-600 text-white rounded-md hover:bg-primary-700 disabled:opacity-50"
            >
              {loading ? 'Creating Profile...' : 'Create Matching Profile'}
            </button>
          </form>
        );

      case 'find-matches':
        return (
          <form onSubmit={handleFindMatches} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Target Country *</label>
                <input
                  type="text"
                  value={matchParams.target_country}
                  onChange={(e) =>
                    setMatchParams({ ...matchParams, target_country: e.target.value })
                  }
                  placeholder="e.g., Germany"
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Target City *</label>
                <input
                  type="text"
                  value={matchParams.target_city}
                  onChange={(e) => setMatchParams({ ...matchParams, target_city: e.target.value })}
                  placeholder="e.g., Berlin"
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Connection Types (comma-separated)
              </label>
              <input
                type="text"
                value={matchParams.connection_types.join(', ')}
                onChange={(e) =>
                  setMatchParams({
                    ...matchParams,
                    connection_types: e.target.value.split(',').map((s) => s.trim()),
                  })
                }
                placeholder="e.g., locals, expats, travelers, students, professionals"
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Available Profiles (JSON array - for demo, leave empty or provide sample)
              </label>
              <textarea
                value={JSON.stringify(matchParams.available_profiles, null, 2)}
                onChange={(e) => {
                  try {
                    setMatchParams({
                      ...matchParams,
                      available_profiles: JSON.parse(e.target.value),
                    });
                  } catch (err) {
                    // Invalid JSON, keep as is
                  }
                }}
                rows="4"
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500 font-mono text-sm"
                placeholder='[{"user_id": "123", "name": "John", "interests": ["photography"]}]'
              />
              <p className="text-xs text-gray-500 mt-1">
                Note: In production, this would come from a database of user profiles
              </p>
            </div>

            <button
              type="submit"
              disabled={loading || !matchParams.target_country || !matchParams.target_city}
              className="w-full py-3 bg-primary-600 text-white rounded-md hover:bg-primary-700 disabled:opacity-50"
            >
              {loading ? 'Finding Matches...' : 'Find Connection Matches'}
            </button>
          </form>
        );

      case 'recommendations':
        return (
          <form onSubmit={handleGetRecommendations} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Country *</label>
                <input
                  type="text"
                  value={matchParams.target_country}
                  onChange={(e) =>
                    setMatchParams({ ...matchParams, target_country: e.target.value })
                  }
                  placeholder="e.g., Germany"
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">City *</label>
                <input
                  type="text"
                  value={matchParams.target_city}
                  onChange={(e) => setMatchParams({ ...matchParams, target_city: e.target.value })}
                  placeholder="e.g., Berlin"
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading || !matchParams.target_country || !matchParams.target_city}
              className="w-full py-3 bg-primary-600 text-white rounded-md hover:bg-primary-700 disabled:opacity-50"
            >
              {loading ? 'Getting Recommendations...' : 'Get Connection Recommendations'}
            </button>
          </form>
        );

      case 'interest-match':
        return (
          <form onSubmit={handleInterestMatch} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Interest *</label>
              <input
                type="text"
                value={interestMatch.interest}
                onChange={(e) => setInterestMatch({ ...interestMatch, interest: e.target.value })}
                placeholder="e.g., photography, hiking, cooking"
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Available Profiles (JSON array)
              </label>
              <textarea
                value={JSON.stringify(interestMatch.available_profiles, null, 2)}
                onChange={(e) => {
                  try {
                    setInterestMatch({
                      ...interestMatch,
                      available_profiles: JSON.parse(e.target.value),
                    });
                  } catch (err) {
                    // Invalid JSON
                  }
                }}
                rows="4"
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500 font-mono text-sm"
                placeholder='[{"user_id": "123", "name": "John", "interests": ["photography"]}]'
              />
            </div>

            <button
              type="submit"
              disabled={loading || !interestMatch.interest}
              className="w-full py-3 bg-primary-600 text-white rounded-md hover:bg-primary-700 disabled:opacity-50"
            >
              {loading ? 'Matching...' : 'Match by Interest'}
            </button>
          </form>
        );

      default:
        return (
          <div className="text-center text-gray-500 py-8">
            <p>Select a tab to get started</p>
          </div>
        );
    }
  };

  const renderResult = () => {
    const result = results[activeTab === 'find-matches' ? 'matches' : activeTab === 'recommendations' ? 'recommendations' : activeTab === 'interest-match' ? 'interestMatches' : 'profile'];
    if (!result) return null;

    return <IntelligenceCard title={`${tabs.find((t) => t.id === activeTab)?.label} Results`} data={result} />;
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-gray-900 mb-2">🤝 AI Local Connector</h1>
        <p className="text-lg text-gray-600">
          Smart people matching to help you build meaningful connections in your new country
        </p>
      </div>

      <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex space-x-8 overflow-x-auto" aria-label="Tabs">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => {
                  setActiveTab(tab.id);
                  setError('');
                }}
                className={`whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm ${
                  activeTab === tab.id
                    ? 'border-primary-500 text-primary-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <span className="mr-2">{tab.icon}</span>
                {tab.label}
              </button>
            ))}
          </nav>
        </div>

        <div className="mt-6">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md mb-4">
              {typeof error === 'string' ? error : JSON.stringify(error)}
            </div>
          )}
          {renderForm()}
        </div>
      </div>

      {loading && (
        <div className="flex justify-center py-12">
          <LoadingSpinner size="lg" text={`Processing ${tabs.find((t) => t.id === activeTab)?.label}...`} />
        </div>
      )}

      {renderResult() && <div className="mt-8">{renderResult()}</div>}
    </div>
  );
}

export default function LocalConnector() {
  return (
    <ProtectedRoute>
      <LocalConnectorContent />
    </ProtectedRoute>
  );
}

