from flask import Blueprint, request, jsonify, current_app
import json
import hashlib
import hmac
import requests
import uuid
import os
import logging
from datetime import datetime, timedelta
from cryptography.hazmat.primitives.ciphers import Cipher, algorithms, modes
from cryptography.hazmat.backends import default_backend
import base64

payment_bp = Blueprint('payment', __name__)
logger = logging.getLogger(__name__)

# Payment Gateway Configurations
PAYMENT_CONFIG = {
    'flutterwave': {
        'public_key': os.getenv('FLUTTERWAVE_PUBLIC_KEY', 'FLWPUBK_TEST-SANDBOXDEMOKEY-X'),
        'secret_key': os.getenv('FLUTTERWAVE_SECRET_KEY', 'FLWSECK_TEST-SANDBOXDEMOKEY-X'),
        'encryption_key': os.getenv('FLUTTERWAVE_ENCRYPTION_KEY', 'FLWSECK_TESTENCKEY-X'),
        'base_url': 'https://api.flutterwave.com/v3'
    },
    'nowpayments': {
        'api_key': os.getenv('NOWPAYMENTS_API_KEY', 'YOUR_API_KEY'),
        'sandbox_api_key': os.getenv('NOWPAYMENTS_SANDBOX_API_KEY', 'SANDBOX_API_KEY'),
        'base_url': 'https://api.nowpayments.io/v1',
        'sandbox_url': 'https://api-sandbox.nowpayments.io/v1',
        'ipn_secret': os.getenv('NOWPAYMENTS_IPN_SECRET', 'your_ipn_secret')
    },
    'paddle': {
        'vendor_id': os.getenv('PADDLE_VENDOR_ID', 'YOUR_VENDOR_ID'),
        'vendor_auth_code': os.getenv('PADDLE_VENDOR_AUTH_CODE', 'YOUR_AUTH_CODE'),
        'public_key': os.getenv('PADDLE_PUBLIC_KEY', 'YOUR_PUBLIC_KEY'),
        'base_url': 'https://vendors.paddle.com/api/2.0',
        'sandbox_url': 'https://sandbox-vendors.paddle.com/api/2.0'
    }
}

# Product Configuration
PRODUCTS = {
    'ai_velocity_accelerator': {
        'name': 'AI Velocity Accelerator',
        'price': 297.00,
        'currency': 'USD',
        'description': 'Complete AI automation system for SMEs'
    },
    'ai_velocity_pro': {
        'name': 'AI Velocity Pro',
        'price': 597.00,
        'currency': 'USD',
        'description': 'Advanced AI implementation with 1-on-1 support'
    },
    'ai_velocity_enterprise': {
        'name': 'AI Velocity Enterprise',
        'price': 1297.00,
        'currency': 'USD',
        'description': 'Complete enterprise AI transformation'
    }
}

def is_sandbox():
    """Check if we're in sandbox/development mode"""
    return os.getenv('ENVIRONMENT', 'development') != 'production'

def generate_tx_ref():
    """Generate unique transaction reference"""
    return f"ai_course_{uuid.uuid4().hex[:12]}_{int(datetime.now().timestamp())}"

def log_payment_event(event_type, data):
    """Log payment events for monitoring and debugging"""
    logger.info(f"Payment Event: {event_type}", extra={
        'event_type': event_type,
        'data': data,
        'timestamp': datetime.now().isoformat()
    })

@payment_bp.route('/config', methods=['GET'])
def get_payment_config():
    """Get payment gateway configuration for frontend"""
    try:
        return jsonify({
            'success': True,
            'gateways': {
                'flutterwave': {
                    'public_key': PAYMENT_CONFIG['flutterwave']['public_key'],
                    'available': True,
                    'currencies': ['USD', 'EUR', 'GBP', 'NGN', 'KES', 'GHS', 'ZAR'],
                    'payment_methods': ['card', 'bank_transfer', 'ussd', 'qr', 'mobile_money']
                },
                'nowpayments': {
                    'available': True,
                    'currencies': ['BTC', 'ETH', 'LTC', 'XRP', 'BCH', 'USDT', 'USDC'],
                    'payment_methods': ['crypto']
                },
                'paddle': {
                    'vendor_id': PAYMENT_CONFIG['paddle']['vendor_id'],
                    'available': True,
                    'currencies': ['USD', 'EUR', 'GBP'],
                    'payment_methods': ['card', 'paypal', 'wire_transfer']
                }
            },
            'products': PRODUCTS,
            'sandbox': is_sandbox()
        }), 200
    except Exception as e:
        logger.error(f"Error getting payment config: {e}")
        return jsonify({
            'success': False,
            'error': 'Failed to load payment configuration'
        }), 500

# FLUTTERWAVE IMPLEMENTATION
@payment_bp.route('/flutterwave/initialize', methods=['POST'])
def initialize_flutterwave():
    """Initialize Flutterwave payment"""
    try:
        data = request.get_json()
        
        # Validate required fields
        required_fields = ['email', 'amount', 'currency', 'product_id']
        for field in required_fields:
            if not data.get(field):
                return jsonify({
                    'success': False,
                    'error': f'{field} is required'
                }), 400
        
        # Validate product
        product_id = data.get('product_id')
        if product_id not in PRODUCTS:
            return jsonify({
                'success': False,
                'error': 'Invalid product'
            }), 400
        
        product = PRODUCTS[product_id]
        tx_ref = generate_tx_ref()
        
        # Prepare payment payload
        payload = {
            "tx_ref": tx_ref,
            "amount": str(data['amount']),
            "currency": data['currency'],
            "redirect_url": data.get('redirect_url', 'https://yourdomain.com/payment/success'),
            "payment_options": "card,mobilemoney,ussd,qr,account,banktransfer",
            "customer": {
                "email": data['email'],
                "phonenumber": data.get('phone', ''),
                "name": data.get('name', data['email'].split('@')[0])
            },
            "customizations": {
                "title": product['name'],
                "description": product['description'],
                "logo": "https://yourdomain.com/logo.png"
            },
            "meta": {
                "product_id": product_id,
                "user_id": data.get('user_id', ''),
                "source": "ai_course_platform"
            }
        }
        
        # Make API call to Flutterwave
        headers = {
            'Authorization': f'Bearer {PAYMENT_CONFIG["flutterwave"]["secret_key"]}',
            'Content-Type': 'application/json'
        }
        
        response = requests.post(
            f'{PAYMENT_CONFIG["flutterwave"]["base_url"]}/payments',
            json=payload,
            headers=headers,
            timeout=30
        )
        
        if response.status_code == 200:
            result = response.json()
            
            log_payment_event('flutterwave_init_success', {
                'tx_ref': tx_ref,
                'amount': data['amount'],
                'currency': data['currency']
            })
            
            return jsonify({
                'success': True,
                'gateway': 'flutterwave',
                'data': {
                    'link': result['data']['link'],
                    'tx_ref': tx_ref,
                    'amount': data['amount'],
                    'currency': data['currency']
                }
            }), 200
        else:
            error_msg = response.json().get('message', 'Payment initialization failed')
            log_payment_event('flutterwave_init_error', {
                'error': error_msg,
                'status_code': response.status_code
            })
            
            return jsonify({
                'success': False,
                'error': error_msg
            }), 400
            
    except requests.RequestException as e:
        logger.error(f"Flutterwave API error: {e}")
        return jsonify({
            'success': False,
            'error': 'Payment service temporarily unavailable'
        }), 503
    except Exception as e:
        logger.error(f"Flutterwave initialization error: {e}")
        return jsonify({
            'success': False,
            'error': 'Payment initialization failed'
        }), 500

@payment_bp.route('/flutterwave/verify/<tx_ref>', methods=['GET'])
def verify_flutterwave_payment(tx_ref):
    """Verify Flutterwave payment"""
    try:
        headers = {
            'Authorization': f'Bearer {PAYMENT_CONFIG["flutterwave"]["secret_key"]}',
            'Content-Type': 'application/json'
        }
        
        response = requests.get(
            f'{PAYMENT_CONFIG["flutterwave"]["base_url"]}/transactions/{tx_ref}/verify',
            headers=headers,
            timeout=30
        )
        
        if response.status_code == 200:
            result = response.json()
            
            if result['status'] == 'success' and result['data']['status'] == 'successful':
                log_payment_event('flutterwave_verify_success', {
                    'tx_ref': tx_ref,
                    'amount': result['data']['amount'],
                    'currency': result['data']['currency']
                })
                
                return jsonify({
                    'success': True,
                    'verified': True,
                    'data': {
                        'tx_ref': tx_ref,
                        'amount': result['data']['amount'],
                        'currency': result['data']['currency'],
                        'status': result['data']['status'],
                        'transaction_id': result['data']['id'],
                        'customer': result['data']['customer']
                    }
                }), 200
            else:
                return jsonify({
                    'success': False,
                    'verified': False,
                    'error': 'Payment not successful'
                }), 400
        else:
            return jsonify({
                'success': False,
                'verified': False,
                'error': 'Verification failed'
            }), 400
            
    except Exception as e:
        logger.error(f"Flutterwave verification error: {e}")
        return jsonify({
            'success': False,
            'error': 'Payment verification failed'
        }), 500

# NOWPAYMENTS IMPLEMENTATION
@payment_bp.route('/nowpayments/initialize', methods=['POST'])
def initialize_nowpayments():
    """Initialize NowPayments crypto payment"""
    try:
        data = request.get_json()
        
        # Validate required fields
        required_fields = ['price_amount', 'price_currency', 'pay_currency', 'product_id']
        for field in required_fields:
            if not data.get(field):
                return jsonify({
                    'success': False,
                    'error': f'{field} is required'
                }), 400
        
        # Validate product
        product_id = data.get('product_id')
        if product_id not in PRODUCTS:
            return jsonify({
                'success': False,
                'error': 'Invalid product'
            }), 400
        
        product = PRODUCTS[product_id]
        order_id = generate_tx_ref()
        
        # Prepare payment payload
        payload = {
            "price_amount": float(data['price_amount']),
            "price_currency": data['price_currency'],
            "pay_currency": data['pay_currency'],
            "order_id": order_id,
            "order_description": product['description'],
            "ipn_callback_url": data.get('callback_url', 'https://yourdomain.com/webhook/nowpayments'),
            "success_url": data.get('success_url', 'https://yourdomain.com/payment/success'),
            "cancel_url": data.get('cancel_url', 'https://yourdomain.com/payment/cancel')
        }
        
        # API configuration
        base_url = PAYMENT_CONFIG['nowpayments']['sandbox_url'] if is_sandbox() else PAYMENT_CONFIG['nowpayments']['base_url']
        api_key = PAYMENT_CONFIG['nowpayments']['sandbox_api_key'] if is_sandbox() else PAYMENT_CONFIG['nowpayments']['api_key']
        
        headers = {
            'x-api-key': api_key,
            'Content-Type': 'application/json'
        }
        
        # Create payment
        response = requests.post(
            f'{base_url}/payment',
            json=payload,
            headers=headers,
            timeout=30
        )
        
        if response.status_code == 201:
            result = response.json()
            
            log_payment_event('nowpayments_init_success', {
                'order_id': order_id,
                'amount': data['price_amount'],
                'currency': data['pay_currency']
            })
            
            return jsonify({
                'success': True,
                'gateway': 'nowpayments',
                'data': {
                    'payment_id': result['payment_id'],
                    'payment_status': result['payment_status'],
                    'pay_address': result['pay_address'],
                    'price_amount': result['price_amount'],
                    'pay_amount': result['pay_amount'],
                    'pay_currency': result['pay_currency'],
                    'order_id': order_id,
                    'payment_url': result.get('invoice_url', '')
                }
            }), 200
        else:
            error_data = response.json() if response.content else {}
            error_msg = error_data.get('message', 'Payment initialization failed')
            
            log_payment_event('nowpayments_init_error', {
                'error': error_msg,
                'status_code': response.status_code
            })
            
            return jsonify({
                'success': False,
                'error': error_msg
            }), 400
            
    except requests.RequestException as e:
        logger.error(f"NowPayments API error: {e}")
        return jsonify({
            'success': False,
            'error': 'Crypto payment service temporarily unavailable'
        }), 503
    except Exception as e:
        logger.error(f"NowPayments initialization error: {e}")
        return jsonify({
            'success': False,
            'error': 'Payment initialization failed'
        }), 500

@payment_bp.route('/nowpayments/status/<payment_id>', methods=['GET'])
def get_nowpayments_status(payment_id):
    """Get NowPayments payment status"""
    try:
        base_url = PAYMENT_CONFIG['nowpayments']['sandbox_url'] if is_sandbox() else PAYMENT_CONFIG['nowpayments']['base_url']
        api_key = PAYMENT_CONFIG['nowpayments']['sandbox_api_key'] if is_sandbox() else PAYMENT_CONFIG['nowpayments']['api_key']
        
        headers = {
            'x-api-key': api_key,
            'Content-Type': 'application/json'
        }
        
        response = requests.get(
            f'{base_url}/payment/{payment_id}',
            headers=headers,
            timeout=30
        )
        
        if response.status_code == 200:
            result = response.json()
            
            return jsonify({
                'success': True,
                'data': {
                    'payment_id': result['payment_id'],
                    'payment_status': result['payment_status'],
                    'pay_address': result['pay_address'],
                    'price_amount': result['price_amount'],
                    'pay_amount': result['pay_amount'],
                    'actually_paid': result.get('actually_paid', 0),
                    'pay_currency': result['pay_currency'],
                    'order_id': result['order_id'],
                    'created_at': result['created_at'],
                    'updated_at': result['updated_at']
                }
            }), 200
        else:
            return jsonify({
                'success': False,
                'error': 'Payment status not found'
            }), 404
            
    except Exception as e:
        logger.error(f"NowPayments status error: {e}")
        return jsonify({
            'success': False,
            'error': 'Failed to get payment status'
        }), 500

# PADDLE IMPLEMENTATION
@payment_bp.route('/paddle/initialize', methods=['POST'])
def initialize_paddle():
    """Initialize Paddle payment"""
    try:
        data = request.get_json()
        
        # Validate required fields
        required_fields = ['product_id', 'customer_email']
        for field in required_fields:
            if not data.get(field):
                return jsonify({
                    'success': False,
                    'error': f'{field} is required'
                }), 400
        
        # Validate product
        product_id = data.get('product_id')
        if product_id not in PRODUCTS:
            return jsonify({
                'success': False,
                'error': 'Invalid product'
            }), 400
        
        product = PRODUCTS[product_id]
        order_id = generate_tx_ref()
        
        # Prepare payment payload for Paddle Pay Link
        payload = {
            'vendor_id': PAYMENT_CONFIG['paddle']['vendor_id'],
            'vendor_auth_code': PAYMENT_CONFIG['paddle']['vendor_auth_code'],
            'title': product['name'],
            'webhook_url': data.get('webhook_url', 'https://yourdomain.com/webhook/paddle'),
            'prices': [f"{product['currency']}:{product['price']}"],
            'return_url': data.get('return_url', 'https://yourdomain.com/payment/success'),
            'discountable': 0,
            'customer_email': data['customer_email'],
            'customer_country': data.get('customer_country', 'US'),
            'custom_message': f'Order ID: {order_id}',
            'passthrough': json.dumps({
                'order_id': order_id,
                'product_id': product_id,
                'user_id': data.get('user_id', ''),
                'source': 'ai_course_platform'
            })
        }
        
        # API configuration
        base_url = PAYMENT_CONFIG['paddle']['sandbox_url'] if is_sandbox() else PAYMENT_CONFIG['paddle']['base_url']
        
        # Create pay link
        response = requests.post(
            f'{base_url}/product/generate_pay_link',
            data=payload,
            timeout=30
        )
        
        if response.status_code == 200:
            result = response.json()
            
            if result.get('success'):
                log_payment_event('paddle_init_success', {
                    'order_id': order_id,
                    'amount': product['price'],
                    'currency': product['currency']
                })
                
                return jsonify({
                    'success': True,
                    'gateway': 'paddle',
                    'data': {
                        'pay_link': result['response']['url'],
                        'order_id': order_id,
                        'amount': product['price'],
                        'currency': product['currency'],
                        'product_name': product['name']
                    }
                }), 200
            else:
                error_msg = result.get('error', {}).get('message', 'Payment initialization failed')
                return jsonify({
                    'success': False,
                    'error': error_msg
                }), 400
        else:
            return jsonify({
                'success': False,
                'error': 'Payment service temporarily unavailable'
            }), 503
            
    except requests.RequestException as e:
        logger.error(f"Paddle API error: {e}")
        return jsonify({
            'success': False,
            'error': 'Payment service temporarily unavailable'
        }), 503
    except Exception as e:
        logger.error(f"Paddle initialization error: {e}")
        return jsonify({
            'success': False,
            'error': 'Payment initialization failed'
        }), 500

# WEBHOOK HANDLERS
@payment_bp.route('/webhook/flutterwave', methods=['POST'])
def flutterwave_webhook():
    """Handle Flutterwave webhooks"""
    try:
        # Verify webhook signature
        signature = request.headers.get('verif-hash')
        secret_hash = os.getenv('FLUTTERWAVE_WEBHOOK_SECRET', 'your-secret-hash')
        
        if signature != secret_hash:
            return jsonify({'error': 'Invalid signature'}), 401
        
        payload = request.get_json()
        
        if payload.get('event') == 'charge.completed':
            data = payload.get('data', {})
            
            if data.get('status') == 'successful':
                # Process successful payment
                success = process_successful_payment({
                    'gateway': 'flutterwave',
                    'transaction_id': data.get('id'),
                    'tx_ref': data.get('tx_ref'),
                    'amount': data.get('amount'),
                    'currency': data.get('currency'),
                    'customer_email': data.get('customer', {}).get('email'),
                    'status': 'completed'
                })
                
                if success:
                    return jsonify({'status': 'success'}), 200
                else:
                    return jsonify({'error': 'Processing failed'}), 500
        
        return jsonify({'status': 'received'}), 200
        
    except Exception as e:
        logger.error(f"Flutterwave webhook error: {e}")
        return jsonify({'error': 'Webhook processing failed'}), 500

@payment_bp.route('/webhook/nowpayments', methods=['POST'])
def nowpayments_webhook():
    """Handle NowPayments IPN webhooks"""
    try:
        # Verify IPN signature
        signature = request.headers.get('x-nowpayments-sig')
        payload = request.get_data()
        
        expected_signature = hmac.new(
            PAYMENT_CONFIG['nowpayments']['ipn_secret'].encode(),
            payload,
            hashlib.sha512
        ).hexdigest()
        
        if signature != expected_signature:
            return jsonify({'error': 'Invalid signature'}), 401
        
        data = request.get_json()
        
        if data.get('payment_status') in ['finished', 'partially_paid']:
            # Process successful payment
            success = process_successful_payment({
                'gateway': 'nowpayments',
                'transaction_id': data.get('payment_id'),
                'order_id': data.get('order_id'),
                'amount': data.get('price_amount'),
                'currency': data.get('price_currency'),
                'pay_amount': data.get('pay_amount'),
                'pay_currency': data.get('pay_currency'),
                'status': 'completed'
            })
            
            if success:
                return jsonify({'status': 'success'}), 200
            else:
                return jsonify({'error': 'Processing failed'}), 500
        
        return jsonify({'status': 'received'}), 200
        
    except Exception as e:
        logger.error(f"NowPayments webhook error: {e}")
        return jsonify({'error': 'Webhook processing failed'}), 500

@payment_bp.route('/webhook/paddle', methods=['POST'])
def paddle_webhook():
    """Handle Paddle webhooks"""
    try:
        # Verify Paddle signature
        signature = request.headers.get('Paddle-Signature')
        payload = request.get_data()
        
        # TODO: Implement Paddle signature verification
        # For now, we'll process without verification in sandbox
        
        data = request.form.to_dict()
        
        if data.get('alert_name') == 'payment_succeeded':
            passthrough = json.loads(data.get('passthrough', '{}'))
            
            # Process successful payment
            success = process_successful_payment({
                'gateway': 'paddle',
                'transaction_id': data.get('order_id'),
                'order_id': passthrough.get('order_id'),
                'amount': float(data.get('sale_gross', 0)),
                'currency': data.get('currency'),
                'customer_email': data.get('email'),
                'status': 'completed'
            })
            
            if success:
                return jsonify({'status': 'success'}), 200
            else:
                return jsonify({'error': 'Processing failed'}), 500
        
        return jsonify({'status': 'received'}), 200
        
    except Exception as e:
        logger.error(f"Paddle webhook error: {e}")
        return jsonify({'error': 'Webhook processing failed'}), 500

def process_successful_payment(payment_data):
    """Process successful payment across all gateways"""
    try:
        # TODO: Implement database operations
        # - Update user subscription/access
        # - Send confirmation email
        # - Trigger onboarding sequence
        # - Update analytics
        
        log_payment_event('payment_success', payment_data)
        
        # For now, just log the successful payment
        logger.info(f"Payment processed successfully: {payment_data}")
        
        return True
        
    except Exception as e:
        logger.error(f"Payment processing error: {e}")
        return False

# UTILITY ENDPOINTS
@payment_bp.route('/currencies', methods=['GET'])
def get_supported_currencies():
    """Get supported currencies for each gateway"""
    return jsonify({
        'success': True,
        'currencies': {
            'flutterwave': ['USD', 'EUR', 'GBP', 'NGN', 'KES', 'GHS', 'ZAR', 'UGX', 'TZS'],
            'nowpayments': ['BTC', 'ETH', 'LTC', 'XRP', 'BCH', 'USDT', 'USDC', 'BUSD', 'BNB'],
            'paddle': ['USD', 'EUR', 'GBP', 'AUD', 'CAD', 'JPY', 'CHF', 'SEK', 'DKK', 'NOK']
        }
    }), 200

@payment_bp.route('/estimate', methods=['POST'])
def estimate_payment():
    """Estimate payment amounts and fees"""
    try:
        data = request.get_json()
        amount = float(data.get('amount', 0))
        currency = data.get('currency', 'USD')
        gateway = data.get('gateway', 'flutterwave')
        
        # Basic fee estimation (in production, use actual gateway APIs)
        fee_rates = {
            'flutterwave': 0.014,  # 1.4%
            'nowpayments': 0.005,  # 0.5%
            'paddle': 0.05        # 5% + $0.50
        }
        
        fee_rate = fee_rates.get(gateway, 0.02)
        estimated_fee = amount * fee_rate
        
        if gateway == 'paddle':
            estimated_fee += 0.50  # Fixed fee
        
        return jsonify({
            'success': True,
            'estimate': {
                'amount': amount,
                'currency': currency,
                'gateway': gateway,
                'estimated_fee': round(estimated_fee, 2),
                'total_amount': round(amount + estimated_fee, 2)
            }
        }), 200
        
    except Exception as e:
        logger.error(f"Payment estimation error: {e}")
        return jsonify({
            'success': False,
            'error': 'Failed to estimate payment'
        }), 500