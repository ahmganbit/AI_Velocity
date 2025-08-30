import React, { useState, useEffect } from 'react';
import { CheckCircle, CreditCard, Smartphone, Bitcoin, Globe, Shield, Clock, Zap, AlertTriangle, Loader, ArrowRight, Star } from 'lucide-react';

const PaymentGateway = ({ product, onPaymentSuccess, onPaymentError, userInfo = {} }) => {
  const [selectedGateway, setSelectedGateway] = useState('flutterwave');
  const [isLoading, setIsLoading] = useState(false);
  const [isInitializing, setIsInitializing] = useState(false);
  const [paymentConfig, setPaymentConfig] = useState(null);
  const [customerInfo, setCustomerInfo] = useState({
    email: userInfo.email || '',
    name: userInfo.name || '',
    phone: userInfo.phone || '',
    country: userInfo.country || 'US',
    postcode: userInfo.postcode || ''
  });
  const [cryptoCurrency, setCryptoCurrency] = useState('BTC');
  const [errors, setErrors] = useState({});
  const [paymentStatus, setPaymentStatus] = useState(null);
  const [estimatedFees, setEstimatedFees] = useState(null);

  // Payment gateway configurations
  const gateways = {
    flutterwave: {
      name: 'Flutterwave',
      description: 'Cards, Bank Transfer, Mobile Money',
      icon: <CreditCard className="w-5 h-5" />,
      colors: 'from-orange-500 to-yellow-500',
      processingTime: 'Instant',
      fees: '1.4% + processing fees',
      currencies: ['USD', 'EUR', 'GBP', 'NGN', 'GHS', 'KES', 'ZAR'],
      methods: ['Card', 'Bank Transfer', 'Mobile Money', 'USSD', 'QR Code'],
      features: ['3D Secure Protected', 'Multi-currency', 'Mobile optimized', 'African markets'],
      recommended: 'Best for global cards and African payments',
      badge: 'Most Popular',
      badgeColor: 'bg-orange-500'
    },
    nowpayments: {
      name: 'NowPayments',
      description: 'Cryptocurrency Payments',
      icon: <Bitcoin className="w-5 h-5" />,
      colors: 'from-purple-500 to-blue-500',
      processingTime: '10-60 minutes',
      fees: '0.5% network fees',
      currencies: ['BTC', 'ETH', 'LTC', 'XRP', 'USDT', 'USDC', 'ADA', 'DOT', 'BNB'],
      methods: ['Bitcoin', 'Ethereum', 'Litecoin', 'Ripple', 'Stablecoins'],
      features: ['Decentralized', 'Privacy focused', 'Global access', 'No chargebacks'],
      recommended: 'Best for crypto users and privacy',
      badge: 'Lowest Fees',
      badgeColor: 'bg-purple-500'
    },
    paddle: {
      name: 'Paddle',
      description: 'Global Payment Platform',
      icon: <Globe className="w-5 h-5" />,
      colors: 'from-blue-500 to-indigo-500',
      processingTime: 'Instant',
      fees: '5% + $0.50 (includes tax)',
      currencies: ['USD', 'EUR', 'GBP', 'AUD', 'CAD', 'JPY', 'CHF'],
      methods: ['Card', 'PayPal', 'Apple Pay', 'Google Pay', 'Wire Transfer'],
      features: ['Tax handling included', 'Subscription ready', 'Global reach', 'Compliance built-in'],
      recommended: 'Best for businesses needing tax compliance',
      badge: 'Tax Included',
      badgeColor: 'bg-blue-500'
    }
  };

  // Load payment configuration
  useEffect(() => {
    const loadPaymentConfig = async () => {
      try {
        setIsLoading(true);
        const response = await fetch('/api/payment/config');
        const data = await response.json();
        if (data.success) {
          setPaymentConfig(data);
        } else {
          console.error('Failed to load payment config:', data.error);
        }
      } catch (error) {
        console.error('Failed to load payment config:', error);
      } finally {
        setIsLoading(false);
      }
    };
    
    loadPaymentConfig();
  }, []);

  // Estimate fees when gateway or amount changes
  useEffect(() => {
    if (product?.price) {
      estimatePaymentFees();
    }
  }, [selectedGateway, product]);

  const estimatePaymentFees = async () => {
    try {
      const response = await fetch('/api/payment/estimate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          amount: product.price,
          currency: product.currency,
          gateway: selectedGateway
        })
      });
      
      const data = await response.json();
      if (data.success) {
        setEstimatedFees(data.estimate);
      }
    } catch (error) {
      console.error('Failed to estimate fees:', error);
    }
  };

  // Validate form
  const validateForm = () => {
    const newErrors = {};
    
    if (!customerInfo.email) {
      newErrors.email = 'Email is required';
    } else if (!/\\S+@\\S+\\.\\S+/.test(customerInfo.email)) {
      newErrors.email = 'Email is invalid';
    }
    
    if (!customerInfo.name.trim()) {
      newErrors.name = 'Name is required';
    }
    
    if (selectedGateway === 'flutterwave' && !customerInfo.phone) {
      newErrors.phone = 'Phone number is required for Flutterwave';
    }
    
    if (selectedGateway === 'paddle' && !customerInfo.country) {
      newErrors.country = 'Country is required for Paddle';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Handle payment initialization
  const handlePayment = async () => {
    if (!validateForm()) return;
    
    setIsInitializing(true);
    setPaymentStatus('initializing');
    
    try {
      let endpoint = '';
      let payload = {
        ...customerInfo,
        product_id: product.id,
        amount: product.price,
        currency: product.currency,
        redirect_url: `${window.location.origin}/payment/success`,
        cancel_url: `${window.location.origin}/payment/cancel`,
        webhook_url: `${window.location.origin}/api/payment/webhook/${selectedGateway}`
      };
      
      switch (selectedGateway) {
        case 'flutterwave':
          endpoint = '/api/payment/flutterwave/initialize';
          payload.customer_email = customerInfo.email;
          break;
        case 'nowpayments':
          endpoint = '/api/payment/nowpayments/initialize';
          payload.price_amount = product.price;
          payload.price_currency = product.currency;
          payload.pay_currency = cryptoCurrency;
          break;
        case 'paddle':
          endpoint = '/api/payment/paddle/initialize';
          payload.customer_email = customerInfo.email;
          payload.customer_country = customerInfo.country;
          break;
        default:
          throw new Error('Invalid payment gateway selected');
      }
      
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload)
      });
      
      const data = await response.json();
      
      if (data.success) {
        setPaymentStatus('redirecting');
        
        // Get payment URL based on gateway
        let paymentUrl = '';
        let txRef = '';
        
        switch (selectedGateway) {
          case 'flutterwave':
            paymentUrl = data.data.link;
            txRef = data.data.tx_ref;
            break;
          case 'nowpayments':
            paymentUrl = data.data.payment_url || `${window.location.origin}/crypto-payment/${data.data.payment_id}`;
            txRef = data.data.payment_id;
            break;
          case 'paddle':
            paymentUrl = data.data.pay_link;
            txRef = data.data.order_id;
            break;
        }
        
        if (paymentUrl) {
          // For crypto payments, show payment details instead of redirecting
          if (selectedGateway === 'nowpayments') {
            showCryptoPaymentDetails(data.data);
          } else {
            // Open payment window
            const paymentWindow = window.open(
              paymentUrl, 
              'payment', 
              'width=800,height=600,scrollbars=yes,resizable=yes,location=yes'
            );
            
            // Monitor payment window
            const checkClosed = setInterval(() => {
              if (paymentWindow.closed) {
                clearInterval(checkClosed);
                setPaymentStatus('verifying');
                // Start polling for payment status
                pollPaymentStatus(txRef);
              }
            }, 1000);
          }
        }
      } else {
        setPaymentStatus('error');
        onPaymentError(data.error || 'Payment initialization failed');
      }
    } catch (error) {
      setPaymentStatus('error');
      onPaymentError(error.message || 'Payment failed');
    } finally {
      setIsInitializing(false);
    }
  };

  // Show crypto payment details
  const showCryptoPaymentDetails = (paymentData) => {
    setPaymentStatus('crypto_pending');
    // Start polling for crypto payment status
    pollPaymentStatus(paymentData.payment_id);
  };

  // Poll payment status
  const pollPaymentStatus = (txRef) => {
    let attempts = 0;
    const maxAttempts = 200; // 10 minutes with 3-second intervals
    
    const interval = setInterval(async () => {
      attempts++;
      
      try {
        let statusEndpoint = '';
        
        switch (selectedGateway) {
          case 'flutterwave':
            statusEndpoint = `/api/payment/flutterwave/verify/${txRef}`;
            break;
          case 'nowpayments':
            statusEndpoint = `/api/payment/nowpayments/status/${txRef}`;
            break;
          case 'paddle':
            statusEndpoint = `/api/payment/paddle/status/${txRef}`;
            break;
        }
        
        const response = await fetch(statusEndpoint);
        const data = await response.json();
        
        if (data.success && data.verified) {
          clearInterval(interval);
          setPaymentStatus('success');
          onPaymentSuccess({
            gateway: selectedGateway,
            transaction_id: txRef,
            amount: product.price,
            currency: product.currency,
            ...data.data
          });
        } else if (data.status === 'failed' || attempts >= maxAttempts) {
          clearInterval(interval);
          setPaymentStatus('failed');
          onPaymentError('Payment failed or timed out');
        }
      } catch (error) {
        console.error('Error polling payment status:', error);
        if (attempts >= maxAttempts) {
          clearInterval(interval);
          setPaymentStatus('failed');
          onPaymentError('Payment verification failed');
        }
      }
    }, 3000); // Poll every 3 seconds
  };

  const currentGateway = gateways[selectedGateway];

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-teal-50 flex items-center justify-center">
        <div className="text-center">
          <Loader className="w-12 h-12 animate-spin text-trust-blue mx-auto mb-4" />
          <p className="body-normal text-neutral-600">Loading payment options...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-teal-50 py-8 px-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="headline-2 text-trust-blue mb-2">Secure Checkout</h1>
          <p className="body-large text-neutral-600">
            Choose your preferred payment method below
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Payment Methods Selection */}
          <div className="lg:col-span-2">
            <div className="card-glass p-6 mb-6">
              <h3 className="headline-3 text-trust-blue mb-4">Select Payment Method</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                {Object.entries(gateways).map(([key, gateway]) => {
                  const isSelected = selectedGateway === key;
                  const baseClasses = "relative cursor-pointer transition-all duration-300 border rounded-xl p-4";
                  const selectedClasses = isSelected ? "ring-2 ring-trust-blue bg-blue-50" : "hover:bg-neutral-50";
                  const combinedClasses = `${baseClasses} ${selectedClasses}`;
                  
                  return (
                    <div
                      key={key}
                      className={combinedClasses}
                      onClick={() => setSelectedGateway(key)}
                    >
                      {gateway.badge && (
                        <div className={`absolute -top-2 -right-2 ${gateway.badgeColor} text-white text-xs px-2 py-1 rounded-full font-semibold`}>
                          {gateway.badge}
                        </div>
                      )}
                      
                      <div className={`w-12 h-12 rounded-lg bg-gradient-to-r ${gateway.colors} flex items-center justify-center text-white mb-3`}>
                        {gateway.icon}
                      </div>
                      
                      <h4 className="font-semibold text-neutral-800 mb-1">{gateway.name}</h4>
                      <p className="text-sm text-neutral-600 mb-2">{gateway.description}</p>
                      
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <Clock className="w-3 h-3 text-neutral-500" />
                          <span className="text-xs text-neutral-600">{gateway.processingTime}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Zap className="w-3 h-3 text-neutral-500" />
                          <span className="text-xs text-neutral-600">{gateway.fees}</span>
                        </div>
                      </div>
                      
                      {isSelected && (
                        <div className="mt-3 pt-3 border-t border-neutral-200">
                          <p className="text-xs text-trust-blue font-medium">{gateway.recommended}</p>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Gateway Features */}
              <div className="bg-blue-50 rounded-lg p-4 mb-6">
                <h4 className="font-semibold text-trust-blue mb-2">
                  {currentGateway.name} Features
                </h4>
                <div className="grid grid-cols-2 gap-2">
                  {currentGateway.features.map((feature, index) => (
                    <div key={index} className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-growth-teal" />
                      <span className="text-sm text-neutral-700">{feature}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Customer Information Form */}
              <div className="space-y-4">
                <h4 className="font-semibold text-neutral-800">Billing Information</h4>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-neutral-700 mb-1">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-trust-blue focus:border-transparent ${
                        errors.email ? 'border-red-500' : 'border-neutral-300'
                      }`}
                      value={customerInfo.email}
                      onChange={(e) => setCustomerInfo(prev => ({ ...prev, email: e.target.value }))}
                      placeholder="your@email.com"
                    />
                    {errors.email && (
                      <p className="text-sm text-red-600 mt-1">{errors.email}</p>
                    )}
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-neutral-700 mb-1">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-trust-blue focus:border-transparent ${
                        errors.name ? 'border-red-500' : 'border-neutral-300'
                      }`}
                      value={customerInfo.name}
                      onChange={(e) => setCustomerInfo(prev => ({ ...prev, name: e.target.value }))}
                      placeholder="John Doe"
                    />
                    {errors.name && (
                      <p className="text-sm text-red-600 mt-1">{errors.name}</p>
                    )}
                  </div>
                </div>

                {/* Gateway-specific fields */}
                {selectedGateway === 'flutterwave' && (
                  <div>
                    <label className="block text-sm font-medium text-neutral-700 mb-1">
                      Phone Number *
                    </label>
                    <input
                      type="tel"
                      className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-trust-blue focus:border-transparent ${
                        errors.phone ? 'border-red-500' : 'border-neutral-300'
                      }`}
                      value={customerInfo.phone}
                      onChange={(e) => setCustomerInfo(prev => ({ ...prev, phone: e.target.value }))}
                      placeholder="+1234567890"
                    />
                    {errors.phone && (
                      <p className="text-sm text-red-600 mt-1">{errors.phone}</p>
                    )}
                  </div>
                )}

                {selectedGateway === 'nowpayments' && (
                  <div>
                    <label className="block text-sm font-medium text-neutral-700 mb-1">
                      Preferred Cryptocurrency
                    </label>
                    <select
                      className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-trust-blue focus:border-transparent"
                      value={cryptoCurrency}
                      onChange={(e) => setCryptoCurrency(e.target.value)}
                    >
                      {currentGateway.currencies.map(currency => (
                        <option key={currency} value={currency}>{currency}</option>
                      ))}
                    </select>
                    <p className="text-xs text-neutral-600 mt-1">
                      You can change this during checkout
                    </p>
                  </div>
                )}

                {selectedGateway === 'paddle' && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-neutral-700 mb-1">
                        Country *
                      </label>
                      <select
                        className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-trust-blue focus:border-transparent ${
                          errors.country ? 'border-red-500' : 'border-neutral-300'
                        }`}
                        value={customerInfo.country}
                        onChange={(e) => setCustomerInfo(prev => ({ ...prev, country: e.target.value }))}
                      >
                        <option value="US">United States</option>
                        <option value="GB">United Kingdom</option>
                        <option value="CA">Canada</option>
                        <option value="AU">Australia</option>
                        <option value="DE">Germany</option>
                        <option value="FR">France</option>
                        <option value="IT">Italy</option>
                        <option value="ES">Spain</option>
                        <option value="JP">Japan</option>
                      </select>
                      {errors.country && (
                        <p className="text-sm text-red-600 mt-1">{errors.country}</p>
                      )}
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-neutral-700 mb-1">
                        Postal Code
                      </label>
                      <input
                        type="text"
                        className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-trust-blue focus:border-transparent"
                        value={customerInfo.postcode}
                        onChange={(e) => setCustomerInfo(prev => ({ ...prev, postcode: e.target.value }))}
                        placeholder="12345"
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="card-glass p-6 sticky top-6">
              <h3 className="headline-3 text-trust-blue mb-4">Order Summary</h3>
              
              <div className="space-y-4">
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="font-semibold text-neutral-800">{product.name}</h4>
                    <p className="text-sm text-neutral-600">{product.description}</p>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-trust-blue">${product.price}</div>
                    <div className="text-sm text-neutral-500">{product.currency}</div>
                  </div>
                </div>
                
                <div className="border-t border-neutral-200 pt-4">
                  <div className="flex justify-between text-sm text-neutral-600 mb-1">
                    <span>Subtotal</span>
                    <span>${product.price}</span>
                  </div>
                  
                  {estimatedFees && (
                    <div className="flex justify-between text-sm text-neutral-600 mb-1">
                      <span>Processing Fee</span>
                      <span>${estimatedFees.estimated_fee}</span>
                    </div>
                  )}
                  
                  <div className="flex justify-between font-bold text-lg text-neutral-800 pt-2 border-t border-neutral-200">
                    <span>Total</span>
                    <span>${estimatedFees ? estimatedFees.total_amount : product.price}</span>
                  </div>
                </div>

                {/* Security Features */}
                <div className="bg-green-50 rounded-lg p-3 mt-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Shield className="w-4 h-4 text-green-600" />
                    <span className="text-sm font-semibold text-green-800">Secure Payment</span>
                  </div>
                  <ul className="text-xs text-green-700 space-y-1">
                    <li>• 256-bit SSL encryption</li>
                    <li>• PCI DSS compliant</li>
                    <li>• Fraud protection included</li>
                    <li>• 30-day money-back guarantee</li>
                  </ul>
                </div>

                {/* Payment Status */}
                {paymentStatus && (
                  <div className="mt-4">
                    {paymentStatus === 'initializing' && (
                      <div className="flex items-center gap-2 text-blue-600">
                        <Loader className="w-4 h-4 animate-spin" />
                        <span className="text-sm">Initializing payment...</span>
                      </div>
                    )}
                    
                    {paymentStatus === 'redirecting' && (
                      <div className="flex items-center gap-2 text-blue-600">
                        <ArrowRight className="w-4 h-4" />
                        <span className="text-sm">Redirecting to payment...</span>
                      </div>
                    )}
                    
                    {paymentStatus === 'verifying' && (
                      <div className="flex items-center gap-2 text-yellow-600">
                        <Loader className="w-4 h-4 animate-spin" />
                        <span className="text-sm">Verifying payment...</span>
                      </div>
                    )}
                    
                    {paymentStatus === 'success' && (
                      <div className="flex items-center gap-2 text-green-600">
                        <CheckCircle className="w-4 h-4" />
                        <span className="text-sm">Payment successful!</span>
                      </div>
                    )}
                    
                    {paymentStatus === 'error' && (
                      <div className="flex items-center gap-2 text-red-600">
                        <AlertTriangle className="w-4 h-4" />
                        <span className="text-sm">Payment failed</span>
                      </div>
                    )}
                  </div>
                )}

                {/* Pay Now Button */}
                <button
                  onClick={handlePayment}
                  disabled={isInitializing || paymentStatus === 'success'}
                  className={`w-full py-3 px-6 rounded-lg font-semibold transition-all duration-300 ${
                    isInitializing || paymentStatus === 'success'
                      ? 'bg-neutral-300 text-neutral-500 cursor-not-allowed'
                      : `bg-gradient-to-r ${currentGateway.colors} text-white hover:shadow-lg transform hover:scale-105`
                  }`}
                >
                  {isInitializing ? (
                    <div className="flex items-center justify-center gap-2">
                      <Loader className="w-4 h-4 animate-spin" />
                      Processing...
                    </div>
                  ) : paymentStatus === 'success' ? (
                    'Payment Complete'
                  ) : (
                    `Pay with ${currentGateway.name}`
                  )}
                </button>

                <p className="text-xs text-neutral-500 text-center mt-2">
                  By clicking "Pay", you agree to our Terms of Service and Privacy Policy
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PaymentGateway;