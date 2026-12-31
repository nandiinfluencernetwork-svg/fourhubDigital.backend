import {z} from 'zod';
import {Enquiry} from '../models/index.js';
import {sendEnquiryEmails} from '../services/emailService.js';
const schema=z.object({name:z.string().trim().min(2).max(100),email:z.string().email(),phone:z.string().max(30).optional().or(z.literal('')),business:z.string().max(150).optional(),service:z.string().optional(),budget:z.string().optional(),message:z.string().trim().min(10).max(3000)});
export async function createEnquiry(req,res,next){
  const p=schema.safeParse(req.body);
  if(!p.success)return res.status(400).json({message:'Please check the enquiry details',errors:p.error.flatten()});
  try{
    const item=await Enquiry.create(p.data);
    let email;
    try{email=await sendEnquiryEmails(p.data);}catch(error){email={configured:true,delivered:false,error:'SMTP delivery failed'};}
    res.status(201).json({message:'Thank you. Your enquiry has been received.',enquiryId:item.id,email});
  }catch(error){next(error);}
}
