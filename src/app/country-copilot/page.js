'use client';

import { useState, useRef, useEffect } from 'react';
import ProtectedRoute from '@/components/ProtectedRoute';
import LoadingSpinner from '@/components/LoadingSpinner';
import { cultureLivingAPI } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import { extractErrorMessage } from '@/utils/errorHandler';

function CountryCopilotContent() {
  const { user } = useAuth();
  const [query, setQuery] = useState('');
  const [country, setCountry] = useState('');
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const messagesEndRef = useRef(null);

  const userProfile = {
    full_name: user?.full_name || '',
    email: user?.email || '',
    country: user?.country || '',
    phone: user?.phone || '',
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!query.trim() || !country.trim() || loading) return;

    const userMessage = { role: 'user', content: query, country };
    setMessages((prev) => [...prev, userMessage]);
    setQuery('');
    setLoading(true);
    setError('');

    try {
      const response = await cultureLivingAPI.askCopilot(query, country, userProfile);
      const answer = response.answer || response;
      const aiMessage = {
        role: 'assistant',
        content: typeof answer === 'string' ? answer : (answer.answer || JSON.stringify(answer, null, 2)),
        queryType: answer?.query_type,
        actionableSteps: answer?.actionable_steps || [],
        relatedQueries: answer?.related_queries || [],
      };
      setMessages((prev) => [...prev, aiMessage]);
    } catch (err) {
      const errorMsg = extractErrorMessage(err, 'Error processing query');
      setError(errorMsg);
      setMessages((prev) => [...prev, { role: 'error', content: errorMsg }]);
    } finally {
      setLoading(false);
    }
  };

  const exampleQueries = [
    "Can I wear shorts in public?",
    "Is it rude to say no here?",
    "How do locals react to foreigners?",
    "Is bargaining allowed in markets?",
    "What are the tipping rules?",
    "Can I work part-time on this visa?",
    "What are common scams to avoid?",
    "How should I behave in my first office meeting?",
  ];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-gray-900 mb-2">
          🧠 Country Copilot
        </h1>
        <p className="text-lg text-gray-600">
          Ask anything about a country - culture, living, laws, behavior, and more
        </p>
      </div>

      {/* Country Input */}
      <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Country *
        </label>
        <input
          type="text"
          value={country}
          onChange={(e) => setCountry(e.target.value)}
          placeholder="e.g., Japan, Germany, UAE"
          className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-transparent"
        />
      </div>

      {/* Chat Interface */}
      <div className="bg-white rounded-lg shadow-lg mb-6" style={{ height: '500px', display: 'flex', flexDirection: 'column' }}>
        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {messages.length === 0 && (
            <div className="text-center text-gray-500 mt-20">
              <p className="text-lg mb-4">Start asking questions about {country || 'a country'}!</p>
              <div className="grid grid-cols-2 gap-2 mt-4">
                {exampleQueries.slice(0, 4).map((example, idx) => (
                  <button
                    key={idx}
                    onClick={() => {
                      setQuery(example);
                      setCountry(country || 'Japan');
                    }}
                    className="text-sm text-left px-3 py-2 bg-gray-100 hover:bg-gray-200 rounded-md transition-colors"
                  >
                    {example}
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((msg, idx) => (
            <div
              key={idx}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[80%] rounded-lg px-4 py-2 ${
                  msg.role === 'user'
                    ? 'bg-primary-600 text-white'
                    : msg.role === 'error'
                    ? 'bg-red-100 text-red-700'
                    : 'bg-gray-100 text-gray-900'
                }`}
              >
                <p className="whitespace-pre-wrap">{msg.content}</p>
                {msg.actionableSteps && msg.actionableSteps.length > 0 && (
                  <div className="mt-2 pt-2 border-t border-gray-300">
                    <p className="font-semibold text-sm mb-1">Actionable Steps:</p>
                    <ul className="list-disc list-inside text-sm space-y-1">
                      {msg.actionableSteps.map((step, i) => (
                        <li key={i}>{step}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex justify-start">
              <div className="bg-gray-100 rounded-lg px-4 py-2">
                <LoadingSpinner size="sm" text="Thinking..." />
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input Form */}
        <form onSubmit={handleSend} className="border-t border-gray-200 p-4">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-2 rounded-md mb-2 text-sm">
              {typeof error === 'string' ? error : JSON.stringify(error)}
            </div>
          )}
          <div className="flex gap-2">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Ask anything about the country..."
              disabled={loading || !country.trim()}
              className="flex-1 px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-transparent disabled:bg-gray-100"
            />
            <button
              type="submit"
              disabled={loading || !query.trim() || !country.trim()}
              className="px-6 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              Send
            </button>
          </div>
        </form>
      </div>

      {/* Example Queries */}
      <div className="bg-white rounded-lg shadow-lg p-6">
        <h3 className="text-lg font-semibold mb-4">Example Questions</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
          {exampleQueries.map((example, idx) => (
            <button
              key={idx}
              onClick={() => {
                setQuery(example);
                if (!country) setCountry('Japan');
              }}
              className="text-sm text-left px-3 py-2 bg-gray-50 hover:bg-gray-100 rounded-md transition-colors border border-gray-200"
            >
              {example}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function CountryCopilot() {
  return (
    <ProtectedRoute>
      <CountryCopilotContent />
    </ProtectedRoute>
  );
}

