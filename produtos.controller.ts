// ============================================================
// CAMADA DE APRESENTAÇÃO — Controller
// Responsabilidades:
//   - Receber as requisições HTTP do usuário/cliente
//   - Chamar o serviço correto
//   - Retornar a resposta formatada
//
// O controller NÃO processa regras de negócio.
// Ele apenas repassa para a camada de serviço.
// ============================================================
 
import { Controller, Get, Post, Body, HttpCode } from '@nestjs/common';
import { ProdutosService } from '../services/produtos.service';
import { CriarProdutoDto, CompraDto } from '../dto/produto.dto';
 
@Controller('produtos')
export class ProdutosController {
  constructor(private readonly produtosService: ProdutosService) {}
 
  // GET /produtos
  // Lista todos os produtos disponíveis na loja
  @Get()
  listarTodos() {
    const produtos = this.produtosService.listarTodos();
    return {
      mensagem: 'Produtos listados com sucesso',
      total: produtos.length,
      dados: produtos,
    };
  }
 
  // POST /produtos
  // Cadastra um novo produto (corpo: { nome, preco, estoque })
  @Post()
  cadastrar(@Body() criarProdutoDto: CriarProdutoDto) {
    const produto = this.produtosService.cadastrar(criarProdutoDto);
    return {
      mensagem: 'Produto cadastrado com sucesso!',
      dados: produto,
    };
  }
 
  // POST /produtos/compra
  // Calcula o total de uma compra
  // Corpo: { itens: [{ produtoId, quantidade }] }
  @Post('compra')
  @HttpCode(200)
  calcularCompra(@Body() compraDto: CompraDto) {
    const resultado = this.produtosService.calcularTotalCompra(compraDto);
    return {
      mensagem: 'Compra calculada com sucesso!',
      ...resultado,
    };
  }
}
 