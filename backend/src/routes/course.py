from flask import Blueprint, request, jsonify
from src.models.user import db
import json
from datetime import datetime

course_bp = Blueprint('course', __name__)

# Mock course data - in production, this would come from a database
COURSE_MODULES = [
    {
        "id": 1,
        "title": "AI Demystified: The SME Playbook",
        "description": "Understanding AI basics, benefits, myths, and ethical considerations",
        "lessons": [
            {
                "id": 1,
                "title": "What is AI (Really)? Beyond the Hype",
                "duration": "30 min",
                "content_type": "video",
                "completed": False
            },
            {
                "id": 2,
                "title": "Why AI is Your Next Employee",
                "duration": "25 min",
                "content_type": "video",
                "completed": False
            },
            {
                "id": 3,
                "title": "AI Myths vs. Realities",
                "duration": "20 min",
                "content_type": "video",
                "completed": False
            },
            {
                "id": 4,
                "title": "Ethical AI for Small Business",
                "duration": "25 min",
                "content_type": "video",
                "completed": False
            }
        ],
        "total_duration": "2 hours",
        "progress": 0,
        "completed": False
    },
    {
        "id": 2,
        "title": "Automating Operations with AI",
        "description": "Task automation, workflow optimization, and resource management",
        "lessons": [
            {
                "id": 1,
                "title": "Task Automation Blueprint",
                "duration": "35 min",
                "content_type": "video",
                "completed": False
            },
            {
                "id": 2,
                "title": "AI-Powered Workflow Tools",
                "duration": "40 min",
                "content_type": "video",
                "completed": False
            },
            {
                "id": 3,
                "title": "Smart Resource Management",
                "duration": "35 min",
                "content_type": "video",
                "completed": False
            },
            {
                "id": 4,
                "title": "AI in Financial Management",
                "duration": "40 min",
                "content_type": "video",
                "completed": False
            }
        ],
        "total_duration": "2.5 hours",
        "progress": 0,
        "completed": False
    },
    {
        "id": 3,
        "title": "AI for Customer Engagement & Support",
        "description": "Chatbots, personalization, and automated customer service",
        "lessons": [
            {
                "id": 1,
                "title": "Building AI Customer Service Agents",
                "duration": "30 min",
                "content_type": "video",
                "completed": False
            },
            {
                "id": 2,
                "title": "Personalizing Customer Journeys",
                "duration": "25 min",
                "content_type": "video",
                "completed": False
            },
            {
                "id": 3,
                "title": "Understanding Customer Sentiment",
                "duration": "30 min",
                "content_type": "video",
                "completed": False
            },
            {
                "id": 4,
                "title": "CRM Enhancement with AI",
                "duration": "35 min",
                "content_type": "video",
                "completed": False
            }
        ],
        "total_duration": "2 hours",
        "progress": 0,
        "completed": False
    },
    {
        "id": 4,
        "title": "AI-Powered Marketing & Sales",
        "description": "Content creation, campaign automation, and lead scoring",
        "lessons": [
            {
                "id": 1,
                "title": "Generative AI for Content Creation",
                "duration": "40 min",
                "content_type": "video",
                "completed": False
            },
            {
                "id": 2,
                "title": "Automated Marketing Campaigns",
                "duration": "35 min",
                "content_type": "video",
                "completed": False
            },
            {
                "id": 3,
                "title": "Predictive Sales & Lead Scoring",
                "duration": "30 min",
                "content_type": "video",
                "completed": False
            },
            {
                "id": 4,
                "title": "Social Media Automation with AI",
                "duration": "25 min",
                "content_type": "video",
                "completed": False
            }
        ],
        "total_duration": "2.5 hours",
        "progress": 0,
        "completed": False
    },
    {
        "id": 5,
        "title": "Data-Driven Decisions with AI",
        "description": "Analytics, predictive insights, and automated reporting",
        "lessons": [
            {
                "id": 1,
                "title": "Your Business Data: The Fuel for AI",
                "duration": "25 min",
                "content_type": "video",
                "completed": False
            },
            {
                "id": 2,
                "title": "AI-Powered Analytics for Non-Techies",
                "duration": "35 min",
                "content_type": "video",
                "completed": False
            },
            {
                "id": 3,
                "title": "Simple Predictive Analytics",
                "duration": "30 min",
                "content_type": "video",
                "completed": False
            },
            {
                "id": 4,
                "title": "Automated Reporting & Dashboards",
                "duration": "30 min",
                "content_type": "video",
                "completed": False
            }
        ],
        "total_duration": "2 hours",
        "progress": 0,
        "completed": False
    },
    {
        "id": 6,
        "title": "Building Your AI Ecosystem",
        "description": "Implementation strategy, ROI measurement, and future-proofing",
        "lessons": [
            {
                "id": 1,
                "title": "Choosing the Right AI Tool",
                "duration": "40 min",
                "content_type": "video",
                "completed": False
            },
            {
                "id": 2,
                "title": "Integrating AI Seamlessly",
                "duration": "45 min",
                "content_type": "video",
                "completed": False
            },
            {
                "id": 3,
                "title": "Measuring AI ROI",
                "duration": "35 min",
                "content_type": "video",
                "completed": False
            },
            {
                "id": 4,
                "title": "The Future-Proof SME",
                "duration": "40 min",
                "content_type": "video",
                "completed": False
            }
        ],
        "total_duration": "3 hours",
        "progress": 0,
        "completed": False
    }
]

@course_bp.route('/modules', methods=['GET'])
def get_modules():
    """Get all course modules"""
    try:
        return jsonify({
            'success': True,
            'modules': COURSE_MODULES
        }), 200
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@course_bp.route('/modules/<int:module_id>', methods=['GET'])
def get_module(module_id):
    """Get a specific module by ID"""
    try:
        module = next((m for m in COURSE_MODULES if m['id'] == module_id), None)
        if not module:
            return jsonify({
                'success': False,
                'error': 'Module not found'
            }), 404
        
        return jsonify({
            'success': True,
            'module': module
        }), 200
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@course_bp.route('/modules/<int:module_id>/lessons/<int:lesson_id>/complete', methods=['POST'])
def complete_lesson(module_id, lesson_id):
    """Mark a lesson as completed"""
    try:
        # Find the module
        module = next((m for m in COURSE_MODULES if m['id'] == module_id), None)
        if not module:
            return jsonify({
                'success': False,
                'error': 'Module not found'
            }), 404
        
        # Find the lesson
        lesson = next((l for l in module['lessons'] if l['id'] == lesson_id), None)
        if not lesson:
            return jsonify({
                'success': False,
                'error': 'Lesson not found'
            }), 404
        
        # Mark lesson as completed
        lesson['completed'] = True
        
        # Update module progress
        completed_lessons = sum(1 for l in module['lessons'] if l['completed'])
        total_lessons = len(module['lessons'])
        module['progress'] = int((completed_lessons / total_lessons) * 100)
        module['completed'] = module['progress'] == 100
        
        return jsonify({
            'success': True,
            'message': 'Lesson completed successfully',
            'module_progress': module['progress']
        }), 200
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@course_bp.route('/progress', methods=['GET'])
def get_progress():
    """Get overall course progress"""
    try:
        total_modules = len(COURSE_MODULES)
        completed_modules = sum(1 for m in COURSE_MODULES if m['completed'])
        overall_progress = int((completed_modules / total_modules) * 100) if total_modules > 0 else 0
        
        # Calculate total lessons progress
        total_lessons = sum(len(m['lessons']) for m in COURSE_MODULES)
        completed_lessons = sum(sum(1 for l in m['lessons'] if l['completed']) for m in COURSE_MODULES)
        lessons_progress = int((completed_lessons / total_lessons) * 100) if total_lessons > 0 else 0
        
        return jsonify({
            'success': True,
            'progress': {
                'overall_progress': overall_progress,
                'lessons_progress': lessons_progress,
                'completed_modules': completed_modules,
                'total_modules': total_modules,
                'completed_lessons': completed_lessons,
                'total_lessons': total_lessons
            }
        }), 200
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@course_bp.route('/enroll', methods=['POST'])
def enroll_user():
    """Enroll a user in the course"""
    try:
        data = request.get_json()
        email = data.get('email')
        name = data.get('name', '')
        
        if not email:
            return jsonify({
                'success': False,
                'error': 'Email is required'
            }), 400
        
        # In a real application, you would:
        # 1. Validate the email
        # 2. Check if user already exists
        # 3. Process payment
        # 4. Create user account
        # 5. Send welcome email
        
        # For now, we'll just return success
        return jsonify({
            'success': True,
            'message': 'Enrollment successful! Welcome to the AI for SME Automation course.',
            'user': {
                'email': email,
                'name': name,
                'enrolled_at': datetime.now().isoformat(),
                'access_level': 'full'
            }
        }), 200
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@course_bp.route('/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({
        'success': True,
        'message': 'Course API is running',
        'timestamp': datetime.now().isoformat()
    }), 200

