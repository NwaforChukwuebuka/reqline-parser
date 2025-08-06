const axios = require('axios');

/**
 * Reqline Parser Class
 * Parses reqline statements without using regex
 */
class ReqlineParser {
  constructor() {
    this.requiredKeywords = ['HTTP', 'URL'];
    this.optionalKeywords = ['HEADERS', 'QUERY', 'BODY'];
    this.validMethods = ['GET', 'POST'];
  }

  /**
   * Parse a reqline statement
   * @param {string} reqline - The reqline statement to parse
   * @returns {Object} Parsed result with method, url, headers, query, body
   */
  parse(reqline) {
    if (typeof reqline !== 'string') {
      throw new Error('Invalid reqline statement');
    }

    const trimmed = reqline.trim();
    if (!trimmed) {
      throw new Error('Empty reqline statement');
    }

    const parts = this.splitByDelimiter(trimmed);

    if (parts.length < 2) {
      throw new Error('Missing required HTTP keyword');
    }

    // Parse HTTP method from first part
    const methodPart = parts[0].trim();
    const method = this.parseHttpMethod(methodPart);

    // Find URL part
    const urlPart = parts.find((part) => part.trim().startsWith('URL '));
    if (!urlPart) {
      throw new Error('Missing required URL keyword');
    }

    // Parse URL
    const url = this.parseUrl(urlPart);

    // Parse optional parts
    const headers = this.parseOptionalPart(parts, 'HEADERS');
    const query = this.parseOptionalPart(parts, 'QUERY');
    const body = this.parseOptionalPart(parts, 'BODY');

    return {
      method,
      url,
      headers,
      query,
      body,
    };
  }

  /**
   * Split by pipe delimiter with proper spacing validation
   * @param {string} reqline - The reqline statement
   * @returns {string[]} Array of parts
   */
  splitByDelimiter(reqline) {
    const parts = reqline.split('|');

    // Validate spacing around delimiter
    for (let i = 0; i < parts.length - 1; i++) {
      const currentPart = parts[i];
      const nextPart = parts[i + 1];

      // Check if there's proper spacing around delimiter
      if (!currentPart.endsWith(' ') || !nextPart.startsWith(' ')) {
        throw new Error('Invalid spacing around pipe delimiter');
      }
    }

    return parts;
  }

  /**
   * Parse HTTP method from the first part
   * @param {string} methodPart - The method part (e.g., "HTTP GET")
   * @returns {string} The HTTP method
   */
  parseHttpMethod(methodPart) {
    const methodWords = methodPart.trim().split(' ');

    if (methodWords[0] !== 'HTTP') {
      throw new Error('Missing required HTTP keyword');
    }

    if (methodWords.length !== 2) {
      throw new Error('Invalid HTTP method format');
    }

    const method = methodWords[1];

    if (method !== method.toUpperCase()) {
      throw new Error('HTTP method must be uppercase');
    }

    if (!this.validMethods.includes(method)) {
      throw new Error('Invalid HTTP method. Only GET and POST are supported');
    }

    return method;
  }

  /**
   * Parse URL from URL part
   * @param {string} urlPart - The URL part (e.g., "URL https://example.com")
   * @returns {string} The URL
   */
  parseUrl(urlPart) {
    const urlWords = urlPart.trim().split(' ');

    if (urlWords.length < 2) {
      throw new Error('Invalid URL format');
    }

    if (urlWords[0] !== 'URL') {
      throw new Error('Missing required URL keyword');
    }

    // URL might contain spaces, so join everything after "URL"
    const url = urlWords.slice(1).join(' ');

    if (!url) {
      throw new Error('URL value is required');
    }

    return url;
  }

  /**
   * Parse optional parts (HEADERS, QUERY, BODY)
   * @param {string[]} parts - Array of parts
   * @param {string} keyword - The keyword to look for
   * @returns {Object} Parsed JSON object or empty object
   */
  parseOptionalPart(parts, keyword) {
    // Check for parts that start with the keyword (case-insensitive first)
    const partWithKeyword = parts.find((p) => {
      const trimmed = p.trim();
      return trimmed.toLowerCase().startsWith(keyword.toLowerCase());
    });

    if (!partWithKeyword) {
      return {};
    }

    const trimmedPart = partWithKeyword.trim();
    const partWords = trimmedPart.split(' ');

    if (partWords.length < 2) {
      throw new Error(`Invalid ${keyword} format`);
    }

    // Check for keyword presence (case-insensitive)
    if (!trimmedPart.toLowerCase().startsWith(keyword.toLowerCase())) {
      throw new Error(`Invalid ${keyword} format`);
    }

    // Check if the keyword is uppercase (regardless of space)
    if (!trimmedPart.startsWith(keyword)) {
      throw new Error('Keywords must be uppercase');
    }

    // Check if the keyword is followed by a space
    if (!trimmedPart.startsWith(`${keyword} `)) {
      throw new Error('Missing space after keyword');
    }

    // Get the JSON value after the keyword
    const jsonValue = partWords.slice(1).join(' ');

    if (!jsonValue) {
      throw new Error(`Invalid JSON format in ${keyword} section`);
    }

    try {
      return JSON.parse(jsonValue);
    } catch (error) {
      throw new Error(`Invalid JSON format in ${keyword} section`);
    }
  }

  /**
   * Build full URL with query parameters
   * @param {string} baseUrl - The base URL
   * @param {Object} query - Query parameters object
   * @returns {string} Full URL with query parameters
   */
  buildFullUrl(baseUrl, query) {
    if (!query || Object.keys(query).length === 0) {
      return baseUrl;
    }

    const queryString = Object.entries(query)
      .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(value)}`)
      .join('&');

    const separator = baseUrl.includes('?') ? '&' : '?';
    return `${baseUrl}${separator}${queryString}`;
  }

  /**
   * Execute the parsed request
   * @param {Object} parsed - Parsed reqline object
   * @returns {Promise<Object>} Response with timing information
   */
  async execute(parsed) {
    const requestStartTimestamp = Date.now();

    try {
      const fullUrl = this.buildFullUrl(parsed.url, parsed.query);

      const config = {
        method: parsed.method.toLowerCase(),
        url: fullUrl,
        headers: parsed.headers,
        timeout: 30000, // 30 second timeout
      };

      // Add body for POST requests
      if (parsed.method === 'POST' && Object.keys(parsed.body).length > 0) {
        config.data = parsed.body;
      }

      const response = await axios(config);
      const requestStopTimestamp = Date.now();

      return {
        request: {
          query: parsed.query,
          body: parsed.body,
          headers: parsed.headers,
          full_url: fullUrl,
        },
        response: {
          http_status: response.status,
          duration: requestStopTimestamp - requestStartTimestamp,
          request_start_timestamp: requestStartTimestamp,
          request_stop_timestamp: requestStopTimestamp,
          response_data: response.data,
        },
      };
    } catch (error) {
      const requestStopTimestamp = Date.now();

      if (error.response) {
        // Server responded with error status
        return {
          request: {
            query: parsed.query,
            body: parsed.body,
            headers: parsed.headers,
            full_url: this.buildFullUrl(parsed.url, parsed.query),
          },
          response: {
            http_status: error.response.status,
            duration: requestStopTimestamp - requestStartTimestamp,
            request_start_timestamp: requestStartTimestamp,
            request_stop_timestamp: requestStopTimestamp,
            response_data: error.response.data,
          },
        };
      }
      // Network error or timeout
      throw new Error(`Request failed: ${error.message}`);
    }
  }
}

module.exports = ReqlineParser;
