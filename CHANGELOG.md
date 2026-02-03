# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2026-01-30

### Added

- **Initial Release** - First open source release of AI Video Automation
- **Complete Video Pipeline** - End-to-end YouTube Shorts generation from text prompts
- **AI Script Generation** - Integration with Perplexity AI for engaging, factual scripts
- **Text-to-Speech** - Google Cloud TTS with natural Neural2 voices
- **AI Image Generation** - Pollinations.ai integration (100% free, no API key required)
- **Stock Video Integration** - Pexels API for B-roll footage
- **Video Rendering** - FFmpeg-based rendering with transitions, captions, and effects
- **YouTube Upload** - Direct YouTube Shorts publishing with OAuth
- **Modern Dashboard** - Next.js 14 frontend with dark mode support
- **REST API** - Complete RESTful API with authentication and rate limiting
- **MCP Integration** - Model Context Protocol server for AI agent integration (Claude Desktop compatible)
- **User Authentication** - JWT-based auth with refresh tokens and email verification
- **API Key Management** - Scoped API keys with rate limiting
- **Usage Analytics** - Track usage, costs, and video generation metrics
- **Database Support** - PostgreSQL with migrations and seeding
- **Asset Management** - Temporary asset storage with automatic cleanup
- **S3 Integration** - Optional AWS S3 upload for permanent video storage
- **Webhook Support** - Job completion notifications via webhooks
- **Comprehensive Documentation** - Setup guides, API documentation, and integration guides

### Technical Details

- **Backend**: Node.js 20+, TypeScript, Express.js
- **Frontend**: Next.js 14, React 18, Tailwind CSS
- **Database**: PostgreSQL 16+
- **Package Manager**: pnpm 10.28.0+ (required)
- **Video Processing**: FFmpeg
- **Authentication**: JWT with bcrypt password hashing
- **Security**: Helmet, CORS, rate limiting, input validation (Zod)

### Documentation

- Complete README with quick start guide
- API documentation with examples
- MCP integration guide
- Frontend integration guide
- Setup and deployment guides
- Contributing guidelines
- Security policy
- Code of conduct

---

## [Unreleased]

### Planned Features

- Additional AI image providers
- More TTS voice options
- Advanced video effects and transitions
- Batch video generation
- Scheduled video publishing
- Analytics dashboard enhancements
- Multi-language support

---

[1.0.0]: https://github.com/aayushbaluni/Video-Automation-Creation/releases/tag/v1.0.0

