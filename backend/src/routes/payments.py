# AI Velocity Payment Processing Routes
# Handle payments, upsells, and revenue tracking

from flask import Blueprint, request, jsonify, current_app
from datetime import datetime, timedelta
import stripe
import uuid
import os
from ..models.payment import Payment
from ..models.user import User
from ..services.email_service import EmailService
from ..utils.decorators import token_required
from ..database import db

# Initialize payment blueprint
payments_bp = Blueprint('payments', __name__, url_prefix='/api/payments')

# Initialize Stripe
stripe.api_key = os.getenv('STRIPE_SECRET_KEY')

@payments_bp.route('/create-payment-intent', methods=['POST'])
def create_payment_intent():
    """Create Stripe payment intent for AI Velocity products"""
    try:
        data = request.get_json()
        
        # Validate required fields
        required_fields = ['product_id', 'amount', 'currency', 'customer_email']
        for field in required_fields:
            if field not in data:
                return jsonify({'error': f'Missing required field: {field}'}), 400
        
        # Product validation
        valid_products = [
            'ai_velocity_accelerator',
            'done_for_you_impl', 
            'ai_mastery_program'
        ]
        
        if data['product_id'] not in valid_products:
            return jsonify({'error': 'Invalid product ID'}), 400
        
        # Create payment intent
        intent = stripe.PaymentIntent.create(
            amount=int(data['amount'] * 100),  # Convert to cents
            currency=data['currency'].lower(),
            customer_email=data['customer_email'],
            metadata={
                'product_id': data['product_id'],
                'customer_email': data['customer_email'],
                'industry': data.get('industry', 'business'),
                'payment_method_type': data.get('payment_method', 'one-time'),
                'source': 'ai_velocity_website'
            },
            description=f"AI Velocity: {data['product_id'].replace('_', ' ').title()}"
        )
        
        # Store payment record
        payment = Payment(
            stripe_payment_intent_id=intent.id,
            product_id=data['product_id'],
            amount=data['amount'],
            currency=data['currency'],
            customer_email=data['customer_email'],
            status='pending',
            industry=data.get('industry', 'business'),
            payment_method=data.get('payment_method', 'one-time')
        )
        
        db.session.add(payment)
        db.session.commit()
        
        return jsonify({
            'client_secret': intent.client_secret,
            'payment_id': payment.id
        })
        
    except stripe.error.StripeError as e:
        current_app.logger.error(f"Stripe error: {str(e)}")
        return jsonify({'error': 'Payment processing error'}), 500
    except Exception as e:
        current_app.logger.error(f"Payment intent creation error: {str(e)}")
        return jsonify({'error': 'Internal server error'}), 500

@payments_bp.route('/confirm-payment', methods=['POST'])
def confirm_payment():
    """Confirm successful payment and trigger post-purchase flow"""
    try:
        data = request.get_json()
        payment_intent_id = data.get('payment_intent_id')
        
        if not payment_intent_id:
            return jsonify({'error': 'Missing payment intent ID'}), 400
        
        # Retrieve payment intent from Stripe
        intent = stripe.PaymentIntent.retrieve(payment_intent_id)
        
        if intent.status != 'succeeded':
            return jsonify({'error': 'Payment not successful'}), 400
        
        # Update payment record
        payment = Payment.query.filter_by(
            stripe_payment_intent_id=payment_intent_id
        ).first()
        
        if not payment:
            return jsonify({'error': 'Payment record not found'}), 404
        
        payment.status = 'completed'
        payment.completed_at = datetime.utcnow()
        payment.stripe_charge_id = intent.latest_charge
        
        # Create or update user
        user = User.query.filter_by(email=payment.customer_email).first()
        if not user:
            user = User(
                email=payment.customer_email,
                first_name=intent.metadata.get('customer_name', '').split(' ')[0],
                last_name=' '.join(intent.metadata.get('customer_name', '').split(' ')[1:]),
                industry=payment.industry,
                created_at=datetime.utcnow()
            )
            db.session.add(user)
        
        payment.user_id = user.id
        db.session.commit()
        
        # Send welcome email with course access
        try:
            email_service = EmailService()
            email_service.send_welcome_email(
                user.email,
                user.first_name or 'AI Velocity Customer',
                payment.product_id,
                payment.amount
            )
        except Exception as e:
            current_app.logger.error(f"Welcome email failed: {str(e)}")
        
        # Return success with upsell opportunities
        upsell_offers = []
        if payment.product_id == 'ai_velocity_accelerator':
            upsell_offers = [
                {
                    'product_id': 'done_for_you_impl',
                    'name': 'Done-For-You AI Implementation',
                    'price': 997,
                    'discount': 0.5,  # 50% off
                    'expires_at': (datetime.utcnow() + timedelta(minutes=10)).isoformat()
                }
            ]
        
        return jsonify({
            'success': True,
            'payment_id': payment.id,
            'transaction_id': payment.stripe_charge_id,
            'customer_id': user.id,
            'upsell_offers': upsell_offers,
            'access_granted': True
        })
        
    except stripe.error.StripeError as e:
        current_app.logger.error(f"Stripe error during confirmation: {str(e)}")
        return jsonify({'error': 'Payment confirmation failed'}), 500
    except Exception as e:
        current_app.logger.error(f"Payment confirmation error: {str(e)}")
        return jsonify({'error': 'Internal server error'}), 500

@payments_bp.route('/process-upsell', methods=['POST'])
@token_required
def process_upsell(current_user):
    """Process upsell purchases"""
    try:
        data = request.get_json()
        
        required_fields = ['product_id', 'original_payment_id']
        for field in required_fields:
            if field not in data:
                return jsonify({'error': f'Missing required field: {field}'}), 400
        
        # Get original payment
        original_payment = Payment.query.get(data['original_payment_id'])
        if not original_payment or original_payment.user_id != current_user.id:
            return jsonify({'error': 'Original payment not found'}), 404
        
        # Validate upsell eligibility
        if original_payment.status != 'completed':
            return jsonify({'error': 'Original payment not completed'}), 400
        
        # Check if already purchased this upsell
        existing_upsell = Payment.query.filter_by(
            user_id=current_user.id,
            product_id=data['product_id'],
            status='completed'
        ).first()
        
        if existing_upsell:
            return jsonify({'error': 'Product already purchased'}), 400
        
        # Calculate upsell price (with discount)
        upsell_prices = {
            'done_for_you_impl': 997,
            'ai_mastery_program': 497
        }
        
        base_price = upsell_prices.get(data['product_id'])
        if not base_price:
            return jsonify({'error': 'Invalid upsell product'}), 400
        
        # Apply discount based on timing
        discount = 0.5 if data['product_id'] == 'done_for_you_impl' else 0.3
        final_price = int(base_price * (1 - discount))
        
        # Create Stripe payment intent for upsell
        intent = stripe.PaymentIntent.create(
            amount=final_price * 100,  # Convert to cents
            currency='usd',
            customer=original_payment.stripe_customer_id,
            metadata={
                'product_id': data['product_id'],
                'is_upsell': 'true',
                'original_payment_id': str(original_payment.id),
                'discount_applied': str(discount)
            },
            description=f"AI Velocity Upsell: {data['product_id'].replace('_', ' ').title()}"
        )
        
        # Store upsell payment record
        upsell_payment = Payment(
            stripe_payment_intent_id=intent.id,
            product_id=data['product_id'],
            amount=final_price,
            currency='usd',
            customer_email=current_user.email,
            user_id=current_user.id,
            status='pending',
            is_upsell=True,
            original_payment_id=original_payment.id
        )
        
        db.session.add(upsell_payment)
        db.session.commit()
        
        return jsonify({
            'client_secret': intent.client_secret,
            'payment_id': upsell_payment.id,
            'discounted_price': final_price,
            'savings': base_price - final_price
        })
        
    except Exception as e:
        current_app.logger.error(f"Upsell processing error: {str(e)}")
        return jsonify({'error': 'Upsell processing failed'}), 500

@payments_bp.route('/revenue-analytics', methods=['GET'])
@token_required
def get_revenue_analytics(current_user):
    """Get revenue analytics (admin only)"""
    if not current_user.is_admin:
        return jsonify({'error': 'Admin access required'}), 403
    
    try:
        # Get date range from query params
        days = request.args.get('days', 30, type=int)
        start_date = datetime.utcnow() - timedelta(days=days)
        
        # Total revenue
        total_revenue = db.session.query(db.func.sum(Payment.amount)).filter(
            Payment.status == 'completed',
            Payment.completed_at >= start_date
        ).scalar() or 0
        
        # Total transactions
        total_transactions = Payment.query.filter(
            Payment.status == 'completed',
            Payment.completed_at >= start_date
        ).count()
        
        # Conversion rate (assuming we track visitors)
        # In production, integrate with Google Analytics API
        estimated_visitors = total_transactions * 30  # Rough estimate
        conversion_rate = (total_transactions / estimated_visitors * 100) if estimated_visitors > 0 else 0
        
        # Average order value
        avg_order_value = total_revenue / total_transactions if total_transactions > 0 else 0
        
        # Upsell rate
        upsell_count = Payment.query.filter(
            Payment.status == 'completed',
            Payment.is_upsell == True,
            Payment.completed_at >= start_date
        ).count()
        
        main_purchase_count = Payment.query.filter(
            Payment.status == 'completed',
            Payment.is_upsell == False,
            Payment.completed_at >= start_date
        ).count()
        
        upsell_rate = (upsell_count / main_purchase_count * 100) if main_purchase_count > 0 else 0
        
        # Top performing products
        product_performance = db.session.query(
            Payment.product_id,
            db.func.count(Payment.id).label('count'),
            db.func.sum(Payment.amount).label('revenue')
        ).filter(
            Payment.status == 'completed',
            Payment.completed_at >= start_date
        ).group_by(Payment.product_id).all()
        
        # Industry breakdown
        industry_breakdown = db.session.query(
            Payment.industry,
            db.func.count(Payment.id).label('count'),
            db.func.sum(Payment.amount).label('revenue')
        ).filter(
            Payment.status == 'completed',
            Payment.completed_at >= start_date
        ).group_by(Payment.industry).all()
        
        return jsonify({
            'period_days': days,
            'total_revenue': float(total_revenue),
            'total_transactions': total_transactions,
            'conversion_rate': round(conversion_rate, 2),
            'average_order_value': round(avg_order_value, 2),
            'upsell_rate': round(upsell_rate, 2),
            'product_performance': [
                {
                    'product_id': p.product_id,
                    'transactions': p.count,
                    'revenue': float(p.revenue)
                } for p in product_performance
            ],
            'industry_breakdown': [
                {
                    'industry': i.industry,
                    'transactions': i.count,
                    'revenue': float(i.revenue)
                } for i in industry_breakdown
            ]
        })
        
    except Exception as e:
        current_app.logger.error(f"Analytics error: {str(e)}")
        return jsonify({'error': 'Analytics retrieval failed'}), 500

@payments_bp.route('/webhook', methods=['POST'])
def stripe_webhook():
    """Handle Stripe webhook events"""
    payload = request.get_data(as_text=True)
    sig_header = request.headers.get('Stripe-Signature')
    
    try:
        event = stripe.Webhook.construct_event(
            payload, sig_header, os.getenv('STRIPE_WEBHOOK_SECRET')
        )
    except ValueError:
        return jsonify({'error': 'Invalid payload'}), 400
    except stripe.error.SignatureVerificationError:
        return jsonify({'error': 'Invalid signature'}), 400
    
    # Handle the event
    if event['type'] == 'payment_intent.succeeded':
        payment_intent = event['data']['object']
        
        # Update payment status
        payment = Payment.query.filter_by(
            stripe_payment_intent_id=payment_intent['id']
        ).first()
        
        if payment:
            payment.status = 'completed'
            payment.completed_at = datetime.utcnow()
            db.session.commit()
            
            current_app.logger.info(f"Payment {payment.id} completed via webhook")
    
    elif event['type'] == 'payment_intent.payment_failed':
        payment_intent = event['data']['object']
        
        # Update payment status
        payment = Payment.query.filter_by(
            stripe_payment_intent_id=payment_intent['id']
        ).first()
        
        if payment:
            payment.status = 'failed'
            payment.failed_at = datetime.utcnow()
            payment.failure_reason = payment_intent.get('last_payment_error', {}).get('message', 'Unknown error')
            db.session.commit()
            
            current_app.logger.warning(f"Payment {payment.id} failed via webhook")
    
    return jsonify({'status': 'success'})

@payments_bp.route('/refund', methods=['POST'])
@token_required
def process_refund(current_user):
    """Process payment refund"""
    if not current_user.is_admin:
        return jsonify({'error': 'Admin access required'}), 403
    
    try:
        data = request.get_json()
        payment_id = data.get('payment_id')
        reason = data.get('reason', 'requested_by_customer')
        
        payment = Payment.query.get(payment_id)
        if not payment:
            return jsonify({'error': 'Payment not found'}), 404
        
        if payment.status != 'completed':
            return jsonify({'error': 'Payment not completed'}), 400
        
        # Process refund with Stripe
        refund = stripe.Refund.create(
            charge=payment.stripe_charge_id,
            reason=reason,
            metadata={
                'payment_id': str(payment.id),
                'processed_by': current_user.email
            }
        )
        
        # Update payment record
        payment.status = 'refunded'
        payment.refunded_at = datetime.utcnow()
        payment.stripe_refund_id = refund.id
        payment.refund_reason = reason
        
        db.session.commit()
        
        return jsonify({
            'success': True,
            'refund_id': refund.id,
            'amount_refunded': refund.amount / 100  # Convert from cents
        })
        
    except stripe.error.StripeError as e:
        current_app.logger.error(f"Stripe refund error: {str(e)}")
        return jsonify({'error': 'Refund processing failed'}), 500
    except Exception as e:
        current_app.logger.error(f"Refund error: {str(e)}")
        return jsonify({'error': 'Internal server error'}), 500