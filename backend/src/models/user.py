from flask_sqlalchemy import SQLAlchemy
from datetime import datetime
import json

db = SQLAlchemy()

class User(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(80), unique=True, nullable=False)
    email = db.Column(db.String(120), unique=True, nullable=False)
    first_name = db.Column(db.String(50), nullable=True)
    last_name = db.Column(db.String(50), nullable=True)
    
    # Freemium tier support
    tier = db.Column(db.String(50), default='free_starter_kit', nullable=False)
    
    # Timestamps
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    last_login = db.Column(db.DateTime, nullable=True)
    
    # Progress tracking (stored as JSON)
    progress = db.Column(db.Text, default='{}')  # JSON string
    analytics = db.Column(db.Text, default='{}')  # JSON string
    triggered = db.Column(db.Text, default='{}')  # JSON string
    
    # Subscription info
    subscription_status = db.Column(db.String(20), default='free')
    subscription_start = db.Column(db.DateTime, nullable=True)
    subscription_end = db.Column(db.DateTime, nullable=True)
    
    # Business info
    business_name = db.Column(db.String(100), nullable=True)
    business_type = db.Column(db.String(50), nullable=True)
    business_size = db.Column(db.String(20), nullable=True)
    
    def __repr__(self):
        return f'<User {self.username}>'
    
    def get_progress(self):
        """Get user progress as dict"""
        try:
            return json.loads(self.progress) if self.progress else {}
        except:
            return {}
    
    def set_progress(self, progress_dict):
        """Set user progress from dict"""
        self.progress = json.dumps(progress_dict)
    
    def get_analytics(self):
        """Get user analytics as dict"""
        try:
            return json.loads(self.analytics) if self.analytics else {}
        except:
            return {}
    
    def set_analytics(self, analytics_dict):
        """Set user analytics from dict"""
        self.analytics = json.dumps(analytics_dict)
    
    def get_triggered(self):
        """Get triggered events as dict"""
        try:
            return json.loads(self.triggered) if self.triggered else {}
        except:
            return {}
    
    def set_triggered(self, triggered_dict):
        """Set triggered events from dict"""
        self.triggered = json.dumps(triggered_dict)
    
    def update_module_progress(self, module, percentage):
        """Update progress for a specific module"""
        progress = self.get_progress()
        progress[module] = percentage
        self.set_progress(progress)
    
    def track_event(self, event_name, data=None):
        """Track an analytics event"""
        analytics = self.get_analytics()
        if event_name not in analytics:
            analytics[event_name] = []
        
        event_data = {
            'timestamp': datetime.utcnow().isoformat(),
            'data': data or {}
        }
        analytics[event_name].append(event_data)
        
        # Keep only last 100 events per type
        analytics[event_name] = analytics[event_name][-100:]
        self.set_analytics(analytics)
    
    def mark_trigger_shown(self, trigger_name):
        """Mark a conversion trigger as shown"""
        triggered = self.get_triggered()
        triggered[trigger_name] = {
            'shown_at': datetime.utcnow().isoformat(),
            'count': triggered.get(trigger_name, {}).get('count', 0) + 1
        }
        self.set_triggered(triggered)
    
    def has_access_to(self, feature):
        """Check if user has access to a feature based on tier"""
        tier_permissions = {
            'free_starter_kit': ['module1', 'roi_calculator', 'community_basic', 'templates_basic'],
            'ai_velocity_accelerator': ['module1', 'module2', 'module3', 'module4', 'module5', 'module6', 
                                      'roi_calculator', 'community_full', 'templates_full', 'support_email'],
            'ai_mastery_program': ['all_modules', 'advanced_features', 'priority_support'],
            'done_for_you_impl': ['all_modules', 'done_for_you', 'implementation_specialist', 'priority_support']
        }
        
        user_permissions = tier_permissions.get(self.tier, [])
        return feature in user_permissions or 'all_modules' in user_permissions
    
    def get_days_active(self):
        """Calculate days since user creation"""
        if self.created_at:
            return (datetime.utcnow() - self.created_at).days
        return 0
    
    def to_dict(self, include_sensitive=False):
        """Convert user to dictionary"""
        data = {
            'id': self.id,
            'username': self.username,
            'email': self.email,
            'first_name': self.first_name,
            'last_name': self.last_name,
            'tier': self.tier,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'last_login': self.last_login.isoformat() if self.last_login else None,
            'subscription_status': self.subscription_status,
            'business_name': self.business_name,
            'business_type': self.business_type,
            'business_size': self.business_size,
            'days_active': self.get_days_active()
        }
        
        if include_sensitive:
            data.update({
                'progress': self.get_progress(),
                'analytics': self.get_analytics(),
                'triggered': self.get_triggered()
            })
        
        return data
