const ReqlineParser = require('../services/reqline/reqline-parser');

// Test cases
const testCases = [
  {
    name: 'Valid GET request with query',
    reqline: 'HTTP GET | URL https://dummyjson.com/quotes/3 | QUERY {"refid": 1920933}',
    shouldPass: true,
  },
  {
    name: 'Valid GET request with headers and query',
    reqline:
      'HTTP GET | URL https://dummyjson.com/quotes/3 | HEADERS {"Content-Type": "application/json"} | QUERY {"refid": 1920933}',
    shouldPass: true,
  },
  {
    name: 'Valid POST request with body',
    reqline:
      'HTTP POST | URL https://dummyjson.com/products/add | BODY {"title": "test product", "price": 100}',
    shouldPass: true,
  },
  {
    name: 'Valid GET request with all optional parts',
    reqline:
      'HTTP GET | URL https://dummyjson.com/quotes/3 | HEADERS {"Accept": "application/json"} | QUERY {"limit": 10} | BODY {}',
    shouldPass: true,
  },
  {
    name: 'Missing HTTP keyword',
    reqline: 'GET | URL https://dummyjson.com/quotes/3',
    shouldPass: false,
    expectedError: 'Missing required HTTP keyword',
  },
  {
    name: 'Missing URL keyword',
    reqline: 'HTTP GET | https://dummyjson.com/quotes/3',
    shouldPass: false,
    expectedError: 'Missing required URL keyword',
  },
  {
    name: 'Invalid HTTP method (lowercase)',
    reqline: 'HTTP get | URL https://dummyjson.com/quotes/3',
    shouldPass: false,
    expectedError: 'HTTP method must be uppercase',
  },
  {
    name: 'Invalid HTTP method (unsupported)',
    reqline: 'HTTP PUT | URL https://dummyjson.com/quotes/3',
    shouldPass: false,
    expectedError: 'Invalid HTTP method. Only GET and POST are supported',
  },
  {
    name: 'Invalid spacing around delimiter',
    reqline: 'HTTP GET|URL https://dummyjson.com/quotes/3',
    shouldPass: false,
    expectedError: 'Invalid spacing around pipe delimiter',
  },
  {
    name: 'Invalid JSON in HEADERS',
    reqline: 'HTTP GET | URL https://dummyjson.com/quotes/3 | HEADERS {invalid json}',
    shouldPass: false,
    expectedError: 'Invalid JSON format in HEADERS section',
  },
  {
    name: 'Invalid JSON in QUERY',
    reqline: 'HTTP GET | URL https://dummyjson.com/quotes/3 | QUERY {invalid json}',
    shouldPass: false,
    expectedError: 'Invalid JSON format in QUERY section',
  },
  {
    name: 'Invalid JSON in BODY',
    reqline: 'HTTP POST | URL https://dummyjson.com/products/add | BODY {invalid json}',
    shouldPass: false,
    expectedError: 'Invalid JSON format in BODY section',
  },
  {
    name: 'Keywords not uppercase',
    reqline:
      'HTTP GET | URL https://dummyjson.com/quotes/3 | headers {"Content-Type": "application/json"}',
    shouldPass: false,
    expectedError: 'Keywords must be uppercase',
  },
  {
    name: 'Missing space after keyword',
    reqline: 'HTTP GET | URL https://dummyjson.com/quotes/3 | QUERY{"refid": 1920933}',
    shouldPass: false,
    expectedError: 'Missing space after keyword',
  },
  {
    name: 'Empty reqline',
    reqline: '',
    shouldPass: false,
    expectedError: 'Empty reqline statement',
  },
  {
    name: 'Multiple spaces where single space expected',
    reqline: 'HTTP  GET | URL https://dummyjson.com/quotes/3',
    shouldPass: false,
    expectedError: 'Invalid HTTP method format',
  },
];

function runTests() {
  const parser = new ReqlineParser();
  let passedTests = 0;
  const totalTests = testCases.length;

  console.log('Running Reqline Parser Tests...\n');

  testCases.forEach((testCase, index) => {
    console.log(`Test ${index + 1}: ${testCase.name}`);

    try {
      const result = parser.parse(testCase.reqline);

      if (testCase.shouldPass) {
        console.log('✅ PASSED');
        console.log(`   Parsed result:`, JSON.stringify(result, null, 2));
        passedTests++;
      } else {
        console.log('❌ FAILED - Expected to fail but passed');
      }
    } catch (error) {
      if (!testCase.shouldPass) {
        if (testCase.expectedError && error.message.includes(testCase.expectedError)) {
          console.log('✅ PASSED');
          console.log(`   Error: ${error.message}`);
          passedTests++;
        } else if (testCase.expectedError) {
          console.log('❌ FAILED - Wrong error message');
          console.log(`   Expected: ${testCase.expectedError}`);
          console.log(`   Got: ${error.message}`);
        } else {
          console.log('✅ PASSED');
          console.log(`   Error: ${error.message}`);
          passedTests++;
        }
      } else {
        console.log('❌ FAILED - Expected to pass but failed');
        console.log(`   Error: ${error.message}`);
      }
    }

    console.log('');
  });

  console.log(`\nTest Results: ${passedTests}/${totalTests} tests passed`);

  if (passedTests === totalTests) {
    console.log('🎉 All tests passed!');
  } else {
    console.log('❌ Some tests failed');
  }
}

// Run tests if this file is executed directly
if (require.main === module) {
  runTests();
}

module.exports = { testCases, runTests };
