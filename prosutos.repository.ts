// ============================================================
// CAMADA DE DADOS — Repositório
// Responsabilidade: Salvar e buscar produtos no banco de dados
// (Aqui usamos um array em memória simulando um banco de dados)
// ============================================================
 
import { Injectable } from '@nestjs/common';
import { Produto } from '../entities/produto.entity';
 
@Injectable()
export class ProdutosRepository {
  // Simula a tabela "produtos" no banco de dados
  private produtos: Produto[] = [
    new Produto(1, 'Notebook', 3500.0, 10),
    new Produto(2, 'Mouse', 80.0, 50),
    new Produto(3, 'Teclado', 150.0, 30),
  ];
 
  private proximoId = 4;
 
  // Busca todos os produtos no banco
  buscarTodos(): Produto[] {
    return this.produtos;
  }
 
  // Busca um produto pelo ID no banco
  buscarPorId(id: number): Produto | undefined {
    return this.produtos.find((p) => p.id === id);
  }
 
  // Salva um novo produto no banco
  salvar(nome: string, preco: number, estoque: number): Produto {
    const novoProduto = new Produto(this.proximoId++, nome, preco, estoque);
    this.produtos.push(novoProduto);
    return novoProduto;
  }
}
 