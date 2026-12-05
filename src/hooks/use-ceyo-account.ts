import {useEffect,useState} from 'react';
import {useQuery,useQueryClient} from '@tanstack/react-query';
import {useServerFn} from '@tanstack/react-start';
import {useTonConnectUI} from '@tonconnect/ui-react';
import {getWebApp} from '@/lib/telegram';
import {readCeyoAccount,createCeyoOrder,confirmCeyoOrder} from '@/lib/ceyo.functions';
export function useCeyoAccount(){
 const [initData,setInitData]=useState('');useEffect(()=>setInitData(getWebApp()?.initData??''),[]);
 const read=useServerFn(readCeyoAccount);const query=useQuery({queryKey:['ceyo-account',Boolean(initData)],queryFn:()=>read({data:{initData}}),enabled:Boolean(initData),staleTime:15000,retry:false});
 return {...query,initData};
}
export function useCeyoPayment(){
 const account=useCeyoAccount();const [wallet]=useTonConnectUI();const create=useServerFn(createCeyoOrder);const confirm=useServerFn(confirmCeyoOrder);const client=useQueryClient();const [busy,setBusy]=useState(false);
 async function refresh(){await Promise.all([client.invalidateQueries({queryKey:['ceyo-account']}),client.invalidateQueries({queryKey:['ceyo-v2-mining']}),client.invalidateQueries({queryKey:['ceyo-availability']})]);}
 async function check(orderId:string){setBusy(true);try{const result=await confirm({data:{initData:account.initData,orderId}});await refresh();return result;}finally{setBusy(false);}}
 async function pay(kind:'character'|'campaign'|'spin'|'pass',item:string,url?:string,name?:string){
  if(!account.initData)throw new Error('Open CEYO in Telegram to pay.');
  if(!wallet.wallet){await wallet.openModal();return null;}
  if(wallet.wallet.account.chain!=='-239')throw new Error('Connect a TON mainnet wallet.');
  setBusy(true);try{const order=await create({data:{initData:account.initData,kind,item,...(url?{url}:{}),...(name?{name}:{})}});await wallet.sendTransaction(order.transaction);await refresh();return order.id;}finally{setBusy(false);}
 }
 return {pay,check,busy,account};
}
