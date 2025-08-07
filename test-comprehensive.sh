#!/bin/bash

# Comprehensive test script for Invron Labs platform
echo "🧪 Starting Comprehensive Test Suite for Invron Labs"
echo "=================================================="

BASE_URL="http://localhost:5000"

# Function to test API endpoint
test_api() {
    local url=$1
    local name=$2
    local expected_status=${3:-200}
    
    echo -n "Testing $name... "
    status=$(curl -s -o /dev/null -w "%{http_code}" "$BASE_URL$url")
    
    if [ "$status" -eq "$expected_status" ]; then
        echo "✅ PASS ($status)"
        return 0
    else
        echo "❌ FAIL ($status, expected $expected_status)"
        return 1
    fi
}

# Function to test page content
test_page_content() {
    local url=$1
    local name=$2
    local search_text=$3
    
    echo -n "Testing $name content... "
    content=$(curl -s "$BASE_URL$url")
    
    if echo "$content" | grep -q "$search_text"; then
        echo "✅ PASS (content found)"
        return 0
    else
        echo "❌ FAIL (content not found)"
        return 1
    fi
}

echo ""
echo "📄 Testing Static Pages"
echo "----------------------"
test_page_content "/" "Landing Page" "Invron Labs"
test_page_content "/" "Landing Page React" "div id=\"root\""

echo ""
echo "🔐 Testing Authentication APIs"
echo "------------------------------"
test_api "/api/auth/user" "Auth User Endpoint" 401
test_api "/api/login" "Login Endpoint" 302

echo ""
echo "📊 Testing Dashboard APIs"
echo "-------------------------"
test_api "/api/dashboard/stats" "Dashboard Stats" 401
test_api "/api/test/dashboard/stats" "Test Dashboard Stats" 200

echo ""
echo "📚 Testing Resource APIs" 
echo "------------------------"
test_api "/api/resources" "Resources Endpoint" 401
test_api "/api/test/resources" "Test Resources" 200

echo ""
echo "🎓 Testing Course APIs"
echo "----------------------"
test_api "/api/courses" "Courses Endpoint" 401
test_api "/api/test/courses" "Test Courses" 200

echo ""
echo "👥 Testing User APIs"
echo "--------------------"
test_api "/api/users" "Users Endpoint" 401
test_api "/api/test/auth/user" "Test User" 200

echo ""
echo "📁 File Structure Check"
echo "----------------------"
check_file() {
    local file=$1
    if [ -f "$file" ]; then
        echo "✅ $file exists"
    else
        echo "❌ $file missing"
    fi
}

echo "Client Components:"
check_file "client/src/App.tsx"
check_file "client/src/pages/landing.tsx"
check_file "client/src/pages/dashboard.tsx"
check_file "client/src/pages/resources.tsx"
check_file "client/src/pages/courses.tsx"
check_file "client/src/pages/users.tsx"
check_file "client/src/pages/upload.tsx"
check_file "client/src/components/layout/header.tsx"
check_file "client/src/components/layout/sidebar.tsx"

echo ""
echo "Server Components:"
check_file "server/routes.ts"
check_file "server/storage.ts"
check_file "server/db.ts"
check_file "server/replitAuth.ts"
check_file "shared/schema.ts"

echo ""
echo "📋 Test Summary"
echo "==============="

# Test API samples
echo "Sample API responses:"
echo ""
echo "Test Dashboard Stats:"
curl -s "$BASE_URL/api/test/dashboard/stats" | head -c 200
echo ""
echo ""
echo "Test User Data:"
curl -s "$BASE_URL/api/test/auth/user" | head -c 200
echo ""
echo ""

echo "✅ Comprehensive test completed!"
echo "📝 Check logs above for any failing tests"
echo "🚀 Platform appears to be functional with test data"