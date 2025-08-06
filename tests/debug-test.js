const fs = require('fs');

try {
  let testRequest = fs.readFileSync('test-request.json', 'utf8').trim();
  // Remove BOM if present
  testRequest = testRequest.replace(/^\uFEFF/, '');
  const parsed = JSON.parse(testRequest);

  // Check if reqline exists
  if (!parsed.reqline) {
    throw new Error('JSON does not contain "reqline" property');
  }

  const { reqline } = parsed;
  console.log('File content:', testRequest);
  console.log('Parsed reqline:', reqline);
  console.log('Reqline length:', reqline.length);
  console.log('Last character:', reqline[reqline.length - 1]);
  console.log('Last character code:', reqline.charCodeAt(reqline.length - 1));

  const parts = reqline.split('|').map((part) => part.trim()); // Trim each part to handle spaces
  console.log(
    'Parts:',
    parts.map((p) => `'${p}'`)
  );

  // Safely access parts with checks
  console.log('Part 1 ends with space:', parts[0]?.endsWith(' ') || false);
  console.log('Part 2 ends with space:', parts[1]?.endsWith(' ') || false);
  console.log('Part 2 starts with space:', parts[1]?.startsWith(' ') || false);
  console.log('Part 3 starts with space:', parts[2]?.startsWith(' ') || false);
  console.log('Part 3 ends with space:', parts[2]?.endsWith(' ') || false);

  // Optional: Parse the QUERY part if needed
  const queryPart = parts[2]?.match(/QUERY (.+)/)?.[1];
  if (queryPart) {
    try {
      const queryJson = JSON.parse(queryPart);
      console.log('Parsed QUERY:', queryJson);
    } catch (error) {
      console.error('Error parsing QUERY part:', error.message);
    }
  }
} catch (error) {
  console.error('Error:', error.message);
}
