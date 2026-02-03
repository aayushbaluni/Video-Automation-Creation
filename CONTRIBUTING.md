# Contributing to AI Video Automation

First off, thank you for considering contributing to AI Video Automation! 🎉

## Code of Conduct

By participating in this project, you agree to maintain a respectful and inclusive environment for everyone.

## How Can I Contribute?

### Reporting Bugs

Before creating bug reports, please check existing issues to avoid duplicates.

**When reporting a bug, include:**
- Clear, descriptive title
- Steps to reproduce the issue
- Expected vs actual behavior
- Environment details (OS, Node.js version, etc.)
- Relevant logs or screenshots

### Suggesting Features

Feature suggestions are welcome! Please:
- Check if it's already been suggested
- Provide a clear description of the feature
- Explain why it would be useful
- Consider how it fits with the project's goals

### Pull Requests

1. **Fork & Clone**
   ```bash
   git clone https://github.com/aayushbaluni/Video-Automation-Creation.git
   cd Video-Automation-Creation
   ```

2. **Create a Branch**
   ```bash
   git checkout -b feature/your-feature-name
   # or
   git checkout -b fix/your-bug-fix
   ```

3. **Install Dependencies**
   ```bash
   # Use pnpm exclusively
   cd backend && pnpm install
   cd ../frontend && pnpm install
   ```

4. **Make Your Changes**
   - Follow existing code style
   - Write meaningful commit messages
   - Add tests for new features
   - Update documentation if needed

5. **Test Your Changes**
   ```bash
   # Backend
   cd backend
   pnpm run build
   pnpm run lint
   
   # Frontend
   cd frontend
   pnpm run build
   pnpm run lint
   ```

6. **Commit & Push**
   ```bash
   git add .
   git commit -m "feat: add amazing feature"
   git push origin feature/your-feature-name
   ```

7. **Open a Pull Request**
   - Use a clear, descriptive title
   - Reference any related issues
   - Describe what changes you made and why

## Development Setup

### Prerequisites
- Node.js 20+
- pnpm 10.28.0+
- PostgreSQL 16+
- FFmpeg

### Environment Setup

```bash
# Copy environment template
cp backend/env.template backend/.env

# Required variables for development:
# - DATABASE_URL
# - JWT_SECRET
# - PERPLEXITY_API_KEY (for script generation)
# - GOOGLE_CLOUD_TTS_API_KEY (for audio)
# - PEXELS_API_KEY (for stock videos)
```

### Running Locally

```bash
# Start both backend and frontend
./start-local.sh

# Or run separately:
cd backend && pnpm run dev:api
cd frontend && pnpm run dev
```

## Style Guidelines

### TypeScript
- Use TypeScript strict mode
- Prefer interfaces over types for objects
- Use meaningful variable names
- Add JSDoc comments for public APIs

### Commits
Follow [Conventional Commits](https://www.conventionalcommits.org/):
- `feat:` New feature
- `fix:` Bug fix
- `docs:` Documentation
- `style:` Formatting
- `refactor:` Code refactoring
- `test:` Adding tests
- `chore:` Maintenance

### File Organization
- Backend code in `backend/src/`
- Frontend code in `frontend/src/`
- Documentation in `documentation/`
- Keep files under 700 lines when possible

## Questions?

Feel free to open an issue for questions or discussions!

---

Thank you for contributing! 🙏

