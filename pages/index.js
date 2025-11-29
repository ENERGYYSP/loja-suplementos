import { useEffect, useState } from 'react';
import Link from 'next/link';

export default function Home(){
  const [produtos, setProdutos] = useState([]);
  const [busca, setBusca] = useState('');
  useEffect(()=>{
    fetch('/api/produtos').then(r=>r.json()).then(setProdutos).catch(err=>console.error(err));
  },[]);
  const filtrados = produtos.filter(p=>p.nome?.toLowerCase().includes(busca.toLowerCase()));
  return (
    <div style={{maxWidth:900, margin:'40px auto', fontFamily:'Arial, sans-serif'}}>
      <h1>Loja de Suplementos</h1>
      <input placeholder="Buscar..." value={busca} onChange={e=>setBusca(e.target.value)} style={{padding:8, width:'100%', marginBottom:16}}/>
      <div style={{display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:12}}>
        {filtrados.map(p=>(
          <div key={p.id} style={{border:'1px solid #ddd', padding:12, borderRadius:8}}>
            <img src={p.imagem||'/placeholder.png'} alt={p.nome} style={{width:'100%', height:140, objectFit:'cover', borderRadius:6}}/>
            <h3>{p.nome}</h3>
            <p style={{fontWeight:700}}>R$ {Number(p.preco||0).toFixed(2)}</p>
            <p>Estoque: {p.estoque ?? '-'}</p>
            <Link href={`/produto/${encodeURIComponent(p.id)}`}><a style={{display:'inline-block', marginTop:8, background:'#0b79d0', color:'#fff', padding:'8px 12px', borderRadius:6, textDecoration:'none'}}>Ver</a></Link>
          </div>
        ))}
      </div>
    </div>
  )
}
