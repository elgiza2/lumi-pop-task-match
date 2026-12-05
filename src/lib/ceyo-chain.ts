import { Address, Cell } from '@ton/core';
export interface ChainTransaction {
 hash: string; success: boolean; aborted?: boolean; utime: number;
 in_msg?: { value?: number | string; bounced?: boolean; destination?: {address:string}; decoded_body?: {text?:string}; raw_body?:string };
}
export function validOrderTransaction(tx: ChainTransaction, order: {id:string; amount_nano:number; created_at:string; expires_at:string}, recipient:string, now:number) {
 try {
  const message=tx.in_msg;
  if(!tx.success || tx.aborted || !message || message.bounced || !message.destination) return false;
  if(!Address.parse(message.destination.address).equals(Address.parse(recipient))) return false;
  if(BigInt(message.value ?? 0)!==BigInt(order.amount_nano)) return false;
  if(tx.utime*1000 < Date.parse(order.created_at)-5000 || tx.utime*1000 > Date.parse(order.expires_at) || now-tx.utime*1000<30000) return false;
  let text=message.decoded_body?.text;
  if(!text && message.raw_body){const slice=Cell.fromBoc(Buffer.from(message.raw_body,'hex'))[0]?.beginParse();if(slice?.loadUint(32)===0) text=slice.loadStringTail();}
  return text===`CEYO:${order.id}`;
 } catch {return false;}
}
