import React, { useState, useEffect } from 'react';
import { PricingSection, UpsellModal } from './PricingComponents.jsx';
import PaymentGateway from './PaymentGateway.jsx';
import { pricingTiers, upsellFlow } from '../data/monetizationEngine.js';

const PaymentFlow = ({ userIndustry = 'business' }) => {
  const [currentStep, setCurrentStep] = useState('pricing'); // pricing, payment, upsell1, upsell2, success
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState('one-time');
  const [purchasedProducts, setPurchasedProducts] = useState([]);
  const [currentUpsell, setCurrentUpsell] = useState(null);
  const [upsellTimeLeft, setUpsellTimeLeft] = useState(600); // 10 minutes
  const [orderTotal, setOrderTotal] = useState(0);

  // Upsell countdown timer
  useEffect(() => {
    if (currentStep.includes('upsell') && upsellTimeLeft > 0) {
      const timer = setInterval(() => {
        setUpsellTimeLeft(prev => Math.max(0, prev - 1));
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [currentStep, upsellTimeLeft]);

  // Format countdown time
  const formatUpsellTime = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${minutes}:${secs.toString().padStart(2, '0')}`;
  };

  // Handle main product purchase
  const handlePurchase = (productId, payment) => {
    setSelectedProduct(pricingTiers[productId]);
    setPaymentMethod(payment);
    setCurrentStep('payment');
  };

  // Handle payment success
  const handlePaymentSuccess = (transactionDetails) => {
    const product = selectedProduct;
    setPurchasedProducts(prev => [...prev, {
      ...product,
      transactionId: transactionDetails.transactionId,
      purchaseDate: new Date(),
      paymentMethod: paymentMethod
    }]);
    
    setOrderTotal(prev => prev + product.price);

    // Show first upsell
    const firstUpsell = upsellFlow.postPurchaseSequence[0];
    setCurrentUpsell({
      ...pricingTiers[firstUpsell.offer],
      ...firstUpsell,
      discountedPrice: Math.round(pricingTiers[firstUpsell.offer].price * (1 - firstUpsell.discount))
    });
    setCurrentStep('upsell1');
    setUpsellTimeLeft(firstUpsell.timeLimit);
  };

  // Handle payment error
  const handlePaymentError = (error) => {
    console.error('Payment failed:', error);
    alert('Payment failed. Please try again.');
  };

  // Handle upsell acceptance
  const handleUpsellAccept = () => {
    const upsellProduct = {
      ...currentUpsell,
      price: currentUpsell.discountedPrice,
      transactionId: 'upsell_' + Date.now(),
      purchaseDate: new Date(),
      paymentMethod: 'same-as-main'
    };
    
    setPurchasedProducts(prev => [...prev, upsellProduct]);
    setOrderTotal(prev => prev + upsellProduct.price);

    if (currentStep === 'upsell1') {
      // Show second upsell
      const secondUpsell = upsellFlow.postPurchaseSequence[1];
      setCurrentUpsell({
        ...pricingTiers[secondUpsell.offer],
        ...secondUpsell,
        discountedPrice: Math.round(pricingTiers[secondUpsell.offer].price * (1 - secondUpsell.discount))
      });
      setCurrentStep('upsell2');
      setUpsellTimeLeft(secondUpsell.timeLimit);
    } else {
      setCurrentStep('success');
    }
  };

  // Handle upsell decline
  const handleUpsellDecline = () => {
    if (currentStep === 'upsell1') {
      // Show second upsell
      const secondUpsell = upsellFlow.postPurchaseSequence[1];
      setCurrentUpsell({
        ...pricingTiers[secondUpsell.offer],
        ...secondUpsell,
        discountedPrice: Math.round(pricingTiers[secondUpsell.offer].price * (1 - secondUpsell.discount))
      });
      setCurrentStep('upsell2');
      setUpsellTimeLeft(secondUpsell.timeLimit);
    } else {
      setCurrentStep('success');
    }
  };

  // Success page component
  const SuccessPage = () => (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 py-20 px-4">
      <div className="max-w-2xl mx-auto text-center">
        {/* Success Animation */}
        <div className="mb-8">
          <div className="w-24 h-24 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-6">
            <svg className="w-12 h-12 text-white" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
            </svg>
          </div>
          <h1 className="headline-1 text-trust-blue mb-4">🎉 Welcome to AI Velocity!</h1>
          <p className="body-large text-neutral-600 mb-8">
            Your AI transformation starts now. Check your email for immediate access.
          </p>
        </div>

        {/* Order Summary */}
        <div className="bg-white rounded-2xl p-8 mb-8 shadow-lg">
          <h3 className="headline-3 text-trust-blue mb-6">Order Summary</h3>
          <div className="space-y-4">
            {purchasedProducts.map((product, index) => (
              <div key={index} className="flex justify-between items-center border-b border-neutral-200 pb-4">
                <div className="text-left">
                  <div className="font-semibold text-neutral-800">{product.name}</div>
                  <div className="text-sm text-neutral-600">Transaction: {product.transactionId}</div>
                </div>
                <div className="font-bold text-trust-blue">${product.price}</div>
              </div>
            ))}
            <div className="flex justify-between items-center text-xl font-bold text-trust-blue">
              <span>Total Investment:</span>
              <span>${orderTotal}</span>
            </div>
          </div>
        </div>

        {/* Next Steps */}
        <div className="bg-white rounded-2xl p-8 mb-8 shadow-lg">
          <h3 className="headline-3 text-trust-blue mb-6">What Happens Next?</h3>
          <div className="space-y-6">
            <div className="flex items-start gap-4">
              <div className="w-8 h-8 bg-trust-blue text-white rounded-full flex items-center justify-center font-bold">1</div>
              <div className="text-left">
                <div className="font-semibold text-neutral-800 mb-1">Check Your Email (within 5 minutes)</div>
                <div className="text-sm text-neutral-600">Complete course access + AI Audit scheduling link</div>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <div className="w-8 h-8 bg-growth-teal text-white rounded-full flex items-center justify-center font-bold">2</div>
              <div className="text-left">
                <div className="font-semibold text-neutral-800 mb-1">Schedule Your Free AI Audit (recommended)</div>
                <div className="text-sm text-neutral-600">15-minute call to create your custom implementation plan</div>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <div className="w-8 h-8 bg-urgency-coral text-white rounded-full flex items-center justify-center font-bold">3</div>
              <div className="text-left">
                <div className="font-semibold text-neutral-800 mb-1">Start Module 1 Today</div>
                <div className="text-sm text-neutral-600">See your first AI automation results within 48 hours</div>
              </div>
            </div>
          </div>
        </div>

        {/* Support */}
        <div className="text-center">
          <p className="body-normal text-neutral-600 mb-4">
            Questions? We're here to help you succeed.
          </p>
          <div className="flex justify-center gap-6">
            <a href="mailto:support@SMEAIPath.com" className="text-trust-blue hover:underline">
              📧 support@SMEAIPath.com
            </a>
            <a href="tel:+1-555-0123" className="text-trust-blue hover:underline">
              📞 (555) AI-VELOCITY
            </a>
          </div>
        </div>
      </div>
    </div>
  );

  // Render current step
  switch (currentStep) {
    case 'pricing':
      return (
        <PricingSection
          userIndustry={userIndustry}
          onPurchase={handlePurchase}
        />
      );

    case 'payment':
      return (
        <PaymentGateway
          product={{
            id: selectedProduct?.id || 'ai_velocity_accelerator',
            name: selectedProduct?.name || 'AI Velocity Accelerator',
            price: selectedProduct?.price || 297,
            currency: selectedProduct?.currency || 'USD',
            description: selectedProduct?.description || 'Complete AI automation system'
          }}
          onPaymentSuccess={handlePaymentSuccess}
          onPaymentError={handlePaymentError}
          userInfo={{
            email: '',
            name: '',
            phone: '',
            country: 'US'
          }}
        />
      );

    case 'upsell1':
    case 'upsell2':
      return (
        <>
          <SuccessPage />
          <UpsellModal
            isOpen={true}
            onClose={handleUpsellDecline}
            onAccept={handleUpsellAccept}
            upsellOffer={{
              ...currentUpsell,
              headline: currentUpsell.headline,
              subheadline: currentUpsell.subheadline,
              price: currentUpsell.discountedPrice,
              originalPrice: currentUpsell.price,
              savings: currentUpsell.price - currentUpsell.discountedPrice,
              features: currentUpsell.features,
              guarantee: currentUpsell.guarantee
            }}
            timeLeft={formatUpsellTime(upsellTimeLeft)}
          />
        </>
      );

    case 'success':
      return <SuccessPage />;

    default:
      return <PricingSection userIndustry={userIndustry} onPurchase={handlePurchase} />;
  }
};

export default PaymentFlow;