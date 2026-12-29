export function buildOpenApiSpec(serverUrl = '/') {
  return {
    openapi: '3.0.3',
    info: {
      title: 'Techmiss3 Text Analyzer API',
      version: '1.0.0',
      description:
        'REST API for user authentication, 10-passage text validation (150–250 words each), real LLM combined synthesis (<= 100 words enforced in code), and isolated user submission history.',
    },
    servers: [{ url: serverUrl, description: 'Active API Server' }],
    tags: [
      { name: 'Health', description: 'Service and database health checks' },
      { name: 'Authentication', description: 'Registration, login, logout, and session profile' },
      { name: 'Submissions', description: '10-text submissions, AI analysis, and history' },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'Paste the JWT received from /api/auth/login or /api/auth/register',
        },
      },
      schemas: {
        User: {
          type: 'object',
          properties: {
            id: { type: 'string', format: 'uuid' },
            name: { type: 'string', example: 'Rishi Nandan' },
            email: { type: 'string', format: 'email', example: 'rishi@example.com' },
            createdAt: { type: 'string', format: 'date-time' },
          },
        },
        AuthPayload: {
          type: 'object',
          properties: {
            user: { $ref: '#/components/schemas/User' },
            token: { type: 'string', description: 'Signed JWT Bearer token' },
          },
        },
        RegisterRequest: {
          type: 'object',
          required: ['name', 'email', 'password'],
          properties: {
            name: { type: 'string', minLength: 2, maxLength: 120, example: 'Alex Rivera' },
            email: { type: 'string', format: 'email', example: 'alex@example.com' },
            password: { type: 'string', minLength: 8, example: 'StrongPass123!' },
          },
        },
        LoginRequest: {
          type: 'object',
          required: ['email', 'password'],
          properties: {
            email: { type: 'string', format: 'email', example: 'alex@example.com' },
            password: { type: 'string', example: 'StrongPass123!' },
          },
        },
        CreateSubmissionRequest: {
          type: 'object',
          required: ['texts'],
          properties: {
            texts: {
              type: 'array',
              minItems: 10,
              maxItems: 10,
              description: 'Array of exactly 10 texts, each containing 150 to 250 words.',
              items: { type: 'string' },
            },
          },
        },
        CreateFollowUpRequest: {
          type: 'object',
          required: ['question'],
          properties: {
            question: {
              type: 'string',
              minLength: 3,
              maxLength: 500,
              example: 'Which passages disagree most in tone, and why?',
            },
          },
        },
        FollowUpItem: {
          type: 'object',
          properties: {
            id: { type: 'string', format: 'uuid' },
            question: { type: 'string' },
            answer: { type: 'string' },
            model: { type: 'string', example: 'gemini-3.5-flash-lite' },
            interactionId: { type: 'string', nullable: true },
            createdAt: { type: 'string', format: 'date-time' },
          },
        },
        SubmissionText: {
          type: 'object',
          properties: {
            id: { type: 'string', format: 'uuid' },
            position: { type: 'integer', minimum: 1, maximum: 10 },
            content: { type: 'string' },
            wordCount: { type: 'integer', minimum: 150, maximum: 250 },
          },
        },
        Analysis: {
          type: 'object',
          properties: {
            id: { type: 'string', format: 'uuid' },
            analysisText: { type: 'string' },
            wordCount: { type: 'integer', minimum: 1, maximum: 100 },
            provider: { type: 'string', example: 'groq' },
            model: { type: 'string', example: 'openai/gpt-oss-120b' },
            createdAt: { type: 'string', format: 'date-time' },
          },
        },
        SubmissionSummary: {
          type: 'object',
          properties: {
            id: { type: 'string', format: 'uuid' },
            userId: { type: 'string', format: 'uuid' },
            status: { type: 'string', enum: ['processing', 'completed', 'failed'] },
            errorMessage: { type: 'string', nullable: true },
            geminiInteractionId: { type: 'string', nullable: true },
            followupCount: { type: 'integer', minimum: 0 },
            createdAt: { type: 'string', format: 'date-time' },
            analysis: {
              nullable: true,
              allOf: [{ $ref: '#/components/schemas/Analysis' }],
            },
          },
        },
        SubmissionDetail: {
          allOf: [
            { $ref: '#/components/schemas/SubmissionSummary' },
            {
              type: 'object',
              properties: {
                texts: {
                  type: 'array',
                  items: { $ref: '#/components/schemas/SubmissionText' },
                },
                followups: {
                  type: 'array',
                  items: { $ref: '#/components/schemas/FollowUpItem' },
                },
              },
            },
          ],
        },
        ErrorResponse: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: false },
            error: {
              type: 'object',
              properties: {
                code: { type: 'string', example: 'VALIDATION_ERROR' },
                message: { type: 'string' },
                details: {
                  type: 'array',
                  items: { type: 'object' },
                },
                submissionId: { type: 'string', format: 'uuid' },
              },
            },
          },
        },
      },
    },
    paths: {
      '/api/health': {
        get: {
          tags: ['Health'],
          summary: 'Check server and database health',
          responses: {
            200: {
              description: 'Service is healthy',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      success: { type: 'boolean', example: true },
                      data: {
                        type: 'object',
                        properties: {
                          status: { type: 'string', example: 'ok' },
                          database: { type: 'string', example: 'postgresql' },
                          timestamp: { type: 'string', format: 'date-time' },
                        },
                      },
                    },
                  },
                },
              },
            },
            500: {
              description: 'Database unreachable',
              content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } },
            },
          },
        },
      },
      '/api/auth/register': {
        post: {
          tags: ['Authentication'],
          summary: 'Register a new user account',
          requestBody: {
            required: true,
            content: {
              'application/json': { schema: { $ref: '#/components/schemas/RegisterRequest' } },
            },
          },
          responses: {
            201: {
              description: 'Account created and JWT issued',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      success: { type: 'boolean', example: true },
                      data: { $ref: '#/components/schemas/AuthPayload' },
                    },
                  },
                },
              },
            },
            400: {
              description: 'Validation failed',
              content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } },
            },
            409: {
              description: 'Email already registered',
              content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } },
            },
          },
        },
      },
      '/api/auth/login': {
        post: {
          tags: ['Authentication'],
          summary: 'Authenticate user and issue JWT',
          requestBody: {
            required: true,
            content: {
              'application/json': { schema: { $ref: '#/components/schemas/LoginRequest' } },
            },
          },
          responses: {
            200: {
              description: 'Authenticated successfully',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      success: { type: 'boolean', example: true },
                      data: { $ref: '#/components/schemas/AuthPayload' },
                    },
                  },
                },
              },
            },
            400: {
              description: 'Missing credentials',
              content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } },
            },
            401: {
              description: 'Invalid email or password',
              content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } },
            },
          },
        },
      },
      '/api/auth/logout': {
        post: {
          tags: ['Authentication'],
          summary: 'Revoke current JWT session token',
          security: [{ bearerAuth: [] }],
          responses: {
            200: { description: 'Logged out and token revoked' },
            401: {
              description: 'Missing or invalid token',
              content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } },
            },
          },
        },
      },
      '/api/auth/me': {
        get: {
          tags: ['Authentication'],
          summary: 'Get currently authenticated user profile',
          security: [{ bearerAuth: [] }],
          responses: {
            200: {
              description: 'Authenticated user profile',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      success: { type: 'boolean', example: true },
                      data: {
                        type: 'object',
                        properties: { user: { $ref: '#/components/schemas/User' } },
                      },
                    },
                  },
                },
              },
            },
            401: {
              description: 'Unauthorized',
              content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } },
            },
          },
        },
      },
      '/api/submissions': {
        post: {
          tags: ['Submissions'],
          summary: 'Submit 10 texts (150–250 words each) for combined AI analysis (<= 100 words)',
          security: [{ bearerAuth: [] }],
          requestBody: {
            required: true,
            content: {
              'application/json': { schema: { $ref: '#/components/schemas/CreateSubmissionRequest' } },
            },
          },
          responses: {
            201: {
              description: 'Submission validated, analyzed, and saved',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      success: { type: 'boolean', example: true },
                      data: {
                        type: 'object',
                        properties: { submission: { $ref: '#/components/schemas/SubmissionDetail' } },
                      },
                    },
                  },
                },
              },
            },
            400: {
              description: 'Invalid submission count or word count outside 150–250 words',
              content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } },
            },
            401: {
              description: 'Unauthorized',
              content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } },
            },
            429: {
              description: 'Rate limit exceeded',
              content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } },
            },
            502: {
              description: 'AI provider failed (texts preserved with failed status)',
              content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } },
            },
            504: {
              description: 'AI provider timed out (texts preserved with failed status)',
              content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } },
            },
          },
        },
        get: {
          tags: ['Submissions'],
          summary: 'List authenticated user submission history',
          security: [{ bearerAuth: [] }],
          responses: {
            200: {
              description: 'List of user submissions ordered newest first',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      success: { type: 'boolean', example: true },
                      data: {
                        type: 'object',
                        properties: {
                          submissions: {
                            type: 'array',
                            items: { $ref: '#/components/schemas/SubmissionSummary' },
                          },
                        },
                      },
                    },
                  },
                },
              },
            },
            401: {
              description: 'Unauthorized',
              content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } },
            },
          },
        },
      },
      '/api/submissions/{id}': {
        get: {
          tags: ['Submissions'],
          summary: 'Get a single submission including all 10 texts and analysis',
          security: [{ bearerAuth: [] }],
          parameters: [
            {
              name: 'id',
              in: 'path',
              required: true,
              schema: { type: 'string', format: 'uuid' },
            },
          ],
          responses: {
            200: {
              description: 'Submission details',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      success: { type: 'boolean', example: true },
                      data: {
                        type: 'object',
                        properties: { submission: { $ref: '#/components/schemas/SubmissionDetail' } },
                      },
                    },
                  },
                },
              },
            },
            401: { description: 'Unauthorized' },
            403: { description: 'Forbidden — submission belongs to another user' },
            404: { description: 'Submission not found' },
          },
        },
      },
      '/api/submissions/{id}/retry': {
        post: {
          tags: ['Submissions'],
          summary: 'Retry AI analysis for a previously failed submission',
          security: [{ bearerAuth: [] }],
          parameters: [
            {
              name: 'id',
              in: 'path',
              required: true,
              schema: { type: 'string', format: 'uuid' },
            },
          ],
          responses: {
            200: {
              description: 'Retry succeeded and analysis saved',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      success: { type: 'boolean', example: true },
                      data: {
                        type: 'object',
                        properties: { submission: { $ref: '#/components/schemas/SubmissionDetail' } },
                      },
                    },
                  },
                },
              },
            },
            401: { description: 'Unauthorized' },
            403: { description: 'Forbidden' },
            404: { description: 'Submission not found' },
            502: { description: 'AI provider failed again' },
          },
        },
      },
      '/api/submissions/{id}/followups': {
        post: {
          tags: ['Submissions'],
          summary: 'Ask a stateful Gemini Interactions API follow-up question about a completed submission',
          security: [{ bearerAuth: [] }],
          parameters: [
            {
              name: 'id',
              in: 'path',
              required: true,
              schema: { type: 'string', format: 'uuid' },
            },
          ],
          requestBody: {
            required: true,
            content: {
              'application/json': { schema: { $ref: '#/components/schemas/CreateFollowUpRequest' } },
            },
          },
          responses: {
            201: {
              description: 'Follow-up answer generated via Gemini Interactions API and persisted',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      success: { type: 'boolean', example: true },
                      data: {
                        type: 'object',
                        properties: {
                          followup: { $ref: '#/components/schemas/FollowUpItem' },
                          submission: { $ref: '#/components/schemas/SubmissionDetail' },
                        },
                      },
                    },
                  },
                },
              },
            },
            400: { description: 'Invalid follow-up question length (must be 3-500 characters)' },
            401: { description: 'Unauthorized' },
            403: { description: 'Forbidden — submission belongs to another user' },
            404: { description: 'Submission not found' },
            409: { description: 'Submission has not completed initial analysis yet' },
            429: { description: 'Rate limit exceeded' },
            502: { description: 'Gemini API request failed' },
            503: { description: 'GEMINI_API_KEY is not configured' },
            504: { description: 'Gemini API request timed out' },
          },
        },
      },
    },
  };
}
