#!/bin/bash
# Setup script for autonomous deployment

echo "=== AUTONOMOUS DEPLOYMENT SETUP ==="
echo ""

# Check prerequisites
echo "Checking prerequisites..."

if ! command -v gh &> /dev/null; then
    echo "❌ GitHub CLI not installed. Install with: brew install gh"
    exit 1
fi

if ! command -v vercel &> /dev/null; then
    echo "❌ Vercel CLI not installed. Install with: npm i -g vercel"
    exit 1
fi

if ! command -v supabase &> /dev/null; then
    echo "❌ Supabase CLI not installed. Install with: npm i -g supabase"
    exit 1
fi

echo "✅ All CLIs installed"
echo ""

# Create GitHub repo
echo "Step 1: Creating GitHub repository..."
cd /Users/leonwalsh/.openclaw/workspace/saas-auth-system

if git remote -v &> /dev/null; then
    echo "✅ Git remote already configured"
else
    gh repo create saas-auth-system --public --source=. --push
    echo "✅ GitHub repository created"
fi

# Connect to Vercel
echo ""
echo "Step 2: Connecting GitHub to Vercel..."
echo "Go to: https://vercel.com/dashboard"
echo "1. Select 'saas-auth-system' project"
echo "2. Settings → Git"
echo "3. Connect to GitHub repository"
echo ""

# Setup Mailtrap
echo "Step 3: Mailtrap Setup (for email testing)"
echo "Go to: https://mailtrap.io"
echo "1. Sign up/login"
echo "2. Create inbox (e.g., 'Gig Diary Testing')"
echo "3. Get SMTP credentials"
echo "4. Add to Supabase:"
echo "   https://supabase.com/dashboard/project/psrwffktymytghdhpdmd/settings/auth"
echo ""
echo "   SMTP Settings:"
echo "   - Host: smtp.mailtrap.io"
echo "   - Port: 587 or 2525"
echo "   - Username: (from Mailtrap)"
echo "   - Password: (from Mailtrap)"
echo "   - Sender: test@gigdiary.pro"
echo ""

# Create GitHub Actions
echo "Step 4: GitHub Actions workflow created"
echo "File: .github/workflows/deploy.yml"
echo ""

echo "Step 5: Disable email confirmation for testing"
echo "Go to: https://supabase.com/dashboard/project/psrwffktymytghdhpdmd/settings/auth"
echo "Scroll to 'Email Auth' → Disable 'Confirm email'"
echo ""

echo "=== SETUP COMPLETE ==="
echo "Once done, I can:"
echo "  ✓ Run tests automatically"
echo "  ✓ Deploy when tests pass"
echo "  ✓ Monitor deployments"
echo "  ✓ Rollback if needed"
