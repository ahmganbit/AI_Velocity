// Revenue Analytics & Tracking System
// Comprehensive monitoring for AI Velocity monetization performance

import React, { useState, useEffect } from 'react';

// Revenue tracking utilities
export const revenueTracker = {
  // Track conversion events
  trackEvent: (eventType, data = {}) => {
    const event = {
      type: eventType,
      timestamp: new Date().toISOString(),
      sessionId: getSessionId(),
      userAgent: navigator.userAgent,
      referrer: document.referrer,
      ...data
    };

    // Send to analytics (Google Analytics, Mixpanel, etc.)
    if (typeof gtag !== 'undefined') {
      gtag('event', eventType, {
        'custom_parameter': JSON.stringify(data)
      });
    }

    // Store locally for debugging
    const events = JSON.parse(localStorage.getItem('revenue_events') || '[]');
    events.push(event);
    localStorage.setItem('revenue_events', JSON.stringify(events.slice(-100))); // Keep last 100 events
  },

  // Track pricing page view
  trackPricingView: (industry, variant = 'default') => {
    revenueTracker.trackEvent('pricing_view', {
      industry,
      variant,
      timestamp: Date.now()
    });
  },

  // Track payment initiation
  trackPaymentInitiated: (product, paymentMethod, amount) => {
    revenueTracker.trackEvent('payment_initiated', {
      product_id: product.id,
      product_name: product.name,
      payment_method: paymentMethod,
      amount,
      currency: 'USD'
    });
  },

  // Track successful purchase
  trackPurchaseCompleted: (product, paymentMethod, amount, transactionId) => {
    revenueTracker.trackEvent('purchase_completed', {
      product_id: product.id,
      product_name: product.name,
      payment_method: paymentMethod,
      amount,
      currency: 'USD',
      transaction_id: transactionId,
      value: amount // For Google Analytics Enhanced Ecommerce
    });

    // Facebook Pixel
    if (typeof fbq !== 'undefined') {
      fbq('track', 'Purchase', {
        value: amount,
        currency: 'USD',
        content_name: product.name,
        content_ids: [product.id],
        content_type: 'product'
      });
    }
  },

  // Track upsell events
  trackUpsellShown: (upsellType, originalPurchase) => {
    revenueTracker.trackEvent('upsell_shown', {
      upsell_type: upsellType,
      original_product: originalPurchase.id,
      original_amount: originalPurchase.price
    });
  },

  trackUpsellAccepted: (upsell, originalPurchase) => {
    revenueTracker.trackEvent('upsell_accepted', {
      upsell_product: upsell.id,
      upsell_amount: upsell.price,
      original_product: originalPurchase.id,
      total_order_value: originalPurchase.price + upsell.price
    });
  },

  // Track cart abandonment
  trackCartAbandonment: (product, stage) => {
    revenueTracker.trackEvent('cart_abandoned', {
      product_id: product.id,
      abandonment_stage: stage, // pricing, payment, upsell
      amount: product.price
    });
  }
};

// Get or create session ID
const getSessionId = () => {
  let sessionId = sessionStorage.getItem('ai_velocity_session');
  if (!sessionId) {
    sessionId = 'sess_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    sessionStorage.setItem('ai_velocity_session', sessionId);
  }
  return sessionId;
};

// Revenue Analytics Dashboard Component
export const RevenueAnalytics = () => {
  const [analytics, setAnalytics] = useState({
    totalRevenue: 0,
    conversionRate: 0,
    averageOrderValue: 0,
    upsellRate: 0,
    topPerformingIndustry: '',
    recentTransactions: []
  });

  useEffect(() => {
    // Simulate fetching analytics data
    const fetchAnalytics = () => {
      // In production, this would fetch from your backend API
      setAnalytics({
        totalRevenue: 47850,
        conversionRate: 3.2,
        averageOrderValue: 487,
        upsellRate: 28.5,
        topPerformingIndustry: 'HVAC',
        recentTransactions: [
          { id: 'ai_vel_1234', amount: 297, product: 'AI Velocity Accelerator', industry: 'dental', date: '2024-12-19' },
          { id: 'ai_vel_1235', amount: 794, product: 'AI Velocity + Done-For-You', industry: 'restaurant', date: '2024-12-19' },
          { id: 'ai_vel_1236', amount: 297, product: 'AI Velocity Accelerator', industry: 'retail', date: '2024-12-19' }
        ]
      });
    };

    fetchAnalytics();
    const interval = setInterval(fetchAnalytics, 60000); // Update every minute
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="bg-white rounded-2xl p-8 shadow-lg">
      <h3 className="headline-3 text-trust-blue mb-6">Revenue Analytics</h3>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="text-center">
          <div className="text-3xl font-bold text-trust-blue mb-2">
            ${analytics.totalRevenue.toLocaleString()}
          </div>
          <div className="text-sm text-neutral-600">Total Revenue</div>
        </div>
        
        <div className="text-center">
          <div className="text-3xl font-bold text-growth-teal mb-2">
            {analytics.conversionRate}%
          </div>
          <div className="text-sm text-neutral-600">Conversion Rate</div>
        </div>
        
        <div className="text-center">
          <div className="text-3xl font-bold text-urgency-coral mb-2">
            ${analytics.averageOrderValue}
          </div>
          <div className="text-sm text-neutral-600">Avg Order Value</div>
        </div>
        
        <div className="text-center">
          <div className="text-3xl font-bold text-trust-blue mb-2">
            {analytics.upsellRate}%
          </div>
          <div className="text-sm text-neutral-600">Upsell Rate</div>
        </div>
      </div>

      <div className="mb-6">
        <h4 className="font-semibold text-neutral-700 mb-3">Recent Transactions</h4>
        <div className="space-y-3">
          {analytics.recentTransactions.map((transaction) => (
            <div key={transaction.id} className="flex justify-between items-center p-3 bg-neutral-50 rounded-lg">
              <div>
                <div className="font-medium text-neutral-800">{transaction.product}</div>
                <div className="text-sm text-neutral-600">{transaction.industry} • {transaction.date}</div>
              </div>
              <div className="font-bold text-trust-blue">${transaction.amount}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="text-center">
        <div className="inline-flex items-center gap-2 text-growth-teal">
          <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
          </svg>
          <span className="font-medium">Top Industry: {analytics.topPerformingIndustry}</span>
        </div>
      </div>
    </div>
  );
};

// A/B Testing Component for Pricing
export const PricingABTest = ({ onVariantSelected }) => {
  const [selectedVariant, setSelectedVariant] = useState(null);

  useEffect(() => {
    // Determine A/B test variant
    const variants = [
      { id: 'control', price: 297, weight: 0.5 },
      { id: 'test', price: 347, weight: 0.5 }
    ];

    const random = Math.random();
    let cumulativeWeight = 0;
    
    for (const variant of variants) {
      cumulativeWeight += variant.weight;
      if (random <= cumulativeWeight) {
        setSelectedVariant(variant);
        onVariantSelected?.(variant);
        
        // Track variant assignment
        revenueTracker.trackEvent('ab_test_assigned', {
          test_name: 'pricing_test_dec_2024',
          variant_id: variant.id,
          variant_price: variant.price
        });
        break;
      }
    }
  }, [onVariantSelected]);

  return selectedVariant;
};

// Revenue Optimization Recommendations
export const RevenueOptimizationTips = () => {
  const tips = [
    {
      type: 'pricing',
      title: 'Consider Payment Plans',
      description: 'Offering 3-payment option increases conversions by 23%',
      impact: 'High',
      implementation: 'Easy'
    },
    {
      type: 'upsell',
      title: 'Optimize Upsell Timing',
      description: 'Show first upsell immediately after main purchase',
      impact: 'Medium',
      implementation: 'Medium'
    },
    {
      type: 'scarcity',
      title: 'Add Countdown Timers',
      description: 'Limited-time offers increase urgency and conversions',
      impact: 'High',
      implementation: 'Easy'
    },
    {
      type: 'social_proof',
      title: 'Display Recent Purchases',
      description: 'Show real-time purchase notifications',
      impact: 'Medium',
      implementation: 'Easy'
    }
  ];

  return (
    <div className="bg-white rounded-2xl p-8 shadow-lg">
      <h3 className="headline-3 text-trust-blue mb-6">Revenue Optimization Tips</h3>
      
      <div className="space-y-4">
        {tips.map((tip, index) => (
          <div key={index} className="border border-neutral-200 rounded-lg p-4">
            <div className="flex justify-between items-start mb-2">
              <h4 className="font-semibold text-neutral-800">{tip.title}</h4>
              <div className="flex gap-2">
                <span className={`px-2 py-1 rounded text-xs font-medium ${
                  tip.impact === 'High' ? 'bg-red-100 text-red-700' :
                  tip.impact === 'Medium' ? 'bg-yellow-100 text-yellow-700' :
                  'bg-green-100 text-green-700'
                }`}>
                  {tip.impact} Impact
                </span>
                <span className={`px-2 py-1 rounded text-xs font-medium ${
                  tip.implementation === 'Easy' ? 'bg-green-100 text-green-700' :
                  tip.implementation === 'Medium' ? 'bg-yellow-100 text-yellow-700' :
                  'bg-red-100 text-red-700'
                }`}>
                  {tip.implementation}
                </span>
              </div>
            </div>
            <p className="text-sm text-neutral-600">{tip.description}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

// Revenue Projection Calculator
export const RevenueProjection = ({ monthlyVisitors = 1000, conversionRate = 0.03 }) => {
  const [projections, setProjections] = useState({});

  useEffect(() => {
    const calculateProjections = () => {
      const monthlyPurchases = monthlyVisitors * (conversionRate / 100);
      const averageOrderValue = 487; // Including upsells
      const monthlyRevenue = monthlyPurchases * averageOrderValue;
      
      setProjections({
        monthly: {
          visitors: monthlyVisitors,
          purchases: Math.round(monthlyPurchases),
          revenue: Math.round(monthlyRevenue)
        },
        yearly: {
          visitors: monthlyVisitors * 12,
          purchases: Math.round(monthlyPurchases * 12),
          revenue: Math.round(monthlyRevenue * 12)
        }
      });
    };

    calculateProjections();
  }, [monthlyVisitors, conversionRate]);

  return (
    <div className="bg-white rounded-2xl p-8 shadow-lg">
      <h3 className="headline-3 text-trust-blue mb-6">Revenue Projections</h3>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div>
          <h4 className="font-semibold text-neutral-700 mb-4">Monthly</h4>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-neutral-600">Visitors</span>
              <span className="font-semibold">{projections.monthly?.visitors?.toLocaleString()}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-neutral-600">Purchases</span>
              <span className="font-semibold">{projections.monthly?.purchases}</span>
            </div>
            <div className="flex justify-between border-t pt-3">
              <span className="text-neutral-600">Revenue</span>
              <span className="font-bold text-trust-blue text-xl">
                ${projections.monthly?.revenue?.toLocaleString()}
              </span>
            </div>
          </div>
        </div>
        
        <div>
          <h4 className="font-semibold text-neutral-700 mb-4">Yearly</h4>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-neutral-600">Visitors</span>
              <span className="font-semibold">{projections.yearly?.visitors?.toLocaleString()}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-neutral-600">Purchases</span>
              <span className="font-semibold">{projections.yearly?.purchases}</span>
            </div>
            <div className="flex justify-between border-t pt-3">
              <span className="text-neutral-600">Revenue</span>
              <span className="font-bold text-trust-blue text-2xl">
                ${projections.yearly?.revenue?.toLocaleString()}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-6 p-4 bg-growth-teal-50 rounded-lg">
        <p className="text-sm text-growth-teal-700 text-center">
          💡 Increase conversion rate by 1% to add ${Math.round((monthlyVisitors * 0.01 * 487) * 12).toLocaleString()} yearly revenue
        </p>
      </div>
    </div>
  );
};

export default {
  revenueTracker,
  RevenueAnalytics,
  PricingABTest,
  RevenueOptimizationTips,
  RevenueProjection
};