import { WinstonModuleOptions } from 'nest-winston';
import * as winston from 'winston';
import * as path from 'path';

const logDir = path.join(process.cwd(), 'logs');

export const winstonConfig: WinstonModuleOptions = {
  level: process.env.LOG_LEVEL || 'info',
  format: winston.format.combine(
    winston.format.timestamp({
      format: 'YYYY-MM-DD HH:mm:ss',
    }),
    winston.format.errors({ stack: true }),
    winston.format.json(),
    winston.format.prettyPrint(),
  ),
  defaultMeta: {
    service: 'file-storage-api',
    version: process.env.npm_package_version || '1.0.0',
  },
  transports: [
    new winston.transports.Console({
      format: winston.format.combine(
        winston.format.colorize({ all: true }),
        winston.format.timestamp({
          format: 'YYYY-MM-DD HH:mm:ss',
        }),
        winston.format.printf(
          ({ timestamp, level, message, context, ...meta }) => {
            const contextStr = context
              ? `[${typeof context === 'string' ? context : JSON.stringify(context)}]`
              : '';
            const metaStr = Object.keys(meta).length
              ? JSON.stringify(meta, null, 2)
              : '';
            return `${String(timestamp)} ${String(level)} ${contextStr} ${String(message)} ${metaStr}`;
          },
        ),
      ),
    }),

    new winston.transports.File({
      filename: path.join(logDir, 'application.log'),
      format: winston.format.combine(
        winston.format.timestamp(),
        winston.format.json(),
      ),
    }),

    new winston.transports.File({
      filename: path.join(logDir, 'error.log'),
      level: 'error',
      format: winston.format.combine(
        winston.format.timestamp(),
        winston.format.json(),
      ),
    }),

    new winston.transports.File({
      filename: path.join(logDir, 'http.log'),
      format: winston.format.combine(
        winston.format.timestamp(),
        winston.format.json(),
      ),
    }),
  ],

  ...(process.env.NODE_ENV === 'production' && {
    transports: [
      new winston.transports.File({
        filename: path.join(logDir, 'application.log'),
        format: winston.format.combine(
          winston.format.timestamp(),
          winston.format.json(),
        ),
      }),
      new winston.transports.File({
        filename: path.join(logDir, 'error.log'),
        level: 'error',
        format: winston.format.combine(
          winston.format.timestamp(),
          winston.format.json(),
        ),
      }),
    ],
  }),

  ...(process.env.NODE_ENV === 'development' && {
    level: 'debug',
    format: winston.format.combine(
      winston.format.colorize({ all: true }),
      winston.format.timestamp({
        format: 'HH:mm:ss',
      }),
      winston.format.printf(
        ({ timestamp, level, message, context, ...meta }) => {
          const contextStr = context
            ? `[${typeof context === 'string' ? context : JSON.stringify(context)}]`
            : '';
          const metaStr = Object.keys(meta).length
            ? JSON.stringify(meta, null, 2)
            : '';
          return `${String(timestamp)} ${String(level)} ${contextStr} ${String(message)} ${metaStr}`;
        },
      ),
    ),
  }),
};
