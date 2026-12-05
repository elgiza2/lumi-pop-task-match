import {useState} from 'react';
import {Plus} from 'lucide-react';
import {toast} from 'sonner';
import {useQueryClient} from '@tanstack/react-query';
import {Button} from '@/components/ui/button';
import {Drawer,DrawerContent,DrawerTitle,DrawerDescription} from '@/components/ui/drawer';
import {GramIcon} from '@/components/gram/GramIcon';
import {TASK_CAMPAIGN_TIERS} from '@/lib/task-campaign';
import {useCeyoPayment} from '@/hooks/use-ceyo-account';
export function TaskCampaign(){
 const [open,setOpen]=useState(false);const [order,setOrder]=useState<string|null>(null);const [saved,setSaved]=useState(false);const [target,setTarget]=useState<number>(TASK_CAMPAIGN_TIERS[0].target);
 const payment=useCeyoPayment();const client=useQueryClient();const tier=TASK_CAMPAIGN_TIERS.find(t=>t.target===target)??TASK_CAMPAIGN_TIERS[0];
 return <><Button variant="secondary" className="add-task-action" onClick={()=>setOpen(true)}><Plus/> Add task</Button>
 <Drawer open={open} onOpenChange={o=>{setOpen(o);if(!o){setSaved(false);setOrder(null)}}} shouldScaleBackground={false}><DrawerContent className="ceyo-sheet"><DrawerTitle>Add task</DrawerTitle><DrawerDescription>Goes live as soon as the payment is confirmed.</DrawerDescription>
 {saved?<p role="status" className="campaign-live">Your task is live</p>:order?<Button className="primary-action" disabled={payment.busy} onClick={async()=>{try{const result=await payment.check(order);if(result.status==='confirmed'){setSaved(true);await client.invalidateQueries()}else toast.info('Awaiting network confirmation')}catch(e){toast.error(e instanceof Error?e.message:'Confirmation failed')}}}>Confirm payment</Button>:
 <form className="campaign-form" onSubmit={async e=>{e.preventDefault();const f=new FormData(e.currentTarget);const url=String(f.get('url')??'');const name=String(f.get('name')??'').trim();try{const id=await payment.pay('campaign',String(tier.target),url,name);if(id)setOrder(id)}catch(error){toast.error(error instanceof Error?error.message:'Payment failed')}}}>
  <label>Task name<input name="name" maxLength={60} placeholder="Join our channel" required/></label>
  <label>Link<input name="url" type="url" placeholder="https://" required/></label>
  <div className="campaign-tiers" role="radiogroup" aria-label="Audience">{TASK_CAMPAIGN_TIERS.map(t=><button type="button" role="radio" aria-checked={t.target===target} key={t.target} onClick={()=>setTarget(t.target)}><strong>{t.target.toLocaleString('en-US')}</strong><span>users</span><em><GramIcon className="size-3.5"/>{t.price} TON</em></button>)}</div>
  <Button type="submit" disabled={payment.busy} className="primary-action">{payment.busy?'Processing…':<><GramIcon className="size-5"/>Pay {tier.price} TON</>}</Button>
 </form>}
 </DrawerContent></Drawer></>
}
