import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';

function formatMoney(v){ return 'R$ ' + Number(v).toFixed(2); }

export default function Checkout(){
  const [cart, setCart] = useState([]);
  const [cliente, setCliente] = useState({ nome:'', email:'' });
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  useEffect(()=>{
    try{
      const raw = localStorage.getItem('checkout_cart') || '[]';
      setCart(JSON.parse(raw));
    }catch(e){ setCart([]); }
  },[]);

  const total = cart.reduce((s,i)=> s + (Number(i.preco||0) * Number(i.qtde||1)), 0);

  async function pagarMP(e){
    e.preventDefault();
    if(!cliente.email || !cliente.nome){ alert('Preencha nome e email'); return; }
    setLoading(true);
    try{
      const res = await fetch('/api/mercadopago/create_preference', {
        method:'POST',
        headers:{ 'Content-Type':'application/json' },
        body: JSON.stringify({ itens: cart.map(i=> ({ nome:i.nome, qtde:i.qtde||1, preco:i.preco, codigo:i.id })), comprador: cliente })
      });
      const json = await res.json();
      if(json && json.init_point){
        // redireciona para o checkout do MercadoPago
        window.location.href = json.init_point;
      } else {
        alert('Erro ao criar preferência de pagamento');
        console.error(json);
      }
    }catch(e){
      console.error(e);
      alert('Erro ao conectar com MercadoPago');
    }finally{ setLoading(false); }
  }

  if(!cart || cart.length===0) return <div style={{maxWidth:900, margin:'40px auto', fontFamily:'Arial, sans-serif'}}><h2>Carrinho vazio</h2></div>;

  return (
    <div style={{maxWidth:900, margin:'40px auto', fontFamily:'Arial, sans-serif'}}>
      <h1>Checkout</h1>
      <div style={{display:'grid', gridTemplateColumns:'1fr 320px', gap:20}}>
        <form onSubmit={pagarMP}>
          <h3>Dados do comprador</h3>
          <div style={{marginBottom:8}}>
            <label>Nome</label><br/>
            <input value={cliente.nome} onChange={e=>setCliente({...cliente, nome:e.target.value})} style={{width:'100%', padding:8}}/>
          </div>
          <div style={{marginBottom:8}}>
            <label>Email</label><br/>
            <input value={cliente.email} onChange={e=>setCliente({...cliente, email:e.target.value})} style={{width:'100%', padding:8}}/>
          </div>

          <h3>Resumo</h3>
          {cart.map(i=>(
            <div key={i.id} style={{display:'flex', justifyContent:'space-between', padding:'6px 0'}}>
              <div>{i.nome} x{i.qtde||1}</div>
              <div>{formatMoney((i.preco||0)*(i.qtde||1))}</div>
            </div>
          ))}

          <div style={{marginTop:12, fontWeight:700}}>Total: {formatMoney(total)}</div>

          <button type="submit" disabled={loading} style={{marginTop:12, padding:'10px 16px', background:'#0b79d0', color:'#fff', border:0, borderRadius:6}}>
            {loading ? 'Redirecionando...' : 'Pagar com MercadoPago'}
          </button>
        </form>

        <aside style={{border:'1px solid #eee', padding:12, borderRadius:8}}>
          <h3>Informações</h3>
          <p>Você será redirecionado para o MercadoPago para concluir o pagamento. Após aprovado, retorne ao site.</p>
          <p>Os dados do pedido serão enviados ao Bling via API após a confirmação do pagamento (integração de webhook pode ser adicionada).</p>
        </aside>
      </div>
    </div>
  )
}
