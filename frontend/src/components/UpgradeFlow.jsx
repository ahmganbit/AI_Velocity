import React, { useState, useEffect } from 'react';
import { pricingTiers, freeTierConversion } from '../data/monetizationEngine.js';

// Upgrade Flow Manager Component
const UpgradeFlow = ({ 
  user,
  trigger,
  onUpgrade,
  onDismiss,
  variant = 'modal' // 'modal', 'banner', 'inline'
}) => {
  const [selectedOffer, setSelectedOffer] = useState(null);
  const [isVisible, setIsVisible] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const [userProgress, setUserProgress] = useState({});

  // Determine the best offer based on user behavior and trigger
  useEffect(() => {
    const offer = determineUpgradeOffer(user, trigger);
    setSelectedOffer(offer);
    setIsVisible(true);
    
    // Set countdown for time-limited offers
    if (offer?.timeLimit) {
      setCountdown(offer.timeLimit * 60); // Convert minutes to seconds
    }
  }, [user, trigger]);

  // Countdown timer
  useEffect(() => {
    if (countdown > 0) {
      const timer = setInterval(() => {
        setCountdown(prev => Math.max(0, prev - 1));
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [countdown]);

  // Track user progress for personalization
  useEffect(() => {
    const progress = calculateUserProgress(user);
    setUserProgress(progress);
  }, [user]);

  if (!isVisible || !selectedOffer) return null;

  const targetTier = pricingTiers[selectedOffer.targetTier];
  const discountPrice = targetTier.price * (1 - selectedOffer.discount);
  const savings = targetTier.price - discountPrice;

  // Format countdown timer
  const formatTime = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${minutes}:${secs.toString().padStart(2, '0')}`;
  };

  // Modal variant
  if (variant === 'modal') {
    return (
      <div className=\"fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-75 p-4\">
        <div className=\"card-neon p-8 max-w-2xl w-full relative interactive-3d overflow-y-auto max-h-[90vh]\">
          <UpgradeOfferContent
            offer={selectedOffer}
            targetTier={targetTier}
            discountPrice={discountPrice}
            savings={savings}
            countdown={countdown}
            formatTime={formatTime}
            userProgress={userProgress}
            onUpgrade={onUpgrade}
            onDismiss={onDismiss}
            showCloseButton={true}
          />
        </div>
      </div>
    );
  }

  // Banner variant
  if (variant === 'banner') {
    return (
      <div className=\"fixed top-0 left-0 right-0 z-40 bg-gradient-to-r from-urgency-coral to-growth-teal text-white p-4 shadow-lg\">
        <div className=\"max-w-6xl mx-auto flex items-center justify-between\">
          <div className=\"flex-1\">
            <div className=\"flex items-center gap-4\">
              <span className=\"text-lg font-bold\">{selectedOffer.headline}</span>
              {countdown > 0 && (
                <span className=\"bg-white text-urgency-coral px-3 py-1 rounded-full text-sm font-bold\">
                  {formatTime(countdown)} left
                </span>
              )}
            </div>
            <p className=\"text-sm opacity-90\">{selectedOffer.subheadline}</p>
          </div>
          <div className=\"flex items-center gap-3\">
            <button
              onClick={() => onUpgrade(selectedOffer)}
              className=\"bg-white text-urgency-coral px-6 py-2 rounded-lg font-bold hover:bg-opacity-90 transition-all\"
            >
              Upgrade Now - ${Math.round(discountPrice)}
            </button>
            <button
              onClick={onDismiss}
              className=\"text-white hover:text-opacity-75\"
            >
              ✕
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Inline variant
  return (
    <div className=\"card-glass p-6 mb-8 border-2 border-urgency-coral interactive-3d\">
      <UpgradeOfferContent
        offer={selectedOffer}
        targetTier={targetTier}
        discountPrice={discountPrice}
        savings={savings}
        countdown={countdown}
        formatTime={formatTime}
        userProgress={userProgress}
        onUpgrade={onUpgrade}
        onDismiss={onDismiss}
        showCloseButton={false}
      />
    </div>
  );
};

// Reusable offer content component
const UpgradeOfferContent = ({
  offer,
  targetTier,
  discountPrice,
  savings,
  countdown,
  formatTime,
  userProgress,
  onUpgrade,
  onDismiss,
  showCloseButton
}) => (
  <>
    {showCloseButton && (
      <button 
        onClick={onDismiss}
        className=\"absolute top-4 right-4 text-neutral-400 hover:text-neutral-600\"
      >
        <svg className=\"w-6 h-6\" fill=\"none\" stroke=\"currentColor\" viewBox=\"0 0 24 24\">
          <path strokeLinecap=\"round\" strokeLinejoin=\"round\" strokeWidth={2} d=\"M6 18L18 6M6 6l12 12\" />
        </svg>
      </button>
    )}

    {/* Progress-based personalization */}
    <div className=\"text-center mb-6\">
      <div className=\"text-4xl mb-3\">{offer.emoji || '🚀'}</div>
      <h2 className=\"headline-2 text-trust-blue mb-2\">{offer.headline}</h2>
      <p className=\"body-large text-neutral-600\">{offer.subheadline}</p>
    </div>

    {/* User progress showcase */}
    {userProgress.completionRate > 0 && (
      <div className=\"card-glass rounded-xl p-6 mb-6\">
        <h3 className=\"font-semibold text-trust-blue mb-4\">Your AI Journey So Far:</h3>
        <div className=\"grid grid-cols-1 md:grid-cols-3 gap-4\">
          <div className=\"text-center\">
            <div className=\"text-2xl font-bold text-growth-teal\">{Math.round(userProgress.completionRate)}%</div>
            <div className=\"text-sm text-neutral-600\">Module 1 Progress</div>
          </div>
          <div className=\"text-center\">
            <div className=\"text-2xl font-bold text-trust-blue\">{userProgress.calculatorUses || 0}</div>
            <div className=\"text-sm text-neutral-600\">ROI Calculations</div>
          </div>
          <div className=\"text-center\">
            <div className=\"text-2xl font-bold text-urgency-coral\">{userProgress.daysActive || 0}</div>
            <div className=\"text-sm text-neutral-600\">Days Active</div>
          </div>
        </div>
      </div>
    )}

    {/* Pricing showcase with discount */}
    <div className=\"text-center mb-6\">
      <div className=\"mb-4\">
        <span className=\"text-6xl font-bold text-trust-blue\">${Math.round(discountPrice)}</span>
        <div className=\"flex items-center justify-center gap-3 mt-2\">
          <span className=\"text-2xl text-neutral-400 line-through\">${targetTier.price}</span>
          <span className=\"bg-urgency-coral text-white px-3 py-1 rounded-full text-sm font-bold\">
            Save ${Math.round(savings)}
          </span>
        </div>
      </div>
      
      {countdown > 0 && (
        <div className=\"bg-urgency-coral text-white p-4 rounded-xl mb-4\">
          <div className=\"font-bold text-lg\">🕒 Limited Time Offer</div>
          <div className=\"text-2xl font-mono\">{formatTime(countdown)}</div>
          <div className=\"text-sm opacity-90\">This discount expires soon!</div>
        </div>
      )}
    </div>

    {/* What you'll unlock */}
    <div className=\"mb-6\">
      <h4 className=\"font-semibold text-neutral-700 mb-4\">🔓 What You'll Unlock:</h4>
      <div className=\"grid grid-cols-1 md:grid-cols-2 gap-3\">
        {getUpgradeFeatures(offer.trigger).map((feature, index) => (
          <div key={index} className=\"flex items-center gap-3\">
            <svg className=\"w-5 h-5 text-growth-teal flex-shrink-0\" fill=\"currentColor\" viewBox=\"0 0 20 20\">
              <path fillRule=\"evenodd\" d=\"M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z\" clipRule=\"evenodd\" />
            </svg>
            <span className=\"body-normal text-neutral-700\">{feature}</span>
          </div>
        ))}
      </div>
    </div>

    {/* Social proof based on trigger */}
    <div className=\"card-glass rounded-xl p-4 mb-6\">
      <div className=\"text-center\">
        <div className=\"text-sm text-neutral-600 mb-2\">What Other SME Owners Say:</div>
        <div className=\"text-lg font-semibold text-trust-blue mb-1\">
          {getTestimonialForTrigger(offer.trigger).quote}
        </div>
        <div className=\"text-sm text-neutral-500\">
          — {getTestimonialForTrigger(offer.trigger).author}
        </div>
      </div>
    </div>

    {/* CTA buttons */}
    <div className=\"space-y-3\">
      <button
        onClick={() => onUpgrade(offer)}
        className=\"cta-urgency w-full text-lg py-4\"
      >
        {offer.cta} - Save ${Math.round(savings)} →
      </button>
      
      <button
        onClick={onDismiss}
        className=\"w-full text-neutral-500 hover:text-neutral-700 text-sm py-2\"
      >
        Maybe later
      </button>
    </div>

    {/* Guarantee */}
    <div className=\"text-center mt-4\">
      <div className=\"flex items-center justify-center gap-2\">
        <svg className=\"w-5 h-5 text-growth-teal\" fill=\"currentColor\" viewBox=\"0 0 20 20\">
          <path fillRule=\"evenodd\" d=\"M2.166 4.999A11.954 11.954 0 0010 1.944 11.954 11.954 0 0017.834 5c.11.65.166 1.32.166 2.001 0 5.225-3.34 9.67-8 11.317C5.34 16.67 2 12.225 2 7c0-.682.057-1.35.166-2.001zm11.541 3.708a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z\" clipRule=\"evenodd\" />
        </svg>
        <span className=\"text-sm text-growth-teal font-semibold\">90-Day Money-Back Guarantee</span>
      </div>
    </div>
  </>
);

// Helper Functions
const determineUpgradeOffer = (user, trigger) => {
  const conversionTriggers = freeTierConversion.conversionTriggers;
  
  // Match trigger to appropriate offer
  switch (trigger) {
    case 'module_1_completed':
      return {
        ...conversionTriggers.completionBased.module1Completed,
        targetTier: 'aiVelocityAccelerator',
        headline: '🎉 Congratulations! You\\'re Ready for the Full System',
        subheadline: 'You\\'ve mastered the basics. Now unlock Modules 2-6 and transform your business.',
        emoji: '🚀',
        timeLimit: 60 // 1 hour
      };
    
    case 'calculator_used_3_times':
      return {
        ...conversionTriggers.completionBased.calculatorUsed,
        targetTier: 'aiVelocityAccelerator',
        headline: '💰 You\\'re Seeing the Potential! Get the Full Toolkit',
        subheadline: 'You\\'ve run the numbers. Now get the complete implementation system.',
        emoji: '💡',
        timeLimit: 30 // 30 minutes
      };
    
    case 'day_7_nurture':
      return {
        ...conversionTriggers.timeBased.day7,
        targetTier: 'aiVelocityAccelerator',
        headline: '⏰ Ready to Take Action? Your Exclusive Offer Expires Soon',
        subheadline: 'Join 1,000+ SME owners who upgraded and are now saving 15+ hours per week.',
        emoji: '🎯',
        timeLimit: 120 // 2 hours
      };
    
    default:
      return {
        discount: 0.2,
        targetTier: 'aiVelocityAccelerator',
        headline: '🚀 Ready to Accelerate Your AI Journey?',
        subheadline: 'Upgrade now and save 20% on the complete system.',
        cta: 'Upgrade Now',
        emoji: '⚡',
        timeLimit: 0
      };
  }
};

const calculateUserProgress = (user) => {
  // This would typically come from your analytics/user tracking
  return {
    completionRate: user?.progress?.module1 || 0,
    calculatorUses: user?.analytics?.calculatorUses || 0,
    daysActive: user?.analytics?.daysActive || 0,
    communityPosts: user?.analytics?.communityPosts || 0
  };
};

const getUpgradeFeatures = (trigger) => {
  const baseFeatures = [
    'Complete Modules 2-6 (10+ hours of training)',
    '1-on-1 Implementation Support',
    'Industry-Specific Templates',
    'Advanced ROI Tracking Tools'
  ];
  
  const triggerSpecific = {
    'module_1_completed': [
      'Module 2: Operations Automation (immediate access)',
      'Done-For-You Implementation Checklists'
    ],
    'calculator_used_3_times': [
      'Advanced ROI Calculators for Each Module',
      'Profit Tracking Dashboard'
    ],
    'day_7_nurture': [
      'Priority Email Support',
      'Monthly Group Coaching Calls'
    ]
  };
  
  return [...baseFeatures, ...(triggerSpecific[trigger] || [])];
};

const getTestimonialForTrigger = (trigger) => {
  const testimonials = {
    'module_1_completed': {
      quote: \"After Module 1, I knew I needed the full system. Best investment I've made!\",
      author: \"Sarah Chen, Dental Practice Owner\"
    },
    'calculator_used_3_times': {
      quote: \"The ROI calculator showed me $2,400/month potential. I upgraded immediately.\",
      author: \"Mike Rodriguez, Restaurant Owner\"
    },
    'day_7_nurture': {
      quote: \"I waited a week to upgrade - wish I had done it sooner!\",
      author: \"Lisa Thompson, Retail Store Owner\"
    }
  };
  
  return testimonials[trigger] || testimonials['day_7_nurture'];
};

// Smart Trigger Hook
export const useUpgradeTriggers = (user, onTrigger) => {
  useEffect(() => {
    // Module completion trigger
    if (user?.progress?.module1 >= 100 && !user?.triggered?.module1Completed) {
      onTrigger('module_1_completed');
    }
    
    // Calculator usage trigger  
    if (user?.analytics?.calculatorUses >= 3 && !user?.triggered?.calculatorUsed) {
      onTrigger('calculator_used_3_times');
    }
    
    // Time-based triggers would be handled by email sequences
    
  }, [user, onTrigger]);
};

export default UpgradeFlow;