import { INestApplication } from '@nestjs/common';
import {
  DocumentBuilder,
  SwaggerCustomOptions,
  SwaggerModule,
} from '@nestjs/swagger';

export const swaggerInitialize = (app: INestApplication): void => {
  if (process.env.NODE_ENV !== 'prod') {
    const swaggerConfig = new DocumentBuilder()
      .setTitle('Planwise API')
      .setDescription('Planwise API — gestão financeira pessoal e em grupo')
      .addBearerAuth(
        {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          name: 'JWT',
          description: 'Enter JWT token',
          in: 'header',
        },
        'JWT',
      )
      .build();

    // Swagger Options with security
    const swaggerOptions: SwaggerCustomOptions = {
      swaggerOptions: {
        persistAuthorization: true,
        showRequestDuration: true,
      },
      customSiteTitle: 'Planwise API — Docs',
    };

    const document = SwaggerModule.createDocument(app, swaggerConfig);

    SwaggerModule.setup('api', app, document, swaggerOptions);
  }
};
