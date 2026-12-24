import {createClient} from 'https://esm.sh/@supabase/supabase-js@2';
Deno.serve(async req=>{
 const secret=Deno.env.get('WEBHOOK_SECRET');
 if(!secret||req.headers.get('x-secret')!==secret) return new Response('non',{status:401});
 const {record:o}=await req.json();
 const db=createClient(Deno.env.get('SUPABASE_URL')!,Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
 let error=null;
 if(o.status==='annulee') ({error}=await db.from('missions').update({statut:'annulee'}).eq('order_id',o.id).neq('statut','livree'));
 else if(o.status==='confirmee'&&o.delivery_mode!=='retrait') ({error}=await db.from('missions').upsert({order_id:o.id,order_ref:o.order_ref,client:o.customer_name,telephone:o.phone,zone:o.zone,adresse:o.address,repere:o.landmark,articles:o.items,total:o.total,frais:o.delivery_fee,paiement:o.pay_method,paye:o.pay_status==='verifie'},{onConflict:'order_id',ignoreDuplicates:true}));
 return new Response(error?error.message:'ok',{status:error?500:200});
});
