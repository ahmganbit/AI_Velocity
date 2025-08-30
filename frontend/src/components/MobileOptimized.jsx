// Mobile-Optimized Components for AI Velocity
// Designed for 45% mobile users during lunch breaks
// All CTAs optimized for 1-thumb-tap interaction

import { useState, useEffect } from 'react';

// Mobile-First CTA Component
export const MobileCTA = ({ 
  children, 
  onClick, 
  variant = 'primary', 
  size = 'large',
  fullWidth = false,
  urgency = false,
  className = ''
}) => {
  const baseClasses = `
    inline-flex items-center justify-center
    min-h-[44px] min-w-[44px]
    font-headline font-semibold
    border-none rounded-lg
    cursor-pointer transition-all duration-normal ease-out
    text-center leading-none
    active:scale-95 active:transition-none
    focus:outline-none focus:ring-2 focus:ring-offset-2
  `;

  const variants = {
    primary: `
      bg-trust-blue text-white
      hover:bg-trust-blue-dark
      shadow-md hover:shadow-lg
      focus:ring-trust-blue
      ${urgency ? 'animate-pulse' : ''}
    `,
    secondary: `
      bg-trust-blue-50 text-trust-blue border-2 border-trust-blue-200
      hover:bg-trust-blue-100 hover:border-trust-blue
      focus:ring-trust-blue
    `,
    urgency: `
      bg-urgency-coral text-white
      hover:bg-urgency-coral-dark
      shadow-md hover:shadow-lg
      focus:ring-urgency-coral
      animate-pulse
    `
  };

  const sizes = {
    small: 'px-4 py-2 text-sm',
    medium: 'px-6 py-3 text-base',
    large: 'px-8 py-4 text-lg',
    xlarge: 'px-12 py-5 text-xl'
  };

  const widthClass = fullWidth ? 'w-full' : '';

  return (
    <button
      onClick={onClick}
      className={`${baseClasses} ${variants[variant]} ${sizes[size]} ${widthClass} ${className}`.trim()}
    >
      {children}
    </button>
  );
};\n\n// Mobile Navigation Menu\nexport const MobileMenu = ({ isOpen, onClose, onAuditClick }) => {\n  if (!isOpen) return null;\n\n  return (\n    <div className=\"fixed inset-0 z-50 lg:hidden\">\n      {/* Backdrop */}\n      <div \n        className=\"fixed inset-0 bg-black bg-opacity-50\" \n        onClick={onClose}\n      />\n      \n      {/* Menu Panel */}\n      <div className=\"fixed top-0 right-0 w-64 h-full bg-white shadow-xl\">\n        <div className=\"p-6\">\n          {/* Close Button */}\n          <button \n            onClick={onClose}\n            className=\"absolute top-4 right-4 p-2 text-neutral-600 hover:text-neutral-900\"\n          >\n            <svg className=\"w-6 h-6\" fill=\"none\" stroke=\"currentColor\" viewBox=\"0 0 24 24\">\n              <path strokeLinecap=\"round\" strokeLinejoin=\"round\" strokeWidth={2} d=\"M6 18L18 6M6 6l12 12\" />\n            </svg>\n          </button>\n          \n          {/* Brand */}\n          <div className=\"mb-8\">\n            <h2 className=\"text-xl font-bold text-trust-blue font-headline\">\n              AI Velocity\n            </h2>\n            <p className=\"text-sm text-growth-teal font-medium\">\n              SMEAIPath.com\n            </p>\n          </div>\n          \n          {/* Navigation Links */}\n          <nav className=\"space-y-4 mb-8\">\n            <a href=\"#how-it-works\" className=\"block py-3 text-neutral-700 hover:text-trust-blue transition-colors\">\n              How It Works\n            </a>\n            <a href=\"#results\" className=\"block py-3 text-neutral-700 hover:text-trust-blue transition-colors\">\n              Real Results\n            </a>\n            <a href=\"#pricing\" className=\"block py-3 text-neutral-700 hover:text-trust-blue transition-colors\">\n              Pricing\n            </a>\n          </nav>\n          \n          {/* Mobile CTA */}\n          <MobileCTA \n            onClick={() => { onAuditClick(); onClose(); }}\n            variant=\"primary\"\n            size=\"large\"\n            fullWidth\n          >\n            Start My Free AI Audit →\n          </MobileCTA>\n        </div>\n      </div>\n    </div>\n  );\n};\n\n// Mobile-Optimized Card Component\nexport const MobileCard = ({ children, className = '', clickable = false, onClick }) => {\n  const baseClasses = `\n    bg-white rounded-xl border border-neutral-200 shadow-sm\n    p-6 transition-all duration-normal\n  `;\n  \n  const interactiveClasses = clickable \n    ? 'hover:shadow-md active:scale-[0.98] cursor-pointer'\n    : '';\n\n  return (\n    <div \n      className={`${baseClasses} ${interactiveClasses} ${className}`.trim()}\n      onClick={clickable ? onClick : undefined}\n    >\n      {children}\n    </div>\n  );\n};\n\n// Mobile-Friendly Badge Component\nexport const MobileBadge = ({ children, variant = 'default', icon, className = '' }) => {\n  const variants = {\n    default: 'bg-neutral-100 text-neutral-700',\n    noTech: 'bg-growth-teal-50 text-growth-teal-dark border border-growth-teal-200',\n    results: 'bg-trust-blue-50 text-trust-blue-dark border border-trust-blue-200',\n    urgency: 'bg-urgency-coral-50 text-urgency-coral-dark border border-urgency-coral-200'\n  };\n\n  return (\n    <div className={`\n      inline-flex items-center gap-2\n      px-3 py-2 rounded-full\n      text-sm font-medium\n      ${variants[variant]}\n      ${className}\n    `.trim()}>\n      {icon && <span className=\"text-base\">{icon}</span>}\n      {children}\n    </div>\n  );\n};\n\n// Mobile Results Counter\nexport const MobileResultsCounter = ({ number, label, icon, prefix = '', suffix = '' }) => {\n  const [displayNumber, setDisplayNumber] = useState(0);\n  const [isVisible, setIsVisible] = useState(false);\n\n  useEffect(() => {\n    const observer = new IntersectionObserver(\n      ([entry]) => {\n        if (entry.isIntersecting) {\n          setIsVisible(true);\n        }\n      },\n      { threshold: 0.5 }\n    );\n\n    const element = document.getElementById(`counter-${label.replace(/\\s+/g, '-').toLowerCase()}`);\n    if (element) observer.observe(element);\n\n    return () => observer.disconnect();\n  }, [label]);\n\n  useEffect(() => {\n    if (isVisible) {\n      const targetNumber = parseInt(number.toString().replace(/[^0-9]/g, ''));\n      const duration = 2000; // 2 seconds\n      const steps = 60;\n      const increment = targetNumber / steps;\n      let current = 0;\n\n      const timer = setInterval(() => {\n        current += increment;\n        if (current >= targetNumber) {\n          setDisplayNumber(targetNumber);\n          clearInterval(timer);\n        } else {\n          setDisplayNumber(Math.floor(current));\n        }\n      }, duration / steps);\n\n      return () => clearInterval(timer);\n    }\n  }, [isVisible, number]);\n\n  const formatNumber = (num) => {\n    if (num >= 1000) {\n      return (num / 1000).toFixed(1) + 'K';\n    }\n    return num.toLocaleString();\n  };\n\n  return (\n    <div \n      id={`counter-${label.replace(/\\s+/g, '-').toLowerCase()}`}\n      className=\"text-center p-4 bg-gradient-to-br from-trust-blue-50 to-growth-teal-50 rounded-xl border border-trust-blue-200\"\n    >\n      {icon && (\n        <div className=\"text-3xl mb-2\">{icon}</div>\n      )}\n      <div className=\"text-3xl md:text-4xl font-bold text-trust-blue font-headline mb-1\">\n        {prefix}{formatNumber(displayNumber)}{suffix}\n      </div>\n      <div className=\"text-sm font-medium text-neutral-600\">\n        {label}\n      </div>\n    </div>\n  );\n};\n\n// Mobile-Optimized Input Component\nexport const MobileInput = ({ \n  type = 'text', \n  placeholder, \n  value, \n  onChange, \n  className = '',\n  fullWidth = true\n}) => {\n  return (\n    <input\n      type={type}\n      placeholder={placeholder}\n      value={value}\n      onChange={onChange}\n      className={`\n        px-4 py-3 border border-neutral-300 rounded-lg\n        text-base font-body\n        focus:border-trust-blue focus:outline-none focus:ring-2 focus:ring-trust-blue focus:ring-opacity-20\n        transition-all duration-normal\n        ${fullWidth ? 'w-full' : ''}\n        ${className}\n      `.trim()}\n    />\n  );\n};\n\n// Mobile-Optimized Select Component\nexport const MobileSelect = ({ \n  options, \n  value, \n  onChange, \n  placeholder = 'Select an option',\n  className = '',\n  fullWidth = true \n}) => {\n  return (\n    <select\n      value={value}\n      onChange={onChange}\n      className={`\n        px-4 py-3 border border-neutral-300 rounded-lg\n        text-base font-body bg-white\n        focus:border-trust-blue focus:outline-none focus:ring-2 focus:ring-trust-blue focus:ring-opacity-20\n        transition-all duration-normal\n        ${fullWidth ? 'w-full' : ''}\n        ${className}\n      `.trim()}\n    >\n      <option value=\"\" disabled>{placeholder}</option>\n      {options.map((option, index) => (\n        <option key={index} value={option.value}>\n          {option.label}\n        </option>\n      ))}\n    </select>\n  );\n};\n\n// Mobile Swipe Indicator\nexport const MobileSwipeIndicator = ({ className = '' }) => {\n  return (\n    <div className={`flex justify-center items-center py-4 ${className}`}>\n      <div className=\"flex space-x-2\">\n        <div className=\"w-8 h-1 bg-neutral-300 rounded-full animate-pulse\"></div>\n        <div className=\"w-8 h-1 bg-trust-blue rounded-full\"></div>\n        <div className=\"w-8 h-1 bg-neutral-300 rounded-full animate-pulse\" style={{animationDelay: '0.5s'}}></div>\n      </div>\n      <p className=\"text-sm text-neutral-500 ml-3\">Swipe for more</p>\n    </div>\n  );\n};\n\n// Mobile Toast Notification\nexport const MobileToast = ({ message, type = 'success', isVisible, onClose }) => {\n  if (!isVisible) return null;\n\n  const types = {\n    success: 'bg-growth-teal text-white',\n    error: 'bg-urgency-coral text-white',\n    warning: 'bg-yellow-500 text-white',\n    info: 'bg-trust-blue text-white'\n  };\n\n  useEffect(() => {\n    if (isVisible) {\n      const timer = setTimeout(onClose, 3000);\n      return () => clearTimeout(timer);\n    }\n  }, [isVisible, onClose]);\n\n  return (\n    <div className=\"fixed top-4 left-4 right-4 z-50 animate-slide-down\">\n      <div className={`\n        px-4 py-3 rounded-lg shadow-lg\n        flex items-center justify-between\n        ${types[type]}\n      `}>\n        <span className=\"font-medium\">{message}</span>\n        <button \n          onClick={onClose}\n          className=\"ml-4 p-1 hover:bg-white hover:bg-opacity-20 rounded\"\n        >\n          <svg className=\"w-4 h-4\" fill=\"none\" stroke=\"currentColor\" viewBox=\"0 0 24 24\">\n            <path strokeLinecap=\"round\" strokeLinejoin=\"round\" strokeWidth={2} d=\"M6 18L18 6M6 6l12 12\" />\n          </svg>\n        </button>\n      </div>\n    </div>\n  );\n};\n\n// Mobile-Specific CSS Animations\nexport const mobileAnimations = `\n@keyframes slide-down {\n  from {\n    transform: translateY(-100%);\n    opacity: 0;\n  }\n  to {\n    transform: translateY(0);\n    opacity: 1;\n  }\n}\n\n@keyframes thumb-tap {\n  0%, 100% { transform: scale(1); }\n  50% { transform: scale(0.95); }\n}\n\n.animate-slide-down {\n  animation: slide-down 0.3s ease-out;\n}\n\n.animate-thumb-tap {\n  animation: thumb-tap 0.2s ease-in-out;\n}\n\n/* Mobile-specific hover states */\n@media (hover: none) {\n  .hover\\:shadow-md:hover {\n    box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);\n  }\n}\n\n/* Touch-friendly spacing */\n@media (max-width: 640px) {\n  .mobile-spacing > * + * {\n    margin-top: 1rem;\n  }\n  \n  .mobile-padding {\n    padding: 1rem;\n  }\n}\n`;"