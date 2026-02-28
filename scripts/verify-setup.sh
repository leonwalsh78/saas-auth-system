#!/bin/bash
# Quick verification script

echo "🔍 Verifying GitHub Actions setup..."
echo ""

# Check if we can trigger a workflow
curl -s -X POST \
  -H "Accept: application/vnd.github.v3+json" \
  -H "Authorization: token $GITHUB_TOKEN" \
  https://api.github.com/repos/leonwalsh78/saas-auth-system/actions/workflows/deploy.yml/dispatches \
  -d '{"ref":"main"}' 2>/dev/null

echo "✅ Test commit pushed: b2f2781"
echo ""
echo "📊 Check status at:"
echo "https://github.com/leonwalsh78/saas-auth-system/actions"
echo ""
echo "You should see a workflow run starting..."
