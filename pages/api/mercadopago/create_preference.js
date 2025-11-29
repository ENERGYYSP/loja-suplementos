import mercadopago from 'mercadopago';

mercadopago.configure({ access_token: process.env.MERCADOPAGO_ACCESS_TOKEN });

export default async function handler(req, res){
  if(req.method !== 'POST') return res.status(405).end();

  const { itens, comprador } = req.body;
  if(!itens || !Array.isArray(itens)) return res.status(400).json({error:'itens inválidos'});

  const itemsMp = itens.map(it=>({
    title: it.nome,
    quantity: Number(it.qtde),
    currency_id: 'BRL',
    unit_price: Number(it.preco)
  }));

  try{
    const preference = await mercadopago.preferences.create({
      items: itemsMp,
      payer: comprador ? { email: comprador.email, name: comprador.nome } : undefined,
      back_urls: {
        success: `${process.env.NEXT_PUBLIC_BASE_URL || ''}/checkout/success`,
        failure: `${process.env.NEXT_PUBLIC_BASE_URL || ''}/checkout/failure`
      },
      auto_return: 'approved',
      // Vamos enviar os dados do pedido em metadata para usar no webhook
      metadata: {
        cliente: comprador || null,
        itens
      },
      external_reference: comprador ? `${comprador.email}-${Date.now()}` : `pedido-${Date.now()}`
    });
    res.status(200).json({ id: preference.body.id, init_point: preference.body.init_point });
  }catch(e){
    console.error(e);
    res.status(500).json({ error: true, message: String(e)});
  }
}
