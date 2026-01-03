/**
 * Health Check Endpoints Documentation
 */

export const healthPaths = {
  '/health': {
    get: {
      summary: 'Health check endpoint',
      tags: ['Health'],
      description: 'Check if the API server is running and healthy',
      responses: {
        200: {
          description: 'Server is healthy',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  success: {
                    type: 'boolean',
                    example: true,
                  },
                  message: {
                    type: 'string',
                    example: 'Server is healthy',
                  },
                  data: {
                    type: 'object',
                    properties: {
                      uptime: {
                        type: 'number',
                        example: 123.456,
                        description: 'Server uptime in seconds',
                      },
                      timestamp: {
                        type: 'string',
                        format: 'date-time',
                        example: '2024-01-01T12:00:00.000Z',
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
  },
} as const;
