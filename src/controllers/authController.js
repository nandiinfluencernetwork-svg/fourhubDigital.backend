import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import {z} from 'zod';
import {Admin} from '../models/index.js';
const loginSchema=z.object({email:z.string().email(),password:z.string().min(1)});
export async function login(req,res){
 const parsed=loginSchema.safeParse(req.body); if(!parsed.success)return res.status(400).json({message:'Enter a valid email and password'});
 const email=parsed.data.email.toLowerCase(); const admin=await Admin.findOne({email}).select('+passwordHash');
 if(!admin||!admin.active||!(await bcrypt.compare(parsed.data.password,admin.passwordHash)))return res.status(401).json({message:'Invalid login credentials'});
 admin.lastLoginAt=new Date(); await admin.save();
 const token=jwt.sign({sub:admin.id,role:admin.role},process.env.JWT_SECRET,{expiresIn:process.env.JWT_EXPIRES_IN||'12h'});
 res.json({token,admin:{id:admin.id,name:admin.name,email:admin.email,role:admin.role}});
}
export function me(req,res){res.json({admin:req.admin});}
