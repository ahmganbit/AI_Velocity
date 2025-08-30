# 🎨 Frontend - AI Course Platform

Modern React frontend for the AI Course Platform, built with Vite, Tailwind CSS, and Shadcn/UI components.

## 🏗️ Architecture

```mermaid
graph TB
    A[React App] --> B[Components]
    A --> C[Pages]
    A --> D[Hooks]
    B --> E[UI Components]
    B --> F[Business Components]
    C --> G[Landing Page]
    C --> H[Course Dashboard]
    C --> I[Payment Pages]
    D --> J[API Hooks]
    D --> K[State Management]
```

## 🛠️ Tech Stack

- **Framework:** React 18 with Vite
- **Styling:** Tailwind CSS
- **Components:** Shadcn/UI
- **Icons:** Lucide React
- **Animations:** Framer Motion (planned)
- **Forms:** React Hook Form (planned)
- **HTTP:** Axios (planned)
- **Routing:** React Router (planned)

## 📁 Project Structure

```
frontend/
├── 📁 public/              # Static assets
├── 📁 src/
│   ├── 📁 components/      # Reusable components
│   │   ├── 📁 ui/          # Shadcn/UI components
│   │   ├── 📁 layout/      # Layout components
│   │   ├── 📁 course/      # Course-related components
│   │   └── 📁 payment/     # Payment components
│   ├── 📁 pages/           # Page components
│   ├── 📁 hooks/           # Custom React hooks
│   ├── 📁 lib/             # Utilities and helpers
│   ├── 📁 styles/          # Global styles
│   ├── 📁 assets/          # Images, icons, etc.
│   ├── App.jsx             # Main App component
│   └── main.jsx            # Entry point
├── 📄 index.html           # HTML template
├── 📄 package.json         # Dependencies
├── 📄 vite.config.js       # Vite configuration
├── 📄 tailwind.config.js   # Tailwind configuration
└── 📄 README.md            # This file
```

## 🚀 Quick Start

### Prerequisites
- Node.js 16+
- npm or yarn

### Development Setup
```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Open browser to http://localhost:3000
```

### Available Scripts
```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run preview      # Preview production build
npm run lint         # Run ESLint
npm run format       # Format code with Prettier
npm test             # Run tests (when implemented)
```

## 🎯 Key Features

### 📱 Responsive Design
- Mobile-first approach
- Tailwind CSS breakpoints
- Adaptive layouts

### 🎨 UI Components
- Shadcn/UI component library
- Consistent design system
- Accessible components
- Dark/light mode support (planned)

### 🔧 Course Features
- **Dashboard:** Student progress tracking
- **Video Player:** Custom video components
- **Progress Tracking:** Module completion
- **Certificates:** Downloadable certificates
- **Quizzes:** Interactive assessments

### 💳 Payment Integration
- Flutterwave Elements
- NowPayments crypto
- Paddle checkout
- Payment confirmation pages
- Receipt generation

### 📊 Analytics
- Google Analytics
- Custom event tracking
- User behavior analytics
- Conversion tracking

## 🎨 Design System

### Colors
```css
/* Primary Colors */
--primary: 220 13% 13%;        /* Dark blue-gray */
--primary-foreground: 210 40% 98%;

/* Secondary Colors */
--secondary: 220 13% 19%;
--secondary-foreground: 210 40% 98%;

/* Accent Colors */
--accent: 220 13% 16%;
--accent-foreground: 210 40% 98%;
```

### Typography
- **Headings:** System font stack
- **Body:** System font stack
- **Code:** Monospace font stack

### Spacing
- Based on Tailwind's spacing scale
- Consistent margin and padding
- Responsive spacing utilities

## 🔌 API Integration

### Endpoints
```javascript
// Course endpoints
GET    /api/courses          # Get all courses
GET    /api/courses/:id      # Get course details
POST   /api/courses/:id/enroll # Enroll in course

// User endpoints  
POST   /api/auth/login       # User login
POST   /api/auth/register    # User registration
GET    /api/user/profile     # Get user profile

// Payment endpoints
POST   /api/payments/flutterwave  # Process Flutterwave payment
POST   /api/payments/nowpayments  # Process NowPayments crypto
POST   /api/payments/paddle       # Process Paddle payment
```

### State Management
```javascript
// User state
const [user, setUser] = useState(null);
const [isAuthenticated, setIsAuthenticated] = useState(false);

// Course state
const [courses, setCourses] = useState([]);
const [currentCourse, setCurrentCourse] = useState(null);
const [progress, setProgress] = useState({});
```

## 🧪 Testing (Planned)

### Testing Strategy
- **Unit Tests:** Component testing with Jest
- **Integration Tests:** API integration testing
- **E2E Tests:** User flow testing with Playwright
- **Visual Tests:** Storybook for component stories

### Test Structure
```
src/
├── __tests__/              # Test files
├── components/
│   └── __tests__/          # Component tests
└── pages/
    └── __tests__/          # Page tests
```

## 🚀 Deployment

### Build Process
```bash
# Production build
npm run build

# Files generated in dist/
dist/
├── index.html
├── assets/
│   ├── index-[hash].js
│   └── index-[hash].css
└── favicon.ico
```

### Environment Variables
```bash
# .env file
VITE_API_URL=http://localhost:5000
VITE_STRIPE_PUBLIC_KEY=pk_test_...
VITE_PAYPAL_CLIENT_ID=...
VITE_GA_TRACKING_ID=...
```

## 📈 Performance

### Optimization Strategies
- **Code Splitting:** Route-based splitting
- **Lazy Loading:** Component lazy loading
- **Asset Optimization:** Image compression
- **Caching:** Service worker caching (planned)

### Bundle Analysis
```bash
# Analyze bundle size
npm run build
npx vite-bundle-analyzer dist
```

## 🔧 Configuration

### Vite Configuration
```javascript
// vite.config.js
export default {
  plugins: [react()],
  server: {
    port: 3000,
    proxy: {
      '/api': 'http://localhost:5000'
    }
  },
  build: {
    outDir: 'dist',
    sourcemap: true
  }
}
```

### Tailwind Configuration
```javascript
// tailwind.config.js
module.exports = {
  content: ["./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        primary: "hsl(var(--primary))",
        secondary: "hsl(var(--secondary))"
      }
    }
  },
  plugins: []
}
```

## 🤝 Contributing

### Code Style
- Use ESLint and Prettier
- Follow component naming conventions
- Write meaningful commit messages
- Add JSDoc comments for complex functions

### Component Guidelines
```javascript
// Component template
import React from 'react';
import { cn } from '@/lib/utils';

export const ComponentName = ({ 
  className, 
  children, 
  ...props 
}) => {
  return (
    <div className={cn("base-classes", className)} {...props}>
      {children}
    </div>
  );
};

ComponentName.displayName = "ComponentName";
```

## 📚 Resources

### Documentation
- [React Documentation](https://reactjs.org/docs)
- [Vite Documentation](https://vitejs.dev/guide/)
- [Tailwind CSS](https://tailwindcss.com/docs)
- [Shadcn/UI](https://ui.shadcn.com/)

### Development Tools
- [React Developer Tools](https://react.dev/learn/react-developer-tools)
- [Vite DevTools](https://github.com/webfansplz/vite-plugin-vue-devtools)
- [Tailwind CSS IntelliSense](https://marketplace.visualstudio.com/items?itemName=bradlc.vscode-tailwindcss)

---

**Built with ❤️ for SME automation and AI education**