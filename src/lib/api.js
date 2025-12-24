/**
 * API utility functions for communicating with FastAPI backend
 */
import axios from 'axios';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

// Create axios instance with default config
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth token to requests if available
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth API
export const authAPI = {
  register: async (userData) => {
    const response = await api.post('/auth/register', userData);
    // Store token so subsequent /auth/me works
    if (response.data.access_token) {
      localStorage.setItem('token', response.data.access_token);
    }
    return response.data;
  },
  
  login: async (credentials) => {
    const response = await api.post('/auth/login', credentials);
    if (response.data.access_token) {
      localStorage.setItem('token', response.data.access_token);
      localStorage.setItem('user', JSON.stringify(response.data.user));
    }
    return response.data;
  },
  
  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },
  
  getCurrentUser: async () => {
    const response = await api.get('/auth/me');
    return response.data;
  },
  
  getUserData: async (userId) => {
    const response = await api.get(`/auth/user/${userId}/data`);
    return response.data;
  },
  
  googleAuth: async (token) => {
    const response = await api.post('/auth/google', { token });
    if (response.data.access_token) {
      localStorage.setItem('token', response.data.access_token);
      localStorage.setItem('user', JSON.stringify(response.data.user));
    }
    return response.data;
  },
};

// Visa API
export const visaAPI = {
  extractVisa: async (formData) => {
    const response = await api.post('/visa/extract-visa', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },
  
  getVisaResult: async (resultId) => {
    const response = await api.get(`/visa/visa-results/${resultId}`);
    return response.data;
  },
  
  getVisaHistory: async (limit = 10) => {
    const response = await api.get(`/visa/visa-history?limit=${limit}`);
    return response.data;
  },
};

// Forms API
export const formsAPI = {
  autofillForm: async (formData) => {
    const response = await api.post('/forms/autofill-form', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },
  
  extractFormFields: async (formData) => {
    const response = await api.post('/forms/extract-form-fields', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },
  
  simpleAutofill: async (fieldNames, userProfile) => {
    const response = await api.post('/forms/simple-autofill', {
      field_names: fieldNames,
      user_profile: userProfile,
    });
    return response.data;
  },
  
  getFormHistory: async (limit = 10) => {
    const response = await api.get(`/forms/form-history?limit=${limit}`);
    return response.data;
  },

  advancedAutofill: async (formFields, userProfile, dryRun = true) => {
    const response = await api.post('/forms/advanced-autofill', {
      form_fields: formFields,
      user_profile: userProfile,
      dry_run: dryRun,
    });
    return response.data;
  },

  analyzeFormRisks: async (filledForm, visaRules) => {
    const response = await api.post('/forms/analyze-form-risks', {
      filled_form: filledForm,
      visa_rules: visaRules,
    });
    return response.data;
  },
};

// Document Validator API
export const validatorAPI = {
  validateDocument: async (formData) => {
    const response = await api.post('/validator/validate-document', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },
  
  checkDocumentQuality: async (formData) => {
    const response = await api.post('/validator/check-document-quality', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },
  
  getValidationHistory: async (limit = 10) => {
    const response = await api.get(`/validator/validation-history?limit=${limit}`);
    return response.data;
  },
  
  getValidationResult: async (resultId) => {
    const response = await api.get(`/validator/validation-result/${resultId}`);
    return response.data;
  },
};

// Cultural Intelligence API
export const cultureAPI = {
  generateCulturalBrief: async (country, specificTopics = []) => {
    const response = await api.post('/culture/cultural-brief', {
      country,
      specific_topics: specificTopics,
    });
    return response.data;
  },
  
  getCulturalBriefByCountry: async (country) => {
    const response = await api.get(`/culture/cultural-brief/${country}`);
    return response.data;
  },
  
  listCulturalBriefs: async (limit = 20) => {
    const response = await api.get(`/culture/cultural-briefs?limit=${limit}`);
    return response.data;
  },
  
  getUserCulturalHistory: async (limit = 10) => {
    const response = await api.get(`/culture/user-cultural-history?limit=${limit}`);
    return response.data;
  },
  
  getPopularCountries: async () => {
    const response = await api.get('/culture/popular-countries');
    return response.data;
  },
};

// Resume Converter API
export const resumeAPI = {
  convertResume: async (formData) => {
    const response = await api.post('/resume/convert-resume', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },
  
  getCountryGuidelines: async (country) => {
    const response = await api.get(`/resume/country-guidelines/${country}`);
    return response.data;
  },
  
  validateResumeLength: async (formData) => {
    const response = await api.post('/resume/validate-resume-length', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },
  
  getResumeHistory: async (limit = 10) => {
    const response = await api.get(`/resume/resume-history?limit=${limit}`);
    return response.data;
  },
  
  getResumeResult: async (resultId) => {
    const response = await api.get(`/resume/resume-result/${resultId}`);
    return response.data;
  },
  
  getSupportedCountries: async () => {
    const response = await api.get('/resume/supported-countries');
    return response.data;
  },
};

// Translation API
export const translateAPI = {
  translateText: async (text, sourceLanguage, targetLanguage) => {
    const response = await api.post('/translate/translate-text', {
      text,
      source_language: sourceLanguage,
      target_language: targetLanguage,
    });
    return response.data;
  },
  
  translateVoice: async (text, sourceLanguage, targetLanguage, voiceId = null) => {
    const response = await api.post('/translate/translate-voice', {
      text,
      source_language: sourceLanguage,
      target_language: targetLanguage,
      voice_id: voiceId,
    });
    return response.data;
  },
  
  getSupportedLanguages: async () => {
    const response = await api.get('/translate/supported-languages');
    return response.data;
  },
  
  getAvailableVoices: async () => {
    const response = await api.get('/translate/available-voices');
    return response.data;
  },
};

// Culture & Living Intelligence API (Enhanced)
export const cultureLivingAPI = {
  // 1. Deep Cultural Mindset
  analyzeCulturalMindset: async (country, homeCountry = null) => {
    const response = await api.post('/culture-living/cultural-mindset', {
      country,
      home_country: homeCountry,
    });
    return response.data;
  },
  
  // 2. Lifestyle Guide
  getLifestyleGuide: async (country, city, userProfile) => {
    const response = await api.post('/culture-living/lifestyle-guide', {
      country,
      city,
      user_profile: userProfile,
    });
    return response.data;
  },
  
  // 3. Food Culture
  getFoodCultureGuide: async (country, cuisineType = null) => {
    const response = await api.post('/culture-living/food-culture', {
      country,
      cuisine_type: cuisineType,
    });
    return response.data;
  },
  
  // 4. Tourism Intelligence
  getTourismIntelligence: async (country, city, interests) => {
    const response = await api.post('/culture-living/tourism-intelligence', {
      country,
      city,
      interests,
    });
    return response.data;
  },
  
  // 5. Social Interaction
  getSocialInteractionGuide: async (country, context = null) => {
    const response = await api.post('/culture-living/social-interaction', {
      country,
      context,
    });
    return response.data;
  },
  
  // 6. Dress Code
  getDressCodeGuide: async (country, city, occasions) => {
    const response = await api.post('/culture-living/dress-code', {
      country,
      city,
      occasions,
    });
    return response.data;
  },
  
  // 7. Legal Safety
  getLegalSafetyGuide: async (country) => {
    const response = await api.get(`/culture-living/legal-safety/${country}`);
    return response.data;
  },
  
  // 8. Language Coach
  getLanguageCoach: async (country, nativeLanguage, scenarios) => {
    const response = await api.post('/culture-living/language-coach', {
      country,
      native_language: nativeLanguage,
      scenarios,
    });
    return response.data;
  },
  
  // 9. Scenario Simulator
  simulateScenario: async (scenarioType, country, context) => {
    const response = await api.post('/culture-living/simulate-scenario', {
      scenario_type: scenarioType,
      country,
      context,
    });
    return response.data;
  },
  
  // 10. City & Neighborhood
  getCityNeighborhoodGuide: async (country, city, userProfile) => {
    const response = await api.post('/culture-living/city-neighborhood', {
      country,
      city,
      user_profile: userProfile,
    });
    return response.data;
  },
  
  // 11. Social Integration
  getSocialIntegrationTips: async (country, city, userProfile) => {
    const response = await api.post('/culture-living/social-integration', {
      country,
      city,
      user_profile: userProfile,
    });
    return response.data;
  },
  
  // 12. Country Copilot
  askCopilot: async (userQuery, country, userProfile, context = null) => {
    const response = await api.post('/culture-living/copilot-ask', {
      query: userQuery,
      country,
      context: context || {},
    });
    return response.data;
  },
};

// Local Connector API (Smart People Matching)
export const localConnectorAPI = {
  createMatchingProfile: async (userProfile) => {
    const response = await api.post('/local-connector/create-matching-profile', userProfile);
    return response.data;
  },

  findConnectionMatches: async (targetCountry, targetCity, connectionTypes, availableProfiles) => {
    const response = await api.post('/local-connector/find-connection-matches', {
      target_country: targetCountry,
      target_city: targetCity,
      connection_types: connectionTypes,
      available_profiles: availableProfiles,
    });
    return response.data;
  },

  explainMatchConnection: async (userBId, userBProfile) => {
    const response = await api.post('/local-connector/explain-match-connection', {
      user_b_id: userBId,
      user_b_profile: userBProfile,
    });
    return response.data;
  },

  getConnectionRecommendations: async (country, city, numRecommendations = 5) => {
    const response = await api.post('/local-connector/connection-recommendations', {
      country,
      city,
      num_recommendations: numRecommendations,
    });
    return response.data;
  },

  matchByInterest: async (interest, availableProfiles) => {
    const response = await api.post('/local-connector/match-by-interest', {
      interest,
      available_profiles: availableProfiles,
    });
    return response.data;
  },

  getIntroductionTips: async (matchedUserProfile, matchExplanation) => {
    const response = await api.post('/local-connector/introduction-tips', {
      matched_user_profile: matchedUserProfile,
      match_explanation: matchExplanation,
    });
    return response.data;
  },
};

// General API
export const generalAPI = {
  healthCheck: async () => {
    const response = await api.get('/health');
    return response.data;
  },
  
  apiTest: async () => {
    const response = await api.get('/api-test');
    return response.data;
  },
};

export default api;

