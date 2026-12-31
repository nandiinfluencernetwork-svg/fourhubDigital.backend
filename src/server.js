import 'dotenv/config';
import express from 'express';import cors from 'cors';import helmet from 'helmet';import rateLimit from 'express-rate-limit';
import {connectDB} from './config/db.js';import api from './routes/index.js';
if(!process.env.JWT_SECRET||process.env.JWT_SECRET.length<32)throw new Error('JWT_SECRET must be at least 32 characters');
const app=express();app.disable('x-powered-by');app.use(helmet());
const origins=(process.env.CLIENT_ORIGIN||'http://localhost:5173').split(',').map(x=>x.trim());
const isAllowedOrigin=(origin)=>!origin||origins.includes(origin)||(
  process.env.NODE_ENV!=='production'&&/^https?:\/\/(localhost|127\.0\.0\.1):\d+$/.test(origin)
);
app.use(cors({origin(origin,cb){if(isAllowedOrigin(origin))return cb(null,true);return cb(new Error(`Origin not allowed by CORS: ${origin}`));},methods:['GET','POST','PATCH','DELETE','OPTIONS'],allowedHeaders:['Content-Type','Authorization']}));
app.use(express.json({limit:'1mb'}));app.use('/api',rateLimit({windowMs:15*60*1000,limit:300,standardHeaders:true,legacyHeaders:false}));
app.get('/api/health',(req,res)=>res.json({status:'ok',service:'FourhubDigital API'}));app.use('/api',api);
app.use((err,req,res,next)=>{console.error(err);if(err.name==='ValidationError')return res.status(400).json({message:'Validation failed',details:err.message});if(err.code===11000)return res.status(409).json({message:'A record with this unique value already exists'});res.status(500).json({message:process.env.NODE_ENV==='production'?'Server error':err.message});});
const port=Number(process.env.PORT)||5000;await connectDB();app.listen(port,()=>console.log(`FourhubDigital API listening on ${port}`));
