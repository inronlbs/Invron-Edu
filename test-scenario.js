#!/usr/bin/env node

// Comprehensive test scenario for Invron Labs platform
import axios from 'axios';
import fs from 'fs';
import path from 'path';

const BASE_URL = 'http://localhost:5000';

// Colors for console output
const colors = {
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  reset: '\x1b[0m'
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

// Test scenarios
const testScenarios = [
  {
    name: 'API Health Check',
    tests: [
      {
        name: 'Server Response',
        url: '/',
        method: 'GET',
        expectedStatus: 200
      },
      {
        name: 'Authentication Endpoint',
        url: '/api/auth/user',
        method: 'GET',
        expectedStatus: 401 // Expected without auth
      }
    ]
  },
  {
    name: 'Database Endpoints',
    tests: [
      {
        name: 'Dashboard Stats',
        url: '/api/dashboard/stats',
        method: 'GET',
        expectedStatus: 401 // Expected without auth
      },
      {
        name: 'Users Endpoint',
        url: '/api/users',
        method: 'GET',
        expectedStatus: 401 // Expected without auth
      },
      {
        name: 'Courses Endpoint',
        url: '/api/courses',
        method: 'GET',
        expectedStatus: 401 // Expected without auth
      },
      {
        name: 'Resources Endpoint',
        url: '/api/resources',
        method: 'GET',
        expectedStatus: 401 // Expected without auth
      }
    ]
  },
  {
    name: 'Static Pages',
    tests: [
      {
        name: 'Landing Page',
        url: '/',
        method: 'GET',
        expectedStatus: 200
      }
    ]
  }
];

// File existence checks
const requiredFiles = [
  'client/src/App.tsx',
  'client/src/pages/landing.tsx',
  'client/src/pages/dashboard.tsx',
  'client/src/pages/resources.tsx',
  'client/src/pages/courses.tsx',
  'client/src/pages/users.tsx',
  'client/src/pages/upload.tsx',
  'client/src/components/layout/header.tsx',
  'client/src/components/layout/sidebar.tsx',
  'client/src/components/ui/button.tsx',
  'client/src/components/ui/input.tsx',
  'client/src/components/ui/select.tsx',
  'client/src/components/ui/textarea.tsx',
  'server/routes.ts',
  'server/storage.ts',
  'server/db.ts',
  'shared/schema.ts'
];

async function testAPI(test) {
  try {
    const response = await axios({
      method: test.method,
      url: `${BASE_URL}${test.url}`,
      timeout: 5000,
      validateStatus: () => true // Don't throw on non-2xx status
    });
    
    const success = response.status === test.expectedStatus;
    const status = success ? 'PASS' : 'FAIL';
    const color = success ? 'green' : 'red';
    
    log(`  ${status}: ${test.name} (${response.status})`, color);
    return success;
  } catch (error) {
    log(`  FAIL: ${test.name} - ${error.message}`, 'red');
    return false;
  }
}

function checkFileExists(filePath) {
  const exists = fs.existsSync(filePath);
  const status = exists ? 'PASS' : 'FAIL';
  const color = exists ? 'green' : 'red';
  log(`  ${status}: ${filePath}`, color);
  return exists;
}

async function runTests() {
  log('🧪 Starting Invron Labs Platform Test Suite', 'blue');
  log('=' .repeat(50), 'blue');

  // Check file existence
  log('\n📁 File Existence Check:', 'yellow');
  const fileResults = requiredFiles.map(checkFileExists);
  const filesPass = fileResults.filter(Boolean).length;
  log(`Files: ${filesPass}/${requiredFiles.length} exist\n`);

  // API Tests
  let totalTests = 0;
  let passedTests = 0;

  for (const scenario of testScenarios) {
    log(`🔍 ${scenario.name}:`, 'yellow');
    
    for (const test of scenario.tests) {
      totalTests++;
      const result = await testAPI(test);
      if (result) passedTests++;
    }
    log(''); // Empty line
  }

  // Summary
  log('=' .repeat(50), 'blue');
  log(`📊 Test Summary:`, 'blue');
  log(`Total Tests: ${totalTests}`);
  log(`Passed: ${passedTests}`, passedTests === totalTests ? 'green' : 'yellow');
  log(`Failed: ${totalTests - passedTests}`, totalTests - passedTests === 0 ? 'green' : 'red');
  log(`Success Rate: ${((passedTests / totalTests) * 100).toFixed(1)}%`);
  
  if (passedTests === totalTests && filesPass === requiredFiles.length) {
    log('\n✅ All tests passed! Platform is working correctly.', 'green');
  } else {
    log('\n❌ Some tests failed. Check the details above.', 'red');
  }
}

// Run the tests
runTests().catch(console.error);