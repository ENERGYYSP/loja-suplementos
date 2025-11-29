/**
 * Retorna lista de produtos do Bling via API route.
 * Este exemplo usa o endpoint público V2/V3 do Bling.
 * Ajuste conforme sua conta e versão da API.
 */
import axios from 'axios';

export default async function handler(req, res){
  const key = process.env.BLING_API_KEY;
  if(!key) return res.status(500).json({error:'Bling key não configurada'});
  try{
    // Exemplo V2: https://bling.com.br/Api/v2/produtos/json?apikey=CHAVE
    const url = `https://bling.com.br/Api/v2/produtos/json?apikey=${key}&imagem=true`;
    const r = await axios.get(url);
    const produtos = (r.data?.retorno?.produtos || []).map(item=>{
      const info = item.produto;
      return {
        id: info.codigo || info.id || String(Math.random()).slice(2),
        nome: info.descricao || info.nome,
        preco: parseFloat(info.preco || info.preco_venda || 0) || 0,
        estoque: parseInt(info.estoque || info.saldo || 0) || 0,
        imagem: info.urlImagem || (info.fotos && info.fotos[0] && info.fotos[0].url) || '/placeholder.png'
      }
    });
    res.status(200).json(produtos);
  }catch(e){
    console.error(e.message || e);
    res.status(500).json({error:true, message: String(e.message||e)});
  }
}
