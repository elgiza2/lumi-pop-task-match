import {createFileRoute,Link} from '@tanstack/react-router';
import {useQuery} from '@tanstack/react-query';
import {useServerFn} from '@tanstack/react-start';
import {useState} from 'react';
import {toast} from 'sonner';
import {Check,Send,Wallet,Users,RefreshCw} from 'lucide-react';
import {AppScreen} from '@/components/gram/AppScreen';
import {Button} from '@/components/ui/button';
import {experienceHead} from '@/lib/experience';
import {openTelegramLink} from '@/lib/telegram';
import {readPassRequirements,claimCeyoPass,verifyPassRequirements,readCeyoAvailability} from '@/lib/ceyo.functions';
import {useCeyoPayment} from '@/hooks/use-ceyo-account';
import {PASS_CAPACITY} from '@/lib/ceyo-benefits';
import coinArt from '@/assets/ceyo/coin.png.asset.json';
export const Route=createFileRoute('/pass')({head:()=>experienceHead('Whitelist','Reserve a CEYO whitelist Pass with verified TON payment, community membership and one friend.'),component:PassPage});
function PassPage(){
 const read=useServerFn(readPassRequirements),claim=useServerFn(claimCeyoPass),verify=useServerFn(verifyPassRequirements),readAvailability=useServerFn(readCeyoAvailability);
 const payment=useCeyoPayment();const [orders,setOrders]=useState<Record<string,string>>({});const [checking,setChecking]=useState(false);
 const requirements=useQuery({queryKey:['ceyo-pass-requirements'],queryFn:()=>read(),staleTime:30000});
 const availability=useQuery({queryKey:['ceyo-availability'],queryFn:()=>readAvailability(),refetchInterval:10000});
 const account=payment.account.data,done=new Set(account?.completed??[]),list=requirements.data??[];
 const refresh=async()=>{if(!payment.account.initData){toast.error('Open CEYO in Telegram to verify');return}setChecking(true);try{await verify({data:{initData:payment.account.initData}});await payment.account.refetch()}catch(e){toast.error(e instanceof Error?e.message:'Verification unavailable')}finally{setChecking(false)}};
 const act=async(item:(typeof list)[number])=>{try{if(item.kind==='payment'){const pending=orders[item.id]??account?.pending.find(x=>x.kind==='pass'&&x.item===item.id)?.id;if(pending){const r=await payment.check(pending);if(r.status==='pending')toast.info('Awaiting network confirmation');return}const id=await payment.pay('pass',item.id);if(id)setOrders(x=>({...x,[item.id]:id}))}else if(item.url)openTelegramLink(item.url)}catch(e){toast.error(e instanceof Error?e.message:'Unable to continue')}};
 const joined=availability.data?.passes;
 return <AppScreen><section className="gold-pass" data-enter><span className="gold-pass-brand">CEYO</span><h2>WHITELIST PASS</h2><img src={coinArt.url} alt="CEYO coin" width="120" height="120"/><div className="gold-pass-number">{account?.pass?'RESERVED':'50,000'}</div><p className="gold-pass-status">{account?.pass?'Verified holder':'Limited edition'}</p></section>
 <div className="pass-capacity"><div><strong>{joined==null?'—':joined.toLocaleString('en-US')} joined</strong><span>of 50,000</span></div><progress value={joined??0} max={PASS_CAPACITY}/><small>Live verified reservations</small></div>
 <div className="pass-requirement-heading"><h3>Reserve your place</h3><Button variant="ghost" size="icon" aria-label="Verify Pass requirements" disabled={checking} onClick={()=>void refresh()}><RefreshCw className={checking?'animate-spin':''}/></Button></div>
 {requirements.error?<p role="alert">Unable to load conditions. Please retry.</p>:<div className="ios-group cx-reqs">{list.map(item=>{const Icon=item.kind==='payment'?Wallet:item.kind==='referral'?Users:Send;const ok=done.has(item.id);return <div className="ios-row" key={item.id}><span className="cx-req-icon"><Icon/></span><span className="ios-text"><strong>{item.title}</strong><small>{ok?'Verified':item.kind==='payment'?'Network-confirmed payment':item.kind==='referral'?'One verified friend':'@ceyomini'}</small></span>{ok?<span className="cx-req-done"><Check/></span>:item.kind==='referral'?<Button asChild variant="secondary" className="ios-pill"><Link to="/invite">Invite</Link></Button>:<Button className="ios-pill" disabled={payment.busy} onClick={()=>void act(item)}>{orders[item.id]||account?.pending.some(x=>x.item===item.id)?'Check':item.kind==='payment'?'Pay':'Join'}</Button>}</div>})}</div>}
 <Button disabled={!list.length||checking||payment.busy||account?.pass||joined===PASS_CAPACITY} className="primary-action w-full mt-4" onClick={async()=>{setChecking(true);try{const r=await claim({data:{initData:payment.account.initData}});if(r.issued){toast.success('Pass reserved');await payment.account.refetch();await availability.refetch()}else{await payment.account.refetch();toast.info('Complete payment, join the community and invite one verified friend')}}catch(e){toast.error(e instanceof Error?e.message:'Unable to reserve Pass')}finally{setChecking(false)}}}>{account?.pass?'Pass reserved':checking?'Checking requirements…':'Reserve the Pass'}</Button>
 </AppScreen>}
