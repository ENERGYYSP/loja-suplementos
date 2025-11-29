import axios from 'axios';
import xmljs from 'xml-js';

export default async function handler(req, res){
  if(req.method !== 'POST') return res.status(405).end();
  const key = process.env.BLING_API_KEY;
  if(!key) return res.status(500).json({error:'Bling key não configurada'});
  const { sku, estoque } = req.body;
  if(!sku) return res.status(400).json({error:'sku ausente'});
  // montar XML
  const xml = `<?xml version="1.0" encoding="UTF-8"?><estoque><produto><codigo>${sku}</codigo><saldo>${estoque}</saldo></produto></estoque>`;
  try{
    const url = `https://bling.com.br/Api/v2/estoque/json?apikey=${key}`;
    const r = await axios.post(url, xml, { headers:{ 'Content-Type':'application/xml' }});
    res.status(200).json(r.data);
  }catch(e){
    console.error(e.message||e);
    res.status(500).json({error:true, message:String(e.message||e)});
  }
}
