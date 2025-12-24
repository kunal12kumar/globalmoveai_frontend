'use client';

import { useState } from 'react';
import ProtectedRoute from '@/components/ProtectedRoute';
import LoadingSpinner from '@/components/LoadingSpinner';
import IntelligenceCard from '@/components/IntelligenceCard';
import { cultureLivingAPI } from '@/lib/api';
import { extractErrorMessage } from '@/utils/errorHandler';

function CountryIntelligenceContent() {
  const [country, setCountry] = useState('');
  const [city, setCity] = useState('');
  const [homeCountry, setHomeCountry] = useState('');
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('mindset');
  const [results, setResults] = useState({});
  const [error, setError] = useState('');

  const tabs = [
    { id: 'mindset', label: '🧠 Cultural Mindset', icon: '🧠' },
    { id: 'lifestyle', label: '🏠 Lifestyle Guide', icon: '🏠' },
    { id: 'food', label: '🍽️ Food Culture', icon: '🍽️' },
    { id: 'tourism', label: '🧳 Tourism', icon: '🧳' },
    { id: 'social', label: '🎭 Social Behavior', icon: '🎭' },
    { id: 'dress', label: '👔 Dress Code', icon: '👔' },
    { id: 'legal', label: '🚨 Legal & Safety', icon: '🚨' },
    { id: 'language', label: '🧭 Language Coach', icon: '🧭' },
    { id: 'scenario', label: '🧠 Scenarios', icon: '🧠' },
    { id: 'neighborhood', label: '🗺️ Neighborhoods', icon: '🗺️' },
    { id: 'integration', label: '🤝 Social Integration', icon: '🤝' },
  ];

  const handleAnalyze = async () => {
    if (!country.trim()) {
      setError('Please enter a country');
      return;
    }

    setLoading(true);
    setError('');
    const newResults = { ...results };

    try {
      switch (activeTab) {
        case 'mindset':
          const mindset = await cultureLivingAPI.analyzeCulturalMindset(country, homeCountry || null);
          newResults.mindset = mindset.analysis || mindset;
          break;

        case 'lifestyle':
          if (!city.trim()) {
            setError('Please enter a city for lifestyle guide');
            setLoading(false);
            return;
          }
          const lifestyle = await cultureLivingAPI.getLifestyleGuide(country, city, {
            budget: 'medium',
            duration: 'long-term',
          });
          newResults.lifestyle = lifestyle.guide || lifestyle;
          break;

        case 'food':
          const food = await cultureLivingAPI.getFoodCultureGuide(country);
          newResults.food = food.guide || food;
          break;

        case 'tourism':
          if (!city.trim()) {
            setError('Please enter a city for tourism intelligence');
            setLoading(false);
            return;
          }
          const tourism = await cultureLivingAPI.getTourismIntelligence(country, city, ['history', 'culture', 'food']);
          newResults.tourism = tourism.intelligence || tourism;
          break;

        case 'social':
          const social = await cultureLivingAPI.getSocialInteractionGuide(country);
          newResults.social = social.guide || social;
          break;

        case 'dress':
          if (!city.trim()) {
            setError('Please enter a city for dress code guide');
            setLoading(false);
            return;
          }
          const dress = await cultureLivingAPI.getDressCodeGuide(country, city, ['workplace', 'restaurant', 'temple']);
          newResults.dress = dress.guide || dress;
          break;

        case 'legal':
          const legal = await cultureLivingAPI.getLegalSafetyGuide(country);
          newResults.legal = legal.guide || legal;
          break;

        case 'language':
          const language = await cultureLivingAPI.getLanguageCoach(country, 'English', ['greetings', 'shopping', 'emergency']);
          newResults.language = language.coach_data || language.coach || language;
          break;

        case 'scenario':
          const scenario = await cultureLivingAPI.simulateScenario('first_day_office', country, {
            profession: 'Software Engineer',
            company_type: 'Tech',
          });
          newResults.scenario = scenario.simulation_result || scenario.scenario || scenario;
          break;

        case 'neighborhood':
          if (!city.trim()) {
            setError('Please enter a city for neighborhood guide');
            setLoading(false);
            return;
          }
          const neighborhood = await cultureLivingAPI.getCityNeighborhoodGuide(country, city, {
            budget: 'medium',
            lifestyle: 'professional',
          });
          newResults.neighborhood = neighborhood.guide || neighborhood;
          break;

        case 'integration':
          if (!city.trim()) {
            setError('Please enter a city for social integration tips');
            setLoading(false);
            return;
          }
          const integration = await cultureLivingAPI.getSocialIntegrationTips(country, city, {
            interests: ['technology', 'culture'],
            age: '30',
          });
          newResults.integration = integration.tips || integration;
          break;
      }

      setResults(newResults);
    } catch (err) {
      setError(extractErrorMessage(err, 'Error analyzing country intelligence'));
    } finally {
      setLoading(false);
    }
  };

  const renderResult = () => {
    const result = results[activeTab];
    if (!result) return null;

    // Check if result is an error object
    if (typeof result === 'object' && result !== null && 'type' in result && 'msg' in result) {
      return (
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            {tabs.find(t => t.id === activeTab)?.label} Results
          </h3>
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md">
            <p className="font-semibold">Error:</p>
            <p>{result.msg || JSON.stringify(result)}</p>
          </div>
        </div>
      );
    }

    return (
      <IntelligenceCard 
        title={`${tabs.find(t => t.id === activeTab)?.label} Results`} 
        data={result} 
      />
    );
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-gray-900 mb-2">
          🌍 Country Intelligence Hub
        </h1>
        <p className="text-lg text-gray-600">
          Comprehensive culture, living, tourism, and lifestyle intelligence for any country
        </p>
      </div>

      {/* Input Section */}
      <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Destination Country *
            </label>
            <input
              type="text"
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              placeholder="e.g., Japan, Germany, UAE"
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              City (for some features)
            </label>
            <input
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="e.g., Tokyo, Berlin, Dubai"
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Your Home Country (for comparison)
            </label>
            <input
              type="text"
              value={homeCountry}
              onChange={(e) => setHomeCountry(e.target.value)}
              placeholder="e.g., United States"
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md mb-4">
            {typeof error === 'string' ? error : JSON.stringify(error)}
          </div>
        )}

        <button
          onClick={handleAnalyze}
          disabled={loading || !country.trim()}
          className="w-full py-3 bg-primary-600 text-white rounded-md hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed font-medium transition-colors"
        >
          {loading ? 'Analyzing...' : `Analyze ${tabs.find(t => t.id === activeTab)?.label}`}
        </button>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-lg shadow-lg mb-6">
        <div className="border-b border-gray-200">
          <nav className="flex overflow-x-auto -mb-px">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-3 text-sm font-medium whitespace-nowrap border-b-2 transition-colors ${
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
      </div>

      {loading && (
        <div className="flex justify-center py-12">
          <LoadingSpinner size="lg" text="Analyzing country intelligence..." />
        </div>
      )}

      {renderResult()}
    </div>
  );
}

export default function CountryIntelligence() {
  return (
    <ProtectedRoute>
      <CountryIntelligenceContent />
    </ProtectedRoute>
  );
}

