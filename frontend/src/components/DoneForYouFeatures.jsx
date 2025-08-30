// Done-For-You Features and AI Audit System
// Complete automation and hands-off implementation for SMEs

import React, { useState, useEffect } from 'react';
import { revenueTracker } from './RevenueAnalytics.jsx';

// AI Audit System
const AIAuditSystem = () => {
  const [auditStep, setAuditStep] = useState(1);
  const [auditData, setAuditData] = useState({
    businessName: '',
    industry: '',
    employeeCount: '',
    monthlyRevenue: '',
    biggestChallenge: '',
    currentTools: '',
    timeSpentOnAdmin: '',
    email: '',
    phone: ''
  });
  const [auditResults, setAuditResults] = useState(null);

  const auditQuestions = [
    {
      step: 1,
      title: "Tell us about your business",
      questions: [
        { field: 'businessName', label: 'Business Name', type: 'text', required: true },
        { field: 'industry', label: 'Industry', type: 'select', options: ['Dental', 'Restaurant', 'Retail', 'HVAC', 'Salon', 'Accounting', 'Other'], required: true },
        { field: 'employeeCount', label: 'Number of Employees', type: 'select', options: ['1-5', '6-15', '16-25', '26-50'], required: true }
      ]
    },
    {
      step: 2,
      title: "Current business situation",
      questions: [
        { field: 'monthlyRevenue', label: 'Monthly Revenue', type: 'select', options: ['Under $10K', '$10K-$25K', '$25K-$50K', '$50K-$100K', 'Over $100K'], required: true },
        { field: 'biggestChallenge', label: 'Biggest Business Challenge', type: 'select', options: ['Manual scheduling/booking', 'Inventory management', 'Customer follow-up', 'Administrative tasks', 'Staff coordination', 'Marketing/lead generation'], required: true },
        { field: 'timeSpentOnAdmin', label: 'Hours per week on admin tasks', type: 'select', options: ['5-10 hours', '10-20 hours', '20-30 hours', '30+ hours'], required: true }
      ]
    },
    {
      step: 3,
      title: "Contact information",
      questions: [
        { field: 'email', label: 'Email Address', type: 'email', required: true },
        { field: 'phone', label: 'Phone Number (optional)', type: 'tel', required: false }
      ]
    }
  ];

  const handleInputChange = (field, value) => {
    setAuditData(prev => ({ ...prev, [field]: value }));
  };

  const handleNextStep = () => {
    const currentQuestions = auditQuestions.find(q => q.step === auditStep);
    const requiredFields = currentQuestions.questions.filter(q => q.required).map(q => q.field);
    
    const missingFields = requiredFields.filter(field => !auditData[field]);
    
    if (missingFields.length > 0) {
      alert('Please fill in all required fields');
      return;
    }

    if (auditStep < 3) {
      setAuditStep(auditStep + 1);
      revenueTracker.trackEvent('audit_step_completed', { step: auditStep, industry: auditData.industry });
    } else {
      generateAuditResults();
    }
  };

  const generateAuditResults = () => {
    // Simulate AI analysis
    const industryMetrics = {
      'Dental': { avgSavings: 1850, avgTimeSpent: 18, automationPotential: 75 },
      'Restaurant': { avgSavings: 1800, avgTimeSpent: 25, automationPotential: 68 },
      'Retail': { avgSavings: 2400, avgTimeSpent: 20, automationPotential: 82 },
      'HVAC': { avgSavings: 3200, avgTimeSpent: 22, automationPotential: 70 },
      'Salon': { avgSavings: 1600, avgTimeSpent: 15, automationPotential: 65 },
      'Accounting': { avgSavings: 4000, avgTimeSpent: 35, automationPotential: 90 }
    };

    const metrics = industryMetrics[auditData.industry] || industryMetrics['Retail'];
    
    const results = {
      potentialSavings: metrics.avgSavings,
      timeToSave: metrics.avgTimeSpent,
      automationScore: metrics.automationPotential,
      recommendations: [
        `Automate ${auditData.biggestChallenge.toLowerCase()} to save ${Math.floor(metrics.avgTimeSpent * 0.6)} hours/week`,
        `Implement AI scheduling system for ${auditData.industry.toLowerCase()} businesses`,
        `Set up automated customer follow-up sequences`,
        `Create automated reporting and analytics dashboard`
      ],
      implementationPlan: {
        week1: 'AI system setup and basic automation implementation',
        week2: 'Custom workflow configuration for your business',
        week3: 'Staff training and system optimization',
        week4: 'Performance monitoring and fine-tuning'
      },
      roi: {
        investment: 297,
        monthlyReturn: metrics.avgSavings,
        paybackDays: Math.ceil(297 / (metrics.avgSavings / 30)),
        annualROI: Math.round((metrics.avgSavings * 12 / 297 - 1) * 100)
      }
    };

    setAuditResults(results);
    revenueTracker.trackEvent('audit_completed', { 
      industry: auditData.industry, 
      potential_savings: results.potentialSavings 
    });
  };

  const currentQuestions = auditQuestions.find(q => q.step === auditStep);

  return (
    <div className="max-w-2xl mx-auto p-6">
      {!auditResults ? (
        <div className="bg-white rounded-2xl p-8 shadow-lg">
          {/* Progress Bar */}
          <div className="mb-8">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-neutral-600">Step {auditStep} of 3</span>
              <span className="text-sm text-neutral-600">{Math.round((auditStep / 3) * 100)}% Complete</span>
            </div>
            <div className="w-full bg-neutral-200 rounded-full h-2">
              <div 
                className="bg-trust-blue h-2 rounded-full transition-all duration-300"
                style={{ width: `${(auditStep / 3) * 100}%` }}
              ></div>
            </div>
          </div>

          <h2 className="headline-2 text-trust-blue mb-6 text-center">
            {currentQuestions.title}
          </h2>

          <div className="space-y-6">
            {currentQuestions.questions.map((question, index) => (
              <div key={index}>
                <label className="block text-sm font-medium text-neutral-700 mb-2">
                  {question.label} {question.required && <span className="text-red-500">*</span>}
                </label>
                
                {question.type === 'select' ? (
                  <select
                    value={auditData[question.field]}
                    onChange={(e) => handleInputChange(question.field, e.target.value)}
                    className="w-full p-3 border border-neutral-300 rounded-lg focus:border-trust-blue focus:outline-none"
                    required={question.required}
                  >
                    <option value="">Select...</option>
                    {question.options.map(option => (
                      <option key={option} value={option}>{option}</option>
                    ))}
                  </select>
                ) : (
                  <input
                    type={question.type}
                    value={auditData[question.field]}
                    onChange={(e) => handleInputChange(question.field, e.target.value)}
                    className="w-full p-3 border border-neutral-300 rounded-lg focus:border-trust-blue focus:outline-none"
                    required={question.required}
                  />
                )}
              </div>
            ))}
          </div>

          <div className="flex justify-between mt-8">
            {auditStep > 1 && (
              <button
                onClick={() => setAuditStep(auditStep - 1)}
                className="cta-secondary px-6 py-3"
              >
                ← Previous
              </button>
            )}
            
            <button
              onClick={handleNextStep}
              className="cta-primary px-6 py-3 ml-auto"
            >
              {auditStep === 3 ? 'Generate My AI Audit →' : 'Next Step →'}
            </button>
          </div>
        </div>
      ) : (
        <AIAuditResults results={auditResults} businessData={auditData} />
      )}
    </div>
  );
};

// AI Audit Results Component
const AIAuditResults = ({ results, businessData }) => {
  const [showImplementation, setShowImplementation] = useState(false);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="bg-gradient-to-r from-trust-blue to-growth-teal text-white rounded-2xl p-8 text-center">
        <h1 className="headline-1 mb-4">🎯 Your AI Audit Results</h1>
        <p className="body-large opacity-90">
          Custom analysis for {businessData.businessName}
        </p>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl p-6 shadow-lg text-center">
          <div className="text-3xl font-bold text-green-600 mb-2">
            ${results.potentialSavings.toLocaleString()}/mo
          </div>
          <div className="text-neutral-600">Potential Monthly Savings</div>
        </div>
        
        <div className="bg-white rounded-xl p-6 shadow-lg text-center">
          <div className="text-3xl font-bold text-trust-blue mb-2">
            {results.timeToSave} hrs/week
          </div>
          <div className="text-neutral-600">Time You'll Save</div>
        </div>
        
        <div className="bg-white rounded-xl p-6 shadow-lg text-center">
          <div className="text-3xl font-bold text-urgency-coral mb-2">
            {results.automationScore}%
          </div>
          <div className="text-neutral-600">Automation Potential</div>
        </div>
      </div>

      {/* ROI Analysis */}
      <div className="bg-white rounded-xl p-8 shadow-lg">
        <h3 className="headline-3 text-trust-blue mb-6">💰 Your ROI Analysis</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
          <div className="text-center">
            <div className="text-2xl font-bold text-trust-blue">${results.roi.investment}</div>
            <div className="text-sm text-neutral-600">Investment</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600">${results.roi.monthlyReturn.toLocaleString()}</div>
            <div className="text-sm text-neutral-600">Monthly Return</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-urgency-coral">{results.roi.paybackDays}</div>
            <div className="text-sm text-neutral-600">Days to Break Even</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-trust-blue">{results.roi.annualROI}%</div>
            <div className="text-sm text-neutral-600">Annual ROI</div>
          </div>
        </div>

        <div className="bg-green-50 rounded-lg p-4 text-center">
          <h4 className="font-bold text-green-800 mb-2">Bottom Line Impact:</h4>
          <p className="text-green-700">
            Your AI system will pay for itself in {results.roi.paybackDays} days and save you 
            <strong> ${(results.roi.monthlyReturn * 12).toLocaleString()} annually</strong>
          </p>
        </div>
      </div>

      {/* Recommendations */}
      <div className="bg-white rounded-xl p-8 shadow-lg">
        <h3 className="headline-3 text-trust-blue mb-6">🎯 Your Custom AI Recommendations</h3>
        
        <div className="space-y-4">
          {results.recommendations.map((recommendation, index) => (
            <div key={index} className="flex items-start gap-3 p-4 bg-trust-blue-50 rounded-lg">
              <div className="w-6 h-6 bg-trust-blue text-white rounded-full flex items-center justify-center text-sm font-bold mt-1">
                {index + 1}
              </div>
              <p className="text-neutral-700">{recommendation}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Implementation Plan */}
      <div className="bg-white rounded-xl p-8 shadow-lg">
        <h3 className="headline-3 text-trust-blue mb-6">📅 Your 4-Week Implementation Plan</h3>
        
        <div className="space-y-4">
          {Object.entries(results.implementationPlan).map(([week, description], index) => (
            <div key={index} className="flex items-start gap-4 p-4 border border-neutral-200 rounded-lg">
              <div className="w-12 h-12 bg-growth-teal text-white rounded-lg flex items-center justify-center font-bold">
                W{index + 1}
              </div>
              <div>
                <h4 className="font-semibold text-neutral-800 capitalize">{week}</h4>
                <p className="text-neutral-600">{description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* CTA Section */}
      <div className="bg-gradient-to-r from-urgency-coral to-trust-blue text-white rounded-xl p-8 text-center">
        <h3 className="headline-3 mb-4 text-white">Ready to Implement Your AI System?</h3>
        <p className="body-large mb-6 opacity-90">
          Get everything set up for you with our Done-For-You implementation
        </p>
        
        <div className="flex flex-col sm:flex-row gap-4 justify-center max-w-lg mx-auto">
          <button 
            onClick={() => setShowImplementation(true)}
            className="bg-white text-urgency-coral px-8 py-4 rounded-lg font-bold text-lg"
          >
            Yes, Set It Up For Me →
          </button>
          
          <button className="bg-transparent border-2 border-white text-white px-8 py-4 rounded-lg font-bold text-lg">
            I'll Do It Myself
          </button>
        </div>
        
        <p className="text-sm opacity-75 mt-4">
          ⏰ Limited time: Free implementation setup (normally $997)
        </p>
      </div>

      {/* Done-For-You Modal */}
      {showImplementation && (
        <DoneForYouModal 
          onClose={() => setShowImplementation(false)} 
          auditResults={results}
          businessData={businessData}
        />
      )}
    </div>
  );
};

// Done-For-You Implementation Modal
const DoneForYouModal = ({ onClose, auditResults, businessData }) => {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-2xl w-full max-h-screen overflow-y-auto">
        <div className="p-8">
          <div className="flex justify-between items-start mb-6">
            <h2 className="headline-2 text-trust-blue">Done-For-You Implementation</h2>
            <button onClick={onClose} className="text-neutral-400 hover:text-neutral-600">
              <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
              </svg>
            </button>
          </div>

          <div className="bg-urgency-coral-50 rounded-lg p-6 mb-6">
            <h3 className="font-bold text-urgency-coral mb-3">🎯 Perfect for {businessData.businessName}</h3>
            <p className="text-urgency-coral-700">
              We'll implement your complete AI system based on your audit results. 
              You sit back and watch your business transform.
            </p>
          </div>

          <div className="space-y-6">
            <div>
              <h4 className="font-bold text-neutral-800 mb-3">✅ What We Do For You:</h4>
              <ul className="space-y-2">
                <li className="flex items-start gap-2">
                  <span className="text-green-600">•</span>
                  <span>Complete AI system setup customized for {businessData.industry} businesses</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-green-600">•</span>
                  <span>Integrate with your existing tools and systems</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-green-600">•</span>
                  <span>Configure all automation workflows based on your audit</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-green-600">•</span>
                  <span>Train your team on the new systems</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-green-600">•</span>
                  <span>30-day monitoring and optimization</span>
                </li>
              </ul>
            </div>

            <div className="bg-gradient-to-r from-trust-blue-50 to-growth-teal-50 rounded-lg p-6">
              <div className="flex items-center justify-between mb-4">
                <h4 className="font-bold text-trust-blue">Investment:</h4>
                <div className="text-right">
                  <div className="text-2xl font-bold text-green-600">FREE</div>
                  <div className="text-sm text-neutral-600 line-through">Normally $997</div>
                </div>
              </div>
              <p className="text-sm text-neutral-600">
                Limited time offer for audit participants only
              </p>
            </div>

            <div>
              <h4 className="font-bold text-neutral-800 mb-3">🚀 Your Results Timeline:</h4>
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-trust-blue text-white rounded-full flex items-center justify-center text-sm font-bold">1</div>
                  <span><strong>Week 1:</strong> Complete setup and integration</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-growth-teal text-white rounded-full flex items-center justify-center text-sm font-bold">2</div>
                  <span><strong>Week 2:</strong> Team training and optimization</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-urgency-coral text-white rounded-full flex items-center justify-center text-sm font-bold">3</div>
                  <span><strong>Week 3-4:</strong> See ${auditResults.potentialSavings.toLocaleString()}/month savings</span>
                </div>
              </div>
            </div>
          </div>

          <div className="flex gap-4 mt-8">
            <button 
              onClick={onClose}
              className="cta-secondary flex-1 py-3"
            >
              I'll Set It Up Myself
            </button>
            <button 
              onClick={() => {
                revenueTracker.trackEvent('done_for_you_selected', { 
                  industry: businessData.industry,
                  potential_savings: auditResults.potentialSavings 
                });
                // Handle Done-For-You purchase
              }}
              className="cta-urgency flex-1 py-3"
            >
              Yes, Do It For Me →
            </button>
          </div>

          <p className="text-center text-xs text-neutral-500 mt-4">
            ⏰ This free setup offer expires in 24 hours
          </p>
        </div>
      </div>
    </div>
  );
};

export { AIAuditSystem, AIAuditResults, DoneForYouModal };
export default AIAuditSystem;