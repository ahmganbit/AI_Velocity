#!/bin/bash

# AI Course Platform - Render.com Deployment Script
# This script helps deploy the platform to Render.com

set -e

echo "🚀 AI Course Platform - Render.com Deployment"
echo "=============================================="

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Check if required files exist
echo -e "${BLUE}📋 Checking requirements...${NC}"

if [ ! -f ".env.example" ]; then
    echo -e "${RED}❌ .env.example file not found${NC}"
    exit 1
fi

if [ ! -f "package.json" ]; then
    echo -e "${RED}❌ package.json file not found${NC}"
    exit 1
fi

echo -e "${GREEN}✅ All required files found${NC}"

# Create render.yaml if it doesn't exist
echo -e "${BLUE}📝 Creating Render configuration...${NC}"

cat > render.yaml << EOF
services:
  # Frontend Service
  - type: web
    name: ai-course-frontend
    env: node
    buildCommand: cd frontend && npm install && npm run build
    startCommand: cd frontend && npm run preview
    envVars:
      - key: NODE_ENV
        value: production
      - key: VITE_API_URL
        fromService:
          type: web
          name: ai-course-backend
          property: host

  # Backend Service
  - type: web
    name: ai-course-backend
    env: python
    buildCommand: cd backend && pip install -r requirements.txt
    startCommand: cd backend && python src/main.py
    envVars:
      - key: FLASK_ENV
        value: production
      - key: DATABASE_URL
        fromDatabase:
          name: ai-course-db
          property: connectionString
      - key: SECRET_KEY
        generateValue: true
      - key: JWT_SECRET_KEY
        generateValue: true

# Database
databases:
  - name: ai-course-db
    databaseName: ai_course_platform
    user: admin
EOF

echo -e "${GREEN}✅ render.yaml created${NC}"

# Create production environment file
echo -e "${BLUE}⚙️  Creating production environment template...${NC}"

cat > .env.production << EOF
# Production Environment Configuration
# Copy this to your Render.com environment variables

# Application
APP_NAME=AI Course Platform
APP_ENV=production
APP_DEBUG=false
SECRET_KEY=your-secure-secret-key-here
JWT_SECRET_KEY=your-jwt-secret-key-here

# Database (Render will provide this)
DATABASE_URL=postgresql://user:password@host:port/database

# Payment Gateways (Add your production keys)
STRIPE_PUBLISHABLE_KEY=pk_live_your_stripe_key
STRIPE_SECRET_KEY=sk_live_your_stripe_secret
STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret

PAYPAL_CLIENT_ID=your_paypal_client_id
PAYPAL_CLIENT_SECRET=your_paypal_client_secret
PAYPAL_MODE=live

# Email Configuration
MAIL_SERVER=smtp.gmail.com
MAIL_PORT=587
MAIL_USE_TLS=true
MAIL_USERNAME=your-email@gmail.com
MAIL_PASSWORD=your-app-password

# URLs (Render will provide these)
FRONTEND_URL=https://your-app.onrender.com
BACKEND_URL=https://your-api.onrender.com
EOF

echo -e "${GREEN}✅ Production environment template created${NC}"

# Instructions
echo ""
echo -e "${YELLOW}📖 Next Steps:${NC}"
echo "1. Push your code to GitHub/GitLab"
echo "2. Go to https://render.com and create a new account"
echo "3. Connect your repository"
echo "4. Add the environment variables from .env.production"
echo "5. Deploy using the render.yaml configuration"
echo ""
echo -e "${GREEN}🎉 Deployment configuration ready!${NC}"
echo "Your platform will be available at https://your-app.onrender.com"
echo ""
echo -e "${BLUE}💡 Pro Tips:${NC}"
echo "• Use Render's free tier for testing"
echo "• Upgrade to paid plans for production use"
echo "• Set up custom domains in Render dashboard"
echo "• Configure webhook URLs for payments"