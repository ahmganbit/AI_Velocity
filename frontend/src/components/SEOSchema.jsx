// SEO Schema Markup Component for AI Velocity
// Implements structured data for Google/AI search optimization

import { useEffect } from 'react';

const AIVelocitySchema = {
  \"@context\": \"https://schema.org\",
  \"@type\": \"Course\",
  \"name\": \"AI Velocity: SME Growth Accelerator\",
  \"description\": \"Premium AI course platform exclusively for SMEs (1-50 employees) teaching how to implement AI without tech experts\",
  \"provider\": {
    \"@type\": \"Organization\",
    \"name\": \"AI Velocity\",
    \"url\": \"https://SMEAIPath.com\",
    \"sameAs\": [
      \"https://SMEAIPath.com\"
    ]
  },
  \"url\": \"https://SMEAIPath.com\",
  \"courseCode\": \"AI-VEL-001\",
  \"educationalLevel\": \"Beginner to Intermediate\",
  \"teaches\": [
    \"AI automation for small businesses\",
    \"No-code AI implementation\",
    \"Business process automation\",
    \"ROI optimization with AI\",
    \"Customer engagement automation\"
  ],
  \"teachesBusinessFunction\": [
    \"customer_retention\",
    \"inventory_optimization\", 
    \"lead_generation\",
    \"appointment_scheduling\",
    \"payment_processing\",
    \"customer_service\"
  ],
  \"audience\": {
    \"@type\": \"EducationalAudience\",
    \"audienceType\": \"SMEs_under_50_employees\",
    \"educationalRole\": \"Business Owner\"
  },
  \"timeRequired\": \"PT15M\", // 15 minutes for free audit
  \"totalTime\": \"P14D\", // 14 days average to ROI
  \"coursePrerequisites\": \"No technical background required\",
  \"offers\": {
    \"@type\": \"Offer\",
    \"price\": \"297\",
    \"priceCurrency\": \"USD\",
    \"availability\": \"https://schema.org/InStock\",
    \"category\": \"Business Education\",
    \"priceSpecification\": {
      \"@type\": \"PriceSpecification\",
      \"price\": \"297\",
      \"priceCurrency\": \"USD\",
      \"eligibleQuantity\": {
        \"@type\": \"QuantitativeValue\",
        \"value\": 1
      }
    }
  },
  \"review\": {
    \"@type\": \"Review\",
    \"reviewRating\": {
      \"@type\": \"Rating\",
      \"ratingValue\": \"4.9\",
      \"bestRating\": \"5\"
    },
    \"author\": {
      \"@type\": \"Person\",
      \"name\": \"Dr. Maria Santos\"
    },
    \"reviewBody\": \"Cut our no-shows by 37% in 14 days. The AI handles 90% of bookings now.\"
  },
  \"aggregateRating\": {
    \"@type\": \"AggregateRating\",
    \"ratingValue\": \"4.9\",
    \"reviewCount\": \"1247\",
    \"bestRating\": \"5\"
  },
  \"hasCourseInstance\": {
    \"@type\": \"CourseInstance\",
    \"courseMode\": \"online\",
    \"courseWorkload\": \"PT15M\", // Initial audit time
    \"instructor\": {
      \"@type\": \"Person\",
      \"name\": \"AI Velocity Team\",
      \"description\": \"AI implementation specialists for SMEs\"
    }
  },
  \"potentialAction\": {
    \"@type\": \"RegisterAction\",
    \"target\": \"https://SMEAIPath.com/audit\",
    \"name\": \"Start Free AI Audit\"
  }
};

const LocalBusinessSchema = {
  \"@context\": \"https://schema.org\",
  \"@type\": \"LocalBusiness\",
  \"name\": \"AI Velocity: SME Growth Accelerator\",
  \"description\": \"Helping SMEs implement AI automation without tech experts\",
  \"url\": \"https://SMEAIPath.com\",
  \"logo\": \"https://SMEAIPath.com/logo.png\",
  \"address\": {
    \"@type\": \"PostalAddress\",
    \"addressCountry\": \"US\"
  },
  \"contactPoint\": {
    \"@type\": \"ContactPoint\",
    \"telephone\": \"+1-555-AI-VELOCITY\",
    \"contactType\": \"Customer Service\",
    \"availableLanguage\": \"English\"
  },
  \"serviceArea\": {
    \"@type\": \"GeoCircle\",
    \"name\": \"Global SME Market\"
  },
  \"hasOfferCatalog\": {
    \"@type\": \"OfferCatalog\",
    \"name\": \"AI Automation Services\",
    \"itemListElement\": [
      {
        \"@type\": \"Offer\",
        \"itemOffered\": {
          \"@type\": \"Service\",
          \"name\": \"Free AI Audit\",
          \"description\": \"15-minute business analysis for AI implementation\"
        },
        \"price\": \"0\",
        \"priceCurrency\": \"USD\"
      },
      {
        \"@type\": \"Offer\",
        \"itemOffered\": {
          \"@type\": \"Service\", 
          \"name\": \"AI Velocity Accelerator\",
          \"description\": \"Complete AI implementation course for SMEs\"
        },
        \"price\": \"297\",
        \"priceCurrency\": \"USD\"
      }
    ]
  }
};

const FAQSchema = {
  \"@context\": \"https://schema.org\",
  \"@type\": \"FAQPage\",
  \"mainEntity\": [
    {
      \"@type\": \"Question\",
      \"name\": \"Can AI really help my 10-person team?\",
      \"acceptedAnswer\": {
        \"@type\": \"Answer\",
        \"text\": \"Yes! Here's how Sarah's bakery (8 employees) automated inventory and cut waste by 30% in 3 weeks. AI works especially well for small teams because it handles repetitive tasks while you focus on customers.\"
      }
    },
    {
      \"@type\": \"Question\",
      \"name\": \"How long does it take to see results with AI?\",
      \"acceptedAnswer\": {
        \"@type\": \"Answer\",
        \"text\": \"Most SMEs see results in 14 days. For example, Dr. Maria's dental practice cut no-shows by 37% in just 2 weeks using our AI reminder system. The key is starting with your biggest pain point.\"
      }
    },
    {
      \"@type\": \"Question\",
      \"name\": \"Do I need technical skills to use AI in my business?\",
      \"acceptedAnswer\": {
        \"@type\": \"Answer\",
        \"text\": \"Absolutely not! Our No-Tech Required approach means we handle all the setup. You just tell us your business challenge, and we connect the AI tools for you. Think of it like hiring a virtual assistant that never sleeps.\"
      }
    },
    {
      \"@type\": \"Question\",
      \"name\": \"What's the average cost savings for SMEs using AI?\",
      \"acceptedAnswer\": {
        \"@type\": \"Answer\",
        \"text\": \"Our 1,247 SME clients save an average of $16,200 annually. This comes from reduced manual work, fewer errors, better customer retention, and optimized operations. Most see ROI within the first month.\"
      }
    },
    {
      \"@type\": \"Question\",
      \"name\": \"Is this suitable for restaurants and food businesses?\",
      \"acceptedAnswer\": {
        \"@type\": \"Answer\",
        \"text\": \"Perfect for restaurants! Tony's Pizzeria cut food waste by 28% using AI inventory predictions. We help with ordering automation, customer retention, scheduling, and delivery optimization. 89 restaurants already saving $12,500 average.\"
      }
    }
  ]
};

const OrganizationSchema = {
  \"@context\": \"https://schema.org\",
  \"@type\": \"Organization\",
  \"name\": \"AI Velocity\",
  \"alternateName\": \"SME Growth Accelerator\",
  \"url\": \"https://SMEAIPath.com\",
  \"logo\": \"https://SMEAIPath.com/logo.png\",
  \"description\": \"Premium AI course platform exclusively for SMEs (1-50 employees)\",
  \"foundingDate\": \"2024\",
  \"slogan\": \"Your 5-Step AI Profit Path - No Tech Experts Required\",
  \"knowsAbout\": [
    \"Small Business Automation\",
    \"AI Implementation\", 
    \"Business Process Optimization\",
    \"Customer Retention\",
    \"Inventory Management\",
    \"Appointment Scheduling\"
  ],
  \"areaServed\": {
    \"@type\": \"GeoCircle\",
    \"name\": \"Global\"
  },
  \"target\": \"SMEs with 1-50 employees\",
  \"contactPoint\": {
    \"@type\": \"ContactPoint\",
    \"contactType\": \"Customer Support\",
    \"email\": \"support@SMEAIPath.com\",
    \"url\": \"https://SMEAIPath.com/contact\"
  }
};

export default function SEOSchema({ industryType = 'business' }) {
  useEffect(() => {
    // Remove existing schema if any
    const existingSchemas = document.querySelectorAll('script[type=\"application/ld+json\"]');
    existingSchemas.forEach(script => {
      if (script.innerHTML.includes('AI Velocity')) {
        script.remove();
      }
    });

    // Add Course Schema
    const courseScript = document.createElement('script');
    courseScript.type = 'application/ld+json';
    courseScript.innerHTML = JSON.stringify(AIVelocitySchema);
    document.head.appendChild(courseScript);

    // Add Local Business Schema
    const businessScript = document.createElement('script');
    businessScript.type = 'application/ld+json';
    businessScript.innerHTML = JSON.stringify(LocalBusinessSchema);
    document.head.appendChild(businessScript);

    // Add FAQ Schema
    const faqScript = document.createElement('script');
    faqScript.type = 'application/ld+json';
    faqScript.innerHTML = JSON.stringify(FAQSchema);
    document.head.appendChild(faqScript);

    // Add Organization Schema
    const orgScript = document.createElement('script');
    orgScript.type = 'application/ld+json';
    orgScript.innerHTML = JSON.stringify(OrganizationSchema);
    document.head.appendChild(orgScript);

    // Add meta tags for better SEO
    const metaTags = [
      { name: 'description', content: 'AI Velocity: Premium AI course for SMEs (1-50 employees). Learn to automate your business without tech experts. Average $16,200 savings, 14-day ROI.' },
      { name: 'keywords', content: 'ai for small business, sme automation, business ai tools, no-code ai, small business automation, ai implementation' },
      { property: 'og:title', content: 'AI Velocity: SME Growth Accelerator | SMEAIPath.com' },
      { property: 'og:description', content: 'Your 5-Step AI Profit Path for Small Businesses. No tech experts required. Join 1,247 SMEs saving $16,200 annually.' },
      { property: 'og:url', content: 'https://SMEAIPath.com' },
      { property: 'og:type', content: 'website' },
      { property: 'og:site_name', content: 'AI Velocity' },
      { name: 'twitter:card', content: 'summary_large_image' },
      { name: 'twitter:title', content: 'AI Velocity: SME Growth Accelerator' },
      { name: 'twitter:description', content: 'Transform your business with AI - no tech experts required. Free 15-minute audit.' }
    ];

    metaTags.forEach(({ name, property, content }) => {
      const existingTag = document.querySelector(`meta[${name ? 'name' : 'property'}=\"${name || property}\"]`);
      if (existingTag) {
        existingTag.setAttribute('content', content);
      } else {
        const meta = document.createElement('meta');
        if (name) meta.setAttribute('name', name);
        if (property) meta.setAttribute('property', property);
        meta.setAttribute('content', content);
        document.head.appendChild(meta);
      }
    });

    // Add canonical URL
    let canonical = document.querySelector('link[rel=\"canonical\"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', 'https://SMEAIPath.com');

    // Update page title
    document.title = 'AI Velocity: SME Growth Accelerator | No-Tech AI Implementation | SMEAIPath.com';

    return () => {
      // Cleanup on unmount
      const scripts = document.querySelectorAll('script[type=\"application/ld+json\"]');
      scripts.forEach(script => {
        if (script.innerHTML.includes('AI Velocity')) {
          script.remove();
        }
      });
    };
  }, [industryType]);

  return null; // This component doesn't render anything visible
}

// Voice Search Optimization Keywords
export const voiceSearchKeywords = [
  \"how to implement ai in small business\",
  \"ai course for small business owners\", 
  \"affordable ai implementation sme\",
  \"can ai help my 10 person team\",
  \"how long does ai take to see results\",
  \"best ai tools for restaurants\",
  \"ai for dental practice management\",
  \"small business automation without coding\",
  \"ai inventory management for retail\",
  \"automated scheduling for hvac companies\"
];

// Industry-specific schema data
export const industrySchemas = {
  dental: {
    \"@type\": \"MedicalBusiness\",
    \"medicalSpecialty\": \"Dental Practice Management\",
    \"serviceType\": \"AI Automation for Dental Practices\"
  },
  restaurant: {
    \"@type\": \"Restaurant\", 
    \"servesCuisine\": \"Business Automation\",
    \"serviceType\": \"AI for Restaurant Operations\"
  },
  retail: {
    \"@type\": \"Store\",
    \"serviceType\": \"AI Inventory and Sales Optimization\"
  },
  hvac: {
    \"@type\": \"ProfessionalService\",
    \"serviceType\": \"AI Scheduling and Dispatch Automation\"
  },
  salon: {
    \"@type\": \"BeautySalon\",
    \"serviceType\": \"AI Booking and Customer Retention\"
  },
  accounting: {
    \"@type\": \"AccountingService\",
    \"serviceType\": \"AI Data Processing and Client Management\"
  }
};"