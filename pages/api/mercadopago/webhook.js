/**
 * Webhook do MercadoPago
 *
 * URL para configurar no painel do MercadoPago:
 *   PRODUÇÃO: https://SEU_DOMINIO.com/api/mercadopago/webhook
 *   TESTE local: usar ngrok ou similar apontando para http://localhost:3000/api/mercadopago/webhook
 *
 * Fluxo:
 * 1. MercadoPago envia notificação com ID do pagamento
 * 2. Buscamos detalhes do pagamento pela API
 * 3. Se status === 'approved', pegamos metadata (cliente + itens)
 * 4. Criamos pedido no Bling chamando a API do Bling (XML)
 */

import mercadopago from 'mercadopago';
import axios from 'axios';

mercadopago.configure({ access_token: process.env.MERCADOPAGO_ACCESS_TOKEN });

export default async function handler(req, res){
  if(req.method === 'GET'){
    // verificação simples (MP às vezes chama com GET para teste)
    return res.status(200).send('OK');
  }

  if(req.method !== 'POST') return res.status(405).end();

  try{
    const { query, body } = req;
    // MP pode enviar o id no query ou no body.data.id
    const paymentId = query['data.id'] || query.id || body?.data?.id;
    if(!paymentId){
      console.log('Webhook MP sem paymentId', query, body);
      return res.status(200).send('no id');
    }

    // Busca o pagamento
    const payment = await mercadopago.payment.findById(paymentId);
    const info = payment?.body;

    console.log('Pagamento recebido no webhook:', info?.status, info?.id);

    if(info && info.status === 'approved'){
      const metadata = info.metadata || {};
      const cliente = metadata.cliente || { nome: 'Cliente MP', email: info.payer?.email };
      const itens = metadata.itens || [];

      // Monta XML para pedido no Bling (mesma lógica de /api/bling/pedido)
      const key = process.env.BLING_API_KEY;
      if(!key){
        console.error('BLING_API_KEY não configurada');
        return res.status(500).send('bling key missing');
      }

      const itensXml = itens.map(it=>`<item><codigo>${it.codigo || ''}</codigo><descricao>${it.nome}</descricao><qtde>${it.qtde}</qtde><vlr_unit>${Number(it.preco).toFixed(2)}</vlr_unit></item>`).join('');
      const xml = `<?xml version="1.0" encoding="UTF-8"?><pedido><cliente><nome>${cliente.nome}</nome><email>${cliente.email}</email></cliente><itens>${itensXml}</itens><vlr_frete>0.00</vlr_frete></pedido>`;

      const url = `https://bling.com.br/Api/v2/pedidos/json?apikey=${key}`;

      try{
        const r = await axios.post(url, xml, { headers:{ 'Content-Type':'application/xml' }});
        console.log('Pedido criado no Bling via webhook:', r.data);
      }catch(e){
        console.error('Erro ao criar pedido no Bling via webhook:', e.response?.data || e.message || e);
      }
    }

    // MP exige status 200 para considerar recebido
    return res.status(200).send('ok');
  }catch(e){
    console.error('Erro webhook MP:', e);
    return res.status(500).send('error');
  }
}
