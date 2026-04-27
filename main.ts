// ============================================================
// PONTO DE ENTRADA DA APLICAÇÃO
// Inicializa o servidor NestJS na porta 3000
// ============================================================
 
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
 
async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  await app.listen(3000);
  console.log('🚀 Servidor rodando em http://localhost:3000');
}
 
bootstrap();