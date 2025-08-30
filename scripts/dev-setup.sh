#!/bin/bash

# AI Course Platform - Development Setup Script
# This script sets up the development environment

set -e

echo "🛠️  AI Course Platform - Development Setup"
echo "=========================================="

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Check if Node.js is installed
echo -e "${BLUE}📋 Checking Node.js installation...${NC}"
if ! command -v node &> /dev/null; then
    echo -e "${RED}❌ Node.js is not installed${NC}"
    echo "Please install Node.js from https://nodejs.org/"
    exit 1
fi

NODE_VERSION=$(node --version)
echo -e "${GREEN}✅ Node.js version: $NODE_VERSION${NC}"

# Check if Python is installed
echo -e "${BLUE}📋 Checking Python installation...${NC}"
if ! command -v python3 &> /dev/null; then
    echo -e "${RED}❌ Python 3 is not installed${NC}"
    echo "Please install Python 3.8+ from https://python.org/"
    exit 1
fi

PYTHON_VERSION=$(python3 --version)
echo -e "${GREEN}✅ Python version: $PYTHON_VERSION${NC}"

# Create environment file
echo -e "${BLUE}⚙️  Setting up environment...${NC}"
if [ ! -f ".env" ]; then
    cp .env.example .env
    echo -e "${GREEN}✅ Created .env file from template${NC}"
    echo -e "${YELLOW}⚠️  Please edit .env file with your configuration${NC}"
else
    echo -e "${GREEN}✅ .env file already exists${NC}"
fi

# Install root dependencies
echo -e "${BLUE}📦 Installing root dependencies...${NC}"
npm install

# Setup frontend
echo -e "${BLUE}🎨 Setting up frontend...${NC}"
cd frontend

if [ ! -f "package.json" ]; then
    echo -e "${RED}❌ Frontend package.json not found${NC}"
    exit 1
fi

npm install
echo -e "${GREEN}✅ Frontend dependencies installed${NC}"
cd ..

# Setup backend
echo -e "${BLUE}🔧 Setting up backend...${NC}"
cd backend

# Create virtual environment
if [ ! -d "venv" ]; then
    python3 -m venv venv
    echo -e "${GREEN}✅ Virtual environment created${NC}"
fi

# Activate virtual environment and install dependencies
source venv/bin/activate
pip install --upgrade pip
pip install -r requirements.txt
echo -e "${GREEN}✅ Backend dependencies installed${NC}"

# Initialize database
echo -e "${BLUE}🗄️  Initializing database...${NC}"
python -c "
try:
    from src.models import create_tables
    create_tables()
    print('✅ Database initialized successfully')
except Exception as e:
    print(f'❌ Database initialization failed: {e}')
    exit(1)
"

cd ..

# Create necessary directories
echo -e "${BLUE}📁 Creating necessary directories...${NC}"
mkdir -p logs
mkdir -p backend/data
mkdir -p frontend/dist
echo -e "${GREEN}✅ Directories created${NC}"

# Set up git hooks (optional)
echo -e "${BLUE}🔧 Setting up git hooks...${NC}"
if [ -d ".git" ]; then
    cat > .git/hooks/pre-commit << 'EOF'
#!/bin/bash
# Run linting before commit
echo "Running pre-commit checks..."

# Frontend linting
cd frontend
npm run lint
if [ $? -ne 0 ]; then
    echo "❌ Frontend linting failed"
    exit 1
fi
cd ..

# Backend formatting check
cd backend
source venv/bin/activate
python -m black --check src/
if [ $? -ne 0 ]; then
    echo "❌ Backend formatting check failed. Run 'black src/' to fix."
    exit 1
fi
cd ..

echo "✅ Pre-commit checks passed"
EOF
    chmod +x .git/hooks/pre-commit
    echo -e "${GREEN}✅ Git hooks configured${NC}"
fi

# Create development scripts
echo -e "${BLUE}📝 Creating development scripts...${NC}"

# Frontend development script
cat > scripts/dev-frontend.sh << 'EOF'
#!/bin/bash
echo "🎨 Starting frontend development server..."
cd frontend
npm run dev
EOF

# Backend development script
cat > scripts/dev-backend.sh << 'EOF'
#!/bin/bash
echo "🔧 Starting backend development server..."
cd backend
source venv/bin/activate
export FLASK_ENV=development
export FLASK_DEBUG=true
python src/main.py
EOF

# Full stack development script
cat > scripts/dev-fullstack.sh << 'EOF'
#!/bin/bash
echo "🚀 Starting full stack development..."

# Function to cleanup background processes
cleanup() {
    echo "Stopping development servers..."
    kill $BACKEND_PID $FRONTEND_PID 2>/dev/null
    exit
}

# Set trap to cleanup on script exit
trap cleanup EXIT

# Start backend
echo "🔧 Starting backend..."
cd backend
source venv/bin/activate
export FLASK_ENV=development
export FLASK_DEBUG=true
python src/main.py &
BACKEND_PID=$!
cd ..

# Wait a moment for backend to start
sleep 3

# Start frontend
echo "🎨 Starting frontend..."
cd frontend
npm run dev &
FRONTEND_PID=$!
cd ..

echo "✅ Development servers started"
echo "📱 Frontend: http://localhost:3000"
echo "🔧 Backend: http://localhost:5000"
echo "Press Ctrl+C to stop all servers"

# Wait for processes
wait
EOF

# Make scripts executable
chmod +x scripts/*.sh
echo -e "${GREEN}✅ Development scripts created${NC}"

# Create VS Code configuration
if command -v code &> /dev/null; then
    echo -e "${BLUE}💻 Setting up VS Code configuration...${NC}"
    mkdir -p .vscode
    
    cat > .vscode/settings.json << 'EOF'
{
    "python.defaultInterpreterPath": "./backend/venv/bin/python",
    "python.terminal.activateEnvironment": true,
    "eslint.workingDirectories": ["frontend"],
    "editor.formatOnSave": true,
    "editor.codeActionsOnSave": {
        "source.fixAll.eslint": true
    },
    "files.exclude": {
        "**/node_modules": true,
        "**/__pycache__": true,
        "**/venv": true,
        "**/dist": true
    },
    "search.exclude": {
        "**/node_modules": true,
        "**/venv": true,
        "**/dist": true
    }
}
EOF

    cat > .vscode/launch.json << 'EOF'
{
    "version": "0.2.0",
    "configurations": [
        {
            "name": "Python: Flask",
            "type": "python",
            "request": "launch",
            "program": "${workspaceFolder}/backend/src/main.py",
            "env": {
                "FLASK_ENV": "development",
                "FLASK_DEBUG": "true"
            },
            "console": "integratedTerminal",
            "cwd": "${workspaceFolder}/backend"
        }
    ]
}
EOF

    echo -e "${GREEN}✅ VS Code configuration created${NC}"
fi

# Final instructions
echo ""
echo -e "${GREEN}🎉 Development environment setup completed!${NC}"
echo ""
echo -e "${YELLOW}📋 Quick Start Commands:${NC}"
echo "• Full stack: ./scripts/dev-fullstack.sh"
echo "• Frontend only: ./scripts/dev-frontend.sh"
echo "• Backend only: ./scripts/dev-backend.sh"
echo ""
echo -e "${BLUE}📖 Development URLs:${NC}"
echo "• Frontend: http://localhost:3000"
echo "• Backend API: http://localhost:5000"
echo "• API Docs: http://localhost:5000/docs"
echo ""
echo -e "${YELLOW}⚠️  Next Steps:${NC}"
echo "1. Edit .env file with your configuration"
echo "2. Configure payment gateway test keys"
echo "3. Set up email configuration for testing"
echo "4. Run './scripts/dev-fullstack.sh' to start development"
echo ""
echo -e "${GREEN}✅ Happy coding! 🚀${NC}"