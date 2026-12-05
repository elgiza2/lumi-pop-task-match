import {beginCell} from '@ton/core';
import {supabaseAdmin as db} from '@/integrations/supabase/client.server';
import {telegramIdentity} from './lumi-identity.server';
import {PAYMENT_ADDRESS,toNano} from './payments';
import {characterPurchase} from './character-purchase';
import {characters} from './experience';
import {spinModes,spinReward,secureRoll,type SpinMode} from './ceyo-economy';
import {campaignTier} from './task-campaign';
import {validOrderTransaction,type ChainTransaction} from './ceyo-chain';
import {equippedCharacter} from './ceyo-benefits.server';
import {boostedReward} from './ceyo-benefits';
export async function createOrder(data:{initData:string;kind:'character'|'campaign'|'spin'|'pass';item:string;url?:string|undefined;name?:string|undefined}){
 const user=await telegramIdentity(data.initData);let amount=0;
 if(data.kind==='character') {const character=characters.find(x=>x.id===data.item);if(!character)throw new Error('Unknown character');amount=characterPurchase(character.id).price;const {data:owned}=await db.from('ceyo_v2_character_ownership').select('character_id').eq('player_id',user.id).eq('character_id',data.item).maybeSingle();if(owned)throw new Error('Character already owned');const [catalog,stock]=await Promise.all([db.from('ceyo_v2_character_catalog').select('capacity').eq('character_id',data.item).single(),db.from('ceyo_v2_character_ownership').select('character_id',{count:'exact',head:true}).eq('character_id',data.item)]);if(catalog.error||stock.error)throw new Error('Could not check availability');if(catalog.data.capacity!=null&&(stock.count??0)>=catalog.data.capacity)throw new Error('Character sold out');}
 if(data.kind==='campaign'){if(!data.url?.startsWith('https://'))throw new Error('Use an HTTPS link');const tier=campaignTier(Number(data.item));if(!tier)throw new Error('Choose an audience size');if(!data.name?.trim())throw new Error('Add a task name');amount=tier.price;}
 if(data.kind==='pass'){const {data:req}=await db.from('ceyo_v2_pass_requirements').select('amount,kind,published').eq('id',data.item).single();if(!req?.published||req.kind!=='payment')throw new Error('Requirement unavailable');amount=Number(req.amount);}
 if(data.kind==='spin')amount=spinModes.find(x=>x.id===data.item)?.price??0;
 if(amount<=0)throw new Error('This item does not require payment');
 const {data:order,error}=await db.from('ceyo_v2_orders').insert({player_id:user.id,kind:data.kind,item:data.item,amount_nano:Number(toNano(amount)),details:data.kind==='campaign'?{url:data.url??'',name:(data.name??'').trim().slice(0,60),target:Number(data.item)}:{}}).select('id,amount_nano,expires_at').single();
 if(error)throw new Error('Could not create payment');
 return {id:order.id,amount,transaction:{validUntil:Math.floor(Date.parse(order.expires_at)/1000),messages:[{address:PAYMENT_ADDRESS,amount:String(order.amount_nano),payload:beginCell().storeUint(0,32).storeStringTail(`CEYO:${order.id}`).endCell().toBoc().toString('base64')}]}};
}
export async function confirmOrder(data:{initData:string;orderId:string}){
 const user=await telegramIdentity(data.initData);const {data:order,error}=await db.from('ceyo_v2_orders').select('*').eq('id',data.orderId).eq('player_id',user.id).single();
 if(error||!order)throw new Error('Payment not found');if(order.status==='confirmed')return {status:'confirmed',reward:Number(order.reward)};
 const response=await fetch(`https://tonapi.io/v2/blockchain/accounts/${PAYMENT_ADDRESS}/transactions?limit=100`);
 if(!response.ok)throw new Error('Network confirmation unavailable. Retry shortly.');
 const body=await response.json() as {transactions?:ChainTransaction[]};
 const match=body.transactions?.find(tx=>validOrderTransaction(tx,order,PAYMENT_ADDRESS,Date.now()));
 if(!match)return {status:'pending',reward:0};
 const reward=order.kind==='spin'?boostedReward(spinReward(order.item as SpinMode,secureRoll()),await equippedCharacter(user.id)):0;
 const {data:result,error:settle}=await db.rpc('ceyo_v2_settle_order',{p_order:order.id,p_player:user.id,p_hash:match.hash,p_reward:reward});
 if(settle)throw new Error('Could not settle payment. Retry confirmation.');return result as {status:string;reward:number};
}
