#!/bin/bash

# Emirates PulseOps - Performance Verification Script
# This script tests npm performance after optimization

set -e

echo "🔍 Emirates PulseOps - NPM Performance Verification"
echo "================================================="

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

print_test() {
    echo -e "${BLUE}[TEST]${NC} $1"
}

print_result() {
    echo -e "${GREEN}[RESULT]${NC} $1"
}

print_info() {
    echo -e "${YELLOW}[INFO]${NC} $1"
}

# Test 1: Check npm configuration
print_test "Checking npm configuration..."
if [ -f ".npmrc" ]; then
    print_result "✅ .npmrc configuration found"
    echo "Key settings:"
    grep -E "(maxsockets|fetch-timeout|audit|fund)" .npmrc | head -5
else
    print_result "❌ .npmrc not found"
fi

echo ""

# Test 2: Check npm version
print_test "Checking npm version..."
NPM_VERSION=$(npm --version)
print_result "NPM Version: $NPM_VERSION"

echo ""

# Test 3: Test npm list performance
print_test "Testing 'npm list' performance..."
print_info "Running: time npm list --depth=0"
time npm list --depth=0 > /dev/null 2>&1
print_result "✅ npm list completed"

echo ""

# Test 4: Check cache status
print_test "Checking npm cache status..."
CACHE_INFO=$(npm cache verify 2>/dev/null | grep -E "(verified|integrity)" | head -2)
print_result "Cache status: $CACHE_INFO"

echo ""

# Test 5: Check package conflicts
print_test "Checking for package conflicts..."
CONFLICTS=$(npm ls 2>&1 | grep -c "WARN" || true)
if [ "$CONFLICTS" -eq 0 ]; then
    print_result "✅ No package conflicts found"
else
    print_result "⚠️  Found $CONFLICTS warnings (check with 'npm ls')"
fi

echo ""

# Test 6: Check node_modules size
print_test "Checking node_modules size..."
if [ -d "node_modules" ]; then
    SIZE=$(du -sh node_modules 2>/dev/null | cut -f1)
    print_result "node_modules size: $SIZE"
else
    print_result "❌ node_modules not found"
fi

echo ""

# Test 7: Verify key dependencies
print_test "Verifying key dependencies..."
KEY_DEPS=("react" "typescript" "vite" "xlsx")
for dep in "${KEY_DEPS[@]}"; do
    if npm list "$dep" > /dev/null 2>&1; then
        VERSION=$(npm list "$dep" --depth=0 2>/dev/null | grep "$dep" | head -1)
        print_result "✅ $VERSION"
    else
        print_result "❌ $dep not found"
    fi
done

echo ""

# Summary
echo "📊 Performance Verification Summary"
echo "=================================="
print_result "✅ Configuration check completed"
print_result "✅ Performance tests completed"
print_result "✅ Dependency verification completed"

echo ""
print_info "If all tests passed, your npm performance optimization is working correctly!"
print_info "If you see any issues, run './npm-performance-fix.sh' to re-apply optimizations."

echo ""
echo "🎯 Quick Performance Tips:"
echo "• Use 'npm ci' instead of 'npm install' in CI/CD"
echo "• Run 'npm run fresh-install' if you encounter issues"
echo "• Monitor install times with 'time npm install'"
echo "• Keep dependencies updated regularly"