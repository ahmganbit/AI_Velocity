// AI Velocity Monetization Engine
// Premium pricing and upsell system for SME Growth Accelerator

export const pricingTiers = {
  // Free Tier - Lead Magnet
  freeStarterKit: {
    id: 'free_starter_kit',
    name: 'AI Starter Kit',
    price: 0,
    originalPrice: 197,
    savings: 197,
    badge: 'Free Forever',
    badgeColor: 'growth-teal',
    description: 'Start your AI journey with proven foundations',
    features: [
      'Module 1: AI Demystified (Complete 2-hour course)',
      'SME ROI Calculator Tool',
      '3 Done-For-You Templates',
      'AI Tools Starter Guide',
      'Private Community Access',
      '7-Day Email Course Series',
      'Basic Email Support'
    ],
    limitations: [
      'No access to Modules 2-6',
      'No 1-on-1 support calls',
      'No certification',
      'No bonus materials',
      'Community access only (no direct messaging)'
    ],
    bonuses: [
      'Free Industry AI Assessment',
      'Beginner-Friendly Quick Wins Guide',
      'Access to Monthly Webinars'
    ],
    totalValue: 197,
    paymentOptions: ['free'],
    urgency: 'Join 1,000+ SME owners already using AI',
    guarantee: 'No Credit Card Required',
    cta: 'Get Free AI Starter Kit →',
    conversionGoal: 'aiVelocityAccelerator', // Target upgrade
    conversionTriggers: [
      'module_1_completed',
      'calculator_used_3_times',
      'community_active_7_days'
    ]
  },

  // Core Offering - Main CTA
  aiVelocityAccelerator: {
    id: 'ai_velocity_accelerator',
    name: 'AI Velocity Accelerator',
    price: 297,
    originalPrice: 597,
    savings: 300,
    badge: 'Most Popular',
    badgeColor: 'growth-teal',
    description: 'Complete AI automation for your business',
    features: [
      '5-Step AI Profit Path (Your Industry)',
      'Done-For-You AI Audit ($297 value)',
      '90-Day Money-Back Promise',
      'Real SME Case Studies Library',
      'Anti-Jargon Training System',
      'Mobile-First Implementation',
      'Email + Chat Support'
    ],
    bonuses: [
      'Free AI Tools Directory ($97 value)',
      'SME Success Calculator ($47 value)',
      'Weekly Q&A Calls ($197 value)'
    ],
    totalValue: 938,
    paymentOptions: ['one-time', 'split-3'],
    urgency: 'Limited time: 50% off ends in 48 hours',
    guarantee: '90-Day Money-Back Promise',
    cta: 'Start My AI Transformation →'
  },

  // Upsell 1 - Done-For-You Service  
  doneForYouImplementation: {
    id: 'done_for_you_impl',
    name: 'Done-For-You AI Implementation',
    price: 997,
    originalPrice: 1997,
    savings: 1000,
    badge: 'Premium',
    badgeColor: 'urgency-coral',
    description: 'We implement everything for you',
    features: [
      'Personal AI Implementation Specialist',
      'Custom AI Automation Setup',
      'Live Screen-Share Sessions',
      '30-Day Implementation Guarantee',
      'Priority Support Channel',
      'Monthly Strategy Calls (3 months)',
      'Custom Industry Templates'
    ],
    bonuses: [
      'Free AI Health Check (Monthly)',
      'VIP Mastermind Access ($497 value)',
      'Direct Founder Access'
    ],
    totalValue: 3494,
    paymentOptions: ['one-time', 'split-6'],
    urgency: 'Only 10 spots available this month',
    guarantee: '30-Day Implementation or Full Refund',
    cta: 'Get It Done For Me →'
  },

  // Upsell 2 - Advanced Training
  aiMasteryProgram: {
    id: 'ai_mastery_program', 
    name: 'AI Mastery Program',
    price: 497,
    originalPrice: 997,
    savings: 500,
    badge: 'Advanced',
    badgeColor: 'trust-blue',
    description: 'Advanced AI strategies for growth',
    features: [
      'Advanced AI Marketing Automation',
      'Customer Behavior Prediction',
      'Revenue Optimization Strategies',
      'Competition Analysis Tools',
      'Advanced ROI Tracking',
      'Scaling Blueprints',
      'White-Label Rights'
    ],
    bonuses: [
      'AI Marketing Calendar ($197 value)',
      'Growth Hacking Templates ($97 value)',
      'Private Slack Community'
    ],
    totalValue: 1291,
    paymentOptions: ['one-time', 'split-3'],
    urgency: 'Perfect addition to your AI toolkit',
    guarantee: '60-Day Money-Back Promise',
    cta: 'Add AI Mastery →'
  }
};

// Payment Splitting Options
export const paymentPlans = {
  'split-3': {
    installments: 3,
    frequency: 'monthly',
    setupFee: 0,
    description: '3 monthly payments'
  },
  'split-6': {
    installments: 6, 
    frequency: 'monthly',
    setupFee: 47,
    description: '6 monthly payments + setup'
  }
};

// Free Tier Conversion Flow
export const freeTierConversion = {
  // Triggers to upgrade from free to paid
  conversionTriggers: {
    completionBased: {
      module1Completed: {
        delay: 0, // immediate
        message: 'Ready for the next level? Unlock Modules 2-6',
        offer: 'aiVelocityAccelerator',
        discount: 0.2, // 20% off for free users
        cta: 'Upgrade Now & Save 20%'
      },
      calculatorUsed: {
        delay: 24, // hours
        trigger: 'calculator_used_3_times',
        message: 'You\'re seeing results! Get the full system',
        offer: 'aiVelocityAccelerator',
        discount: 0.15 // 15% off
      }
    },
    timeBased: {
      day3: {
        subject: 'How\'s your AI progress going?',
        offer: 'free_consultation',
        discount: 0
      },
      day7: {
        subject: 'Ready to unlock the full AI system?',
        offer: 'aiVelocityAccelerator',
        discount: 0.25 // 25% off after week
      },
      day14: {
        subject: 'Last chance: Your exclusive upgrade offer',
        offer: 'aiVelocityAccelerator',
        discount: 0.3 // 30% off final offer
      }
    },
    behaviorBased: {
      highEngagement: {
        trigger: ['community_posts_5', 'webinar_attended'],
        message: 'You\'re ready for advanced strategies!',
        offer: 'aiVelocityAccelerator',
        discount: 0.2
      }
    }
  },

  // Free trial for paid features
  trialOffers: {
    fullAccess: {
      duration: 14, // days
      trigger: 'module_1_completed',
      includes: ['all_modules', 'support', 'bonuses'],
      conversionRate: 0.12 // 12% trial to paid conversion
    }
  }
};

// Upsell Flow Logic
export const upsellFlow = {
  // After purchasing main product
  postPurchaseSequence: [
    {
      step: 1,
      trigger: 'main_purchase_complete',
      offer: 'doneForYouImplementation',
      timing: 'immediate',
      headline: 'Want Us To Do Everything For You?',
      subheadline: 'Save 20+ hours of setup time',
      discount: 0.5, // 50% off
      timeLimit: 600 // 10 minutes
    },
    {
      step: 2,
      trigger: 'upsell1_declined',
      offer: 'aiMasteryProgram', 
      timing: 'immediate',
      headline: 'Add Advanced AI Strategies',
      subheadline: 'Perfect complement to your foundation',
      discount: 0.3, // 30% off
      timeLimit: 300 // 5 minutes
    }
  ],

  // Email sequence for non-buyers
  abandonmentSequence: [
    {
      day: 1,
      subject: 'Your AI Audit is ready...',
      offer: 'free_audit',
      discount: 0
    },
    {
      day: 3,
      subject: 'Sarah saved $18,300 with this...',
      offer: 'aiVelocityAccelerator',
      discount: 0.2 // 20% off
    },
    {
      day: 7,
      subject: 'Last chance: 50% off expires tonight',
      offer: 'aiVelocityAccelerator', 
      discount: 0.5 // 50% off
    }
  ]
};

// Revenue Optimization Settings
export const revenueOptimization = {
  // A/B test pricing
  priceTests: {
    enabled: true,
    variants: [
      { price: 297, weight: 0.4 },
      { price: 347, weight: 0.3 },
      { price: 397, weight: 0.3 }
    ]
  },

  // Scarcity triggers
  scarcityTriggers: {
    timeBasedOffers: {
      enabled: true,
      urgencyThreshold: 48, // hours
      countdownTimer: true
    },
    stockLimitation: {
      enabled: true,
      maxSpots: 100,
      showRemaining: true,
      warningThreshold: 20
    }
  },

  // Social proof automation
  socialProof: {
    recentPurchases: {
      enabled: true,
      showInterval: 30, // seconds
      fakeIfNeeded: false
    },
    testimonialRotation: {
      enabled: true,
      rotateEvery: 45 // seconds
    }
  }
};

// Industry-Specific Pricing
export const industryPricing = {
  dental: {
    basePrice: 297,
    roi: '37% reduction in no-shows = $2,100/month savings',
    paybackPeriod: '4 days',
    industrySpecific: 'Dental Practice Management'
  },
  restaurant: {
    basePrice: 297,
    roi: '28% reduction in food waste = $1,800/month savings', 
    paybackPeriod: '5 days',
    industrySpecific: 'Restaurant Operations'
  },
  retail: {
    basePrice: 297,
    roi: '41% increase in sales = $2,400/month additional revenue',
    paybackPeriod: '4 days', 
    industrySpecific: 'Retail Inventory Management'
  },
  hvac: {
    basePrice: 297,
    roi: '60% automation = 15 hours/week saved = $3,200/month',
    paybackPeriod: '3 days',
    industrySpecific: 'HVAC Operations'
  },
  salon: {
    basePrice: 297,
    roi: '85% booking optimization = $1,600/month additional revenue',
    paybackPeriod: '6 days',
    industrySpecific: 'Salon Management'
  },
  accounting: {
    basePrice: 297,
    roi: '52% time savings = 25 hours/week = $4,000/month value',
    paybackPeriod: '2 days',
    industrySpecific: 'Accounting Automation'
  }
};

// Payment Gateway Configuration
export const paymentGateways = {
  stripe: {
    enabled: true,
    priority: 1,
    currencies: ['USD', 'EUR', 'GBP', 'CAD'],
    methods: ['card', 'google_pay', 'apple_pay']
  },
  paypal: {
    enabled: true,
    priority: 2,
    currencies: ['USD', 'EUR', 'GBP'],
    methods: ['paypal', 'pay_in_4']
  }
};

// Success Metrics Tracking
export const conversionTracking = {
  events: [
    'page_view',
    'pricing_view', 
    'payment_initiated',
    'payment_completed',
    'upsell_shown',
    'upsell_accepted',
    'refund_requested'
  ],
  goals: {
    mainConversion: 0.03, // 3% conversion rate target
    upsellConversion: 0.25, // 25% upsell rate target
    averageOrderValue: 450 // including upsells
  }
};

// Cart Abandonment Recovery
export const cartRecovery = {
  triggers: [
    {
      delay: 5, // minutes
      type: 'exit_intent',
      offer: 'last_chance_discount',
      discount: 0.1 // 10% off
    },
    {
      delay: 30, // minutes  
      type: 'email',
      subject: 'Complete your AI transformation',
      discount: 0.15 // 15% off
    },
    {
      delay: 1440, // 24 hours
      type: 'email',
      subject: 'Don\'t let your competition get ahead',
      discount: 0.25 // 25% off
    }
  ]
};

// Referral Program
export const referralProgram = {
  enabled: true,
  commission: 0.3, // 30% commission
  cookieDuration: 30, // days
  minimumPayout: 100, // USD
  bonuses: {
    firstReferral: 50, // $50 bonus
    milestone5: 250, // $250 bonus for 5 referrals
    milestone10: 500 // $500 bonus for 10 referrals
  }
};

export default {
  pricingTiers,
  paymentPlans,
  freeTierConversion,
  upsellFlow,
  revenueOptimization,
  industryPricing,
  paymentGateways,
  conversionTracking,
  cartRecovery,
  referralProgram
};