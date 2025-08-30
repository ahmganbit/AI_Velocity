# AI Velocity Email Service
# Handle transactional emails for monetization flow

import os
import smtplib
from email.mime.multipart import MIMEMultipart
from email.mime.text import MIMEText
from email.mime.image import MIMEImage
from datetime import datetime, timedelta
from jinja2 import Template
import requests
from flask import current_app

class EmailService:
    """Email service for AI Velocity monetization emails"""
    
    def __init__(self):
        self.smtp_server = os.getenv('SMTP_SERVER', 'smtp.gmail.com')
        self.smtp_port = int(os.getenv('SMTP_PORT', '587'))
        self.smtp_username = os.getenv('SMTP_USERNAME')
        self.smtp_password = os.getenv('SMTP_PASSWORD')
        self.from_email = os.getenv('FROM_EMAIL', 'support@SMEAIPath.com')
        self.from_name = os.getenv('FROM_NAME', 'AI Velocity Team')
    
    def send_email(self, to_email, subject, html_body, text_body=None):
        """Send email using SMTP"""
        try:
            # Create message
            msg = MIMEMultipart('alternative')
            msg['Subject'] = subject
            msg['From'] = f"{self.from_name} <{self.from_email}>"
            msg['To'] = to_email
            
            # Add text version if provided
            if text_body:
                text_part = MIMEText(text_body, 'plain')
                msg.attach(text_part)
            
            # Add HTML version
            html_part = MIMEText(html_body, 'html')
            msg.attach(html_part)
            
            # Send email
            with smtplib.SMTP(self.smtp_server, self.smtp_port) as server:
                server.starttls()
                server.login(self.smtp_username, self.smtp_password)
                server.send_message(msg)
            
            current_app.logger.info(f"Email sent successfully to {to_email}")
            return True
            
        except Exception as e:
            current_app.logger.error(f"Email sending failed: {str(e)}")
            return False
    
    def send_welcome_email(self, customer_email, customer_name, product_id, amount_paid):
        """Send welcome email after successful purchase"""
        
        # Product-specific content
        product_content = {
            'ai_velocity_accelerator': {
                'product_name': 'AI Velocity Accelerator',
                'access_url': 'https://SMEAIPath.com/course/accelerator',
                'bonus_content': [
                    'AI Tools Directory ($97 value)',
                    'SME Success Calculator ($47 value)',
                    'Weekly Q&A Call Access ($197 value)'
                ]
            },
            'done_for_you_impl': {
                'product_name': 'Done-For-You AI Implementation',
                'access_url': 'https://SMEAIPath.com/course/done-for-you',
                'bonus_content': [
                    'VIP Mastermind Access ($497 value)',
                    'Direct Founder Access',
                    'Monthly AI Health Checks'
                ]
            },
            'ai_mastery_program': {
                'product_name': 'AI Mastery Program',
                'access_url': 'https://SMEAIPath.com/course/mastery',
                'bonus_content': [
                    'AI Marketing Calendar ($197 value)',
                    'Growth Hacking Templates ($97 value)',
                    'Private Slack Community'
                ]
            }
        }
        
        content = product_content.get(product_id, product_content['ai_velocity_accelerator'])
        
        subject = f"🎉 Welcome to {content['product_name']} - Your AI Journey Starts Now!"
        
        html_template = """
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Welcome to AI Velocity</title>
            <style>
                body { font-family: 'Arial', sans-serif; line-height: 1.6; color: #333; }
                .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                .header { background: linear-gradient(135deg, #2563EB, #0D9488); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
                .content { background: white; padding: 30px; border: 1px solid #e5e7eb; }
                .footer { background: #f9fafb; padding: 20px; text-align: center; border-radius: 0 0 10px 10px; }
                .cta-button { display: inline-block; background: #FF6B6B; color: white; padding: 15px 30px; text-decoration: none; border-radius: 8px; font-weight: bold; margin: 20px 0; }
                .success-badge { background: #10B981; color: white; padding: 5px 15px; border-radius: 20px; font-size: 14px; }
                .bonus-item { background: #f0f9ff; padding: 10px; margin: 5px 0; border-left: 4px solid #2563EB; }
                .urgent { background: #fef3cd; padding: 15px; border-radius: 8px; margin: 20px 0; }
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <h1>🚀 AI Velocity</h1>
                    <p>SMEAIPath.com</p>
                    <div class="success-badge">Payment Confirmed ✅</div>
                </div>
                
                <div class="content">
                    <h2>Welcome aboard, {{ customer_name }}! 🎉</h2>
                    
                    <p>Congratulations! You've just joined <strong>1,247+ SMEs</strong> who are transforming their businesses with AI.</p>
                    
                    <div class="urgent">
                        <h3>⚡ IMMEDIATE ACTION REQUIRED</h3>
                        <p><strong>Your course access expires if not claimed within 7 days.</strong></p>
                        <a href="{{ access_url }}" class="cta-button">Access My Course Now →</a>
                    </div>
                    
                    <h3>📋 Your Order Summary</h3>
                    <ul>
                        <li><strong>Product:</strong> {{ product_name }}</li>
                        <li><strong>Amount Paid:</strong> ${{ amount_paid }}</li>
                        <li><strong>Transaction Date:</strong> {{ transaction_date }}</li>
                    </ul>
                    
                    <h3>🎁 Your Bonus Content (Included FREE)</h3>
                    {% for bonus in bonus_content %}
                    <div class="bonus-item">✅ {{ bonus }}</div>
                    {% endfor %}
                    
                    <h3>🗓️ What Happens Next?</h3>
                    <ol>
                        <li><strong>Step 1:</strong> Click the access button above to enter your course</li>
                        <li><strong>Step 2:</strong> Complete Module 1 today (takes 30 minutes)</li>
                        <li><strong>Step 3:</strong> See your first AI automation results within 48 hours</li>
                    </ol>
                    
                    <div class="urgent">
                        <h3>📞 FREE AI Audit Available</h3>
                        <p>Want us to analyze your specific business and create a custom AI plan? Book your complimentary 15-minute AI audit.</p>
                        <a href="https://SMEAIPath.com/book-audit" class="cta-button">Book My Free Audit →</a>
                        <p><small>⏰ Limited availability - only 5 spots per week</small></p>
                    </div>
                    
                    <h3>💬 Need Help?</h3>
                    <p>Our support team is standing by:</p>
                    <ul>
                        <li>📧 Email: <a href="mailto:support@SMEAIPath.com">support@SMEAIPath.com</a></li>
                        <li>📞 Phone: (555) AI-VELOCITY</li>
                        <li>💬 Live Chat: Available 9 AM - 6 PM EST</li>
                    </ul>
                </div>
                
                <div class="footer">
                    <p><strong>Ready to transform your business with AI?</strong></p>
                    <p>The AI Velocity Team</p>
                    <p><small>SMEAIPath.com | AI Automation for SMEs</small></p>
                </div>
            </div>
        </body>
        </html>
        """
        
        template = Template(html_template)
        html_body = template.render(
            customer_name=customer_name,
            product_name=content['product_name'],
            amount_paid=amount_paid,
            transaction_date=datetime.now().strftime("%B %d, %Y"),
            access_url=content['access_url'],
            bonus_content=content['bonus_content']
        )
        
        return self.send_email(customer_email, subject, html_body)
    
    def send_upsell_email(self, customer_email, customer_name, upsell_product, discount=0.5, expires_hours=24):
        """Send upsell offer email"""
        
        upsell_content = {
            'done_for_you_impl': {
                'name': 'Done-For-You AI Implementation',
                'original_price': 1997,
                'benefits': [
                    'Personal AI Implementation Specialist',
                    'Live Screen-Share Setup Sessions',
                    '30-Day Implementation Guarantee',
                    'VIP Support Channel'
                ]
            },
            'ai_mastery_program': {
                'name': 'AI Mastery Program',
                'original_price': 997,
                'benefits': [
                    'Advanced AI Marketing Automation',
                    'Revenue Optimization Strategies',
                    'White-Label Rights',
                    'Private Mastermind Access'
                ]
            }
        }
        
        content = upsell_content.get(upsell_product, upsell_content['done_for_you_impl'])
        discounted_price = int(content['original_price'] * (1 - discount))
        savings = content['original_price'] - discounted_price
        expires_at = datetime.now() + timedelta(hours=expires_hours)
        
        subject = f"⚡ EXCLUSIVE: Add {content['name']} for 50% OFF (Limited Time)"
        
        html_template = """
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Exclusive Upsell Offer</title>
            <style>
                body { font-family: 'Arial', sans-serif; line-height: 1.6; color: #333; }
                .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                .header { background: linear-gradient(135deg, #FF6B6B, #2563EB); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
                .content { background: white; padding: 30px; border: 1px solid #e5e7eb; }
                .footer { background: #f9fafb; padding: 20px; text-align: center; border-radius: 0 0 10px 10px; }
                .cta-button { display: inline-block; background: #FF6B6B; color: white; padding: 15px 30px; text-decoration: none; border-radius: 8px; font-weight: bold; margin: 20px 0; }
                .urgent-banner { background: #DC2626; color: white; padding: 15px; text-align: center; font-weight: bold; }
                .pricing-box { background: #f0f9ff; padding: 20px; border-radius: 8px; text-align: center; margin: 20px 0; }
                .original-price { text-decoration: line-through; color: #9CA3AF; font-size: 18px; }
                .discount-price { color: #DC2626; font-size: 36px; font-weight: bold; }
                .savings-badge { background: #10B981; color: white; padding: 5px 15px; border-radius: 20px; font-size: 14px; }
                .benefit-item { background: #f0fdf4; padding: 10px; margin: 5px 0; border-left: 4px solid #10B981; }
                .countdown { background: #FEF3C7; padding: 15px; border-radius: 8px; text-align: center; margin: 20px 0; }
            </style>
        </head>
        <body>
            <div class="container">
                <div class="urgent-banner">
                    ⏰ LIMITED TIME: This offer expires in {{ expires_hours }} hours!
                </div>
                
                <div class="header">
                    <h1>🚀 Exclusive Upgrade Opportunity</h1>
                    <p>For AI Velocity customers only</p>
                </div>
                
                <div class="content">
                    <h2>Hey {{ customer_name }},</h2>
                    
                    <p>Congratulations on starting your AI journey! Since you just purchased AI Velocity Accelerator, I wanted to offer you something special...</p>
                    
                    <div class="countdown">
                        <h3>🎯 EXCLUSIVE 50% OFF UPGRADE</h3>
                        <p><strong>{{ content.name }}</strong></p>
                        <p>⏰ Expires: {{ expires_at }}</p>
                    </div>
                    
                    <div class="pricing-box">
                        <div class="original-price">Regular Price: ${{ content.original_price }}</div>
                        <div class="discount-price">${{ discounted_price }}</div>
                        <div class="savings-badge">Save ${{ savings }} Today!</div>
                    </div>
                    
                    <h3>🌟 What You Get:</h3>
                    {% for benefit in content.benefits %}
                    <div class="benefit-item">✅ {{ benefit }}</div>
                    {% endfor %}
                    
                    <div style="text-align: center;">
                        <a href="https://SMEAIPath.com/upgrade/{{ upsell_product }}" class="cta-button">
                            Yes! Add This To My Order →
                        </a>
                    </div>
                    
                    <p><strong>Why am I offering this discount?</strong></p>
                    <p>Simple. I know that SME owners who get hands-on implementation support are 3x more likely to see results in their first 30 days. This upgrade ensures you get maximum value from your AI investment.</p>
                    
                    <p><strong>⚠️ Important:</strong> This offer is only available to customers who purchased in the last 24 hours. After {{ expires_at }}, the price goes back to ${{ content.original_price }}.</p>
                    
                    <div style="text-align: center; margin-top: 30px;">
                        <a href="https://SMEAIPath.com/upgrade/{{ upsell_product }}" class="cta-button">
                            Claim My 50% Discount Now →
                        </a>
                        <p><small>⏰ This link expires in {{ expires_hours }} hours</small></p>
                    </div>
                </div>
                
                <div class="footer">
                    <p>To your AI success,</p>
                    <p><strong>The AI Velocity Team</strong></p>
                    <p><small>P.S. Remember, this 50% discount is only available for the next {{ expires_hours }} hours. Don't miss out!</small></p>
                </div>
            </div>
        </body>
        </html>
        """
        
        template = Template(html_template)
        html_body = template.render(
            customer_name=customer_name,
            content=content,
            discounted_price=discounted_price,
            savings=savings,
            expires_hours=expires_hours,
            expires_at=expires_at.strftime("%B %d at %I:%M %p EST"),
            upsell_product=upsell_product
        )
        
        return self.send_email(customer_email, subject, html_body)
    
    def send_cart_abandonment_email(self, customer_email, customer_name, abandoned_product, sequence_step=1):
        """Send cart abandonment recovery email"""
        
        sequences = {
            1: {
                'subject': '🛒 You left something behind...',
                'headline': 'Complete Your AI Transformation',
                'discount': 0.1,  # 10% off
                'urgency': 'Limited time: Complete your purchase in the next 2 hours and save 10%'
            },
            2: {
                'subject': '⏰ Last chance: Your AI automation awaits',
                'headline': 'Don\'t Let Your Competition Get Ahead',
                'discount': 0.25,  # 25% off
                'urgency': 'Final offer: Save 25% if you complete your purchase today'
            },
            3: {
                'subject': '🚨 Cart expires in 24 hours (Save 30%)',
                'headline': 'Your Reserved Spot Expires Soon',
                'discount': 0.3,  # 30% off
                'urgency': 'This is your final reminder - your cart will be deleted in 24 hours'
            }
        }
        
        sequence = sequences.get(sequence_step, sequences[1])
        
        html_template = """
        <!DOCTYPE html>
        <html>
        <head>
            <style>
                body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                .header { background: #2563EB; color: white; padding: 20px; text-align: center; }
                .content { padding: 30px; }
                .cta-button { display: inline-block; background: #FF6B6B; color: white; padding: 15px 30px; text-decoration: none; border-radius: 8px; font-weight: bold; }
                .urgent { background: #FEF3C7; padding: 15px; border-radius: 8px; margin: 20px 0; }
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <h1>{{ sequence.headline }}</h1>
                </div>
                
                <div class="content">
                    <h2>Hi {{ customer_name }},</h2>
                    
                    <p>I noticed you were interested in AI Velocity Accelerator but didn't complete your purchase. </p>
                    
                    <div class="urgent">
                        <h3>⚡ {{ sequence.urgency }}</h3>
                        <p><strong>Use code: SAVE{{ (sequence.discount * 100)|int }}</strong></p>
                    </div>
                    
                    <p>Over 1,247 SMEs are already using AI to automate their businesses and increase profits. Don't let your competition get ahead.</p>
                    
                    <div style="text-align: center; margin: 30px 0;">
                        <a href="https://SMEAIPath.com/checkout?code=SAVE{{ (sequence.discount * 100)|int }}" class="cta-button">
                            Complete My Purchase →
                        </a>
                    </div>
                    
                    <p>Questions? Reply to this email or call (555) AI-VELOCITY</p>
                </div>
            </div>
        </body>
        </html>
        """
        
        template = Template(html_template)
        html_body = template.render(
            customer_name=customer_name,
            sequence=sequence
        )
        
        return self.send_email(customer_email, sequence['subject'], html_body)
    
    def send_refund_confirmation(self, customer_email, customer_name, refund_amount, product_name):
        """Send refund confirmation email"""
        
        subject = f"Refund Confirmed: ${refund_amount} for {product_name}"
        
        html_template = """
        <!DOCTYPE html>
        <html>
        <head>
            <style>
                body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                .header { background: #10B981; color: white; padding: 20px; text-align: center; }
                .content { padding: 30px; }
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <h1>✅ Refund Processed</h1>
                </div>
                
                <div class="content">
                    <h2>Hi {{ customer_name }},</h2>
                    
                    <p>Your refund has been processed successfully.</p>
                    
                    <ul>
                        <li><strong>Product:</strong> {{ product_name }}</li>
                        <li><strong>Refund Amount:</strong> ${{ refund_amount }}</li>
                        <li><strong>Processing Date:</strong> {{ today }}</li>
                        <li><strong>Expected in Account:</strong> 5-7 business days</li>
                    </ul>
                    
                    <p>Thank you for trying AI Velocity. If you have any feedback on how we can improve, please reply to this email.</p>
                    
                    <p>Best regards,<br>The AI Velocity Team</p>
                </div>
            </div>
        </body>
        </html>
        """
        
        template = Template(html_template)
        html_body = template.render(
            customer_name=customer_name,
            product_name=product_name,
            refund_amount=refund_amount,
            today=datetime.now().strftime("%B %d, %Y")
        )
        
        return self.send_email(customer_email, subject, html_body)