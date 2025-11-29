import axios from 'axios';

export default async function handler(req, res){
  const { id } = req.query;
  const key = process.env.BLING_API_KEY;
  if(!key) return res.status(500).json({error:'Bling key não configurada'});
  if(!id) return res.status(400).json({error:'id ausente'});
  try{
    const url = `https://bling.com.br/Api/v2/produtos/${encodeURIComponent(id)}/json?apikey=${key}`;
    const r = await axios.get(url);
    const info = r.data?.retorno?.produtos?.[0]?.produto || {};
    const produto = {
      id: info.codigo || id,
      nome: info.descricao || info.nome || 'Produto',
      preco: parseFloat(info.preco || 0) || 0,
      estoque: parseInt(info.estoque || 0) || 0,
      imagem: info.urlImagem || '/placeholder.png'
    };
    res.status(200).json(produto);
  }catch(e){
    console.error(e.message||e);
    res.status(500).json({error:true, message:String(e.message||e)});
  }
}
