import 'dotenv/config';
import bcrypt from 'bcryptjs';
import {connectDB} from '../config/db.js';
import {Admin} from '../models/index.js';
if(!process.env.ADMIN_EMAIL||!process.env.ADMIN_PASSWORD||!process.env.ADMIN_NAME)throw new Error('Set ADMIN_NAME, ADMIN_EMAIL and ADMIN_PASSWORD in backend/.env');
if(process.env.ADMIN_PASSWORD.length<12)throw new Error('ADMIN_PASSWORD must be at least 12 characters');
await connectDB();
const email=process.env.ADMIN_EMAIL.toLowerCase();
const existing=await Admin.findOne({email});
if(existing){console.log('Admin already exists. No changes made.');process.exit(0);}
const passwordHash=await bcrypt.hash(process.env.ADMIN_PASSWORD,12);
await Admin.create({name:process.env.ADMIN_NAME,email,passwordHash,role:'super_admin'});
console.log(`Super admin created: ${email}`);process.exit(0);
