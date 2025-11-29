import axios from 'axios';

export default async function handler(req, res){
  if(req.method !== 'POST') return res.status(405).end();
  const key = process.env.BLING_API_KEY;
  if(!key) return res.status(500).json({error:'Bling key não configurada'});
  const { cliente, itens, frete } = req.body;
  if(!cliente || !itens) return res.status(400).json({error:'dados insuficientes'});
  const itensXml = itens.map(it=>`<item><codigo>${it.codigo}</codigo><descricao>${it.nome}</descricao><qtde>${it.qtde}</qtde><vlr_unit>${Number(it.preco).toFixed(2)}</vlr_unit></item>`).join('');
  const xml = `<?xml version="1.0" encoding="UTF-8"?><pedido><cliente><nome>${cliente.nome}</nome><email>${cliente.email}</email></cliente><itens>${itensXml}</itens><vlr_frete>${(frete||0).toFixed(2)}</vlr_frete></pedido>`;
  try{
    const url = `https://bling.com.br/Api/v2/pedidos/json?apikey=${key}`;
    const r = await axios.post(url, xml, { headers:{ 'Content-Type':'application/xml' }});
    res.status(200).json(r.data);
  }catch(e){
    console.error(e.message||e);
    res.status(500).json({error:true, message:String(e.message||e)});
  }
}
