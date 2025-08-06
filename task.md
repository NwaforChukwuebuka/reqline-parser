Complete our technical assessment and submit it via this Google form. You must provide:

Publicly accessible GitHub repository with your solution
Deployed, working endpoint that we can test
Technical Assessment
Build a simple parser for a curl-like tool called reqline using the specifications below:

Syntax:

HTTP [method] | URL [URL value] | HEADERS [header json value] | QUERY [query value json] | BODY [body value json]
Example:

HTTP GET | URL https://dummyjson.com/quotes/3 | QUERY {"refid": 1920933}
This becomes: https://dummyjson.com/quotes/3?refid=1920933

Syntax Rules:

All keywords are UPPERCASE: HTTP, HEADERS, QUERY, BODY
Single delimiter: pipe |
Exactly one space on each side of keywords and delimiters
HTTP methods: GET or POST only (uppercase)
HTTP and URL are required and fixed order
Other keywords (HEADERS, QUERY, BODY) can appear in any order or be omitted
Valid examples:

HTTP GET | URL https://dummyjson.com/quotes/3 | QUERY {"refid": 1920933}
HTTP GET | URL https://dummyjson.com/quotes/3 | HEADERS {"Content-Type": "application/json"} | QUERY {"refid": 1920933}
Requirements:

Build parser WITHOUT using regex
Use this provided Node.js project scaffold template - Backend Template You must follow the backend template structure exactly
Create endpoint at your app's base path (e.g., yourapp.onrender.com/)
Accept requests in format: {"reqline": "[REQLINE STATEMENT]"}
Parse and execute the request using axios or similar
Return appropriate responses based on success or failure
Success Response Format
For valid reqline statements, return HTTP 200 with:

{
  "request": {
    "query": {"refid": 1920933},
    "body": {},
    "headers": {},
    "full_url": "https://dummyjson.com/quotes/3?refid=1920933"
  },
  "response": {
    "http_status": 200,
    "duration": 347,
    "request_start_timestamp": 1691234567890,
    "request_stop_timestamp": 1691234568237,
    "response_data": {
      "id": 3,
      "quote": "Thinking is the capital, Enterprise is the way, Hard Work is the solution.",
      "author": "Abdul Kalam"
    }
  }
}
Error Response Format
For invalid syntax or other errors, return HTTP 400 with:

{
  "error": true,
  "message": "Specific reason for the error"
}
Sample Error Messages:

"Missing required HTTP keyword"
"Missing required URL keyword"
"Invalid HTTP method. Only GET and POST are supported"
"HTTP method must be uppercase"
"Invalid spacing around pipe delimiter"
"Invalid JSON format in HEADERS section"
"Invalid JSON format in QUERY section"
"Invalid JSON format in BODY section"
"Keywords must be uppercase"
"Missing space after keyword"
"Multiple spaces found where single space expected"
Important Notes:

Duration and timestamps in milliseconds (no decimals)
No authentication required for your endpoint
Following instructions exactly is absolutely required
Handle all parsing errors gracefully with appropriate error messages
Application Process
Submissions open: August 5, 2025 at 1:00 PM
Submissions close: August 6, 2025 at 7:00 PM

Submit your completed assessment using this google form Your submission should include:

GitHub repository link (public)
Live endpoint URL