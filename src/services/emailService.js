import nodemailer from 'nodemailer';

function createTransport(){
  if(!process.env.SMTP_HOST||!process.env.SMTP_USER||!process.env.SMTP_PASS)return null;
  return nodemailer.createTransport({
    host:process.env.SMTP_HOST,
    port:Number(process.env.SMTP_PORT)||587,
    secure:process.env.SMTP_SECURE==='true',
    auth:{user:process.env.SMTP_USER,pass:process.env.SMTP_PASS}
  });
}

function brandedHtml(title,body){
  return `<div style="font-family:Inter,Arial,sans-serif;max-width:640px;margin:auto;border:1px solid #e8eff7;border-radius:16px;overflow:hidden"><div style="background:#1769D2;color:white;padding:24px 28px"><strong style="font-size:20px">FourhubDigital</strong></div><div style="padding:28px;color:#172B4D"><h1 style="font-size:22px">${title}</h1>${body}<p style="margin-top:28px;color:#64748b;font-size:13px">FourhubDigital — Your Brand. Our Digital Expertise.</p></div></div>`;
}

export async function sendEnquiryEmails(enquiry){
  const transport=createTransport();
  if(!transport)return {configured:false};
  const from=process.env.SMTP_FROM||process.env.SMTP_USER;
  const adminEmail=process.env.ADMIN_EMAIL;
  if(adminEmail)await transport.sendMail({from,to:adminEmail,subject:`New website enquiry: ${enquiry.name}`,html:brandedHtml('New enquiry received',`<p><b>Name:</b> ${enquiry.name}</p><p><b>Email:</b> ${enquiry.email}</p><p><b>Phone:</b> ${enquiry.phone||'Not provided'}</p><p><b>Service:</b> ${enquiry.service||'Not specified'}</p><p><b>Budget:</b> ${enquiry.budget||'Not specified'}</p><p><b>Message:</b><br>${enquiry.message}</p>`)});
  const result=await transport.sendMail({from,to:enquiry.email,subject:'Thank you for contacting FourhubDigital',html:brandedHtml('Thank you for your enquiry',`<p>Hi ${enquiry.name},</p><p>We have received your enquiry and will review it shortly. Our team will contact you to discuss your goals.</p><p><b>Your enquiry:</b><br>${enquiry.message}</p>`)});
  return {configured:true,messageId:result.messageId};
}
