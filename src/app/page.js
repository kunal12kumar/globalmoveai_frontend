import Link from 'next/link';

export default function Home() {
  const features = [
    {
      icon: '📄',
      title: 'Visa Requirement Extractor',
      description: 'Extract visa requirements from documents and URLs using AI-powered OCR and analysis.',
      href: '/visa-extractor',
      color: 'blue',
    },
    {
      icon: '✍️',
      title: 'AI Form Autofill',
      description: 'Automatically fill visa and immigration forms using your profile data.',
      href: '/form-autofill',
      color: 'green',
    },
    {
      icon: '✅',
      title: 'Document Validator',
      description: 'Validate passports, IDs, and visa documents for completeness and accuracy.',
      href: '/document-validator',
      color: 'purple',
    },
    {
      icon: '🌏',
      title: 'Cultural Intelligence',
      description: 'Learn about customs, etiquette, and cultural norms for any country.',
      href: '/culture-guide',
      color: 'orange',
    },
    {
      icon: '🌍',
      title: 'Country Intelligence Hub',
      description: 'Comprehensive culture, living, tourism, food, social behavior, and lifestyle intelligence.',
      href: '/country-intelligence',
      color: 'indigo',
    },
    {
      icon: '🧠',
      title: 'Country Copilot',
      description: 'Ask anything about a country - culture, living, laws, behavior, and more. Your AI travel companion.',
      href: '/country-copilot',
      color: 'purple',
    },
    {
      icon: '🤝',
      title: 'AI Local Connector',
      description: 'Smart people matching to connect with locals, expats, travelers, and build meaningful relationships.',
      href: '/local-connector',
      color: 'pink',
    },
    {
      icon: '📝',
      title: 'Resume Converter',
      description: 'Convert your resume to match the format and expectations of any country.',
      href: '/resume-converter',
      color: 'indigo',
    },
    {
      icon: '🗣️',
      title: 'Voice Translator',
      description: 'Translate text and generate voice output in multiple languages.',
      href: '/translator',
      color: 'teal',
    },
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-primary-600 to-primary-800 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
          <div className="text-center">
            <h1 className="text-5xl md:text-6xl font-bold mb-6 animate-fadeIn">
              Welcome to GlobalMove AI
            </h1>
            <p className="text-xl md:text-2xl mb-8 text-primary-100 max-w-3xl mx-auto">
              Your Advanced AI-Powered Global Mobility Assistant
            </p>
            <p className="text-lg mb-12 text-primary-50 max-w-2xl mx-auto">
              Navigate visa requirements, fill forms automatically, validate documents,
              understand cultures, live like a local, and adapt resumes for global opportunities.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                href="/dashboard"
                className="px-8 py-4 bg-white text-primary-600 rounded-lg font-semibold hover:bg-primary-50 transition-colors shadow-lg"
              >
                Get Started
              </Link>
              <Link
                href="/api-test"
                className="px-8 py-4 bg-primary-700 text-white rounded-lg font-semibold hover:bg-primary-600 transition-colors border-2 border-white"
              >
                Test API
              </Link>
            </div>
          </div>
        </div>
        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 120" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path
              d="M0 120L60 105C120 90 240 60 360 45C480 30 600 30 720 37.5C840 45 960 60 1080 67.5C1200 75 1320 75 1380 75L1440 75V120H1380C1320 120 1200 120 1080 120C960 120 840 120 720 120C600 120 480 120 360 120C240 120 120 120 60 120H0Z"
              fill="rgb(var(--background-start-rgb))"
            />
          </svg>
        </div>
      </section>

      {/* Features Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold text-gray-900 mb-4">
            Powerful Features for Global Mobility
          </h2>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Everything you need to navigate international opportunities with confidence
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <Link
              key={index}
              href={feature.href}
              className="group bg-white rounded-xl shadow-md hover:shadow-xl transition-all duration-300 p-8 hover:-translate-y-1"
            >
              <div className="text-5xl mb-4">{feature.icon}</div>
              <h3 className="text-xl font-bold text-gray-900 mb-3 group-hover:text-primary-600 transition-colors">
                {feature.title}
              </h3>
              <p className="text-gray-600">{feature.description}</p>
              <div className="mt-4 flex items-center text-primary-600 font-medium">
                <span>Learn more</span>
                <svg
                  className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M13 7l5 5m0 0l-5 5m5-5H6"
                  />
                </svg>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-gradient-to-r from-primary-600 to-purple-600 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Ready to Start Your Global Journey?
          </h2>
          <p className="text-xl mb-8 text-primary-50 max-w-2xl mx-auto">
            Join thousands of users who trust GlobalMove AI for their international mobility needs
          </p>
          <Link
            href="/dashboard"
            className="inline-block px-8 py-4 bg-white text-primary-600 rounded-lg font-semibold hover:bg-primary-50 transition-colors shadow-lg"
          >
            Access Dashboard
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="text-center">
            <div className="flex items-center justify-center space-x-2 mb-4">
              <span className="text-3xl">🌍</span>
              <span className="text-2xl font-bold">GlobalMove AI</span>
            </div>
            <p className="text-gray-400 mb-4">
              Advanced Global Mobility Assistant powered by AI
            </p>
            <p className="text-sm text-gray-500">
              © 2025 GlobalMove AI. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}

