from flask import Blueprint, request, jsonify
from ..models.user import User, db
from datetime import datetime
import json

freemium_bp = Blueprint('freemium', __name__)

@freemium_bp.route('/signup/free', methods=['POST'])
def signup_free():
    """Handle free tier signup"""
    try:
        data = request.get_json()
        
        # Validate required fields
        if not data.get('email') or not data.get('name'):
            return jsonify({'error': 'Email and name are required'}), 400
        
        # Check if user already exists
        existing_user = User.query.filter_by(email=data['email']).first()
        if existing_user:
            return jsonify({'error': 'User already exists'}), 409
        
        # Create new free user
        user = User(
            username=data['email'],  # Use email as username for now
            email=data['email'],
            first_name=data['name'],
            tier='free_starter_kit',
            business_name=data.get('business_name'),
            business_type=data.get('business_type'),
            business_size=data.get('business_size')
        )
        
        # Track signup event
        user.track_event('free_signup', {
            'source': data.get('source', 'website'),
            'campaign': data.get('campaign'),
            'magnet': data.get('magnet', 'free_starter_kit')
        })
        
        db.session.add(user)
        db.session.commit()
        
        return jsonify({
            'success': True,
            'user': user.to_dict(),
            'message': 'Free account created successfully'
        }), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': f'Signup failed: {str(e)}'}), 500

@freemium_bp.route('/progress/update', methods=['POST'])
def update_progress():
    """Update user progress"""
    try:
        data = request.get_json()
        user_id = data.get('user_id')
        
        if not user_id:
            return jsonify({'error': 'User ID required'}), 400
        
        user = User.query.get(user_id)
        if not user:
            return jsonify({'error': 'User not found'}), 404
        
        # Update module progress
        if 'module' in data and 'percentage' in data:
            user.update_module_progress(data['module'], data['percentage'])
            
            # Track progress event
            user.track_event('module_progress', {
                'module': data['module'],
                'percentage': data['percentage']
            })
            
            # Check for completion
            if data['percentage'] == 100:
                user.track_event('module_completed', {
                    'module': data['module']
                })
        
        db.session.commit()
        
        return jsonify({
            'success': True,
            'progress': user.get_progress()
        })
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': f'Progress update failed: {str(e)}'}), 500

@freemium_bp.route('/analytics/track', methods=['POST'])
def track_analytics():
    """Track user analytics events"""
    try:
        data = request.get_json()
        user_id = data.get('userId')
        event = data.get('event')
        properties = data.get('properties', {})
        
        if not user_id or not event:
            return jsonify({'error': 'User ID and event are required'}), 400
        
        user = User.query.get(user_id)
        if not user:
            return jsonify({'error': 'User not found'}), 404
        
        # Track the event
        user.track_event(event, properties)
        
        # Update last login if it's a session event
        if event in ['page_view', 'session_start']:
            user.last_login = datetime.utcnow()
        
        db.session.commit()
        
        return jsonify({'success': True})
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': f'Analytics tracking failed: {str(e)}'}), 500

@freemium_bp.route('/upgrade/trigger', methods=['POST'])
def trigger_upgrade():
    """Handle upgrade trigger events"""
    try:
        data = request.get_json()
        user_id = data.get('user_id')
        trigger = data.get('trigger')
        
        if not user_id or not trigger:
            return jsonify({'error': 'User ID and trigger are required'}), 400
        
        user = User.query.get(user_id)
        if not user:
            return jsonify({'error': 'User not found'}), 404
        
        # Mark trigger as shown
        user.mark_trigger_shown(trigger)
        
        # Track trigger event
        user.track_event('upgrade_trigger', {
            'trigger': trigger,
            'tier': user.tier
        })
        
        db.session.commit()
        
        # Return appropriate upgrade offer based on trigger
        offer = get_upgrade_offer(user, trigger)
        
        return jsonify({
            'success': True,
            'offer': offer,
            'user_progress': user.get_progress()
        })
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': f'Trigger failed: {str(e)}'}), 500

@freemium_bp.route('/user/<int:user_id>/dashboard', methods=['GET'])
def get_user_dashboard(user_id):
    """Get user dashboard data"""
    try:
        user = User.query.get(user_id)
        if not user:
            return jsonify({'error': 'User not found'}), 404
        
        # Calculate user stats
        progress = user.get_progress()
        analytics = user.get_analytics()
        
        dashboard_data = {
            'user': user.to_dict(include_sensitive=True),
            'stats': {
                'days_active': user.get_days_active(),
                'modules_completed': sum(1 for p in progress.values() if p == 100),
                'total_modules': 6,
                'overall_progress': sum(progress.values()) / len(progress) if progress else 0,
                'calculator_uses': len(analytics.get('calculator_used', [])),
                'community_posts': len(analytics.get('community_activity', [])),
                'email_opens': len(analytics.get('email_opened', []))
            },
            'next_steps': get_next_steps(user),
            'available_features': get_available_features(user.tier)
        }
        
        return jsonify(dashboard_data)
        
    except Exception as e:
        return jsonify({'error': f'Dashboard data failed: {str(e)}'}), 500

@freemium_bp.route('/calculator/use', methods=['POST'])
def use_calculator():
    """Track ROI calculator usage"""
    try:
        data = request.get_json()
        user_id = data.get('user_id')
        
        if not user_id:
            return jsonify({'error': 'User ID required'}), 400
        
        user = User.query.get(user_id)
        if not user:
            return jsonify({'error': 'User not found'}), 404
        
        # Track calculator usage
        user.track_event('calculator_used', {
            'type': data.get('calculator_type', 'roi'),
            'industry': data.get('industry'),
            'business_size': data.get('business_size'),
            'result': data.get('result')
        })
        
        db.session.commit()
        
        # Check if this triggers an upgrade prompt
        calculator_uses = len(user.get_analytics().get('calculator_used', []))
        trigger_upgrade = calculator_uses >= 3
        
        return jsonify({
            'success': True,
            'calculator_uses': calculator_uses,
            'trigger_upgrade': trigger_upgrade
        })
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': f'Calculator tracking failed: {str(e)}'}), 500

def get_upgrade_offer(user, trigger):
    """Generate appropriate upgrade offer based on user and trigger"""
    base_offers = {
        'module_1_completed': {
            'discount': 0.2,
            'headline': '🎉 Ready for the Full System?',
            'subheadline': 'You\\'ve mastered the basics. Unlock Modules 2-6 now!',
            'urgency': '20% off expires in 1 hour'
        },
        'calculator_used_3_times': {
            'discount': 0.15,
            'headline': '💰 You\\'re Seeing the Potential!',
            'subheadline': 'Get the complete implementation system.',
            'urgency': '15% off expires in 30 minutes'
        },
        'high_engagement': {
            'discount': 0.25,
            'headline': '🚀 You\\'re Our Most Engaged User!',
            'subheadline': 'Special 25% discount just for you.',
            'urgency': 'Exclusive offer expires in 2 hours'
        }
    }
    
    offer = base_offers.get(trigger, {
        'discount': 0.1,
        'headline': '⚡ Ready to Accelerate?',
        'subheadline': 'Upgrade to the complete system.',
        'urgency': '10% off limited time'
    })
    
    # Add user-specific data
    offer.update({
        'target_tier': 'ai_velocity_accelerator',
        'original_price': 297,
        'discounted_price': int(297 * (1 - offer['discount'])),
        'user_progress': user.get_progress(),
        'trigger': trigger
    })
    
    return offer

def get_next_steps(user):
    """Get recommended next steps for user"""
    progress = user.get_progress()
    
    if progress.get('module1', 0) < 100:
        return [\"Complete Module 1: AI Demystified\"]
    elif user.tier == 'free_starter_kit':
        return [\"Upgrade to unlock Modules 2-6\", \"Use ROI calculator\", \"Join community discussions\"]
    else:
        return [\"Continue with Module 2\", \"Implement first automation\", \"Track your results\"]

def get_available_features(tier):
    \"\"\"Get list of features available for tier\"\"\"
    features = {
        'free_starter_kit': [
            'Module 1: AI Demystified',
            'ROI Calculator',
            'Basic Templates (3)',
            'Community Access',
            'Email Support'
        ],
        'ai_velocity_accelerator': [
            'All 6 Modules',
            'Advanced ROI Tools',
            'Full Template Library',
            'Priority Support',
            'Implementation Guides',
            'Bonus Materials'
        ]
    }
    
    return features.get(tier, [])