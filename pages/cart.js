import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';

function formatMoney(v){ return 'R$ ' + Number(v).toFixed(2); }

export default function CartPage(){
  const [cart, setCart] = useState([]);
  const router = useRouter();

  useEffect(()=>{
    try{
      const raw = localStorage.getItem('cart_v1') || '[]';
      setCart(JSON.parse(raw));
    }catch(e){
      setCart([]);
    }
  },[]);

  function updateCart(next){
    setCart(next);
    localStorage.setItem('cart_v1', JSON.stringify(next));
  }

  function removeItem(id){
    updateCart(cart.filter(i=>i.id !== id));
  }

  function changeQty(id, delta){
    const next = cart.map(i=> i.id===id ? {...i, qtde: Math.max(1,(i.qtde||1)+delta)} : i);
    updateCart(next);
  }

  const total = cart.reduce((s,i)=> s + (Number(i.preco||0) * Number(i.qtde||1)), 0);

  if(!cart || cart.length===0) return (
    <div style={{maxWidth:900, margin:'40px auto', fontFamily:'Arial, sans-serif'}}>
      <h1>Seu carrinho está vazio</h1>
      <p><Link href="/"><a>Voltar à loja</a></Link></p>
    </div>
  );

  return (
    <div style={{maxWidth:900, margin:'40px auto', fontFamily:'Arial, sans-serif'}}>
      <h1>Seu Carrinho</h1>
      <div style={{display:'grid', gap:12}}>
        {cart.map(item=>(
          <div key={item.id} style={{display:'flex', gap:12, alignItems:'center', border:'1px solid #eee', padding:12, borderRadius:8}}>
            <img src={item.imagem||'/placeholder.png'} style={{width:90, height:90, objectFit:'cover', borderRadius:6}}/>
            <div style={{flex:1}}>
              <div style={{fontWeight:700}}>{item.nome}</div>
              <div>{formatMoney(item.preco)}</div>
              <div style={{marginTop:8}}>
                <button onClick={()=>changeQty(item.id, -1)} style={{marginRight:6}}>-</button>
                <span style={{marginRight:6}}>{item.qtde || 1}</span>
                <button onClick={()=>changeQty(item.id, +1)}>+</button>
                <button onClick={()=>removeItem(item.id)} style={{marginLeft:12, color:'#c00'}}>Remover</button>
              </div>
            </div>
            <div style={{width:140, textAlign:'right'}}>
              <div style={{fontWeight:700}}>{formatMoney((item.preco||0)*(item.qtde||1))}</div>
            </div>
          </div>
        ))}
      </div>

      <div style={{marginTop:20, textAlign:'right'}}>
        <div style={{fontSize:18}}>Total: <strong>{formatMoney(total)}</strong></div>
        <button onClick={()=>{ localStorage.setItem('checkout_cart', JSON.stringify(cart)); router.push('/checkout') }} style={{marginTop:12, padding:'10px 18px', background:'#0b79d0', color:'#fff', border:0, borderRadius:6}}>Finalizar compra</button>
      </div>
    </div>
  )
}
