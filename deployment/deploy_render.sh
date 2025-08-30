#!/bin/bash

# AI Course Platform - Render Deployment Script
# This script automates the deployment process to Render.com

set -e

echo "🚀 Starting AI Course Platform deployment to Render..."

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Check if required tools are installed
check_requirements() {
    echo -e "${BLUE}Checking requirements...${NC}"
    
    if ! command -v git &> /dev/null; then
        echo -e "${RED}Error: git is not installed${NC}"
        exit 1
    fi
    
    if ! command -v curl &> /dev/null; then
        echo -e "${RED}Error: curl is not installed${NC}"
        exit 1
    fi
    
    echo -e "${GREEN}✓ All requirements met${NC}"
}

# Initialize git repository if not exists
setup_git() {
    echo -e "${BLUE}Setting up git repository...${NC}"
    
    if [ ! -d ".git" ]; then
        git init
        echo "node_modules/" > .gitignore
        echo "__pycache__/" >> .gitignore
        echo "*.pyc" >> .gitignore
        echo ".env" >> .gitignore
        echo "venv/" >> .gitignore
        echo ".DS_Store" >> .gitignore
        echo "logs/" >> .gitignore
    fi
    
    git add .
    git commit -m "Initial commit - AI Course Platform" || echo "No changes to commit"
    
    echo -e "${GREEN}✓ Git repository ready${NC}"
}

# Deploy to Render
deploy_to_render() {
    echo -e "${BLUE}Deploying to Render...${NC}"
    
    echo -e "${YELLOW}Please follow these steps to complete deployment:${NC}"
    echo ""
    echo "1. Go to https://render.com and sign up/login"
    echo "2. Connect your GitHub account"
    echo "3. Push this repository to GitHub:"
    echo "   git remote add origin https://github.com/yourusername/ai-course-platform.git"
    echo "   git branch -M main"
    echo "   git push -u origin main"
    echo ""
    echo "4. In Render dashboard:"
    echo "   - Click 'New +' → 'Web Service'"
    echo "   - Connect your GitHub repository"
    echo "   - Use these settings:"
    echo "     * Name: ai-course-platform"
    echo "     * Environment: Python"
    echo "     * Build Command: pip install -r backend/requirements.txt && cd frontend && npm install && npm run build && cp -r dist/* ../backend/src/static/"
    echo "     * Start Command: cd backend && python src/main.py"
    echo "     * Instance Type: Starter (free tier)"
    echo ""
    echo "5. Add environment variables:"
    echo "   - FLASK_ENV: production"
    echo "   - PORT: 5000"
    echo ""
    echo "6. Deploy and wait for the build to complete"
    echo ""
    echo -e "${GREEN}Your AI Course Platform will be available at: https://your-app-name.onrender.com${NC}"
}

# Main deployment process
main() {
    echo -e "${BLUE}AI Course Platform - Render Deployment${NC}"
    echo "========================================"
    
    check_requirements
    setup_git
    deploy_to_render
    
    echo ""
    echo -e "${GREEN}🎉 Deployment preparation complete!${NC}"
    echo -e "${YELLOW}Follow the instructions above to complete the deployment on Render.${NC}"
}

# Run main function
main "$@"

