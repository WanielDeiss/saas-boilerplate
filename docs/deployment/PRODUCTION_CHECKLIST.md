# Pre-Launch Checklist

Use this checklist before publishing your boilerplate.

## Code Quality
- [ ] TypeScript compilation: `npm run check` passes (0 errors)
- [ ] Production build: `npm run build` succeeds
- [ ] Production start: `npm start` works
- [ ] No console errors in browser

## Security
- [ ] `.env` file NOT in git history
- [ ] `.env.example` has only placeholder values
- [ ] No hardcoded API keys in code
- [ ] All real API keys rotated (Stripe, OpenAI, Resend, etc.)
- [ ] `SESSION_SECRET` and `JWT_SECRET` generated fresh (32+ chars)

## Documentation
- [ ] README.md complete with screenshots
- [ ] LICENSE file present
- [ ] CHANGELOG.md created
- [ ] All docs/ guides reviewed
- [ ] Links in README tested
- [ ] Repository description and topics set

## Functionality
- [ ] Can create new user account
- [ ] Email verification works
- [ ] Login/logout works
- [ ] Stripe checkout works (test mode)
- [ ] Admin panel accessible
- [ ] Settings save correctly
- [ ] Dark mode toggle works

## Repository Setup
- [ ] Repository public
- [ ] Description added
- [ ] Topics added (saas, typescript, react, boilerplate, stripe)
- [ ] Website URL set
- [ ] Social preview image uploaded
- [ ] Issues enabled
- [ ] Discussions enabled (optional)
- [ ] Wiki disabled (use docs/ instead)

## Marketing (Optional)
- [ ] Twitter/X announcement drafted
- [ ] Product Hunt submission prepared
- [ ] Dev.to article written
- [ ] Hacker News submission ready
- [ ] Demo deployment live (Vercel/Railway)

## Post-Launch
- [ ] Monitor GitHub issues
- [ ] Respond to questions in Discussions
- [ ] Update CHANGELOG for bug fixes
- [ ] Create GitHub Releases for versions
