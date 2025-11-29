import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';

export default function ProdutoPage(){
  const router = useRouter();
  const { id } = router.query;
  const [produto, setProduto] = useState(null);
  useEffect(()=>{
    if(!id) return;
    fetch(`/api/produto?id=${encodeURIComponent(id)}`).then(r=>r.json()).then(setProduto).catch(console.error);
  },[id]);
  if(!produto) return <div style={{padding:20}}>Carregando...</div>;
  return (
    <div style={{maxWidth:900, margin:'40px auto', fontFamily:'Arial, sans-serif'}}>
      <h1>{produto.nome}</h1>
      <img src={produto.imagem || '/placeholder.png'} style={{width:300, height:300, objectFit:'cover'}}/>
      <p style={{fontWeight:700,fontSize:20}}>R$ {Number(produto.preco||0).toFixed(2)}</p>
      <p>Estoque: {produto.estoque ?? '-'}</p>
      <button style={{padding:10, background:'#0b79d0', color:'#fff', border:0, borderRadius:6}}>Adicionar ao carrinho</button>
    </div>
  )
}
