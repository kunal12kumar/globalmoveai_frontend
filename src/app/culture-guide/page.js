'use client';

import { useState } from 'react';
import ChatBox from '@/components/ChatBox';
import OutputCard from '@/components/OutputCard';
import LoadingSpinner from '@/components/LoadingSpinner';
import ProtectedRoute from '@/components/ProtectedRoute';
import { cultureAPI } from '@/lib/api';

function CultureGuideContent() {
  const [country, setCountry] = useState('');
  const [loading, setLoading] = useState(false);
  const [brief, setBrief] = useState(null);
  const [error, setError] = useState('');
  const [popularCountries, setPopularCountries] = useState([]);

  const handleSearch = async (countryName) => {
    if (!countryName.trim()) {
      setError('Please enter a country name');
      return;
    }

    setLoading(true);
    setError('');
    setBrief(null);

    try {
      const response = await cultureAPI.generateCulturalBrief(countryName);
      setBrief(response.brief);
    } catch (err) {
      const errorMsg = typeof err.response?.data?.detail === 'string' 
        ? err.response.data.detail 
        : (Array.isArray(err.response?.data?.detail) 
          ? err.response.data.detail.map(e => typeof e === 'object' ? e.msg : e).join(', ')
          : 'Error generating cultural brief');
      setError(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    handleSearch(country);
  };

  const loadPopularCountries = async () => {
    try {
      const response = await cultureAPI.getPopularCountries();
      setPopularCountries(response.popular_countries || []);
    } catch (err) {
      console.error('Error loading popular countries:', err);
    }
  };

  useState(() => {
    loadPopularCountries();
  }, []);

  const categories = [
    { key: 'greeting_etiquette', title: 'Greeting Etiquette', icon: '👋' },
    { key: 'social_norms', title: 'Social Norms', icon: '👥' },
    { key: 'safety_laws', title: 'Safety & Laws', icon: '⚖️' },
    { key: 'workplace_behavior', title: 'Workplace Behavior', icon: '💼' },
    { key: 'dos', title: "Do's", icon: '✅' },
    { key: 'donts', title: "Don'ts", icon: '❌' },
    { key: 'dining_etiquette', title: 'Dining Etiquette', icon: '🍽️' },
    { key: 'gift_giving', title: 'Gift Giving', icon: '🎁' },
    { key: 'dress_code', title: 'Dress Code', icon: '👔' },
    { key: 'language_tips', title: 'Language Tips', icon: '💬' },
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          🌏 Cultural Intelligence Assistant
        </h1>
        <p className="text-gray-600">
          Learn about customs, etiquette, and cultural norms for any country
        </p>
      </div>

      <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Enter Country Name
            </label>
            <input
              type="text"
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              placeholder="e.g., Japan, France, Brazil"
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md">
              {typeof error === 'string' ? error : JSON.stringify(error)}
            </div>
          )}

          <button
            type="submit"
            disabled={loading || !country.trim()}
            className="w-full py-3 bg-primary-600 text-white rounded-md hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed font-medium transition-colors"
          >
            {loading ? 'Generating Brief...' : 'Get Cultural Brief'}
          </button>
        </form>
      </div>

      {loading && (
        <div className="flex justify-center py-12">
          <LoadingSpinner size="lg" text="Generating cultural brief..." />
        </div>
      )}

      {brief && (
        <div className="space-y-6">
          {/* Summary/Overview */}
          {(brief.summary || brief.overview) && (
            <div className="bg-gradient-to-r from-primary-50 to-purple-50 rounded-lg shadow-md p-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-3">
                {brief.country || 'Cultural Brief'}
              </h2>
              <p className="text-gray-700">{brief.summary || brief.overview}</p>
            </div>
          )}
          
          {/* New format fields */}
          {brief.etiquette && (
            <OutputCard title="Etiquette" data={brief.etiquette} type="key-value" />
          )}
          
          {brief.communication && (
            <OutputCard title="Communication" data={brief.communication} type="key-value" />
          )}
          
          {brief.laws_and_rules && (
            <OutputCard title="Laws & Rules" data={brief.laws_and_rules} type="key-value" />
          )}
          
          {brief.do_and_dont && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {brief.do_and_dont.do && (
                <OutputCard title="Do's" data={brief.do_and_dont.do} type="list" />
              )}
              {brief.do_and_dont.dont && (
                <OutputCard title="Don'ts" data={brief.do_and_dont.dont} type="list" />
              )}
            </div>
          )}
          
          {brief.cultural_taboos && (
            <OutputCard title="Cultural Taboos" data={brief.cultural_taboos} type="list" />
          )}
          
          {brief.festivals_and_events && (
            <OutputCard title="Festivals & Events" data={brief.festivals_and_events} type="list" />
          )}
          
          {brief.emergency_contacts && (
            <OutputCard title="Emergency Contacts" data={brief.emergency_contacts} type="key-value" />
          )}
          
          {brief.religion_and_beliefs && (
            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-3">Religion & Beliefs</h3>
              <p className="text-gray-700">{brief.religion_and_beliefs}</p>
            </div>
          )}
          
          {brief.business_culture && (
            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-3">Business Culture</h3>
              <p className="text-gray-700">{brief.business_culture}</p>
            </div>
          )}
          
          {brief.tipping_culture && (
            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-3">Tipping Culture</h3>
              <p className="text-gray-700">{brief.tipping_culture}</p>
            </div>
          )}

          {/* Category Cards (for old format compatibility) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {categories.map((category) => {
              const data = brief[category.key];
              if (!data || (Array.isArray(data) && data.length === 0) || (typeof data === 'object' && Object.keys(data).length === 0)) return null;

              return (
                <div key={category.key} className="bg-white rounded-lg shadow-md p-6">
                  <div className="flex items-center gap-2 mb-4">
                    <span className="text-2xl">{category.icon}</span>
                    <h3 className="text-lg font-semibold text-gray-900">
                      {category.title}
                    </h3>
                  </div>
                  {Array.isArray(data) ? (
                    <ul className="space-y-2">
                      {data.map((item, index) => (
                        <li key={index} className="flex items-start gap-2">
                          <span className="text-primary-600 mt-1">•</span>
                          <span className="text-gray-700 text-sm">
                            {typeof item === 'object' && item !== null ? JSON.stringify(item) : String(item)}
                          </span>
                        </li>
                      ))}
                    </ul>
                  ) : typeof data === 'object' && data !== null ? (
                    <div className="space-y-2">
                      {Object.entries(data).map(([key, value]) => (
                        <div key={key} className="border-b border-gray-100 pb-2 last:border-b-0">
                          <dt className="text-sm font-medium text-gray-600 capitalize mb-1">
                            {key.replace(/_/g, ' ')}
                          </dt>
                          <dd className="text-gray-700 text-sm">
                            {Array.isArray(value) ? (
                              <ul className="list-disc list-inside ml-2 space-y-1">
                                {value.map((item, idx) => (
                                  <li key={idx}>{String(item)}</li>
                                ))}
                              </ul>
                            ) : typeof value === 'object' && value !== null ? (
                              JSON.stringify(value, null, 2)
                            ) : (
                              String(value)
                            )}
                          </dd>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-gray-700 text-sm">{String(data)}</p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

export default function CultureGuide() {
  return (
    <ProtectedRoute>
      <CultureGuideContent />
    </ProtectedRoute>
  );
}

