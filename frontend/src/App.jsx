import { useState, useEffect } from 'react'
import SEOSchema from './components/SEOSchema.jsx'
import PaymentFlow from './components/PaymentFlow.jsx'
import EmailCapture from './components/EmailCapture.jsx'
import UpgradeFlow from './components/UpgradeFlow.jsx'
import { revenueTracker } from './components/RevenueAnalytics.jsx'
import { useFreemiumAnalytics } from './lib/FreemiumAnalytics.js'
import { pricingTiers } from './data/monetizationEngine.js'
import './styles/design-system.css'
import './App.css'

// Industry detection based on IP geolocation
const detectUserIndustry = async () => {
  try {
    // Simulated industry detection - in production, use IP geolocation service
    const industries = ['dental', 'restaurant', 'retail', 'hvac', 'salon', 'accounting'];
    return industries[Math.floor(Math.random() * industries.length)];
  } catch {
    return 'business'; // fallback
  }
};

const industryConfig = {
  dental: {
    headline: 'Your 5-Step AI Profit Path for Dental Practices',
    pain: 'Tired of no-shows killing your revenue?',
    solution: 'How Dr. Maria cut no-shows 37% in 14 days',
    action: 'Upload calendar → Get AI reminders → Save $2,100/month',
    counter: '142 dental practices saved $18,300 avg.'
  },
  restaurant: {
    headline: 'Your 5-Step AI Profit Path for Restaurants',
    pain: 'Struggling with inventory waste?',
    solution: 'How Tony\'s Pizzeria cut food costs 28% in 3 weeks',
    action: 'Connect POS → Get AI predictions → Reduce waste 30%',
    counter: '89 restaurants saved $12,500 avg.'
  },
  retail: {
    headline: 'Your 5-Step AI Profit Path for Retail Stores',
    pain: 'Lost sales due to stockouts?',
    solution: 'How Sarah\'s Boutique boosted sales 41% with AI',
    action: 'Upload sales data → Get reorder alerts → Never miss sales',
    counter: '203 stores increased revenue $15,800 avg.'
  },
  hvac: {
    headline: 'Your 5-Step AI Profit Path for HVAC Companies',
    pain: 'Wasting time on manual scheduling?',
    solution: 'How Mike\'s HVAC (8 employees) automated 60% of calls',
    action: 'Connect calendar → Set AI dispatcher → Save 15 hours/week',
    counter: '67 HVAC companies saved $22,400 avg.'
  },
  salon: {
    headline: 'Your 5-Step AI Profit Path for Salons & Spas',
    pain: 'Losing clients to last-minute cancellations?',
    solution: 'How Lisa\'s Salon filled 85% of cancelled slots',
    action: 'Set booking rules → AI finds replacements → Maximize chairs',
    counter: '156 salons increased bookings $8,900 avg.'
  },
  accounting: {
    headline: 'Your 5-Step AI Profit Path for Accounting Firms',
    pain: 'Drowning in manual data entry?',
    solution: 'How Thompson CPA cut processing time 52%',
    action: 'Upload receipts → AI categorizes → Bill more clients',
    counter: '78 firms saved 25 hours/week avg.'
  },
  business: {
    headline: 'Your 5-Step AI Profit Path for Small Businesses',
    pain: 'Overwhelmed by manual business tasks?',
    solution: 'How 500+ SMEs automated their way to 35% more profit',
    action: 'Choose your pain point → Get AI solution → See results in 14 days',
    counter: '1,247 businesses saved $16,200 avg.'
  }
};

function App() {
  const [userIndustry, setUserIndustry] = useState('business');
  const [isLoading, setIsLoading] = useState(true);
  const [showAuditForm, setShowAuditForm] = useState(false);
  const [showPaymentFlow, setShowPaymentFlow] = useState(false);
  const [showEmailCapture, setShowEmailCapture] = useState(false);
  const [showUpgradeFlow, setShowUpgradeFlow] = useState(false);
  const [user, setUser] = useState(null);
  const [upgradeOffer, setUpgradeOffer] = useState(null);
  
  const config = industryConfig[userIndustry];
  const { track, getProgress, getConversionScore } = useFreemiumAnalytics(user?.id, user?.tier);

  useEffect(() => {
    detectUserIndustry().then(industry => {
      setUserIndustry(industry);
      setIsLoading(false);
      
      // Track industry detection
      revenueTracker.trackEvent('industry_detected', { industry });
    });
  }, []);

  // Track pricing section view
  useEffect(() => {
    const handleScroll = () => {
      const pricingSection = document.getElementById('pricing');
      if (pricingSection) {
        const rect = pricingSection.getBoundingClientRect();
        if (rect.top <= window.innerHeight && rect.bottom >= 0) {
          revenueTracker.trackPricingView(userIndustry);
          window.removeEventListener('scroll', handleScroll); // Track only once
        }
      }
    };
    
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [userIndustry]);

  const handleStartAudit = () => {
    // Show email capture for free audit
    setShowEmailCapture(true);
    track('audit_form_opened', { industry: userIndustry });
  };

  const handleStartPurchase = () => {
    setShowPaymentFlow(true);
    track('purchase_flow_started', { industry: userIndustry });
  };

  // Handle free signup
  const handleFreeSignup = async (signupData) => {
    try {
      const response = await fetch('/api/freemium/signup/free', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...signupData,
          business_type: userIndustry,
          source: 'website',
          campaign: 'free_audit'
        }),
      });
      
      const result = await response.json();
      
      if (result.success) {
        setUser(result.user);
        setShowEmailCapture(false);
        track('free_signup_completed', { 
          user_id: result.user.id,
          tier: result.user.tier,
          industry: userIndustry 
        });
        
        // Show success message or redirect to dashboard
        alert('Welcome! Check your email for instant access to your AI Starter Kit.');
      } else {
        alert(result.error || 'Signup failed. Please try again.');
      }
    } catch (error) {
      console.error('Signup error:', error);
      alert('Something went wrong. Please try again.');
    }
  };

  // Handle upgrade triggers
  const handleUpgradeTrigger = (trigger) => {
    if (!user) return;
    
    // Determine upgrade offer based on trigger
    const offer = {
      trigger,
      targetTier: 'ai_velocity_accelerator',
      discount: trigger === 'module_1_completed' ? 0.2 : 0.15,
      headline: trigger === 'module_1_completed' 
        ? '🎉 You Completed Module 1! Ready for the Full System?' 
        : '🚀 Ready to Unlock Your Full AI Potential?',
      timeLimit: 60 // minutes
    };
    
    setUpgradeOffer(offer);
    setShowUpgradeFlow(true);
    
    track('upgrade_trigger_fired', {
      user_id: user.id,
      trigger,
      conversion_score: getConversionScore()
    });
  };

  // Handle upgrade completion
  const handleUpgradeCompleted = async (offer) => {
    try {
      // Redirect to payment flow with pre-filled upgrade info
      setShowUpgradeFlow(false);
      setShowPaymentFlow(true);
      
      track('upgrade_clicked', {
        user_id: user?.id,
        trigger: offer.trigger,
        offer_type: offer.targetTier
      });
    } catch (error) {
      console.error('Upgrade error:', error);
    }
  };

  // Listen for upgrade triggers
  useEffect(() => {
    const handleFreemiumTrigger = (event) => {
      handleUpgradeTrigger(event.detail.trigger);
    };
    
    window.addEventListener('freemiumTrigger', handleFreemiumTrigger);
    return () => window.removeEventListener('freemiumTrigger', handleFreemiumTrigger);
  }, [user]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{background: 'var(--bg-gradient-mesh)'}}>
        <div className="text-center card-glass">
          <div className="w-16 h-16 border-4 border-trust-blue border-t-transparent rounded-full animate-spin mx-auto mb-4 glow-effect"></div>
          <p className="body-normal text-neutral-600">Analyzing your business needs...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen" style={{background: 'var(--bg-gradient-mesh)'}}>
      {/* SEO Schema Markup */}
      <SEOSchema industryType={userIndustry} />
      {/* Header */}
      <header className="card-glass sticky top-0 z-50 border-b-0">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <div className="flex-shrink-0 interactive-3d">
                <h1 className="text-2xl font-bold text-trust-blue font-headline glow-effect">
                  AI Velocity
                </h1>
                <p className="text-sm text-growth-teal font-medium">
                  SMEAIPath.com
                </p>
              </div>
            </div>
            <nav className="hidden md:flex space-x-8">
              <a href="#how-it-works" className="body-normal text-neutral-700 hover:text-trust-blue transition-colors interactive-3d">
                How It Works
              </a>
              <a href="#results" className="body-normal text-neutral-700 hover:text-trust-blue transition-colors interactive-3d">
                Real Results
              </a>
              <a href="#pricing" className="body-normal text-neutral-700 hover:text-trust-blue transition-colors interactive-3d">
                Pricing
              </a>
            </nav>
            <button onClick={handleStartAudit} className="cta-primary">
              Start My Free AI Audit →
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center">
          {/* No-Tech Required Badge */}
          <div className="flex justify-center mb-6">
            <div className="badge-no-tech interactive-3d">
              <svg className="w-4 h-4 text-growth-teal" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
              </svg>
              No-Tech Required
            </div>
          </div>

          {/* Main Headline */}
          <h1 className="headline-1 mb-6" data-text={config.headline}>
            {config.headline}
          </h1>

          {/* Pain Point */}
          <p className="body-large text-neutral-600 mb-4">
            {config.pain}
          </p>

          {/* Solution */}
          <p className="headline-4 text-trust-blue mb-6">
            {config.solution}
          </p>

          {/* Action Steps */}
          <div className="card-neon mb-8 interactive-3d">
            <h3 className="headline-3 text-trust-blue mb-4">It's This Simple:</h3>
            <p className="body-large text-neutral-700">
              {config.action}
            </p>
          </div>

          {/* CTA */}
          <button 
            onClick={handleStartAudit}
            className="cta-primary text-xl px-12 py-4 mb-4 glow-effect"
          >
            Start My Free AI Audit →
          </button>
          
          <p className="body-small text-neutral-500">
            ✅ Free 15-minute analysis • ✅ No credit card required • ✅ Results in 24 hours
          </p>
        </div>
      </section>

      {/* Results Counter */}
      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="headline-2 mb-4">Real SME Results</h2>
            <p className="body-large text-neutral-600">
              Your AI Profit Assistant is already helping businesses like yours
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="results-counter interactive-3d">
              <div className="results-counter-number">1,247</div>
              <div className="results-counter-label">SMEs Using AI Velocity</div>
            </div>
            <div className="results-counter interactive-3d">
              <div className="results-counter-number">$16,200</div>
              <div className="results-counter-label">Average Annual Savings</div>
            </div>
            <div className="results-counter interactive-3d">
              <div className="results-counter-number">14 Days</div>
              <div className="results-counter-label">Average Time to ROI</div>
            </div>
          </div>
          
          <div className="text-center mt-8">
            <div className="badge-results interactive-3d">
              {config.counter}
            </div>
          </div>
        </div>
      </section>

      {/* Enhanced CTA Section */}
      <section id="pricing" className="py-20 px-4 sm:px-6 lg:px-8" style={{background: 'linear-gradient(135deg, rgba(37, 99, 235, 0.9), rgba(13, 148, 136, 0.9))'}}>
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="headline-2 mb-4 text-white">Start Your AI Transformation Today</h2>
          <p className="body-large text-blue-100 mb-12">
            Join 1,247 SMEs already using AI to grow their profits
          </p>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-2xl mx-auto">
            {/* Free Audit CTA */}
            <div className="card-glass text-neutral-900 interactive-3d">
              <div className="text-center mb-4">
                <div className="badge-no-tech mb-3 interactive-3d">
                  <span className="text-growth-teal">🆓 Free Forever</span>
                </div>
                <h3 className="headline-4 text-trust-blue mb-2">AI Starter Kit</h3>
                <div className="text-3xl font-bold text-growth-teal mb-2">FREE</div>
                <p className="body-small text-neutral-600">Module 1 + ROI Calculator + Templates</p>
              </div>
              
              <button onClick={handleStartAudit} className="cta-primary w-full mb-3">
                Get My Free Starter Kit →
              </button>
              
              <p className="body-small text-neutral-500 text-center">
                ✅ No credit card • ✅ Instant access
              </p>
            </div>

            {/* Full Program CTA */}
            <div className="card-neon text-neutral-900 border-4 border-urgency-coral relative interactive-3d">
              <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                <div className="bg-urgency-coral text-white px-4 py-1 rounded-full text-sm font-bold glow-effect">
                  ⚡ Most Popular
                </div>
              </div>
              <div className="text-center mb-4 pt-2">
                <h3 className="headline-4 text-trust-blue mb-2">AI Velocity Accelerator</h3>
                <div className="flex items-center justify-center mb-2">
                  <span className="text-3xl font-bold text-trust-blue">$297</span>
                  <span className="text-lg text-neutral-400 line-through ml-2">$597</span>
                </div>
                <p className="body-small text-neutral-600">Complete AI automation system</p>
              </div>
              
              <button onClick={handleStartPurchase} className="cta-urgency w-full mb-3">
                Start My Transformation →
              </button>
              
              <p className="body-small text-neutral-500 text-center">
                ⏰ 50% off ends in 48 hours
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Email Capture Modal */}
      {showEmailCapture && (
        <EmailCapture
          magnet="free_starter_kit"
          onCapture={handleFreeSignup}
          variant="popup"
          trigger="immediate"
        />
      )}

      {/* Upgrade Flow Modal */}
      {showUpgradeFlow && upgradeOffer && (
        <UpgradeFlow
          user={user}
          trigger={upgradeOffer.trigger}
          onUpgrade={handleUpgradeCompleted}
          onDismiss={() => {
            setShowUpgradeFlow(false);
            track('upgrade_dismissed', {
              user_id: user?.id,
              trigger: upgradeOffer.trigger
            });
          }}
          variant="modal"
        />
      )}

      {/* Payment Flow Modal */}
      {showPaymentFlow && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50" style={{backdropFilter: 'blur(10px)'}}>
          <div className="w-full h-full overflow-y-auto">
            <div className="min-h-full flex items-center justify-center p-4">
              <div className="relative card-glass max-w-4xl w-full max-h-screen overflow-y-auto interactive-3d">
                <button 
                  onClick={() => {
                    setShowPaymentFlow(false);
                    revenueTracker.trackEvent('payment_flow_closed', { industry: userIndustry });
                  }}
                  className="absolute top-4 right-4 text-neutral-400 hover:text-neutral-600 z-10 interactive-3d"
                >
                  <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                  </svg>
                </button>
                <PaymentFlow userIndustry={userIndustry} />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Free AI Audit Modal */}
      {showAuditForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4" style={{backdropFilter: 'blur(10px)'}}>
          <div className="card-glass max-w-md w-full interactive-3d">
            <div className="flex justify-between items-start mb-4">
              <h3 className="headline-3 text-trust-blue">Start Your Free AI Audit</h3>
              <button 
                onClick={() => {
                  setShowAuditForm(false);
                  revenueTracker.trackEvent('audit_form_closed', { industry: userIndustry });
                }}
                className="text-neutral-400 hover:text-neutral-600 interactive-3d"
              >
                <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                </svg>
              </button>
            </div>
            <p className="body-normal text-neutral-600 mb-6">
              Tell us about your business and we'll create a custom AI implementation plan.
            </p>
            
            <form className="space-y-4" onSubmit={(e) => {
              e.preventDefault();
              revenueTracker.trackEvent('audit_form_submitted', { industry: userIndustry });
              // Handle form submission
              alert('Thank you! We\'ll contact you within 24 hours to schedule your free AI audit.');
              setShowAuditForm(false);
            }}>
              <input 
                type="text" 
                placeholder="Business Name"
                required
                className="w-full p-3 card-glass border-0 rounded-lg focus:border-trust-blue focus:outline-none transition-all"
                style={{backdropFilter: 'blur(10px)'}}
              />
              <input 
                type="email" 
                placeholder="Email Address"
                required
                className="w-full p-3 card-glass border-0 rounded-lg focus:border-trust-blue focus:outline-none transition-all"
                style={{backdropFilter: 'blur(10px)'}}
              />
              <select 
                required
                className="w-full p-3 card-glass border-0 rounded-lg focus:border-trust-blue focus:outline-none transition-all"
                style={{backdropFilter: 'blur(10px)'}}
              >
                <option value="">What's your biggest business challenge?</option>
                <option value="no-shows">Too many no-shows/cancellations</option>
                <option value="scheduling">Manual scheduling is killing me</option>
                <option value="inventory">Inventory management chaos</option>
                <option value="follow-up">Customer follow-up takes forever</option>
                <option value="admin">Payroll and admin work</option>
                <option value="other">Other</option>
              </select>
              
              <div className="flex space-x-4">
                <button 
                  type="button"
                  onClick={() => {
                    setShowAuditForm(false);
                    revenueTracker.trackEvent('audit_form_maybe_later', { industry: userIndustry });
                  }}
                  className="cta-secondary flex-1"
                >
                  Maybe Later
                </button>
                <button 
                  type="submit"
                  className="cta-primary flex-1"
                >
                  Get My Free Audit →
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default App

