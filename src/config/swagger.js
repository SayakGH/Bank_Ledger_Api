const swaggerJsdoc = require('swagger-jsdoc');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Bank Ledger API',
      version: '1.0.0',
      description: 'RESTful API for managing bank accounts, transactions, and ledgers',
    },
    servers: [
      {
        url: 'http://localhost:3000',
        description: 'Development server',
      },
      {
        url: 'https://api.yourbank.com',
        description: 'Production server',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
        cookieAuth: {
          type: 'apiKey',
          in: 'cookie',
          name: 'token',
          description: 'JWT authentication via cookie',
        },
      },
      schemas: {
        UserRegister: {
          type: 'object',
          required: ['name', 'email', 'password'],
          properties: {
            name: {
              type: 'string',
              example: 'John Doe',
              minLength: 1,
              maxLength: 100,
            },
            email: {
              type: 'string',
              format: 'email',
              example: 'john.doe@example.com',
            },
            password: {
              type: 'string',
              format: 'password',
              minLength: 6,
              example: 'password123',
            },
          },
        },
        UserLogin: {
          type: 'object',
          required: ['email', 'password'],
          properties: {
            email: {
              type: 'string',
              format: 'email',
              example: 'john.doe@example.com',
            },
            password: {
              type: 'string',
              format: 'password',
              example: 'password123',
            },
          },
        },
        UserResponse: {
          type: 'object',
          properties: {
            _id: {
              type: 'string',
              example: '60d0fe4f53112365605355d5',
            },
            name: {
              type: 'string',
              example: 'John Doe',
            },
            email: {
              type: 'string',
              example: 'john.doe@example.com',
            },
            systemUser: {
              type: 'boolean',
              example: false,
            },
            createdAt: {
              type: 'string',
              format: 'date-time',
              example: '2024-01-01T00:00:00.000Z',
            },
            updatedAt: {
              type: 'string',
              format: 'date-time',
              example: '2024-01-01T00:00:00.000Z',
            },
          },
        },
        Account: {
          type: 'object',
          properties: {
            _id: {
              type: 'string',
              example: '60d0fe4f53112365605355d6',
            },
            user: {
              type: 'string',
              example: '60d0fe4f53112365605355d5',
            },
            status: {
              type: 'string',
              enum: ['ACTIVE', 'FROZEN', 'CLOSED'],
              example: 'ACTIVE',
            },
            currency: {
              type: 'string',
              example: 'INR',
            },
            createdAt: {
              type: 'string',
              format: 'date-time',
            },
            updatedAt: {
              type: 'string',
              format: 'date-time',
            },
          },
        },
        AccountBalance: {
          type: 'object',
          properties: {
            balance: {
              type: 'number',
              example: 5000.50,
            },
          },
        },
        Transaction: {
          type: 'object',
          properties: {
            _id: {
              type: 'string',
              example: '60d0fe4f53112365605355d7',
            },
            fromAccount: {
              type: 'string',
              example: '60d0fe4f53112365605355d6',
            },
            toAccount: {
              type: 'string',
              example: '60d0fe4f53112365605355d8',
            },
            amount: {
              type: 'number',
              example: 1000.00,
            },
            status: {
              type: 'string',
              enum: ['PENDING', 'COMPLETED', 'FAILED', 'RESERVED'],
              example: 'COMPLETED',
            },
            idempotencyKey: {
              type: 'string',
              example: 'a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6',
            },
            createdAt: {
              type: 'string',
              format: 'date-time',
            },
            updatedAt: {
              type: 'string',
              format: 'date-time',
            },
          },
        },
        LedgerEntry: {
          type: 'object',
          properties: {
            _id: {
              type: 'string',
              example: '60d0fe4f53112365605355d9',
            },
            account: {
              type: 'string',
              example: '60d0fe4f53112365605355d6',
            },
            amount: {
              type: 'number',
              example: 500.00,
            },
            transaction: {
              type: 'string',
              example: '60d0fe4f53112365605355d7',
            },
            type: {
              type: 'string',
              enum: ['DEBIT', 'CREDIT'],
              example: 'DEBIT',
            },
          },
        },
        CreateTransactionRequest: {
          type: 'object',
          required: ['fromAccount', 'toAccount', 'amount', 'idempotencyKey'],
          properties: {
            fromAccount: {
              type: 'string',
              description: 'Source account ID',
              example: '60d0fe4f53112365605355d6',
            },
            toAccount: {
              type: 'string',
              description: 'Destination account ID',
              example: '60d0fe4f53112365605355d8',
            },
            amount: {
              type: 'number',
              description: 'Transaction amount (must be > 0)',
              minimum: 0.01,
              example: 1000.00,
            },
            idempotencyKey: {
              type: 'string',
              description: 'Unique key to ensure idempotent requests',
              example: 'a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6',
            },
          },
        },
        ErrorResponse: {
          type: 'object',
          properties: {
            message: {
              type: 'string',
              example: 'Error description',
            },
            error: {
              type: 'string',
              example: 'Detailed error message',
            },
          },
        },
      },
    },
    security: [
      {
        cookieAuth: [],
      },
      {
        bearerAuth: [],
      },
    ],
  },
  apis: ['./src/routes/*.js'],
};

const swaggerSpec = swaggerJsdoc(options);

module.exports = swaggerSpec;
