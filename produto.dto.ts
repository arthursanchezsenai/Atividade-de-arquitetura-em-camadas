// ============================================================
// CAMADA DE SERVIÇO — DTOs (objetos de transferência de dados)
// São usados para validar os dados que chegam na requisição
// ============================================================
 
export class CriarProdutoDto {
  nome: string;
  preco: number;
  estoque: number;
}
 
export class ItemCompraDto {
  produtoId: number;
  quantidade: number;
}
 
export class CompraDto {
  itens: ItemCompraDto[];
}
 