#!/bin/bash

# AI Course Platform - VPS Deployment Script
# This script automates the deployment process to any VPS

set -e

echo "🚀 Starting AI Course Platform deployment to VPS..."

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuration
APP_NAME="ai-course-platform"
APP_DIR="/opt/$APP_NAME"
SERVICE_USER="$APP_NAME"
DOMAIN="your-domain.com"

# Check if running as root
check_root() {
    if [ "$EUID" -ne 0 ]; then
        echo -e "${RED}Please run this script as root (use sudo)${NC}"
        exit 1
    fi
}

# Install system dependencies
install_dependencies() {
    echo -e "${BLUE}Installing system dependencies...${NC}"
    
    apt-get update
    apt-get install -y \
        python3 \
        python3-pip \
        python3-venv \
        nodejs \
        npm \
        nginx \
        supervisor \
        git \
        curl \
        certbot \
        python3-certbot-nginx \
        ufw
    
    echo -e "${GREEN}✓ System dependencies installed${NC}"
}

# Create application user
create_user() {
    echo -e "${BLUE}Creating application user...${NC}"
    
    if ! id "$SERVICE_USER" &>/dev/null; then
        useradd --system --shell /bin/bash --home "$APP_DIR" --create-home "$SERVICE_USER"
        echo -e "${GREEN}✓ User $SERVICE_USER created${NC}"
    else
        echo -e "${YELLOW}User $SERVICE_USER already exists${NC}"
    fi
}

# Deploy application
deploy_app() {
    echo -e "${BLUE}Deploying application...${NC}"
    
    # Create application directory
    mkdir -p "$APP_DIR"
    
    # Copy application files
    cp -r backend/* "$APP_DIR/"
    cp -r frontend "$APP_DIR/"
    
    # Set ownership
    chown -R "$SERVICE_USER:$SERVICE_USER" "$APP_DIR"
    
    # Switch to application user for setup
    sudo -u "$SERVICE_USER" bash << EOF
cd "$APP_DIR"

# Create virtual environment
python3 -m venv venv
source venv/bin/activate

# Install Python dependencies
pip install -r requirements.txt

# Build frontend
cd frontend
npm install
npm run build
cp -r dist/* ../src/static/
cd ..

# Create database directory
mkdir -p src/database

echo "Application setup complete"
EOF
    
    echo -e "${GREEN}✓ Application deployed${NC}"
}

# Configure Supervisor
configure_supervisor() {
    echo -e "${BLUE}Configuring Supervisor...${NC}"
    
    cat > "/etc/supervisor/conf.d/$APP_NAME.conf" << EOF
[program:$APP_NAME]
command=$APP_DIR/venv/bin/python src/main.py
directory=$APP_DIR
user=$SERVICE_USER
autostart=true
autorestart=true
redirect_stderr=true
stdout_logfile=/var/log/$APP_NAME.log
environment=FLASK_ENV=production,PORT=5000
EOF
    
    supervisorctl reread
    supervisorctl update
    supervisorctl start "$APP_NAME"
    
    echo -e "${GREEN}✓ Supervisor configured${NC}"
}

# Configure Nginx
configure_nginx() {
    echo -e "${BLUE}Configuring Nginx...${NC}"
    
    # Remove default site
    rm -f /etc/nginx/sites-enabled/default
    
    # Create site configuration
    cat > "/etc/nginx/sites-available/$APP_NAME" << EOF
server {
    listen 80;
    server_name $DOMAIN www.$DOMAIN;

    location / {
        proxy_pass http://127.0.0.1:5000;
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
    }

    location /static/ {
        proxy_pass http://127.0.0.1:5000;
        expires 1y;
        add_header Cache-Control "public, immutable";
    }

    client_max_body_size 10M;
}
EOF
    
    # Enable site
    ln -sf "/etc/nginx/sites-available/$APP_NAME" "/etc/nginx/sites-enabled/"
    
    # Test and reload Nginx
    nginx -t
    systemctl reload nginx
    
    echo -e "${GREEN}✓ Nginx configured${NC}"
}

# Configure SSL with Let's Encrypt
configure_ssl() {
    echo -e "${BLUE}Configuring SSL certificate...${NC}"
    
    # Get SSL certificate
    certbot --nginx -d "$DOMAIN" -d "www.$DOMAIN" --non-interactive --agree-tos --email "admin@$DOMAIN"
    
    # Set up auto-renewal
    (crontab -l 2>/dev/null; echo "0 12 * * * /usr/bin/certbot renew --quiet") | crontab -
    
    echo -e "${GREEN}✓ SSL certificate configured${NC}"
}

# Configure firewall
configure_firewall() {
    echo -e "${BLUE}Configuring firewall...${NC}"
    
    ufw --force reset
    ufw default deny incoming
    ufw default allow outgoing
    ufw allow ssh
    ufw allow 'Nginx Full'
    ufw --force enable
    
    echo -e "${GREEN}✓ Firewall configured${NC}"
}

# Main deployment process
main() {
    echo -e "${BLUE}AI Course Platform - VPS Deployment${NC}"
    echo "===================================="
    
    check_root
    install_dependencies
    create_user
    deploy_app
    configure_supervisor
    configure_nginx
    
    echo ""
    echo -e "${YELLOW}Do you want to configure SSL certificate? (y/n)${NC}"
    read -r configure_ssl_choice
    if [[ $configure_ssl_choice =~ ^[Yy]$ ]]; then
        echo -e "${YELLOW}Please update the DOMAIN variable in this script with your actual domain${NC}"
        echo -e "${YELLOW}Press Enter when ready...${NC}"
        read -r
        configure_ssl
    fi
    
    configure_firewall
    
    echo ""
    echo -e "${GREEN}🎉 Deployment complete!${NC}"
    echo -e "${GREEN}Your AI Course Platform is now running at: http://$DOMAIN${NC}"
    echo ""
    echo -e "${BLUE}Useful commands:${NC}"
    echo "- Check application status: supervisorctl status $APP_NAME"
    echo "- View logs: tail -f /var/log/$APP_NAME.log"
    echo "- Restart application: supervisorctl restart $APP_NAME"
    echo "- Check Nginx status: systemctl status nginx"
}

# Run main function
main "$@"

