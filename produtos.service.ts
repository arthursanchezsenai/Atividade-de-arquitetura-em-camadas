// ============================================================
// CAMADA DE SERVIÇO — Regras de Negócio
// Responsabilidades:
//   - Validar dados do produto antes de salvar
//   - Calcular o total da compra
//   - Orquestrar as operações entre as camadas
// ============================================================
 
import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { ProdutosRepository } from '../repositories/produtos.repository';
import { CriarProdutoDto, CompraDto } from '../dto/produto.dto';
import { Produto } from '../entities/produto.entity';
 
@Injectable()
export class ProdutosService {
  constructor(private readonly produtosRepository: ProdutosRepository) {}
 
  // Lista todos os produtos (busca na camada de dados)
  listarTodos(): Produto[] {
    return this.produtosRepository.buscarTodos();
  }
 
  // Cadastra um novo produto com validação dos dados
  cadastrar(dto: CriarProdutoDto): Produto {
    // REGRA DE NEGÓCIO 1: Validar nome do produto
    if (!dto.nome || dto.nome.trim().length < 3) {
      throw new BadRequestException('O nome do produto deve ter pelo menos 3 caracteres.');
    }
 
    // REGRA DE NEGÓCIO 2: Validar preço
    if (dto.preco <= 0) {
      throw new BadRequestException('O preço do produto deve ser maior que zero.');
    }
 
    // REGRA DE NEGÓCIO 3: Validar estoque
    if (dto.estoque < 0) {
      throw new BadRequestException('O estoque não pode ser negativo.');
    }
 
    // Se todas as validações passarem, salva na camada de dados
    return this.produtosRepository.salvar(dto.nome.trim(), dto.preco, dto.estoque);
  }
 
  // Calcula o total de uma compra (regra de negócio principal)
  calcularTotalCompra(dto: CompraDto): { total: number; detalhes: object[] } {
    const detalhes = [];
    let total = 0;
 
    for (const item of dto.itens) {
      // Busca o produto na camada de dados
      const produto = this.produtosRepository.buscarPorId(item.produtoId);
 
      // REGRA DE NEGÓCIO 4: Produto deve existir
      if (!produto) {
        throw new NotFoundException(`Produto com ID ${item.produtoId} não encontrado.`);
      }
 
      // REGRA DE NEGÓCIO 5: Quantidade deve ser válida
      if (item.quantidade <= 0) {
        throw new BadRequestException('A quantidade deve ser maior que zero.');
      }
 
      // REGRA DE NEGÓCIO 6: Verificar estoque disponível
      if (item.quantidade > produto.estoque) {
        throw new BadRequestException(
          `Estoque insuficiente para "${produto.nome}". Disponível: ${produto.estoque}.`,
        );
      }
 
      const subtotal = produto.preco * item.quantidade;
      total += subtotal;
 
      detalhes.push({
        produto: produto.nome,
        preco_unitario: produto.preco,
        quantidade: item.quantidade,
        subtotal,
      });
    }
 
    // REGRA DE NEGÓCIO 7: Aplicar desconto de 10% para compras acima de R$ 500
    const desconto = total > 500 ? total * 0.1 : 0;
    const totalComDesconto = total - desconto;
 
    return {
      detalhes,
      total: totalComDesconto,
      ...(desconto > 0 && {
        desconto_aplicado: `10% (R$ ${desconto.toFixed(2)})`,
        total_sem_desconto: total,
      }),
    };
  }
}
 