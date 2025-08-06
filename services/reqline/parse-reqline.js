const ReqlineParser = require('./reqline-parser');

/**
 * Service function to parse and execute reqline statements
 * @param {Object} serviceData - The service data containing reqline
 * @returns {Object} The parsed and executed result
 */
async function parseReqline(serviceData) {
  const { reqline } = serviceData;

  // Validate request data
  if (!reqline) {
    throw new Error('Missing reqline field in request body');
  }

  if (typeof reqline !== 'string') {
    throw new Error('reqline must be a string');
  }

  // Parse and execute the reqline
  const parser = new ReqlineParser();
  const parsed = parser.parse(reqline);
  const result = await parser.execute(parsed);

  return result;
}

module.exports = parseReqline;
