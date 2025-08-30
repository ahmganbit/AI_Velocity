#!/bin/bash

# AI Course Platform - VPS Deployment Script
# This script automates deployment to a VPS/dedicated server

set -e

echo "🚀 AI Course Platform - VPS Deployment"
echo "======================================"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuration
DOMAIN=${1:-"your-domain.com"}
EMAIL=${2:-"admin@your-domain.com"}
PROJECT_DIR="/opt/ai-course-platform"

echo -e "${BLUE}🌐 Domain: $DOMAIN${NC}"
echo -e "${BLUE}📧 Email: $EMAIL${NC}"
echo -e "${BLUE}📁 Project Directory: $PROJECT_DIR${NC}"

# Check if running as root
if [[ $EUID -eq 0 ]]; then
   echo -e "${RED}❌ This script should not be run as root${NC}"
   echo "Please run as a regular user with sudo privileges"
   exit 1
fi

# Update system
echo -e "${BLUE}📦 Updating system packages...${NC}"
sudo apt update && sudo apt upgrade -y

# Install required packages
echo -e "${BLUE}📦 Installing required packages...${NC}"
sudo apt install -y \
    nginx \
    python3 \
    python3-pip \
    python3-venv \
    nodejs \
    npm \
    git \
    curl \
    certbot \
    python3-certbot-nginx \
    docker.io \
    docker-compose

# Install Node.js LTS
echo -e "${BLUE}📦 Installing Node.js LTS...${NC}"
curl -fsSL https://deb.nodesource.com/setup_lts.x | sudo -E bash -
sudo apt-get install -y nodejs

# Create project directory
echo -e "${BLUE}📁 Setting up project directory...${NC}"
sudo mkdir -p $PROJECT_DIR
sudo chown $USER:$USER $PROJECT_DIR

# Copy project files (assuming script is run from project root)
echo -e "${BLUE}📋 Copying project files...${NC}"
cp -r . $PROJECT_DIR/
cd $PROJECT_DIR

# Set up environment
echo -e "${BLUE}⚙️  Setting up environment...${NC}"
if [ ! -f ".env" ]; then
    cp .env.example .env
    echo -e "${YELLOW}⚠️  Please edit .env file with your configuration${NC}"
fi

# Install dependencies
echo -e "${BLUE}📦 Installing dependencies...${NC}"

# Frontend dependencies
cd frontend
npm install
npm run build
cd ..

# Backend dependencies
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
cd ..

# Set up database
echo -e "${BLUE}🗄️  Setting up database...${NC}"
cd backend
source venv/bin/activate
python -c "from src.models import create_tables; create_tables()"
cd ..

# Configure Nginx
echo -e "${BLUE}🌐 Configuring Nginx...${NC}"
sudo tee /etc/nginx/sites-available/ai-course-platform << EOF
server {
    listen 80;
    server_name $DOMAIN www.$DOMAIN;

    # Frontend
    location / {
        root $PROJECT_DIR/frontend/dist;
        try_files \$uri \$uri/ /index.html;
        
        # Security headers
        add_header X-Frame-Options "SAMEORIGIN" always;
        add_header X-XSS-Protection "1; mode=block" always;
        add_header X-Content-Type-Options "nosniff" always;
        add_header Referrer-Policy "no-referrer-when-downgrade" always;
    }

    # Backend API
    location /api/ {
        proxy_pass http://127.0.0.1:5000/;
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
    }

    # Static files
    location /static/ {
        root $PROJECT_DIR/backend/src;
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
}
EOF

# Enable site
sudo ln -sf /etc/nginx/sites-available/ai-course-platform /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx

# Set up SSL certificate
echo -e "${BLUE}🔒 Setting up SSL certificate...${NC}"
sudo certbot --nginx -d $DOMAIN -d www.$DOMAIN --non-interactive --agree-tos --email $EMAIL

# Create systemd service for backend
echo -e "${BLUE}⚙️  Creating systemd service...${NC}"
sudo tee /etc/systemd/system/ai-course-backend.service << EOF
[Unit]
Description=AI Course Platform Backend
After=network.target

[Service]
Type=simple
User=$USER
WorkingDirectory=$PROJECT_DIR/backend
Environment=PATH=$PROJECT_DIR/backend/venv/bin
ExecStart=$PROJECT_DIR/backend/venv/bin/python src/main.py
Restart=always
RestartSec=10

[Install]
WantedBy=multi-user.target
EOF

# Start and enable services
echo -e "${BLUE}🚀 Starting services...${NC}"
sudo systemctl daemon-reload
sudo systemctl enable ai-course-backend
sudo systemctl start ai-course-backend
sudo systemctl enable nginx
sudo systemctl start nginx

# Set up automatic backups
echo -e "${BLUE}💾 Setting up automatic backups...${NC}"
mkdir -p $PROJECT_DIR/backups

# Create backup script
cat > $PROJECT_DIR/scripts/backup.sh << 'EOF'
#!/bin/bash
BACKUP_DIR="/opt/ai-course-platform/backups"
DATE=$(date +%Y%m%d_%H%M%S)
DB_FILE="/opt/ai-course-platform/backend/app.db"

# Create backup
cp $DB_FILE $BACKUP_DIR/database_$DATE.db

# Keep only last 30 days of backups
find $BACKUP_DIR -name "database_*.db" -mtime +30 -delete

echo "Backup completed: database_$DATE.db"
EOF

chmod +x $PROJECT_DIR/scripts/backup.sh

# Add to crontab (daily backup at 2 AM)
(crontab -l 2>/dev/null; echo "0 2 * * * $PROJECT_DIR/scripts/backup.sh") | crontab -

# Set up log rotation
echo -e "${BLUE}📝 Setting up log rotation...${NC}"
sudo tee /etc/logrotate.d/ai-course-platform << EOF
$PROJECT_DIR/logs/*.log {
    daily
    missingok
    rotate 52
    compress
    delaycompress
    notifempty
    create 644 $USER $USER
}
EOF

# Final instructions
echo ""
echo -e "${GREEN}🎉 Deployment completed successfully!${NC}"
echo ""
echo -e "${YELLOW}📋 Summary:${NC}"
echo "• Platform URL: https://$DOMAIN"
echo "• Project Directory: $PROJECT_DIR"
echo "• Nginx Configuration: /etc/nginx/sites-available/ai-course-platform"
echo "• Backend Service: ai-course-backend.service"
echo "• SSL Certificate: Configured with Let's Encrypt"
echo "• Automatic Backups: Daily at 2 AM"
echo ""
echo -e "${BLUE}📖 Next Steps:${NC}"
echo "1. Edit $PROJECT_DIR/.env with your configuration"
echo "2. Configure payment gateway webhooks"
echo "3. Test the platform at https://$DOMAIN"
echo "4. Set up monitoring and analytics"
echo ""
echo -e "${YELLOW}⚙️  Service Management:${NC}"
echo "• Start backend: sudo systemctl start ai-course-backend"
echo "• Stop backend: sudo systemctl stop ai-course-backend"
echo "• View logs: sudo journalctl -u ai-course-backend -f"
echo "• Restart nginx: sudo systemctl restart nginx"
echo ""
echo -e "${GREEN}✅ Your AI Course Platform is now live!${NC}"