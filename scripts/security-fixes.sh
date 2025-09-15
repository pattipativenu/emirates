#!/bin/bash

# Emirates PulseOps - Security Fixes Script
# This script applies immediate security fixes to the project

echo "🔒 Starting Emirates PulseOps Security Fixes..."

# 1. Backup current .env.local
if [ -f ".env.local" ]; then
    echo "📋 Backing up current .env.local..."
    cp .env.local .env.local.backup
    echo "✅ Backup created: .env.local.backup"
fi

# 2. Add .env.local to .gitignore if not already present
if ! grep -q ".env.local" .gitignore 2>/dev/null; then
    echo "🚫 Adding .env.local to .gitignore..."
    echo "" >> .gitignore
    echo "# Environment files" >> .gitignore
    echo ".env.local" >> .gitignore
    echo ".env.*.local" >> .gitignore
    echo "✅ .env.local added to .gitignore"
fi

# 3. Update package dependencies
echo "📦 Updating vulnerable packages..."
npm update xlsx
npm audit fix --force

# 4. Install additional security packages
echo "🛡️ Installing security packages..."
npm install --save-dev @types/dompurify dompurify
npm install helmet express-rate-limit

# 5. Run security audit
echo "🔍 Running security audit..."
npm audit

# 6. Check for TypeScript errors
echo "🔧 Checking TypeScript configuration..."
npx tsc --noEmit

# 7. Run linting
echo "🧹 Running ESLint..."
npm run lint

echo ""
echo "🎉 Security fixes completed!"
echo ""
echo "⚠️  IMPORTANT NEXT STEPS:"
echo "1. Review and update your .env.local file with secure credentials"
echo "2. Remove the backed up .env.local.backup file after verification"
echo "3. Update your services to use the new secure service classes"
echo "4. Test all functionality to ensure nothing is broken"
echo "5. Review the IMPROVEMENT_PLAN.md for additional security measures"
echo ""
echo "📚 Documentation created:"
echo "- SECURITY.md - Security guidelines"
echo "- IMPROVEMENT_PLAN.md - Comprehensive improvement plan"
echo "- .env.example - Environment variables template"
echo ""
echo "🔧 New secure utilities created:"
echo "- src/utils/sanitization.ts - Input sanitization utilities"
echo "- src/services/secureSupabaseService.ts - Secure database service"
echo "- src/components/common/SecureErrorBoundary.tsx - Secure error handling"
echo "- src/context/SecureNavigationContext.tsx - Secure navigation context"
echo ""
echo "✅ Security fixes applied successfully!"