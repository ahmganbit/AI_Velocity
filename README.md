# 🚀 AI Velocity: SME Growth Accelerator

> **Your 5-Step AI Profit Path - No Tech Experts Required**

The ONLY AI course platform built exclusively for SMEs (1-50 employees) that dominates Google search results by solving the #1 SME pain point: *"How do I implement AI TODAY without hiring tech experts?"*

**🌐 Primary Domain:** [SMEAIPath.com](https://SMEAIPath.com)

**🎯 Built for:** Business owners who want AI profits without the tech headaches

[![License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Python](https://img.shields.io/badge/python-3.8+-blue.svg)](https://python.org)
[![React](https://img.shields.io/badge/react-18+-blue.svg)](https://reactjs.org)
[![Docker](https://img.shields.io/badge/docker-ready-blue.svg)](https://docker.com)

## 🎯 What AI Velocity Delivers

This is the **premium AI course platform** that teaches SME owners how to:
- 💡 Use Your AI Profit Assistant to automate daily headaches
- 🎯 Deploy One-Click Revenue Boosters (no coding required)
- 📈 Implement No-Code Business Shortcuts that work in 14 days
- 🏆 Compete with enterprise companies using simple AI tools

## 💰 Revenue Potential

### Conservative Monthly Projections
| Phase | Timeline | Sales | Revenue |
|-------|----------|-------|---------|
| **Launch** | Month 1-3 | 40 sales/month | $7,880/month |
| **Growth** | Month 4-6 | 187 sales/month | $41,140/month |
| **Scale** | Month 7-12 | 600 sales/month | $150,000/month |

### Multiple Revenue Streams
- 💎 **Core Course:** $197 per enrollment
- 🌟 **VIP Package:** $297 with bonus materials  
- 💳 **Payment Plans:** 3x $69 payments
- 🤝 **Affiliates:** 30% commission program
- 📈 **Upsells:** Additional courses and services

## 🏗️ Architecture

```mermaid
graph TB
    A[React Frontend] --> B[Flask API]
    B --> C[SQLite Database]
    B --> D[Payment Gateways]
    B --> E[Email System]
    F[Nginx] --> A
    F --> B
    G[Docker] --> F
```

### SME-Optimized Stack
- **User Interface:** Mobile-first design with 1-thumb-tap CTAs
- **Business Logic:** SME-proofed automation engine
- **Data Storage:** Small business optimized database
- **Payment Processing:** Flutterwave/NowPayments/Paddle integrated checkout
- **Hosting:** One-click deployment for non-technical owners

## 🚀 Quick Start

### 1. Clone & Setup
```bash
git clone <your-repo-url>
cd ai-course-platform
cp .env.example .env
```

### 2. Environment Configuration
Edit `.env` with your settings:
```bash
# Required: Add your payment gateway keys
FLUTTERWAVE_PUBLIC_KEY=FLWPUBK_TEST-your_key
NOWPAYMENTS_API_KEY=your_api_key
PADDLE_VENDOR_ID=your_vendor_id

# Required: Email configuration
MAIL_USERNAME=your-email@gmail.com
MAIL_PASSWORD=your-app-password
```

### 3. Choose Your Deployment Method

#### Option A: Docker (Recommended)
```bash
docker-compose up -d
```

#### Option B: Local Development
```bash
# Backend
cd backend
pip install -r requirements.txt
python src/main.py

# Frontend (new terminal)
cd frontend
npm install
npm run dev
```

#### Option C: One-Click Deployment
```bash
# Render.com
./scripts/deploy-render.sh

# VPS
./scripts/deploy-vps.sh
```

### 4. Access Your Platform
- **Frontend:** http://localhost:3000
- **Backend API:** http://localhost:5000
- **Admin Panel:** http://localhost:3000/admin

## 📚 Course Content Overview

### 🎓 6 Comprehensive Modules

| Module | Focus | Duration | Key Outcomes |
|--------|-------|----------|--------------|
| **1** | AI Demystified | 2 hours | Understanding AI basics, ROI calculation |
| **2** | Operations Automation | 3 hours | Workflow optimization, task automation |
| **3** | Customer Engagement | 2.5 hours | Chatbots, personalization, CRM enhancement |
| **4** | Marketing & Sales AI | 3 hours | Content generation, campaign automation |
| **5** | Data-Driven Decisions | 2 hours | Analytics, predictive insights, reporting |
| **6** | AI Ecosystem Building | 2.5 hours | Integration, scaling, future-proofing |

### 🎯 Target Audience

**Primary Market:**
- SME Owners (1-50 employees, $100K-$5M revenue)
- Age: 30-55 years old
- Pain Points: Manual processes, time constraints, competition
- Goals: Efficiency, passive income, competitive advantage

## 🛠️ Development

### Project Structure
```
ai-course-platform/
├── 📁 frontend/          # React application
├── 📁 backend/           # Flask API server
├── 📁 docs/              # Documentation
├── 📁 deployment/        # Docker & deployment configs
├── 📁 scripts/           # Development & deployment scripts
├── 📄 .env.example       # Environment template
├── 📄 docker-compose.yml # Local development
└── 📄 README.md          # This file
```

### Development Commands
```bash
# Start development environment
npm run dev              # Frontend only
npm run dev:full         # Full stack with backend

# Build for production
npm run build            # Frontend build
npm run build:docker     # Docker build

# Testing
npm run test             # Frontend tests
npm run test:backend     # Backend tests

# Database
npm run db:migrate       # Run migrations
npm run db:seed          # Seed sample data
```

### API Documentation
- **Swagger UI:** http://localhost:5000/docs
- **Postman Collection:** `/docs/api/postman-collection.json`

## 📈 Marketing & Sales

### Included Marketing Assets
- 📝 **Landing Pages:** High-converting templates
- 📧 **Email Sequences:** 7-day nurture campaign
- 📱 **Social Media:** Ready-to-use content calendar
- 🎥 **Video Scripts:** Sales and educational content
- 📊 **Analytics:** Conversion tracking setup

### Growth Strategy
1. **Content Marketing:** SEO blog posts, YouTube tutorials
2. **Paid Advertising:** Google, Facebook, LinkedIn campaigns  
3. **Email Marketing:** Automated nurture sequences
4. **Affiliate Program:** 30% commission structure
5. **Partnership Marketing:** Strategic collaborations

## 🔧 Configuration

### Payment Gateways
```bash
# Flutterwave (Recommended for Global Cards + Africa)
FLUTTERWAVE_PUBLIC_KEY=FLWPUBK_TEST-...
FLUTTERWAVE_SECRET_KEY=FLWSECK_TEST-...

# NowPayments (Cryptocurrency)
NOWPAYMENTS_API_KEY=your_api_key
NOWPAYMENTS_IPN_SECRET=your_ipn_secret

# Paddle (Global Business Payments)
PADDLE_VENDOR_ID=your_vendor_id
PADDLE_VENDOR_AUTH_CODE=your_auth_code
```

### Email Setup
```bash
# Gmail (Recommended)
MAIL_SERVER=smtp.gmail.com
MAIL_USERNAME=your-email@gmail.com
MAIL_PASSWORD=your-app-password  # Use App Password
```

## 🚀 Deployment

### Render.com (Easiest)
1. Fork this repository
2. Connect to Render.com
3. Set environment variables
4. Deploy automatically

### VPS/Server
```bash
# Upload and run
scp -r . user@server:/opt/ai-course/
ssh user@server
cd /opt/ai-course
sudo ./scripts/deploy-vps.sh
```

### Docker Production
```bash
# Build and deploy
docker-compose -f docker-compose.prod.yml up -d
```

## 📊 Analytics & Monitoring

### Included Analytics
- 📈 **Revenue Tracking:** Daily, weekly, monthly reports
- 👥 **Student Progress:** Course completion rates
- 🎯 **Conversion Metrics:** Funnel optimization
- 📧 **Email Performance:** Open rates, click rates
- 💳 **Payment Analytics:** Success rates, failures

### Monitoring Setup
- **Health Checks:** Automated uptime monitoring
- **Error Tracking:** Comprehensive logging
- **Performance:** Response time monitoring
- **Security:** Failed login attempt tracking

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

### Documentation
- 📖 **Full Docs:** `/docs/`
- 🎥 **Video Tutorials:** `/docs/tutorials/`
- ❓ **FAQ:** `/docs/faq.md`

### Getting Help
- 📧 **Email:** support@ai-course-platform.com
- 💬 **Discord:** [Join our community](https://discord.gg/your-invite)
- 📚 **GitHub Issues:** For bugs and feature requests

---

## 🎉 Success Stories

> *"Implemented this platform and generated $15,000 in the first month!"*
> — Sarah K., Digital Marketing Agency Owner

> *"The automation features saved me 20 hours per week. Game changer!"*
> — Mike R., E-commerce Business Owner

---

**Ready to transform your business with AI? Let's get started! 🚀**