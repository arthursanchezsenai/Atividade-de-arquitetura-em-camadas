utos.module · TS
Copiar

// ============================================================
// MÓDULO — Une todas as camadas do sistema de produtos
// O NestJS usa módulos para organizar e conectar as camadas
// ============================================================
 
import { Module } from '@nestjs/common';
import { ProdutosController } from './controllers/produtos.controller';
import { ProdutosService } from './services/produtos.service';
import { ProdutosRepository } from './repositories/produtos.repository';
 
@Module({
  controllers: [ProdutosController],  // Camada de Apresentação
  providers: [ProdutosService, ProdutosRepository], // Serviço + Dados
})
export class ProdutosModule {}
 