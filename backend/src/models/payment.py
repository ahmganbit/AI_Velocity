# AI Velocity Payment Model
# Database model for tracking payments, subscriptions, and revenue

from datetime import datetime
from ..database import db
from sqlalchemy import Numeric
from decimal import Decimal

class Payment(db.Model):
    """Payment model for AI Velocity transactions"""
    
    __tablename__ = 'payments'
    
    # Primary key
    id = db.Column(db.Integer, primary_key=True)
    
    # Payment identifiers
    stripe_payment_intent_id = db.Column(db.String(255), unique=True, nullable=False)
    stripe_charge_id = db.Column(db.String(255), unique=True)
    stripe_customer_id = db.Column(db.String(255))
    stripe_refund_id = db.Column(db.String(255))
    
    # Product information
    product_id = db.Column(db.String(100), nullable=False)  # ai_velocity_accelerator, done_for_you_impl, etc.
    product_name = db.Column(db.String(255))
    
    # Payment details
    amount = db.Column(Numeric(10, 2), nullable=False)
    currency = db.Column(db.String(3), default='USD')
    payment_method = db.Column(db.String(50))  # one-time, split-3, split-6
    
    # Customer information
    customer_email = db.Column(db.String(255), nullable=False)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'))
    
    # Business context
    industry = db.Column(db.String(50))  # dental, restaurant, retail, etc.
    
    # Status tracking
    status = db.Column(db.String(20), default='pending')  # pending, completed, failed, refunded
    
    # Upsell tracking
    is_upsell = db.Column(db.Boolean, default=False)
    original_payment_id = db.Column(db.Integer, db.ForeignKey('payments.id'))
    
    # Timestamps
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    completed_at = db.Column(db.DateTime)
    failed_at = db.Column(db.DateTime)
    refunded_at = db.Column(db.DateTime)
    
    # Failure/refund details
    failure_reason = db.Column(db.Text)
    refund_reason = db.Column(db.Text)
    
    # Marketing attribution
    utm_source = db.Column(db.String(100))
    utm_medium = db.Column(db.String(100))
    utm_campaign = db.Column(db.String(100))
    referrer = db.Column(db.String(500))
    
    # Relationships
    user = db.relationship('User', backref='payments', foreign_keys=[user_id])
    upsells = db.relationship('Payment', backref=db.backref('original_payment', remote_side=[id]))
    
    def __init__(self, **kwargs):
        super(Payment, self).__init__(**kwargs)
        
        # Set product name based on product_id
        product_names = {
            'ai_velocity_accelerator': 'AI Velocity Accelerator',
            'done_for_you_impl': 'Done-For-You AI Implementation',
            'ai_mastery_program': 'AI Mastery Program'
        }
        
        if self.product_id and not self.product_name:
            self.product_name = product_names.get(self.product_id, self.product_id.replace('_', ' ').title())
    
    def __repr__(self):
        return f'<Payment {self.id}: {self.customer_email} - ${self.amount} - {self.status}>'
    
    @property
    def is_completed(self):
        """Check if payment is completed"""
        return self.status == 'completed'
    
    @property
    def is_refunded(self):
        """Check if payment is refunded"""
        return self.status == 'refunded'
    
    @property
    def total_order_value(self):
        """Calculate total order value including upsells"""
        if self.is_upsell:
            return self.amount + (self.original_payment.amount if self.original_payment else 0)
        
        upsell_total = sum(upsell.amount for upsell in self.upsells if upsell.is_completed)
        return self.amount + upsell_total
    
    @property
    def has_upsells(self):
        """Check if this payment has any completed upsells"""
        return any(upsell.is_completed for upsell in self.upsells)
    
    def to_dict(self):
        """Convert payment to dictionary for API responses"""
        return {
            'id': self.id,
            'stripe_payment_intent_id': self.stripe_payment_intent_id,
            'stripe_charge_id': self.stripe_charge_id,
            'product_id': self.product_id,
            'product_name': self.product_name,
            'amount': float(self.amount),
            'currency': self.currency,
            'payment_method': self.payment_method,
            'customer_email': self.customer_email,
            'industry': self.industry,
            'status': self.status,
            'is_upsell': self.is_upsell,
            'original_payment_id': self.original_payment_id,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'completed_at': self.completed_at.isoformat() if self.completed_at else None,
            'total_order_value': float(self.total_order_value),
            'has_upsells': self.has_upsells,
            'utm_source': self.utm_source,
            'utm_medium': self.utm_medium,
            'utm_campaign': self.utm_campaign
        }
    
    @classmethod
    def get_revenue_summary(cls, start_date=None, end_date=None):
        """Get revenue summary for a date range"""
        query = cls.query.filter(cls.status == 'completed')
        
        if start_date:
            query = query.filter(cls.completed_at >= start_date)
        if end_date:
            query = query.filter(cls.completed_at <= end_date)
        
        payments = query.all()
        
        return {
            'total_revenue': sum(float(p.amount) for p in payments),
            'total_transactions': len(payments),
            'average_order_value': sum(float(p.total_order_value) for p in payments) / len(payments) if payments else 0,
            'upsell_revenue': sum(float(p.amount) for p in payments if p.is_upsell),
            'main_product_revenue': sum(float(p.amount) for p in payments if not p.is_upsell),
            'upsell_rate': len([p for p in payments if p.has_upsells]) / len([p for p in payments if not p.is_upsell]) * 100 if payments else 0
        }
    
    @classmethod
    def get_industry_breakdown(cls, start_date=None, end_date=None):
        """Get revenue breakdown by industry"""
        query = cls.query.filter(cls.status == 'completed')
        
        if start_date:
            query = query.filter(cls.completed_at >= start_date)
        if end_date:
            query = query.filter(cls.completed_at <= end_date)
        
        payments = query.all()
        
        industry_data = {}
        for payment in payments:
            industry = payment.industry or 'unknown'
            if industry not in industry_data:
                industry_data[industry] = {
                    'transactions': 0,
                    'revenue': 0,
                    'customers': set()
                }
            
            industry_data[industry]['transactions'] += 1
            industry_data[industry]['revenue'] += float(payment.amount)
            industry_data[industry]['customers'].add(payment.customer_email)
        
        # Convert sets to counts
        for industry in industry_data:
            industry_data[industry]['unique_customers'] = len(industry_data[industry]['customers'])
            del industry_data[industry]['customers']
        
        return industry_data
    
    @classmethod
    def get_product_performance(cls, start_date=None, end_date=None):
        """Get performance metrics by product"""
        query = cls.query.filter(cls.status == 'completed')
        
        if start_date:
            query = query.filter(cls.completed_at >= start_date)
        if end_date:
            query = query.filter(cls.completed_at <= end_date)
        
        payments = query.all()
        
        product_data = {}
        for payment in payments:
            product = payment.product_id
            if product not in product_data:
                product_data[product] = {
                    'name': payment.product_name,
                    'transactions': 0,
                    'revenue': 0,
                    'is_upsell_count': 0
                }
            
            product_data[product]['transactions'] += 1
            product_data[product]['revenue'] += float(payment.amount)
            if payment.is_upsell:
                product_data[product]['is_upsell_count'] += 1
        
        return product_data


class PaymentPlan(db.Model):
    """Payment plan model for installment payments"""
    
    __tablename__ = 'payment_plans'
    
    id = db.Column(db.Integer, primary_key=True)
    payment_id = db.Column(db.Integer, db.ForeignKey('payments.id'), nullable=False)
    
    # Plan details
    total_amount = db.Column(Numeric(10, 2), nullable=False)
    installments = db.Column(db.Integer, nullable=False)
    installment_amount = db.Column(Numeric(10, 2), nullable=False)
    setup_fee = db.Column(Numeric(10, 2), default=0)
    
    # Status
    status = db.Column(db.String(20), default='active')  # active, completed, cancelled
    
    # Timestamps
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    next_payment_date = db.Column(db.DateTime)
    completed_at = db.Column(db.DateTime)
    
    # Relationship
    payment = db.relationship('Payment', backref='payment_plan')
    
    def __repr__(self):
        return f'<PaymentPlan {self.id}: {self.installments} x ${self.installment_amount}>'


class PaymentInstallment(db.Model):
    """Individual installment tracking"""
    
    __tablename__ = 'payment_installments'
    
    id = db.Column(db.Integer, primary_key=True)
    payment_plan_id = db.Column(db.Integer, db.ForeignKey('payment_plans.id'), nullable=False)
    
    # Installment details
    installment_number = db.Column(db.Integer, nullable=False)
    amount = db.Column(Numeric(10, 2), nullable=False)
    due_date = db.Column(db.DateTime, nullable=False)
    
    # Stripe details
    stripe_payment_intent_id = db.Column(db.String(255))
    stripe_charge_id = db.Column(db.String(255))
    
    # Status
    status = db.Column(db.String(20), default='pending')  # pending, completed, failed
    
    # Timestamps
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    paid_at = db.Column(db.DateTime)
    failed_at = db.Column(db.DateTime)
    
    # Failure details
    failure_reason = db.Column(db.Text)
    retry_count = db.Column(db.Integer, default=0)
    
    # Relationship
    payment_plan = db.relationship('PaymentPlan', backref='installments')
    
    def __repr__(self):
        return f'<PaymentInstallment {self.id}: #{self.installment_number} - ${self.amount} - {self.status}>'