import { registerAs } from '@nestjs/config';

export default registerAs('app', () => ({
  port: parseInt(process.env.PORT || '3000', 10),
  apiPrefix: process.env.API_PREFIX || '/api',
  nodeEnv: process.env.NODE_ENV || 'development',

  cors: {
    origin: process.env.CORS_ORIGINS
      ? process.env.CORS_ORIGINS.split(',').map((origin) => origin.trim())
      : [
          'http://localhost:5173', // Vite dev server
          'http://localhost:3000', // React dev server
          'http://localhost:4200', // Angular dev server
          'http://127.0.0.1:5173',
          'http://127.0.0.1:3000',
          'http://127.0.0.1:4200',
        ],
    methods: process.env.CORS_METHODS
      ? process.env.CORS_METHODS.split(',').map((method) => method.trim())
      : ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: process.env.CORS_ALLOWED_HEADERS
      ? process.env.CORS_ALLOWED_HEADERS.split(',').map((header) =>
          header.trim(),
        )
      : [
          'Origin',
          'X-Requested-With',
          'Content-Type',
          'Accept',
          'Authorization',
          'Cache-Control',
          'Content-Length',
          'Content-Range',
        ],
    credentials: process.env.CORS_CREDENTIALS === 'true' || true,
    maxAge: 86400, // 24 години
  },

  validation: {
    whitelist: process.env.VALIDATION_WHITELIST === 'true' || true,
    forbidNonWhitelisted:
      process.env.VALIDATION_FORBID_NON_WHITELISTED === 'true' || true,
    transform: process.env.VALIDATION_TRANSFORM === 'true' || true,
    transformOptions: {
      enableImplicitConversion:
        process.env.VALIDATION_ENABLE_IMPLICIT_CONVERSION === 'true' || true,
    },
    validateCustomDecorators:
      process.env.VALIDATION_CUSTOM_DECORATORS === 'true' || true,
    disableErrorMessages:
      process.env.VALIDATION_DISABLE_ERROR_MESSAGES === 'true' || false,
  },

  logging: {
    level: process.env.LOG_LEVEL || 'info',
    enableRequestLogging: process.env.ENABLE_REQUEST_LOGGING === 'true' || true,
  },
}));
