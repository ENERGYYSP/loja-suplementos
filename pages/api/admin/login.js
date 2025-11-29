import jwt from 'jsonwebtoken';

export default function handler(req, res){
  if(req.method !== 'POST') return res.status(405).end();
  const { user, pass } = req.body;
  if(user === process.env.ADMIN_USER && pass === process.env.ADMIN_PASS){
    const token = jwt.sign({ user }, process.env.JWT_SECRET, { expiresIn: '8h' });
    res.status(200).json({ token });
  }else{
    res.status(401).json({ error: 'Credenciais inválidas' });
  }
}
