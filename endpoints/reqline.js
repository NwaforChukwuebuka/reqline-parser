const { createHandler } = require('@app-core/server');
const parseReqlineService = require('../services/reqline/parse-reqline');

const handler = createHandler({
  method: 'post',
  path: '/',
  handler: async (requestComponents, helpers) => {
    const { body } = requestComponents;
    const { HTTP_200_OK, HTTP_400_BAD_REQUEST } = helpers.http_statuses;

    try {
      // Prepare service argument object
      const serviceData = {
        reqline: body.reqline,
      };

      // Call the service function
      const result = await parseReqlineService(serviceData);

      return {
        status: HTTP_200_OK,
        data: result,
      };
    } catch (error) {
      return {
        status: HTTP_400_BAD_REQUEST,
        data: {
          error: true,
          message: error.message,
        },
      };
    }
  },
});

module.exports = handler;
