# 🔧 Backend - AI Course Platform API

Flask-based REST API server for the AI Course Platform, providing authentication, course management, payment processing, and user analytics.

## 🏗️ Architecture

```mermaid
graph TB
    A[Flask App] --> B[Routes]
    A --> C[Models]
    A --> D[Services]
    B --> E[Auth Routes]
    B --> F[Course Routes]  
    B --> G[Payment Routes]
    B --> H[User Routes]
    C --> I[SQLAlchemy ORM]
    I --> J[SQLite/PostgreSQL]
    D --> K[Payment Services]
    D --> L[Email Services]
    D --> M[File Services]
```

## 🛠️ Tech Stack

- **Framework:** Flask 2.3+
- **Database:** SQLAlchemy ORM
- **Database Engine:** SQLite (dev) / PostgreSQL (prod)
- **Authentication:** JWT tokens
- **Payments:** Stripe, PayPal, Flutterwave
- **Email:** Flask-Mail
- **File Upload:** Flask file handling
- **CORS:** Flask-CORS
- **Environment:** Python 3.8+

## 📁 Project Structure

```
backend/
├── 📁 src/
│   ├── 📁 models/          # Database models
│   │   ├── user.py         # User model
│   │   ├── course.py       # Course models
│   │   └── payment.py      # Payment models
│   ├── 📁 routes/          # API routes
│   │   ├── auth.py         # Authentication routes
│   │   ├── course.py       # Course management
│   │   ├── payment.py      # Payment processing
│   │   └── user.py         # User management
│   ├── 📁 services/        # Business logic
│   │   ├── auth_service.py # Authentication logic
│   │   ├── payment_service.py # Payment processing
│   │   └── email_service.py # Email handling
│   ├── 📁 utils/           # Utility functions
│   │   ├── decorators.py   # Custom decorators
│   │   ├── validators.py   # Input validation
│   │   └── helpers.py      # Helper functions
│   ├── 📁 config/          # Configuration
│   │   ├── __init__.py     # Config factory
│   │   ├── development.py  # Dev settings
│   │   └── production.py   # Prod settings
│   ├── 📁 database/        # Database files
│   ├── 📁 static/          # Static files
│   └── main.py             # Application entry point
├── 📁 tests/               # Test files
├── 📁 scripts/             # Utility scripts
├── 📄 requirements.txt     # Python dependencies
├── 📄 Dockerfile          # Docker configuration
└── 📄 README.md            # This file
```

## 🚀 Quick Start

### Prerequisites
- Python 3.8+
- pip or pipenv
- Virtual environment (recommended)

### Development Setup
```bash
# Create virtual environment
python -m venv venv

# Activate virtual environment
# Windows:
venv\Scripts\activate
# Linux/Mac:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Set up environment variables
cp ../.env.example ../.env
# Edit .env with your configuration

# Initialize database
python -c "from src.models import create_tables; create_tables()"

# Start development server
python src/main.py
```

### Environment Variables
```bash
# Required environment variables
SECRET_KEY=your-secret-key
JWT_SECRET_KEY=your-jwt-secret
DATABASE_URL=sqlite:///app.db

# Payment gateways
STRIPE_SECRET_KEY=sk_test_...
PAYPAL_CLIENT_SECRET=...
FLUTTERWAVE_SECRET_KEY=...

# Email configuration
MAIL_USERNAME=your-email@gmail.com
MAIL_PASSWORD=your-app-password
```

## 📡 API Documentation

### Authentication Endpoints
```http
POST   /api/auth/register    # User registration
POST   /api/auth/login       # User login
POST   /api/auth/logout      # User logout
POST   /api/auth/refresh     # Refresh JWT token
POST   /api/auth/forgot      # Password reset request
POST   /api/auth/reset       # Password reset confirmation
GET    /api/auth/verify      # Verify email address
```

### Course Endpoints
```http
GET    /api/courses          # Get all courses
GET    /api/courses/:id      # Get course details
POST   /api/courses          # Create course (admin)
PUT    /api/courses/:id      # Update course (admin)
DELETE /api/courses/:id      # Delete course (admin)
POST   /api/courses/:id/enroll # Enroll in course
GET    /api/courses/:id/progress # Get user progress
POST   /api/courses/:id/progress # Update progress
GET    /api/courses/:id/certificate # Generate certificate
```

### Payment Endpoints
```http
POST   /api/payments/stripe/intent    # Create Stripe payment intent
POST   /api/payments/stripe/confirm   # Confirm Stripe payment
POST   /api/payments/paypal/create    # Create PayPal order
POST   /api/payments/paypal/capture   # Capture PayPal payment
POST   /api/payments/flutterwave      # Process Flutterwave payment
GET    /api/payments/history          # Payment history
```

### User Endpoints
```http
GET    /api/user/profile      # Get user profile
PUT    /api/user/profile      # Update user profile
GET    /api/user/courses      # Get enrolled courses
GET    /api/user/progress     # Get learning progress
POST   /api/user/avatar       # Upload avatar
DELETE /api/user/account      # Delete user account
```

### Admin Endpoints
```http
GET    /api/admin/users       # Get all users
GET    /api/admin/analytics   # Get platform analytics
GET    /api/admin/payments    # Get payment reports
POST   /api/admin/broadcast   # Send broadcast email
```

## 🗄️ Database Models

### User Model
```python
class User(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    email = db.Column(db.String(120), unique=True, nullable=False)
    password_hash = db.Column(db.String(128))
    first_name = db.Column(db.String(50))
    last_name = db.Column(db.String(50))
    is_active = db.Column(db.Boolean, default=True)
    is_admin = db.Column(db.Boolean, default=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    # Relationships
    enrollments = db.relationship('Enrollment', backref='user')
    payments = db.relationship('Payment', backref='user')
```

### Course Model
```python
class Course(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(200), nullable=False)
    description = db.Column(db.Text)
    price = db.Column(db.Decimal(10, 2))
    duration_hours = db.Column(db.Integer)
    difficulty_level = db.Column(db.String(20))
    is_published = db.Column(db.Boolean, default=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    # Relationships
    modules = db.relationship('CourseModule', backref='course')
    enrollments = db.relationship('Enrollment', backref='course')
```

### Payment Model
```python
class Payment(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('user.id'))
    course_id = db.Column(db.Integer, db.ForeignKey('course.id'))
    amount = db.Column(db.Decimal(10, 2))
    currency = db.Column(db.String(3), default='USD')
    payment_method = db.Column(db.String(20))  # stripe, paypal, flutterwave
    transaction_id = db.Column(db.String(100))
    status = db.Column(db.String(20))  # pending, completed, failed
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
```

## 🔐 Security

### Authentication
```python
# JWT token authentication
from functools import wraps
import jwt

def token_required(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        token = request.headers.get('Authorization')
        if not token:
            return {'message': 'Token is missing'}, 401
            
        try:
            token = token.split(' ')[1]  # Remove 'Bearer '
            data = jwt.decode(token, app.config['JWT_SECRET_KEY'], algorithms=['HS256'])
            current_user = User.query.get(data['user_id'])
        except:
            return {'message': 'Token is invalid'}, 401
            
        return f(current_user, *args, **kwargs)
    return decorated
```

### Input Validation
```python
# Using marshmallow for validation
from marshmallow import Schema, fields, validate

class UserRegistrationSchema(Schema):
    email = fields.Email(required=True)
    password = fields.String(required=True, validate=validate.Length(min=8))
    first_name = fields.String(required=True, validate=validate.Length(max=50))
    last_name = fields.String(required=True, validate=validate.Length(max=50))
```

### Password Hashing
```python
from werkzeug.security import generate_password_hash, check_password_hash

# Hash password
password_hash = generate_password_hash(password)

# Check password
is_valid = check_password_hash(user.password_hash, password)
```

## 💳 Payment Integration

### Stripe Integration
```python
import stripe

stripe.api_key = app.config['STRIPE_SECRET_KEY']

def create_payment_intent(amount, currency='usd'):
    try:
        intent = stripe.PaymentIntent.create(
            amount=int(amount * 100),  # Convert to cents
            currency=currency,
            metadata={'course_id': course_id, 'user_id': user_id}
        )
        return intent
    except stripe.error.StripeError as e:
        return {'error': str(e)}
```

### PayPal Integration
```python
import paypalrestsdk

paypalrestsdk.configure({
    'mode': app.config['PAYPAL_MODE'],
    'client_id': app.config['PAYPAL_CLIENT_ID'],
    'client_secret': app.config['PAYPAL_CLIENT_SECRET']
})

def create_paypal_payment(amount, course_id):
    payment = paypalrestsdk.Payment({
        "intent": "sale",
        "payer": {"payment_method": "paypal"},
        "transactions": [{
            "amount": {
                "total": str(amount),
                "currency": "USD"
            },
            "description": f"Course enrollment - {course_id}"
        }],
        "redirect_urls": {
            "return_url": f"{app.config['FRONTEND_URL']}/payment/success",
            "cancel_url": f"{app.config['FRONTEND_URL']}/payment/cancel"
        }
    })
    
    return payment.create()
```

## 📧 Email Services

### Email Configuration
```python
from flask_mail import Mail, Message

app.config['MAIL_SERVER'] = 'smtp.gmail.com'
app.config['MAIL_PORT'] = 587
app.config['MAIL_USE_TLS'] = True
app.config['MAIL_USERNAME'] = os.getenv('MAIL_USERNAME')
app.config['MAIL_PASSWORD'] = os.getenv('MAIL_PASSWORD')

mail = Mail(app)

def send_welcome_email(user_email, user_name):
    msg = Message(
        subject='Welcome to AI Course Platform!',
        sender=app.config['MAIL_USERNAME'],
        recipients=[user_email]
    )
    msg.html = render_template('emails/welcome.html', name=user_name)
    mail.send(msg)
```

## 🧪 Testing

### Test Structure
```bash
# Run tests
python -m pytest tests/

# Run with coverage
python -m pytest tests/ --cov=src/

# Test specific module
python -m pytest tests/test_auth.py
```

### Test Examples
```python
import unittest
from src import create_app
from src.models import db, User

class AuthTestCase(unittest.TestCase):
    def setUp(self):
        self.app = create_app('testing')
        self.client = self.app.test_client()
        
        with self.app.app_context():
            db.create_all()
    
    def test_user_registration(self):
        response = self.client.post('/api/auth/register', json={
            'email': 'test@example.com',
            'password': 'testpassword123',
            'first_name': 'Test',
            'last_name': 'User'
        })
        
        self.assertEqual(response.status_code, 201)
        self.assertIn('user_id', response.json)
```

## 🚀 Deployment

### Docker Deployment
```dockerfile
# Dockerfile
FROM python:3.9-slim

WORKDIR /app

COPY requirements.txt .
RUN pip install -r requirements.txt

COPY src/ ./src/
COPY scripts/ ./scripts/

EXPOSE 5000

CMD ["python", "src/main.py"]
```

### Production Configuration
```python
# config/production.py
class ProductionConfig:
    DEBUG = False
    TESTING = False
    DATABASE_URL = os.getenv('DATABASE_URL')
    SECRET_KEY = os.getenv('SECRET_KEY')
    JWT_SECRET_KEY = os.getenv('JWT_SECRET_KEY')
    
    # Security headers
    SECURE_SSL_REDIRECT = True
    SESSION_COOKIE_SECURE = True
    SESSION_COOKIE_HTTPONLY = True
```

## 📊 Monitoring & Logging

### Logging Configuration
```python
import logging
from logging.handlers import RotatingFileHandler

# Configure logging
if not app.debug:
    file_handler = RotatingFileHandler(
        'logs/app.log', 
        maxBytes=10240, 
        backupCount=10
    )
    file_handler.setFormatter(logging.Formatter(
        '%(asctime)s %(levelname)s: %(message)s [in %(pathname)s:%(lineno)d]'
    ))
    file_handler.setLevel(logging.INFO)
    app.logger.addHandler(file_handler)
```

### Health Check Endpoint
```python
@app.route('/api/health')
def health_check():
    return {
        'status': 'healthy',
        'timestamp': datetime.utcnow().isoformat(),
        'version': app.config.get('VERSION', '1.0.0')
    }
```

## 🤝 Contributing

### Code Style
- Follow PEP 8 guidelines
- Use type hints where applicable
- Write docstrings for functions
- Add unit tests for new features

### Development Workflow
1. Create feature branch
2. Write tests first (TDD)
3. Implement functionality
4. Run tests and linting
5. Submit pull request

---

**Built with 🐍 Python and ❤️ for SME automation**