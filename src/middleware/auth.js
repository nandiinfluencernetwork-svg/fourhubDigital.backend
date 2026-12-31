import jwt from 'jsonwebtoken';
import {Admin} from '../models/index.js';
export async function requireAuth(req,res,next){
  try{
    const token=(req.headers.authorization||'').replace(/^Bearer\s+/i,'');
    if(!token) return res.status(401).json({message:'Authentication required'});
    const payload=jwt.verify(token,process.env.JWT_SECRET);
    const admin=await Admin.findById(payload.sub).select('name email role active');
    if(!admin||!admin.active) return res.status(401).json({message:'Admin account unavailable'});
    req.admin=admin; next();
  }catch{ return res.status(401).json({message:'Invalid or expired session'}); }
}
export function allowRoles(...roles){return (req,res,next)=>roles.includes(req.admin?.role)?next():res.status(403).json({message:'Insufficient permissions'});}
