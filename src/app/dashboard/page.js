'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { visaAPI, formsAPI, validatorAPI, cultureAPI, resumeAPI } from '@/lib/api';
import LoadingSpinner from '@/components/LoadingSpinner';
import ProtectedRoute from '@/components/ProtectedRoute';

function DashboardContent() {
  const [user, setUser] = useState(null);
  const [stats, setStats] = useState({
    visaExtractions: 0,
    formsAutofilled: 0,
    documentsValidated: 0,
    culturalBriefs: 0,
    resumesConverted: 0,
    translations: 0,
    countryIntelligence: 0,
    localConnections: 0,
  });
  const [recentActivity, setRecentActivity] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const userData = localStorage.getItem('user');
    if (userData) {
      setUser(JSON.parse(userData));
      loadDashboardData();
    } else {
      window.location.href = '/';
    }
  }, []);

  const loadDashboardData = async () => {
    try {
      // Load history from each module
      const [
        visaHistory,
        formHistory,
        validationHistory,
        cultureHistory,
        resumeHistory,
      ] = await Promise.all([
        visaAPI.getVisaHistory(5).catch(() => ({ results: [], count: 0 })),
        formsAPI.getFormHistory(5).catch(() => ({ results: [], count: 0 })),
        validatorAPI.getValidationHistory(5).catch(() => ({ results: [], count: 0 })),
        cultureAPI.getUserCulturalHistory(5).catch(() => ({ history: [], count: 0 })),
        resumeAPI.getResumeHistory(5).catch(() => ({ results: [], count: 0 })),
      ]);

      setStats({
        visaExtractions: visaHistory.count || 0,
        formsAutofilled: formHistory.count || 0,
        documentsValidated: validationHistory.count || 0,
        culturalBriefs: cultureHistory.count || 0,
        resumesConverted: resumeHistory.count || 0,
        translations: 0, // Translation history not yet implemented
        countryIntelligence: 0, // This would need a history endpoint
        localConnections: 0, // This would need a history endpoint
      });

      // Combine recent activity
      const activities = [
        ...(visaHistory.results || []).map((item) => ({
          type: 'Visa Extraction',
          description: item.country || 'Unknown Country',
          date: new Date(item.created_at),
          href: '/visa-extractor',
        })),
        ...(formHistory.results || []).map((item) => ({
          type: 'Form Autofill',
          description: `${item.field_count || 0} fields`,
          date: new Date(item.created_at),
          href: '/form-autofill',
        })),
        ...(validationHistory.results || []).map((item) => ({
          type: 'Document Validation',
          description: item.document_type || 'Document',
          date: new Date(item.created_at),
          href: '/document-validator',
        })),
        ...(cultureHistory.history || []).map((item) => ({
          type: 'Cultural Brief',
          description: item.country || 'Country',
          date: new Date(item.created_at),
          href: '/culture-guide',
        })),
        ...(resumeHistory.results || []).map((item) => ({
          type: 'Resume Conversion',
          description: item.target_country || 'Country',
          date: new Date(item.created_at),
          href: '/resume-converter',
        })),
      ];

      // Sort by date and take most recent 10
      activities.sort((a, b) => b.date - a.date);
      setRecentActivity(activities.slice(0, 10));
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const quickActions = [
    {
      title: 'Extract Visa Requirements',
      description: 'Upload documents or URLs to extract visa information',
      href: '/visa-extractor',
      icon: '📄',
      color: 'blue',
      category: 'Visa & Documents',
    },
    {
      title: 'Autofill Forms',
      description: 'Automatically fill immigration forms with your data',
      href: '/form-autofill',
      icon: '✍️',
      color: 'green',
      category: 'Visa & Documents',
    },
    {
      title: 'Validate Documents',
      description: 'Check your documents for completeness and accuracy',
      href: '/document-validator',
      icon: '✅',
      color: 'purple',
      category: 'Visa & Documents',
    },
    {
      title: 'Cultural Guide',
      description: 'Learn about customs and etiquette for any country',
      href: '/culture-guide',
      icon: '🌏',
      color: 'orange',
      category: 'Culture & Living',
    },
    {
      title: 'Country Intelligence',
      description: 'Deep cultural insights, lifestyle guides, and tourism intelligence',
      href: '/country-intelligence',
      icon: '🧠',
      color: 'indigo',
      category: 'Culture & Living',
    },
    {
      title: 'Country Copilot',
      description: 'Ask anything about a country - your AI travel companion',
      href: '/country-copilot',
      icon: '💬',
      color: 'violet',
      category: 'Culture & Living',
    },
    {
      title: 'Local Connector',
      description: 'Smart people matching to build meaningful connections',
      href: '/local-connector',
      icon: '🤝',
      color: 'rose',
      category: 'Social & Connections',
    },
    {
      title: 'Convert Resume',
      description: 'Adapt your resume for different countries',
      href: '/resume-converter',
      icon: '📝',
      color: 'pink',
      category: 'Career & Tools',
    },
    {
      title: 'Voice Translator',
      description: 'Translate text and generate voice output in multiple languages',
      href: '/translator',
      icon: '🗣️',
      color: 'teal',
      category: 'Career & Tools',
    },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <LoadingSpinner size="xl" text="Loading dashboard..." />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Welcome Section */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          Welcome back, {user?.full_name || 'User'}! 👋
        </h1>
        <p className="text-gray-600">
          Here's what's happening with your global mobility journey
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-4 mb-8">
        <div className="bg-white rounded-lg shadow p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-gray-600">Visa</p>
              <p className="text-xl font-bold text-blue-600">{stats.visaExtractions}</p>
            </div>
            <span className="text-2xl">📄</span>
          </div>
        </div>
        <div className="bg-white rounded-lg shadow p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-gray-600">Forms</p>
              <p className="text-xl font-bold text-green-600">{stats.formsAutofilled}</p>
            </div>
            <span className="text-2xl">✍️</span>
          </div>
        </div>
        <div className="bg-white rounded-lg shadow p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-gray-600">Documents</p>
              <p className="text-xl font-bold text-purple-600">{stats.documentsValidated}</p>
            </div>
            <span className="text-2xl">✅</span>
          </div>
        </div>
        <div className="bg-white rounded-lg shadow p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-gray-600">Culture</p>
              <p className="text-xl font-bold text-orange-600">{stats.culturalBriefs}</p>
            </div>
            <span className="text-2xl">🌏</span>
          </div>
        </div>
        <div className="bg-white rounded-lg shadow p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-gray-600">Resumes</p>
              <p className="text-xl font-bold text-pink-600">{stats.resumesConverted}</p>
            </div>
            <span className="text-2xl">📝</span>
          </div>
        </div>
        <div className="bg-white rounded-lg shadow p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-gray-600">Translations</p>
              <p className="text-xl font-bold text-teal-600">{stats.translations}</p>
            </div>
            <span className="text-2xl">🗣️</span>
          </div>
        </div>
        <div className="bg-white rounded-lg shadow p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-gray-600">Intelligence</p>
              <p className="text-xl font-bold text-indigo-600">{stats.countryIntelligence}</p>
            </div>
            <span className="text-2xl">🧠</span>
          </div>
        </div>
        <div className="bg-white rounded-lg shadow p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-gray-600">Connections</p>
              <p className="text-xl font-bold text-rose-600">{stats.localConnections}</p>
            </div>
            <span className="text-2xl">🤝</span>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Quick Actions</h2>
        
        {/* Group by category */}
        {['Visa & Documents', 'Culture & Living', 'Social & Connections', 'Career & Tools'].map((category) => {
          const categoryActions = quickActions.filter((action) => action.category === category);
          if (categoryActions.length === 0) return null;
          
          return (
            <div key={category} className="mb-6">
              <h3 className="text-lg font-semibold text-gray-700 mb-3">{category}</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {categoryActions.map((action, index) => (
                  <Link
                    key={index}
                    href={action.href}
                    className="bg-white rounded-lg shadow hover:shadow-lg transition-all p-5 group border border-gray-100 hover:border-primary-300"
                  >
                    <div className="flex items-start gap-3">
                      <span className="text-3xl">{action.icon}</span>
                      <div className="flex-1">
                        <h4 className="font-semibold text-gray-900 group-hover:text-primary-600 transition-colors mb-1 text-sm">
                          {action.title}
                        </h4>
                        <p className="text-xs text-gray-600 leading-relaxed">{action.description}</p>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* Recent Activity */}
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Recent Activity</h2>
        {recentActivity.length > 0 ? (
          <div className="space-y-3">
            {recentActivity.map((activity, index) => (
              <Link
                key={index}
                href={activity.href || '#'}
                className="flex items-center justify-between py-3 border-b border-gray-100 last:border-0 hover:bg-gray-50 px-2 -mx-2 rounded transition-colors"
              >
                <div>
                  <p className="font-medium text-gray-900">{activity.type}</p>
                  <p className="text-sm text-gray-600">{activity.description}</p>
                </div>
                <p className="text-sm text-gray-500">
                  {activity.date.toLocaleDateString()}
                </p>
              </Link>
            ))}
          </div>
        ) : (
          <p className="text-gray-500 text-center py-8">
            No recent activity. Start using the features above!
          </p>
        )}
      </div>
    </div>
  );
}

export default function Dashboard() {
  return (
    <ProtectedRoute>
      <DashboardContent />
    </ProtectedRoute>
  );
}

