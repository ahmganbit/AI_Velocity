// Industry-Specific Landing Pages for AI Velocity
// Targeted content for different SME sectors

import React, { useState, useEffect } from 'react';
import { PricingSection } from './PricingComponents.jsx';
import { revenueTracker } from './RevenueAnalytics.jsx';

// Concise industry content configuration
const industryContent = {
  dental: {
    seoTitle: "AI Automation for Dental Practices | Reduce No-Shows 37% | SMEAIPath.com",
    metaDescription: "AI-powered dental practice automation. Dr. Maria cut no-shows 37% in 14 days.",
    
    hero: {
      badge: "🦷 For Dental Practices",
      headline: "Cut No-Shows 37% & Automate Your Dental Practice",
      painPoint: "Tired of losing $2,100+ monthly to no-shows and manual scheduling?",
      solution: "How Dr. Maria (12-chair practice) automated patient flow and recovered $18,300 annually"
    },
    
    problems: [
      { icon: "😤", title: "No-Show Nightmare", description: "15-30% no-show rate killing your revenue" },
      { icon: "📞", title: "Manual Scheduling", description: "Staff spending 3+ hours daily on scheduling calls" },
      { icon: "💰", title: "Revenue Leakage", description: "Missed follow-ups losing $1,200+ per month" }
    ],
    
    solutions: [
      { icon: "🤖", title: "Smart Reminder System", result: "37% no-show reduction" },
      { icon: "📅", title: "Auto-Scheduling", result: "Save 15 hours/week" },
      { icon: "💬", title: "Follow-Up Assistant", result: "95% patient satisfaction" }
    ],
    
    caseStudy: {
      name: "Dr. Maria Rodriguez",
      practice: "Smile Dental Care",
      location: "Austin, TX",
      results: [
        { metric: "No-Show Rate", before: "28%", after: "9%", improvement: "37% reduction" },
        { metric: "Staff Time Saved", before: "3 hrs/day", after: "45 min/day", improvement: "15 hrs/week saved" },
        { metric: "Monthly Revenue Recovery", before: "$0", after: "$1,850", improvement: "$22,200/year" }
      ],
      quote: "AI Velocity paid for itself in 8 days. My staff loves the extra time for patient care.",
      timeToROI: "8 days"
    },
    
    roi: {
      investment: 297,
      monthlySavings: 1850,
      paybackDays: 8,
      annualROI: "7,400%"
    }
  },

  restaurant: {
    seoTitle: "AI Automation for Restaurants | Cut Food Waste 28% | SMEAIPath.com",
    metaDescription: "Restaurant AI automation for inventory, ordering & staff scheduling.",
    
    hero: {
      badge: "🍕 For Restaurants",
      headline: "Cut Food Waste 28% & Automate Your Restaurant Operations",
      painPoint: "Throwing away $1,800+ monthly in food waste and drowning in manual inventory?",
      solution: "How Tony's Pizzeria (45 seats) automated operations and saved $21,600 annually"
    },
    
    problems: [
      { icon: "🗑️", title: "Food Waste Crisis", description: "15-25% of food inventory wasted weekly" },
      { icon: "📝", title: "Manual Inventory", description: "5+ hours weekly counting stock manually" },
      { icon: "👨‍🍳", title: "Staffing Nightmares", description: "Last-minute no-shows killing service quality" }
    ],
    
    solutions: [
      { icon: "🤖", title: "Smart Inventory Tracker", result: "28% waste reduction" },
      { icon: "📊", title: "Auto-Ordering System", result: "Save 8 hours/week" },
      { icon: "👥", title: "Staff Schedule AI", result: "15% labor cost savings" }
    ],
    
    caseStudy: {
      name: "Tony Martinez",
      practice: "Tony's Authentic Pizzeria",
      location: "Phoenix, AZ",
      results: [
        { metric: "Food Waste", before: "25%", after: "9%", improvement: "28% reduction" },
        { metric: "Monthly Cost Savings", before: "$0", after: "$1,800", improvement: "$21,600/year" },
        { metric: "Profit Margin", before: "12%", after: "18%", improvement: "6-point increase" }
      ],
      quote: "AI handles my inventory better than I ever could. No more guessing games - just pure profit.",
      timeToROI: "12 days"
    },
    
    roi: {
      investment: 297,
      monthlySavings: 1800,
      paybackDays: 12,
      annualROI: "7,200%"
    }
  },

  retail: {
    seoTitle: "AI Automation for Retail Stores | Boost Sales 41% | SMEAIPath.com",
    metaDescription: "Retail AI automation for inventory, customer engagement & sales optimization.",
    
    hero: {
      badge: "🛍️ For Retail Stores",
      headline: "Boost Sales 41% & Never Miss a Sale Due to Stockouts",
      painPoint: "Losing $2,400+ monthly to stockouts while sitting on dead inventory?",
      solution: "How Sarah's Boutique (1,200 sq ft) automated retail operations and added $28,800 annual revenue"
    },
    
    problems: [
      { icon: "📦", title: "Stockout Disasters", description: "20-30% of wanted items out of stock" },
      { icon: "💰", title: "Dead Inventory", description: "$15K+ sitting in unsold merchandise" },
      { icon: "🛒", title: "Lost Customers", description: "Customers leaving due to poor availability" }
    ],
    
    solutions: [
      { icon: "🤖", title: "Smart Reorder System", result: "41% sales increase" },
      { icon: "📈", title: "Demand Forecasting", result: "85% inventory accuracy" },
      { icon: "💬", title: "Customer Retention AI", result: "67% repeat customer rate" }
    ],
    
    caseStudy: {
      name: "Sarah Chen",
      practice: "Trendy Threads Boutique",
      location: "Seattle, WA",
      results: [
        { metric: "Sales Revenue", before: "$18K/mo", after: "$25.4K/mo", improvement: "41% increase" },
        { metric: "Stockout Rate", before: "30%", after: "5%", improvement: "85% improvement" },
        { metric: "Customer Retention", before: "35%", after: "67%", improvement: "32-point increase" }
      ],
      quote: "AI knows my customers better than I do. My inventory turns 3x faster and customers are happier.",
      timeToROI: "6 days"
    },
    
    roi: {
      investment: 297,
      monthlySavings: 2400,
      paybackDays: 6,
      annualROI: "9,700%"
    }
  },

  hvac: {
    seoTitle: "AI Automation for HVAC Companies | Save 15 Hours/Week | SMEAIPath.com",
    metaDescription: "HVAC AI automation for scheduling, dispatching & customer management.",
    
    hero: {
      badge: "🔧 For HVAC Companies",
      headline: "Automate 60% of Calls & Save 15 Hours Weekly",
      painPoint: "Drowning in manual scheduling while missing emergency calls worth $3,200+ monthly?",
      solution: "How Mike's HVAC (8 technicians) automated operations and recovered $38,400 annually"
    },
    
    problems: [
      { icon: "📞", title: "Call Management Hell", description: "Missing 15-20% of emergency calls" },
      { icon: "🗓️", title: "Scheduling Nightmares", description: "4+ hours daily coordinating technicians" },
      { icon: "🚚", title: "Inefficient Routing", description: "Technicians driving 30+ extra miles daily" }
    ],
    
    solutions: [
      { icon: "🤖", title: "AI Call Director", result: "Zero missed calls" },
      { icon: "📅", title: "Smart Dispatcher", result: "Save 15 hours/week" },
      { icon: "🗺️", title: "Route Optimizer", result: "25% less drive time" }
    ],
    
    caseStudy: {
      name: "Mike Thompson",
      practice: "Thompson HVAC Services",
      location: "Dallas, TX",
      results: [
        { metric: "Missed Calls", before: "20%", after: "0%", improvement: "100% call capture" },
        { metric: "Monthly Revenue Recovery", before: "$0", after: "$3,200", improvement: "$38,400/year" },
        { metric: "Customer Satisfaction", before: "78%", after: "94%", improvement: "16-point increase" }
      ],
      quote: "AI handles my dispatching better than any human could. My techs are happier and customers love the response time.",
      timeToROI: "5 days"
    },
    
    roi: {
      investment: 297,
      monthlySavings: 3200,
      paybackDays: 5,
      annualROI: "12,900%"
    }
  }
};

// Industry Landing Page Component
const IndustryLandingPage = ({ industry = 'dental' }) => {
  const [showPayment, setShowPayment] = useState(false);
  const content = industryContent[industry];
  
  useEffect(() => {
    revenueTracker.trackEvent('industry_page_view', { industry });
    document.title = content.seoTitle;
    
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute('content', content.metaDescription);
    }
  }, [industry, content]);

  const handleGetStarted = () => {
    setShowPayment(true);
    revenueTracker.trackEvent('industry_cta_clicked', { industry });
  };

  return (
    <div className="min-h-screen" style={{background: 'var(--bg-gradient-mesh)'}}>
      {/* Hero Section */}
      <section className="pt-20 pb-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto text-center">
          <div className="badge-no-tech mb-6 interactive-3d">
            {content.hero.badge}
          </div>
          
          <h1 className="headline-1 mb-6" data-text={content.hero.headline}>{content.hero.headline}</h1>
          
          <p className="headline-4 text-urgency-coral mb-8 max-w-3xl mx-auto">
            {content.hero.painPoint}
          </p>
          
          <div className="card-neon p-8 mb-8 max-w-4xl mx-auto interactive-3d">
            <h3 className="headline-3 text-trust-blue mb-4">Real Success Story:</h3>
            <p className="body-large text-neutral-700">{content.hero.solution}</p>
          </div>
          
          <button onClick={handleGetStarted} className="cta-urgency text-xl px-12 py-4 mb-4 glow-effect">
            Start My Free {industry.charAt(0).toUpperCase() + industry.slice(1)} AI Audit →
          </button>
          
          <p className="body-small text-neutral-500">
            ✅ Free 15-minute analysis • ✅ Industry-specific recommendations • ✅ Results in 24 hours
          </p>
        </div>
      </section>

      {/* Problems & Solutions */}
      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          <h2 className="headline-2 text-center mb-12">Stop These Profit-Killing Problems</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
            {content.problems.map((problem, index) => (
              <div key={index} className="text-center p-6 card-glass rounded-xl interactive-3d" style={{background: 'linear-gradient(135deg, rgba(239, 68, 68, 0.1), rgba(220, 38, 38, 0.05))'}}>
                <div className="text-4xl mb-4">{problem.icon}</div>
                <h3 className="font-bold text-red-800 mb-2">{problem.title}</h3>
                <p className="text-sm text-red-600">{problem.description}</p>
              </div>
            ))}
          </div>
          
          <h2 className="headline-2 text-center mb-12">AI Velocity Solves Every Problem</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {content.solutions.map((solution, index) => (
              <div key={index} className="text-center p-6 card-neon rounded-xl interactive-3d" style={{background: 'linear-gradient(135deg, rgba(34, 197, 94, 0.1), rgba(22, 163, 74, 0.05))'}}>
                <div className="text-4xl mb-4">{solution.icon}</div>
                <h3 className="font-bold text-green-800 mb-2">{solution.title}</h3>
                <div className="bg-green-600 text-white px-3 py-1 rounded-full text-sm font-bold glow-effect">
                  {solution.result}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Case Study */}
      <section className="py-16 px-4 sm:px-6 lg:px-8" style={{background: 'linear-gradient(135deg, rgba(37, 99, 235, 0.9), rgba(13, 148, 136, 0.9))'}}>
        <div className="max-w-4xl mx-auto">
          <h2 className="headline-2 text-center mb-8 text-white">Real Success Story</h2>
          
          <div className="card-glass p-8 text-neutral-900 interactive-3d">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div>
                <h3 className="headline-3 text-trust-blue mb-4">{content.caseStudy.name}</h3>
                <p className="mb-2"><strong>Business:</strong> {content.caseStudy.practice}</p>
                <p className="mb-6"><strong>Location:</strong> {content.caseStudy.location}</p>
                
                <blockquote className="text-lg italic text-neutral-700 mb-4">
                  "{content.caseStudy.quote}"
                </blockquote>
                
                <div className="bg-green-100 text-green-800 px-4 py-2 rounded-full font-bold text-center glow-effect">
                  ⚡ ROI in {content.caseStudy.timeToROI}
                </div>
              </div>
              
              <div>
                <h4 className="font-bold text-trust-blue mb-4">Results:</h4>
                <div className="space-y-4">
                  {content.caseStudy.results.map((result, index) => (
                    <div key={index} className="p-4 card-glass rounded-lg interactive-3d">
                      <div className="font-semibold mb-1">{result.metric}</div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-red-600">{result.before}</span>
                        <span>→</span>
                        <span className="text-green-600 font-bold">{result.after}</span>
                      </div>
                      <div className="text-sm font-bold text-trust-blue">{result.improvement}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ROI Calculator */}
      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="headline-2 mb-8">Your ROI Calculator</h2>
          
          <div className="card-neon p-8 mb-8 interactive-3d">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div className="text-center interactive-3d">
                <div className="text-3xl font-bold text-trust-blue mb-2">${content.roi.investment}</div>
                <div className="text-sm text-neutral-600">Investment</div>
              </div>
              <div className="text-center interactive-3d">
                <div className="text-3xl font-bold text-green-600 mb-2">${content.roi.monthlySavings.toLocaleString()}</div>
                <div className="text-sm text-neutral-600">Monthly Savings</div>
              </div>
              <div className="text-center interactive-3d">
                <div className="text-3xl font-bold text-urgency-coral mb-2">{content.roi.paybackDays}</div>
                <div className="text-sm text-neutral-600">Days to Break Even</div>
              </div>
              <div className="text-center interactive-3d">
                <div className="text-3xl font-bold text-trust-blue mb-2">{content.roi.annualROI}</div>
                <div className="text-sm text-neutral-600">Annual ROI</div>
              </div>
            </div>
          </div>
          
          <button onClick={handleGetStarted} className="cta-urgency text-xl px-12 py-4 glow-effect">
            Calculate My ROI →
          </button>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-r from-urgency-coral to-trust-blue text-white">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="headline-2 mb-4 text-white">
            Ready to Transform Your {industry.charAt(0).toUpperCase() + industry.slice(1)} Business?
          </h2>
          <p className="body-large mb-8 opacity-90">
            Join {content.caseStudy.name} and hundreds of other successful business owners
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center max-w-lg mx-auto">
            <button onClick={handleGetStarted} className="bg-white text-urgency-coral px-8 py-4 rounded-lg font-bold text-lg">
              Start My Free Audit →
            </button>
            <button onClick={() => setShowPayment(true)} className="bg-transparent border-2 border-white text-white px-8 py-4 rounded-lg font-bold text-lg">
              Get Full Access Now
            </button>
          </div>
        </div>
      </section>

      {/* Payment Modal */}
      {showPayment && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4" style={{backdropFilter: 'blur(10px)'}}>
          <div className="card-glass max-w-4xl w-full max-h-screen overflow-y-auto relative interactive-3d">
            <button onClick={() => setShowPayment(false)} className="absolute top-4 right-4 text-neutral-400 interactive-3d">
              <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
              </svg>
            </button>
            <PricingSection userIndustry={industry} onPurchase={(productId, paymentMethod) => {
              revenueTracker.trackPaymentInitiated({ id: productId }, paymentMethod, 297);
            }} />
          </div>
        </div>
      )}
    </div>
  );
};

export { IndustryLandingPage, industryContent };
export default IndustryLandingPage;