import { NestFactory } from '@nestjs/core';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { NestExpressApplication } from '@nestjs/platform-express';
import { join } from 'path';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    bodyParser: true,
  });

  app.getHttpAdapter().getInstance().set('trust proxy', 1);
  app.enableCors({
    origin: [process.env.FRONT_URL!, process.env.BACKOFFICE_URL!],
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
   
  });
  // Serve uploaded files (audio, images, etc.)

  app.useStaticAssets('uploads', { prefix: '/uploads' });

  // Swagger setup
  const config = new DocumentBuilder()
    .setTitle('OSS Chat API')
    .setDescription('OSS API description')
    .setVersion('1.0')
    .addTag('OSS')
    .addApiKey(
      { type: 'apiKey', name: 'Authorization', in: 'header' },
      'apiKey',
    )
    .build();

  const documentFactory = () => SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api-docs', app, documentFactory);
  const port = process.env.PORT;
  await app.listen(port ?? 5000);
  console.log(`🚀 Application is running on: http://localhost:${port}`);
}
bootstrap();
