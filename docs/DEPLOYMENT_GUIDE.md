# AI Course Platform - Deployment Guide

## Overview

This guide provides comprehensive instructions for deploying the AI Course Platform to various hosting environments. The platform is designed to run automatically and generate passive income through course sales.

## Quick Start Options

### Option 1: Render.com (Recommended for Beginners)
- **Cost:** $7/month
- **Setup Time:** 15 minutes
- **Difficulty:** Easy
- **Best For:** Getting started quickly with minimal technical knowledge

### Option 2: VPS Deployment (Recommended for Advanced Users)
- **Cost:** $5-20/month
- **Setup Time:** 30 minutes
- **Difficulty:** Intermediate
- **Best For:** Full control and customization

### Option 3: Docker Deployment
- **Cost:** Variable
- **Setup Time:** 20 minutes
- **Difficulty:** Advanced
- **Best For:** Scalable, containerized deployment

## Pre-Deployment Checklist

### Required Accounts and Services
- [ ] Domain name registered (e.g., GoDaddy, Namecheap)
- [ ] Hosting account (Render.com, DigitalOcean, AWS, etc.)
- [ ] Email service (SendGrid, Mailgun, or Gmail SMTP)
- [ ] Payment processor accounts:
  - [ ] Stripe account (recommended)
  - [ ] PayPal Business account
  - [ ] Flutterwave account (optional)

### Environment Variables to Configure
```bash
# Production Settings
FLASK_ENV=production
PORT=5000

# Database (if using external database)
DATABASE_URL=your_database_url

# Email Configuration
SMTP_HOST=smtp.sendgrid.net
SMTP_PORT=587
SMTP_USERNAME=apikey
SMTP_PASSWORD=your_sendgrid_api_key
FROM_EMAIL=noreply@yourdomain.com

# Payment Processors
STRIPE_PUBLIC_KEY=pk_live_...
STRIPE_SECRET_KEY=sk_live_...
STRIPE_WEBHOOK_SECRET=whsec_...

PAYPAL_CLIENT_ID=your_paypal_client_id
PAYPAL_CLIENT_SECRET=your_paypal_client_secret

FLUTTERWAVE_PUBLIC_KEY=FLWPUBK_...
FLUTTERWAVE_SECRET_KEY=FLWSECK_...

# Security
SECRET_KEY=your_super_secret_key_here
JWT_SECRET_KEY=your_jwt_secret_key
```

## Deployment Methods

### Method 1: Render.com Deployment

#### Step 1: Prepare Repository
```bash
# Navigate to your project directory
cd ai-course-business

# Run the deployment script
./deployment/deploy_render.sh
```

#### Step 2: GitHub Setup
1. Create a new repository on GitHub
2. Push your code:
```bash
git remote add origin https://github.com/yourusername/ai-course-platform.git
git branch -M main
git push -u origin main
```

#### Step 3: Render Configuration
1. Go to [render.com](https://render.com) and sign up
2. Connect your GitHub account
3. Click "New +" → "Web Service"
4. Select your repository
5. Configure settings:
   - **Name:** ai-course-platform
   - **Environment:** Python
   - **Build Command:** 
     ```bash
     pip install -r backend/requirements.txt && cd frontend && npm install && npm run build && cp -r dist/* ../backend/src/static/
     ```
   - **Start Command:** 
     ```bash
     cd backend && python src/main.py
     ```
   - **Instance Type:** Starter ($7/month)

#### Step 4: Environment Variables
Add the following environment variables in Render dashboard:
- `FLASK_ENV`: production
- `PORT`: 5000
- Add payment processor keys
- Add email configuration

#### Step 5: Custom Domain (Optional)
1. In Render dashboard, go to Settings → Custom Domains
2. Add your domain name
3. Update DNS records as instructed

### Method 2: VPS Deployment

#### Step 1: Server Setup
Choose a VPS provider:
- **DigitalOcean:** $5-10/month
- **Linode:** $5-10/month
- **Vultr:** $5-10/month
- **AWS EC2:** Variable pricing

Recommended specifications:
- **RAM:** 1GB minimum, 2GB recommended
- **Storage:** 25GB SSD
- **OS:** Ubuntu 20.04 or 22.04 LTS

#### Step 2: Initial Server Configuration
```bash
# Connect to your server
ssh root@your-server-ip

# Update system
apt update && apt upgrade -y

# Create a non-root user
adduser deploy
usermod -aG sudo deploy

# Switch to deploy user
su - deploy
```

#### Step 3: Deploy Application
```bash
# Upload your project files to the server
scp -r ai-course-business/ deploy@your-server-ip:~/

# Connect to server and run deployment script
ssh deploy@your-server-ip
cd ai-course-business
sudo ./deployment/deploy_vps.sh
```

#### Step 4: Configure Domain
1. Point your domain's A record to your server's IP address
2. Update the domain in the deployment script
3. Run SSL configuration:
```bash
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com
```

### Method 3: Docker Deployment

#### Step 1: Install Docker
```bash
# Install Docker and Docker Compose
curl -fsSL https://get.docker.com -o get-docker.sh
sh get-docker.sh
sudo usermod -aG docker $USER

# Install Docker Compose
sudo curl -L "https://github.com/docker/compose/releases/download/v2.20.0/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose
```

#### Step 2: Configure Environment
```bash
# Create environment file
cp .env.example .env
# Edit .env with your configuration
nano .env
```

#### Step 3: Deploy with Docker
```bash
# Build and start containers
docker-compose -f deployment/docker-compose.yml up -d

# Check status
docker-compose -f deployment/docker-compose.yml ps

# View logs
docker-compose -f deployment/docker-compose.yml logs -f
```

## Post-Deployment Configuration

### 1. Payment Processor Setup

#### Stripe Configuration
1. Log in to your Stripe dashboard
2. Get your API keys from Developers → API keys
3. Set up webhooks:
   - Endpoint URL: `https://yourdomain.com/api/payment/webhook/stripe`
   - Events: `payment_intent.succeeded`, `payment_intent.payment_failed`
4. Update environment variables with your keys

#### PayPal Configuration
1. Log in to PayPal Developer dashboard
2. Create a new app
3. Get Client ID and Client Secret
4. Set up webhooks:
   - Endpoint URL: `https://yourdomain.com/api/payment/webhook/paypal`
   - Events: `PAYMENT.CAPTURE.COMPLETED`

### 2. Email Configuration

#### SendGrid Setup
1. Create SendGrid account
2. Generate API key
3. Verify sender identity
4. Update SMTP configuration in environment variables

### 3. Analytics Setup

#### Google Analytics
1. Create Google Analytics property
2. Add tracking code to frontend
3. Set up conversion goals

#### Facebook Pixel
1. Create Facebook Pixel
2. Add pixel code to frontend
3. Set up custom conversions

### 4. Domain and SSL

#### DNS Configuration
```
Type    Name    Value
A       @       your-server-ip
A       www     your-server-ip
CNAME   *       yourdomain.com
```

#### SSL Certificate
- **Render.com:** Automatic SSL
- **VPS:** Let's Encrypt (configured in deployment script)
- **Custom:** Upload your SSL certificate

## Monitoring and Maintenance

### Health Checks
The platform includes built-in health check endpoints:
- `/api/health` - API health status
- `/api/course/health` - Course system status
- `/api/payment/health` - Payment system status

### Log Monitoring
```bash
# View application logs
tail -f /var/log/ai-course-platform.log

# View Nginx logs
tail -f /var/log/nginx/access.log
tail -f /var/log/nginx/error.log

# Docker logs
docker-compose logs -f ai-course-app
```

### Backup Strategy
```bash
# Database backup
sqlite3 /path/to/database/app.db ".backup backup.db"

# Full application backup
tar -czf backup-$(date +%Y%m%d).tar.gz /opt/ai-course-platform/
```

### Updates and Maintenance
```bash
# Update application code
git pull origin main

# Restart services
sudo supervisorctl restart ai-course-platform
# or for Docker
docker-compose restart ai-course-app
```

## Troubleshooting

### Common Issues

#### Application Won't Start
1. Check logs for error messages
2. Verify environment variables are set
3. Ensure database directory exists and is writable
4. Check port availability

#### Payment Processing Issues
1. Verify API keys are correct
2. Check webhook endpoints are accessible
3. Ensure SSL certificate is valid
4. Review payment processor logs

#### Email Not Sending
1. Verify SMTP credentials
2. Check sender domain authentication
3. Review email service logs
4. Test with a simple email client

### Performance Optimization

#### Database Optimization
- Regular database maintenance
- Index optimization for frequently queried fields
- Consider upgrading to PostgreSQL for high traffic

#### Caching Strategy
- Implement Redis for session storage
- Use CDN for static assets
- Enable browser caching for static content

#### Scaling Considerations
- Load balancer for multiple instances
- Database replication for high availability
- Separate media storage (AWS S3, CloudFlare)

## Security Best Practices

### Server Security
- Regular security updates
- Fail2ban for brute force protection
- Firewall configuration (UFW)
- SSH key authentication only

### Application Security
- Regular dependency updates
- Input validation and sanitization
- HTTPS enforcement
- Secure session management

### Data Protection
- Regular backups
- Encrypted database connections
- PII data handling compliance
- GDPR/CCPA compliance measures

## Support and Resources

### Documentation
- [Flask Documentation](https://flask.palletsprojects.com/)
- [React Documentation](https://reactjs.org/docs/)
- [Stripe API Documentation](https://stripe.com/docs/api)

### Community Support
- GitHub Issues for bug reports
- Discord community for discussions
- Email support: support@yourdomain.com

### Professional Services
- Custom deployment assistance
- Performance optimization consulting
- Security audit services
- Feature development

---

## Success Metrics

After deployment, monitor these key metrics:

### Technical Metrics
- **Uptime:** Target 99.9%
- **Response Time:** < 2 seconds average
- **Error Rate:** < 0.1%
- **Conversion Rate:** 2-5% typical

### Business Metrics
- **Monthly Recurring Revenue (MRR)**
- **Customer Acquisition Cost (CAC)**
- **Customer Lifetime Value (CLV)**
- **Course Completion Rate**

Your AI Course Platform is now ready to generate passive income through automated course sales. The system is designed to run with minimal maintenance while providing a high-quality learning experience for your students.

