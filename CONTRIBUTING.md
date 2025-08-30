# Contributing to AI Course Platform

Thank you for your interest in contributing to the AI Course Platform! This document provides guidelines and information for contributors.

## 🤝 Ways to Contribute

### Code Contributions
- 🐛 **Bug Fixes:** Help fix reported issues
- ✨ **New Features:** Add new functionality
- 🎨 **UI/UX Improvements:** Enhance user experience
- 📚 **Documentation:** Improve docs and guides
- 🧪 **Testing:** Add or improve tests

### Non-Code Contributions
- 📝 **Content Creation:** Course materials and guides
- 🎨 **Design:** UI mockups and graphics
- 🌍 **Translations:** Multi-language support
- 📊 **Marketing:** Content and campaigns
- 🐛 **Bug Reports:** Issue identification

## 🚀 Getting Started

### 1. Fork and Clone
```bash
# Fork the repository on GitHub
# Then clone your fork
git clone https://github.com/YOUR-USERNAME/ai-course-platform.git
cd ai-course-platform
```

### 2. Set Up Development Environment
```bash
# Run the setup script
./scripts/dev-setup.sh

# Or manual setup
cp .env.example .env
npm run install:all
npm run db:migrate
```

### 3. Create Feature Branch
```bash
git checkout -b feature/your-feature-name
# or
git checkout -b fix/bug-description
```

## 📋 Development Guidelines

### Code Style

#### Frontend (React/JavaScript)
```javascript
// Use functional components with hooks
const ComponentName = ({ prop1, prop2 }) => {
  const [state, setState] = useState(initialValue);
  
  return (
    <div className="component-container">
      {/* Component content */}
    </div>
  );
};

// Use descriptive prop names and add prop types
ComponentName.propTypes = {
  prop1: PropTypes.string.isRequired,
  prop2: PropTypes.func
};
```

#### Backend (Python/Flask)
```python
# Follow PEP 8 guidelines
# Use type hints
def create_user(email: str, password: str) -> User:
    """Create a new user with email and password.
    
    Args:
        email: User's email address
        password: Plain text password (will be hashed)
        
    Returns:
        User: Created user object
        
    Raises:
        ValueError: If email is invalid
    """
    # Implementation here
    pass

# Use descriptive variable names
user_email = request.json.get('email')
hashed_password = generate_password_hash(password)
```

### Commit Messages
Use conventional commit format:
```
type(scope): description

[optional body]

[optional footer]
```

**Types:**
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation changes
- `style`: Code style changes (formatting, etc.)
- `refactor`: Code refactoring
- `test`: Adding or updating tests
- `chore`: Maintenance tasks

**Examples:**
```
feat(auth): add social login with Google OAuth
fix(payment): resolve Stripe webhook validation issue
docs(api): update authentication endpoints documentation
```

### Testing Requirements

#### Frontend Tests
```bash
# Run tests before submitting PR
npm run test

# Add tests for new components
// ComponentName.test.jsx
import { render, screen } from '@testing-library/react';
import ComponentName from './ComponentName';

test('renders component correctly', () => {
  render(<ComponentName />);
  expect(screen.getByText('Expected Text')).toBeInTheDocument();
});
```

#### Backend Tests
```bash
# Run tests
pytest tests/

# Add tests for new endpoints
# test_new_feature.py
def test_create_user_success(client):
    """Test successful user creation."""
    response = client.post('/api/auth/register', json={
        'email': 'test@example.com',
        'password': 'testpass123'
    })
    
    assert response.status_code == 201
    assert 'user_id' in response.json
```

## 📝 Pull Request Process

### 1. Pre-Submission Checklist
- [ ] Code follows style guidelines
- [ ] Tests are added/updated and passing
- [ ] Documentation is updated
- [ ] Commit messages follow convention
- [ ] No merge conflicts with main branch

### 2. Pull Request Template
```markdown
## Description
Brief description of changes

## Type of Change
- [ ] Bug fix (non-breaking change)
- [ ] New feature (non-breaking change)
- [ ] Breaking change (fix/feature causing existing functionality to change)
- [ ] Documentation update

## Testing
- [ ] Unit tests added/updated
- [ ] Integration tests added/updated
- [ ] Manual testing completed

## Screenshots (if applicable)
Add screenshots for UI changes

## Checklist
- [ ] Code follows project guidelines
- [ ] Self-review completed
- [ ] Tests pass locally
- [ ] Documentation updated
```

### 3. Review Process
1. **Automated Checks:** CI/CD pipeline runs tests
2. **Code Review:** Maintainers review changes
3. **Feedback:** Address any requested changes
4. **Approval:** Get approval from maintainers
5. **Merge:** Squash and merge to main branch

## 🐛 Bug Reports

### Bug Report Template
```markdown
**Describe the Bug**
Clear description of the bug

**To Reproduce**
Steps to reproduce:
1. Go to '...'
2. Click on '...'
3. Scroll down to '...'
4. See error

**Expected Behavior**
What should happen

**Screenshots**
Add screenshots if helpful

**Environment:**
- OS: [e.g. Windows 10, macOS]
- Browser: [e.g. Chrome 91, Firefox 89]
- Version: [e.g. v1.2.0]

**Additional Context**
Any other context about the problem
```

## ✨ Feature Requests

### Feature Request Template
```markdown
**Feature Description**
Clear description of the feature

**Problem Statement**
What problem does this solve?

**Proposed Solution**
Detailed description of your proposed solution

**Alternatives Considered**
Other solutions you've considered

**Additional Context**
Mockups, examples, or other context
```

## 📚 Documentation

### Documentation Standards
- Use clear, concise language
- Include code examples
- Add screenshots for UI features
- Keep content up-to-date
- Follow markdown best practices

### Documentation Types
- **README files:** Project overviews
- **API docs:** Endpoint documentation
- **Guides:** Step-by-step tutorials
- **Reference:** Technical specifications

## 🏆 Recognition

### Contributors Hall of Fame
We recognize contributors in several ways:
- **Contributor List:** README.md acknowledgments
- **GitHub Releases:** Notable contributions mentioned
- **Social Media:** Shoutouts on our channels
- **Community:** Special roles in Discord

### Contribution Levels
- **First-time:** Welcome package and mentorship
- **Regular:** Priority review and feedback
- **Core:** Direct collaboration opportunities
- **Maintainer:** Repository access and leadership

## 🌍 Community Guidelines

### Code of Conduct
- Be respectful and inclusive
- Welcome newcomers and help them learn
- Provide constructive feedback
- Focus on what's best for the community
- Show empathy towards other contributors

### Communication Channels
- **GitHub Issues:** Bug reports and feature requests
- **GitHub Discussions:** General questions and ideas
- **Discord:** Real-time chat and collaboration
- **Email:** Private or sensitive matters

## 📞 Getting Help

### For Contributors
- **Setup Issues:** Check troubleshooting guide
- **Code Questions:** Ask in GitHub Discussions
- **Process Questions:** Review this document
- **Urgent Issues:** Contact maintainers directly

### Maintainer Contacts
- **Technical Lead:** [Email](mailto:tech@ai-course-platform.com)
- **Community Manager:** [Email](mailto:community@ai-course-platform.com)
- **General Inquiries:** [Email](mailto:contribute@ai-course-platform.com)

## 🚀 Development Roadmap

### Current Priorities
1. **Performance Optimization:** Improve load times
2. **Mobile Experience:** Responsive design improvements
3. **Accessibility:** WCAG compliance
4. **Internationalization:** Multi-language support

### Future Plans
- Advanced analytics dashboard
- Mobile app development
- AI-powered course recommendations
- Integration marketplace

---

**Thank you for contributing to AI Course Platform! Together, we're building the future of AI education for SMEs. 🚀**