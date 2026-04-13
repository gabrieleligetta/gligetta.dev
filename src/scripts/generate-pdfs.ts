import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { AppService } from '../app.service';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.enableCors();

  await app.listen(0, '127.0.0.1');

  const server = app.getHttpServer();
  const address = server.address();

  if (!address || typeof address === 'string') {
    throw new Error('Unable to resolve local server address for PDF generation');
  }

  const baseUrl = `http://127.0.0.1:${address.port}`;
  const appService = app.get(AppService);

  console.log(`Generating PDFs using temporary local server at ${baseUrl}`);
  await appService.generateStaticPDFs(baseUrl);

  await app.close();
}

bootstrap().catch((error) => {
  console.error('PDF generation failed:', error);
  process.exit(1);
});
