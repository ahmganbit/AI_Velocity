import React, { useState, useEffect } from 'react';

// Lead Magnet Email Capture Component
const EmailCapture = ({ 
  magnet = 'free_starter_kit',
  onCapture,
  variant = 'popup', // 'popup', 'inline', 'exit-intent'
  trigger = 'immediate'
}) => {
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [isVisible, setIsVisible] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [errors, setErrors] = useState({});

  // Lead magnets configuration
  const leadMagnets = {
    free_starter_kit: {
      title: 'Get Your FREE AI Starter Kit',
      subtitle: 'Join 1,000+ SME owners already using AI to grow their business',
      benefits: [
        '🎯 Complete Module 1: AI Demystified',
        '💰 ROI Calculator (See your potential savings)',
        '📋 3 Done-For-You Templates',
        '🚀 7-Day Implementation Email Course'
      ],
      cta: 'Get Instant Access →',
      value: '$197 Value - FREE Today'
    },
    free_audit: {
      title: 'Free AI Business Audit',
      subtitle: 'Discover exactly how AI can save you 10+ hours per week',
      benefits: [
        '📊 Personalized AI Opportunity Assessment',
        '⏱️ Time-Saving Potential Calculator',
        '💡 3 Quick-Win AI Implementations',
        '📈 Custom ROI Projection Report'
      ],
      cta: 'Get My Free Audit →',
      value: '$297 Value - FREE'
    },
    webinar_access: {
      title: 'FREE: AI Automation Masterclass',
      subtitle: 'How SMEs Are Using AI to 3x Their Efficiency (Without Tech Skills)',
      benefits: [
        '🎥 60-min Live Training Session',
        '📱 Real SME Case Studies',
        '🛠️ Live AI Tool Demonstrations',
        '❓ Q&A with AI Implementation Expert'
      ],
      cta: 'Reserve My Spot →',
      value: 'Limited Seats Available'
    }
  };

  const currentMagnet = leadMagnets[magnet];

  // Trigger logic
  useEffect(() => {
    let timer;
    
    switch (trigger) {
      case 'immediate':
        setIsVisible(true);
        break;
      case 'delayed':
        timer = setTimeout(() => setIsVisible(true), 5000); // 5 seconds
        break;
      case 'scroll':
        const handleScroll = () => {
          if (window.scrollY > window.innerHeight * 0.5) {
            setIsVisible(true);
            window.removeEventListener('scroll', handleScroll);
          }
        };
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
      case 'exit-intent':
        const handleMouseLeave = (e) => {
          if (e.clientY <= 0) {
            setIsVisible(true);
            document.removeEventListener('mouseleave', handleMouseLeave);
          }
        };
        document.addEventListener('mouseleave', handleMouseLeave);
        return () => document.removeEventListener('mouseleave', handleMouseLeave);
    }

    return () => {
      if (timer) clearTimeout(timer);
    };
  }, [trigger]);

  // Form validation
  const validateForm = () => {
    const newErrors = {};
    
    if (!email) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      newErrors.email = 'Email is invalid';
    }
    
    if (!name.trim()) {
      newErrors.name = 'Name is required';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;
    
    setIsSubmitting(true);
    
    try {
      // Submit to backend/email service
      await onCapture({
        email,
        name,
        magnet,
        timestamp: new Date().toISOString(),
        source: variant,
        trigger
      });
      
      setIsSubmitted(true);
      
      // Track conversion event
      if (window.gtag) {
        window.gtag('event', 'lead_capture', {
          event_category: 'engagement',
          event_label: magnet,
          value: 1
        });
      }
      
    } catch (error) {
      setErrors({ submit: 'Something went wrong. Please try again.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Success state
  if (isSubmitted) {
    return (
      <div className={`${variant === 'popup' ? 'fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50' : ''}`}>
        <div className="card-glass p-8 max-w-md mx-4 text-center interactive-3d">
          <div className="text-6xl mb-4">🎉</div>
          <h3 className="headline-3 text-growth-teal mb-4">Welcome to AI Velocity!</h3>
          <p className="body-normal text-neutral-600 mb-6">
            Check your email for instant access to your {currentMagnet.title.toLowerCase()}.
          </p>
          <div className="space-y-3 text-left">
            <div className="flex items-center gap-2">
              <span className="text-growth-teal">✅</span>
              <span className="text-sm">Module 1 access sent to your email</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-growth-teal">✅</span>
              <span className="text-sm">ROI Calculator link included</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-growth-teal">✅</span>
              <span className="text-sm">7-day email course starting tomorrow</span>
            </div>
          </div>
          <button 
            onClick={() => setIsVisible(false)}
            className="cta-primary w-full mt-6"
          >
            Start My AI Journey →
          </button>
        </div>
      </div>
    );
  }

  // Don't render if not visible
  if (!isVisible) return null;

  // Popup variant
  if (variant === 'popup') {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4">
        <div className="card-neon p-8 max-w-lg w-full relative interactive-3d">
          {/* Close button */}
          <button 
            onClick={() => setIsVisible(false)}
            className="absolute top-4 right-4 text-neutral-400 hover:text-neutral-600"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>

          <EmailCaptureForm 
            magnet={currentMagnet}
            email={email}
            setEmail={setEmail}
            name={name}
            setName={setName}
            onSubmit={handleSubmit}
            isSubmitting={isSubmitting}
            errors={errors}
          />
        </div>
      </div>
    );
  }

  // Inline variant
  return (
    <div className="card-glass p-8 my-8 interactive-3d">
      <EmailCaptureForm 
        magnet={currentMagnet}
        email={email}
        setEmail={setEmail}
        name={name}
        setName={setName}
        onSubmit={handleSubmit}
        isSubmitting={isSubmitting}
        errors={errors}
      />
    </div>
  );
};

// Reusable form component
const EmailCaptureForm = ({
  magnet,
  email,
  setEmail,
  name,
  setName,
  onSubmit,
  isSubmitting,
  errors
}) => (
  <>
    <div className="text-center mb-6">
      <h2 className="headline-2 text-trust-blue mb-2">{magnet.title}</h2>
      <p className="body-large text-neutral-600 mb-4">{magnet.subtitle}</p>
      <div className="inline-block bg-urgency-coral text-white px-4 py-2 rounded-full text-sm font-bold">
        {magnet.value}
      </div>
    </div>

    {/* Benefits list */}
    <div className="mb-6">
      <div className="space-y-3">
        {magnet.benefits.map((benefit, index) => (
          <div key={index} className="flex items-center gap-3">
            <span className="text-lg">{benefit.charAt(0)}</span>
            <span className="body-normal text-neutral-700">{benefit.slice(2)}</span>
          </div>
        ))}
      </div>
    </div>

    {/* Form */}
    <form onSubmit={onSubmit} className="space-y-4">
      <div>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Your first name"
          className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-growth-teal ${
            errors.name ? 'border-red-500' : 'border-neutral-300'
          }`}
        />
        {errors.name && <p className="text-red-500 text-sm mt-1">{errors.name}</p>}
      </div>

      <div>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Your email address"
          className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-growth-teal ${
            errors.email ? 'border-red-500' : 'border-neutral-300'
          }`}
        />
        {errors.email && <p className="text-red-500 text-sm mt-1">{errors.email}</p>}
      </div>

      {errors.submit && (
        <p className="text-red-500 text-sm">{errors.submit}</p>
      )}

      <button
        type="submit"
        disabled={isSubmitting}
        className="cta-urgency w-full text-lg py-4"
      >
        {isSubmitting ? 'Getting Your Access...' : magnet.cta}
      </button>
    </form>

    {/* Trust indicators */}
    <div className="mt-6 text-center">
      <p className="body-small text-neutral-500">
        🔒 Your information is 100% secure. No spam, ever.
      </p>
      <p className="body-small text-neutral-500 mt-1">
        Join 1,000+ business owners already growing with AI
      </p>
    </div>
  </>
);

// Exit Intent Hook
export const useExitIntent = (callback) => {
  useEffect(() => {
    let triggered = false;
    
    const handleMouseLeave = (e) => {
      if (e.clientY <= 0 && !triggered) {
        triggered = true;
        callback();
      }
    };

    document.addEventListener('mouseleave', handleMouseLeave);
    return () => document.removeEventListener('mouseleave', handleMouseLeave);
  }, [callback]);
};

// Scroll Trigger Hook
export const useScrollTrigger = (threshold = 0.5, callback) => {
  useEffect(() => {
    let triggered = false;
    
    const handleScroll = () => {
      if (window.scrollY > window.innerHeight * threshold && !triggered) {
        triggered = true;
        callback();
        window.removeEventListener('scroll', handleScroll);
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [threshold, callback]);
};

export default EmailCapture;