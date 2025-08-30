import React, { useState, useEffect } from 'react';
import { pricingTiers, paymentPlans, industryPricing, freeTierConversion } from '../data/monetizationEngine.js';

// Free Tier Pricing Component
const FreeTierSection = ({ onSignup }) => {
  const freeTier = pricingTiers.freeStarterKit;
  const [email, setEmail] = useState('');
  const [isSigningUp, setIsSigningUp] = useState(false);

  const handleFreeSignup = async (e) => {
    e.preventDefault();
    if (!email) return;
    
    setIsSigningUp(true);
    try {
      await onSignup(email, 'free_starter_kit');
      // Redirect to free content or show success message
    } catch (error) {
      console.error('Free signup error:', error);
    } finally {
      setIsSigningUp(false);
    }
  };

  return (
    <div className="card-glass p-8 mb-8 interactive-3d border-2 border-growth-teal">
      {/* Free Badge */}
      <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
        <div className="bg-growth-teal text-white px-6 py-2 rounded-full font-bold text-sm glow-effect">
          ✨ {freeTier.badge}
        </div>
      </div>

      <div className="text-center mb-6 pt-4">
        <h2 className="headline-2 text-trust-blue mb-4">{freeTier.name}</h2>
        <p className="body-large text-neutral-600 mb-6">{freeTier.description}</p>
        
        <div className="text-6xl font-bold text-growth-teal mb-2">FREE</div>
        <div className="flex items-center justify-center gap-2 mb-6">
          <span className="text-2xl text-neutral-400 line-through">${freeTier.originalPrice}</span>
          <span className="bg-growth-teal text-white px-3 py-1 rounded-full text-sm font-bold">
            Save ${freeTier.savings}
          </span>
        </div>
      </div>

      {/* What's Included */}
      <div className="mb-6">
        <h4 className="font-semibold text-neutral-700 mb-4">What You Get FREE:</h4>
        <div className="space-y-3">
          {freeTier.features.map((feature, index) => (
            <div key={index} className="flex items-start gap-3">
              <svg className="w-5 h-5 text-growth-teal mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
              </svg>
              <span className="body-normal text-neutral-700">{feature}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Email Signup Form */}
      <form onSubmit={handleFreeSignup} className="mb-6">
        <div className="flex gap-2">
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter your email for instant access"
            className="flex-1 px-4 py-3 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-growth-teal"
            required
          />
          <button
            type="submit"
            disabled={isSigningUp}
            className="cta-primary px-6 py-3 whitespace-nowrap"
          >
            {isSigningUp ? 'Starting...' : freeTier.cta}
          </button>
        </div>
      </form>

      {/* Social Proof */}
      <div className="text-center">
        <div className="flex items-center justify-center gap-2 mb-2">
          <svg className="w-5 h-5 text-growth-teal" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M2.166 4.999A11.954 11.954 0 0010 1.944 11.954 11.954 0 0017.834 5c.11.65.166 1.32.166 2.001 0 5.225-3.34 9.67-8 11.317C5.34 16.67 2 12.225 2 7c0-.682.057-1.35.166-2.001zm11.541 3.708a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
          </svg>
          <span className="font-semibold text-growth-teal">{freeTier.guarantee}</span>
        </div>
        <p className="body-small text-neutral-500">
          {freeTier.urgency}
        </p>
      </div>
    </div>
  );
};

// Content Gating Component
const ContentGate = ({ userTier, requiredTier, children, upgradePrompt }) => {
  const hasAccess = checkTierAccess(userTier, requiredTier);
  
  if (hasAccess) {
    return children;
  }

  return (
    <div className="relative">
      {/* Blurred Content Preview */}
      <div className="filter blur-sm pointer-events-none opacity-50">
        {children}
      </div>
      
      {/* Upgrade Overlay */}
      <div className="absolute inset-0 flex items-center justify-center bg-white bg-opacity-90">
        <div className="text-center p-8 card-glass rounded-xl max-w-md">
          <div className="text-4xl mb-4">🔒</div>
          <h3 className="headline-3 text-trust-blue mb-4">Premium Content</h3>
          <p className="body-normal text-neutral-600 mb-6">
            {upgradePrompt || 'Upgrade to access this content and unlock your full AI potential.'}
          </p>
          <button className="cta-urgency w-full">
            Upgrade Now - Save 20% →
          </button>
        </div>
      </div>
    </div>
  );
};

// Helper function to check tier access
const checkTierAccess = (userTier, requiredTier) => {
  const tierLevels = {
    'free_starter_kit': 1,
    'ai_velocity_accelerator': 2,
    'ai_mastery_program': 3,
    'done_for_you_impl': 4
  };
  
  return (tierLevels[userTier] || 0) >= (tierLevels[requiredTier] || 0);
};

// Main Pricing Component
const PricingSection = ({ userIndustry = 'business', onPurchase }) => {
  const [selectedPlan, setSelectedPlan] = useState('ai_velocity_accelerator');
  const [paymentMethod, setPaymentMethod] = useState('one-time');
  const [timeLeft, setTimeLeft] = useState(48 * 60 * 60); // 48 hours in seconds
  const [spotsLeft, setSpotsLeft] = useState(23);

  const mainProduct = pricingTiers.aiVelocityAccelerator;
  const industryROI = industryPricing[userIndustry] || industryPricing.business;

  // Countdown timer
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(prev => Math.max(0, prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Format time display
  const formatTime = (seconds) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hours}h ${minutes}m ${secs}s`;
  };

  // Calculate payment amount
  const calculatePayment = () => {
    if (paymentMethod === 'one-time') {
      return mainProduct.price;
    } else {
      const plan = paymentPlans[paymentMethod];
      return Math.ceil(mainProduct.price / plan.installments);
    }
  };

  return (
    <section className="py-20 px-4 sm:px-6 lg:px-8" style={{background: 'var(--bg-gradient-mesh)'}}>
      <div className="max-w-4xl mx-auto">
        {/* Urgency Banner */}
        <div className="card-neon text-white p-6 mb-8 text-center interactive-3d glow-effect" style={{background: 'var(--urgency-coral-gradient)'}}>
          <div className="flex items-center justify-center gap-4 mb-2">
            <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
            </svg>
            <span className="font-bold text-xl">LIMITED TIME: 50% OFF</span>
          </div>
          <p className="text-lg">Ends in: <span className="font-mono font-bold text-2xl">{formatTime(timeLeft)}</span></p>
          <p className="text-sm mt-2">Only {spotsLeft} spots remaining this month</p>
        </div>

        {/* Industry ROI Callout */}
        <div className="card-glass p-8 mb-8 interactive-3d">
          <div className="text-center">
            <h3 className="headline-3 text-trust-blue mb-4">
              {industryROI.industrySpecific} ROI Calculator
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="text-center interactive-3d">
                <div className="text-3xl font-bold text-growth-teal mb-2">{industryROI.paybackPeriod}</div>
                <div className="text-neutral-600">Payback Period</div>
              </div>
              <div className="text-center interactive-3d">
                <div className="text-3xl font-bold text-trust-blue mb-2">$297</div>
                <div className="text-neutral-600">One-Time Investment</div>
              </div>
              <div className="text-center interactive-3d">
                <div className="text-3xl font-bold text-urgency-coral mb-2">ROI</div>
                <div className="text-neutral-600">{industryROI.roi}</div>
              </div>
            </div>
          </div>
        </div>

        {/* Main Pricing Card */}
        <div className="card-neon p-8 border-4 border-growth-teal relative interactive-3d">
          {/* Popular Badge */}
          <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
            <div className="bg-growth-teal text-white px-6 py-2 rounded-full font-bold text-sm glow-effect">
              ⚡ {mainProduct.badge}
            </div>
          </div>

          <div className="text-center mb-8 pt-4">
            <h2 className="headline-2 text-trust-blue mb-4">{mainProduct.name}</h2>
            <p className="body-large text-neutral-600 mb-6">{mainProduct.description}</p>
            
            {/* Pricing Display */}
            <div className="flex items-center justify-center gap-4 mb-4">
              <span className="text-6xl font-bold text-trust-blue">${calculatePayment()}</span>
              {paymentMethod !== 'one-time' && (
                <div className="text-left">
                  <div className="text-sm text-neutral-600">per month</div>
                  <div className="text-sm text-neutral-600">for {paymentPlans[paymentMethod].installments} months</div>
                </div>
              )}
            </div>
            
            <div className="flex items-center justify-center gap-2 mb-6">
              <span className="text-2xl text-neutral-400 line-through">${mainProduct.originalPrice}</span>
              <span className="bg-urgency-coral text-white px-3 py-1 rounded-full text-sm font-bold">
                Save ${mainProduct.savings}
              </span>
            </div>
          </div>

          {/* Payment Method Selection */}
          <div className="mb-8">
            <h4 className="font-semibold text-neutral-700 mb-4 text-center">Choose Your Payment:</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <button
                onClick={() => setPaymentMethod('one-time')}
                className={`p-4 rounded-xl border-2 transition-all interactive-3d ${
                  paymentMethod === 'one-time' 
                    ? 'border-trust-blue card-glass' 
                    : 'card-glass hover:border-trust-blue-300'
                }`}
              >
                <div className="font-semibold text-trust-blue">Pay In Full</div>
                <div className="text-sm text-neutral-600">$297 one-time</div>
                <div className="text-xs text-growth-teal font-medium">✅ Best Value</div>
              </button>
              
              <button
                onClick={() => setPaymentMethod('split-3')}
                className={`p-4 rounded-xl border-2 transition-all interactive-3d ${
                  paymentMethod === 'split-3' 
                    ? 'border-trust-blue card-glass' 
                    : 'card-glass hover:border-trust-blue-300'
                }`}
              >
                <div className="font-semibold text-trust-blue">3 Payments</div>
                <div className="text-sm text-neutral-600">$99/month × 3</div>
                <div className="text-xs text-neutral-500">No interest</div>
              </button>
            </div>
          </div>

          {/* Features List */}
          <div className="mb-8">
            <h4 className="font-semibold text-neutral-700 mb-4">What You Get:</h4>
            <div className="space-y-3">
              {mainProduct.features.map((feature, index) => (
                <div key={index} className="flex items-start gap-3">
                  <svg className="w-5 h-5 text-growth-teal mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                  <span className="body-normal text-neutral-700">{feature}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Bonuses */}
          <div className="mb-8 card-glass rounded-xl p-6">
            <h4 className="font-semibold text-trust-blue mb-4">🎁 Limited-Time Bonuses:</h4>
            <div className="space-y-2">
              {mainProduct.bonuses.map((bonus, index) => (
                <div key={index} className="flex items-center gap-2">
                  <span className="text-growth-teal">+</span>
                  <span className="body-normal text-neutral-700">{bonus}</span>
                </div>
              ))}
            </div>
            <div className="mt-4 text-center">
              <span className="text-sm text-neutral-600">Total Value: </span>
              <span className="font-bold text-trust-blue">${mainProduct.totalValue}</span>
            </div>
          </div>

          {/* CTA Button */}
          <button 
            onClick={() => onPurchase(selectedPlan, paymentMethod)}
            className="cta-urgency w-full text-xl py-4 mb-4"
          >
            {mainProduct.cta}
          </button>

          {/* Guarantee */}
          <div className="text-center">
            <div className="flex items-center justify-center gap-2 mb-2">
              <svg className="w-5 h-5 text-growth-teal" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M2.166 4.999A11.954 11.954 0 0010 1.944 11.954 11.954 0 0017.834 5c.11.65.166 1.32.166 2.001 0 5.225-3.34 9.67-8 11.317C5.34 16.67 2 12.225 2 7c0-.682.057-1.35.166-2.001zm11.541 3.708a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              <span className="font-semibold text-growth-teal">{mainProduct.guarantee}</span>
            </div>
            <p className="body-small text-neutral-500">
              ✅ No questions asked • ✅ Full refund • ✅ Keep all bonuses
            </p>
          </div>
        </div>

        {/* Trust Indicators */}
        <div className="mt-8 text-center">
          <div className="flex items-center justify-center gap-8 text-neutral-600">
            <div className="flex items-center gap-2">
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span className="text-sm">SSL Secured</span>
            </div>
            <div className="flex items-center gap-2">
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M2.166 4.999A11.954 11.954 0 0010 1.944 11.954 11.954 0 0017.834 5c.11.65.166 1.32.166 2.001 0 5.225-3.34 9.67-8 11.317C5.34 16.67 2 12.225 2 7c0-.682.057-1.35.166-2.001zm11.541 3.708a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              <span className="text-sm">Money-Back Guarantee</span>
            </div>
            <div className="flex items-center gap-2">
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                <path d="M3 4a1 1 0 011-1h12a1 1 0 011 1v2a1 1 0 01-1 1H4a1 1 0 01-1-1V4zM3 10a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H4a1 1 0 01-1-1v-6zM14 9a1 1 0 00-1 1v6a1 1 0 001 1h2a1 1 0 001-1v-6a1 1 0 00-1-1h-2z" />
              </svg>
              <span className="text-sm">1,247+ Happy SMEs</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

// Upsell Modal Component
const UpsellModal = ({ isOpen, onClose, onAccept, upsellOffer, timeLeft }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4" style={{backdropFilter: 'blur(10px)'}}>
      <div className="card-glass p-8 max-w-lg w-full max-h-screen overflow-y-auto interactive-3d">
        {/* Header */}
        <div className="text-center mb-6">
          <div className="bg-urgency-coral text-white px-4 py-1 rounded-full text-sm font-bold mb-4 inline-block glow-effect">
            ⏰ Limited Time Offer
          </div>
          <h3 className="headline-3 text-trust-blue mb-2">{upsellOffer.headline}</h3>
          <p className="body-normal text-neutral-600">{upsellOffer.subheadline}</p>
        </div>

        {/* Countdown */}
        <div className="card-neon rounded-xl p-4 mb-6 text-center interactive-3d">
          <div className="text-urgency-coral font-bold text-2xl font-mono">{timeLeft}</div>
          <div className="text-sm text-neutral-600">Remaining to claim this offer</div>
        </div>

        {/* Offer Details */}
        <div className="mb-6">
          <div className="flex items-center justify-center gap-4 mb-4">
            <span className="text-4xl font-bold text-trust-blue">${upsellOffer.price}</span>
            <span className="text-2xl text-neutral-400 line-through">${upsellOffer.originalPrice}</span>
          </div>
          <div className="text-center mb-4">
            <span className="bg-growth-teal text-white px-3 py-1 rounded-full text-sm font-bold">
              Save ${upsellOffer.savings} Today
            </span>
          </div>
        </div>

        {/* Features */}
        <div className="mb-6">
          <h4 className="font-semibold text-neutral-700 mb-3">What You Get:</h4>
          <div className="space-y-2">
            {upsellOffer.features?.map((feature, index) => (
              <div key={index} className="flex items-start gap-2">
                <svg className="w-4 h-4 text-growth-teal mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
                <span className="text-sm text-neutral-700">{feature}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="space-y-3">
          <button 
            onClick={onAccept}
            className="cta-urgency w-full py-3"
          >
            Yes! Add This To My Order →
          </button>
          <button 
            onClick={onClose}
            className="cta-secondary w-full py-3"
          >
            No Thanks, Continue To My Course
          </button>
        </div>

        {/* Guarantee */}
        <div className="text-center mt-4">
          <p className="text-xs text-neutral-500">
            ✅ Same {upsellOffer.guarantee} applies to this offer
          </p>
        </div>
      </div>
    </div>
  );
};

// Payment Processing Component
const PaymentProcessor = ({ product, paymentMethod, onSuccess, onError }) => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentDetails, setPaymentDetails] = useState({
    email: '',
    cardNumber: '',
    expiryDate: '',
    cvv: '',
    name: '',
    billingAddress: ''
  });

  const handlePayment = async (e) => {
    e.preventDefault();
    setIsProcessing(true);

    try {
      // Simulate payment processing
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Success
      onSuccess({
        transactionId: 'ai_vel_' + Date.now(),
        amount: product.price,
        product: product.name,
        paymentMethod: paymentMethod
      });
    } catch (error) {
      onError(error.message);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <form onSubmit={handlePayment} className="space-y-6">
      <div>
        <label className="block text-sm font-medium text-neutral-700 mb-2">
          Email Address
        </label>
        <input
          type="email"
          required
          value={paymentDetails.email}
          onChange={(e) => setPaymentDetails(prev => ({...prev, email: e.target.value}))}
          className="w-full p-3 card-glass border-0 rounded-lg focus:border-trust-blue focus:outline-none transition-all"
          style={{backdropFilter: 'blur(10px)'}}
          placeholder="your@email.com"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-neutral-700 mb-2">
          Card Information
        </label>
        <div className="space-y-3">
          <input
            type="text"
            required
            value={paymentDetails.cardNumber}
            onChange={(e) => setPaymentDetails(prev => ({...prev, cardNumber: e.target.value}))}
            className="w-full p-3 card-glass border-0 rounded-lg focus:border-trust-blue focus:outline-none transition-all"
            style={{backdropFilter: 'blur(10px)'}}
            placeholder="1234 5678 9012 3456"
          />
          <div className="grid grid-cols-2 gap-3">
            <input
              type="text"
              required
              value={paymentDetails.expiryDate}
              onChange={(e) => setPaymentDetails(prev => ({...prev, expiryDate: e.target.value}))}
              className="p-3 card-glass border-0 rounded-lg focus:border-trust-blue focus:outline-none transition-all"
              style={{backdropFilter: 'blur(10px)'}}
              placeholder="MM/YY"
            />
            <input
              type="text"
              required
              value={paymentDetails.cvv}
              onChange={(e) => setPaymentDetails(prev => ({...prev, cvv: e.target.value}))}
              className="p-3 card-glass border-0 rounded-lg focus:border-trust-blue focus:outline-none transition-all"
              style={{backdropFilter: 'blur(10px)'}}
              placeholder="123"
            />
          </div>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-neutral-700 mb-2">
          Cardholder Name
        </label>
        <input
          type="text"
          required
          value={paymentDetails.name}
          onChange={(e) => setPaymentDetails(prev => ({...prev, name: e.target.value}))}
          className="w-full p-3 card-glass border-0 rounded-lg focus:border-trust-blue focus:outline-none transition-all"
          style={{backdropFilter: 'blur(10px)'}}
          placeholder="John Doe"
        />
      </div>

      <button
        type="submit"
        disabled={isProcessing}
        className={`cta-urgency w-full py-4 text-lg ${isProcessing ? 'opacity-50 cursor-not-allowed' : ''}`}
      >
        {isProcessing ? (
          <div className="flex items-center justify-center gap-2">
            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
            Processing Payment...
          </div>
        ) : (
          `Complete Purchase - $${product.price}`
        )}
      </button>

      <div className="text-center text-xs text-neutral-500">
        🔒 Your payment information is secure and encrypted
      </div>
    </form>
  );
};

export { PricingSection, UpsellModal, PaymentProcessor };