import swaggerJsdoc from 'swagger-jsdoc';
import config from '../config/index.js';

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'POS & ERP Platform API',
      version: '1.0.0',
      description: 'Enterprise POS & ERP Platform for East African SMEs - Uganda Revenue Authority Ready',
      contact: { name: 'POS System Uganda' },
    },
    servers: [{ url: `http://localhost:${config.port}/api/v1`, description: 'Development' }],
    components: {
      securitySchemes: {
        bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
      },
    },
    security: [{ bearerAuth: [] }],
  },
  apis: ['./src/routes/*.js', './src/docs/*.yaml'],
};

export default swaggerJsdoc(options);
