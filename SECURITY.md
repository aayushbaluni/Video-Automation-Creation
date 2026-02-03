# Security Policy

## Supported Versions

| Version | Supported          |
| ------- | ------------------ |
| 2.x.x   | :white_check_mark: |
| 1.x.x   | :x:                |

## Reporting a Vulnerability

We take security seriously. If you discover a security vulnerability, please follow these steps:

### DO NOT

- Open a public GitHub issue
- Discuss the vulnerability publicly
- Exploit the vulnerability

### DO

1. **Email** your findings to the maintainers
2. **Include:**
   - Description of the vulnerability
   - Steps to reproduce
   - Potential impact
   - Suggested fix (if any)

3. **Allow** reasonable time for a response (72 hours)
4. **Wait** for confirmation before disclosure

## Security Best Practices

When using this project, please follow these security guidelines:

### Environment Variables

```bash
# NEVER commit .env files
# Use env.template as reference only

# Generate strong secrets:
openssl rand -hex 32  # For JWT_SECRET
openssl rand -base64 16  # For passwords
```

### API Keys

- Store API keys in environment variables only
- Use scoped API keys with minimum required permissions
- Rotate keys regularly
- Never log or expose API keys in responses

### Database

- Use strong, unique passwords
- Enable SSL for production connections
- Run migrations before deploying
- Regularly backup your database

### Authentication

- JWT_SECRET must be at least 32 characters
- Use HTTPS in production
- Implement rate limiting
- Enable CORS only for trusted origins

### File Uploads

- Validate file types and sizes
- Store uploads outside the web root
- Scan for malware if accepting user uploads

## Security Features

This project includes:

- ✅ JWT authentication with refresh tokens
- ✅ API key authentication with scopes
- ✅ Rate limiting (configurable per endpoint)
- ✅ Password hashing (bcrypt, 12 rounds)
- ✅ Input validation (Zod schemas)
- ✅ CORS configuration
- ✅ Helmet security headers
- ✅ SQL injection protection (parameterized queries)
- ✅ XSS protection (React escaping)

## Known Limitations

- Email verification is optional (can be disabled)
- Default CORS is permissive (`*`) - configure for production
- No built-in WAF or DDoS protection - use a reverse proxy

## Acknowledgments

We appreciate responsible disclosure and will acknowledge security researchers who report valid vulnerabilities.

---

Last updated: February 2026

