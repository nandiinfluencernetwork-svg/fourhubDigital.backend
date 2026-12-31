import {Router} from 'express';
import {z} from 'zod';
import {requireAuth,allowRoles} from '../middleware/auth.js';
export function crudRouter(Model,{publicList=false}={}){
 const r=Router();
 if(publicList) r.get('/public',async(req,res,next)=>{try{const rows=await Model.find({active:{$ne:false},published:{$ne:false},status:{$nin:['draft','disabled','inactive']}}).sort({sortOrder:1,createdAt:-1}).limit(100);res.json(rows);}catch(e){next(e);}});
 if(publicList) r.get('/public/:slug',async(req,res,next)=>{try{const item=await Model.findOne({slug:req.params.slug,active:{$ne:false},published:{$ne:false},status:{$nin:['draft','disabled','inactive']}});if(!item)return res.status(404).json({message:'Resource not found'});res.json(item);}catch(e){next(e);}});
 r.use(requireAuth);
 r.get('/',async(req,res,next)=>{try{const page=Math.max(1,Number(req.query.page)||1),limit=Math.min(100,Math.max(1,Number(req.query.limit)||50));const [items,total]=await Promise.all([Model.find().sort({createdAt:-1}).skip((page-1)*limit).limit(limit),Model.countDocuments()]);res.json({items,total,page,pages:Math.ceil(total/limit)});}catch(e){next(e);}});
 r.get('/:id',async(req,res,next)=>{try{const item=await Model.findById(req.params.id);if(!item)return res.status(404).json({message:'Record not found'});res.json(item);}catch(e){next(e);}});
 r.post('/',allowRoles('super_admin','admin','editor'),async(req,res,next)=>{try{const item=await Model.create(req.body);res.status(201).json(item);}catch(e){next(e);}});
 r.patch('/:id',allowRoles('super_admin','admin','editor'),async(req,res,next)=>{try{const item=await Model.findByIdAndUpdate(req.params.id,req.body,{new:true,runValidators:true});if(!item)return res.status(404).json({message:'Record not found'});res.json(item);}catch(e){next(e);}});
 r.delete('/:id',allowRoles('super_admin','admin'),async(req,res,next)=>{try{const item=await Model.findByIdAndDelete(req.params.id);if(!item)return res.status(404).json({message:'Record not found'});res.json({message:'Deleted'});}catch(e){next(e);}});
 return r;
}
