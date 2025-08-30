// Voice Search FAQ Integration
// Optimized for voice queries and AI search algorithms

import React from 'react';

// Voice-optimized FAQ data
const voiceOptimizedFAQs = [
  {
    question: "How does AI automation work for small businesses?",
    answer: "AI automation for small businesses works by learning your daily tasks and handling them automatically. For example, if you run a dental practice, AI can send appointment reminders, schedule follow-ups, and manage your calendar without any manual work. It's like having a digital assistant that never sleeps.",
    keywords: ["AI automation", "small business", "how does work"],
    category: "General"
  },
  {
    question: "How much money can I save with business automation?",
    answer: "Most small businesses save between $1,500 to $3,200 monthly with AI automation. Dental practices typically save $1,850 per month by reducing no-shows, restaurants save $1,800 monthly by cutting food waste, and retail stores save $2,400 monthly by preventing stockouts.",
    keywords: ["save money", "cost savings", "ROI"],
    category: "ROI"
  },
  {
    question: "How long does it take to see results from AI automation?",
    answer: "You'll see results within the first week. Most businesses see their automation paying for itself in 5 to 12 days. The system starts working immediately after setup, so you begin saving time and money right away.",
    keywords: ["how long", "results", "time to ROI"],
    category: "Timeline"
  },
  {
    question: "Is AI automation difficult to set up for small businesses?",
    answer: "No, AI automation is designed to be simple for small business owners. With AI Velocity, we handle all the technical setup for you. You don't need any tech skills - we configure everything based on your business needs and train your team.",
    keywords: ["difficult", "setup", "easy", "technical"],
    category: "Setup"
  },
  {
    question: "What industries work best with AI automation?",
    answer: "AI automation works excellently for service-based businesses like dental practices, restaurants, retail stores, HVAC companies, salons, and accounting firms. Any business that handles appointments, inventory, or customer communication benefits significantly.",
    keywords: ["industries", "what businesses", "who can use"],
    category: "Industries"
  },
  {
    question: "How much does AI automation cost for small businesses?",
    answer: "AI Velocity costs $297 one-time for the complete system. This includes everything you need: setup, training, and ongoing support. Most businesses save this amount in their first week, making it essentially free.",
    keywords: ["cost", "price", "how much"],
    category: "Pricing"
  },
  {
    question: "Can AI automation replace my employees?",
    answer: "No, AI automation doesn't replace employees - it makes them more valuable. Instead of spending time on repetitive tasks like scheduling and data entry, your team can focus on serving customers and growing your business. It's about enhancement, not replacement.",
    keywords: ["replace employees", "job security", "staff"],
    category: "Employment"
  },
  {
    question: "What happens if the AI automation system breaks?",
    answer: "AI Velocity includes 24/7 monitoring and support. If anything stops working, our team fixes it immediately. We also provide backup systems so your business never stops running. You get peace of mind with enterprise-level reliability.",
    keywords: ["breaks", "support", "reliability", "what if"],
    category: "Support"
  },
  {
    question: "Do I need technical knowledge to use AI automation?",
    answer: "No technical knowledge required. AI Velocity is designed for business owners, not IT experts. We use simple, everyday language and provide complete training. If you can use a smartphone, you can use our AI automation system.",
    keywords: ["technical knowledge", "IT skills", "user friendly"],
    category: "Usability"
  },
  {
    question: "How is AI automation different from hiring more staff?",
    answer: "AI automation costs $297 once versus $3,000+ monthly for an employee. AI works 24/7 without breaks, never calls in sick, and handles unlimited tasks simultaneously. It's like having a perfect employee that costs 99% less.",
    keywords: ["versus hiring", "staff comparison", "employee alternative"],
    category: "Comparison"
  }
];

// Voice Search FAQ Component
const VoiceSearchFAQ = () => {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedFAQ, setExpandedFAQ] = useState(null);

  const categories = ['All', 'General', 'ROI', 'Setup', 'Industries', 'Pricing', 'Support'];

  const filteredFAQs = voiceOptimizedFAQs.filter(faq => {
    const categoryMatch = selectedCategory === 'All' || faq.category === selectedCategory;
    const searchMatch = searchQuery === '' || 
      faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
      faq.answer.toLowerCase().includes(searchQuery.toLowerCase()) ||
      faq.keywords.some(keyword => keyword.toLowerCase().includes(searchQuery.toLowerCase()));
    
    return categoryMatch && searchMatch;
  });

  return (
    <section className="py-16 px-4 sm:px-6 lg:px-8 bg-white">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="headline-2 mb-4">Frequently Asked Questions</h2>
          <p className="body-large text-neutral-600">
            Everything you need to know about AI automation for your business
          </p>
        </div>

        {/* Search Bar */}
        <div className="mb-8">
          <div className="relative">
            <input
              type="text"
              placeholder="Ask anything about AI automation..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full p-4 pl-12 border border-neutral-300 rounded-lg focus:border-trust-blue focus:outline-none text-lg"
            />
            <svg className="w-5 h-5 text-neutral-400 absolute left-4 top-1/2 transform -translate-y-1/2" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd" />
            </svg>
          </div>
        </div>

        {/* Category Filter */}
        <div className="mb-8 flex flex-wrap gap-2 justify-center">
          {categories.map(category => (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                selectedCategory === category
                  ? 'bg-trust-blue text-white'
                  : 'bg-neutral-100 text-neutral-600 hover:bg-trust-blue-100'
              }`}
            >
              {category}
            </button>
          ))}
        </div>

        {/* FAQ List */}
        <div className="space-y-4">
          {filteredFAQs.map((faq, index) => (
            <div key={index} className="border border-neutral-200 rounded-lg overflow-hidden">
              <button
                onClick={() => setExpandedFAQ(expandedFAQ === index ? null : index)}
                className="w-full p-6 text-left flex justify-between items-center hover:bg-neutral-50 transition-colors"
              >
                <h3 className="headline-4 text-neutral-800 pr-4">{faq.question}</h3>
                <svg 
                  className={`w-5 h-5 text-neutral-400 transition-transform ${
                    expandedFAQ === index ? 'rotate-180' : ''
                  }`} 
                  fill="currentColor" 
                  viewBox="0 0 20 20"
                >
                  <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                </svg>
              </button>
              
              {expandedFAQ === index && (
                <div className="px-6 pb-6">
                  <p className="body-normal text-neutral-700 leading-relaxed">
                    {faq.answer}
                  </p>
                  
                  <div className="mt-4 flex flex-wrap gap-2">
                    {faq.keywords.map(keyword => (
                      <span key={keyword} className="px-2 py-1 bg-trust-blue-100 text-trust-blue-700 rounded text-xs">
                        {keyword}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* No Results */}
        {filteredFAQs.length === 0 && (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">🤔</div>
            <h3 className="headline-3 text-neutral-600 mb-2">No results found</h3>
            <p className="body-normal text-neutral-500">
              Try a different search term or browse all categories
            </p>
          </div>
        )}

        {/* Contact CTA */}
        <div className="mt-12 bg-gradient-to-r from-trust-blue-50 to-growth-teal-50 rounded-2xl p-8 text-center">
          <h3 className="headline-3 text-trust-blue mb-4">Still Have Questions?</h3>
          <p className="body-normal text-neutral-600 mb-6">
            Get personalized answers about AI automation for your specific business
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center max-w-lg mx-auto">
            <a 
              href="mailto:support@SMEAIPath.com"
              className="cta-primary px-6 py-3"
            >
              📧 Email Our Experts
            </a>
            <a 
              href="tel:+1-555-0123"
              className="cta-secondary px-6 py-3"
            >
              📞 Call (555) AI-VELOCITY
            </a>
          </div>
        </div>
      </div>

      {/* Structured Data for Voice Search */}
      <script 
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "FAQPage",
            "mainEntity": voiceOptimizedFAQs.map(faq => ({
              "@type": "Question",
              "name": faq.question,
              "acceptedAnswer": {
                "@type": "Answer",
                "text": faq.answer
              }
            }))
          })
        }}
      />
    </section>
  );
};

export { VoiceSearchFAQ, voiceOptimizedFAQs };
export default VoiceSearchFAQ;