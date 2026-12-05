import {createFileRoute} from '@tanstack/react-router';
import {useRef,useState} from 'react';
import {useServerFn} from '@tanstack/react-start';
import {Gift,RotateCw,Sparkles} from 'lucide-react';
import {toast} from 'sonner';
import {AppScreen} from '@/components/gram/AppScreen';
import {Button} from '@/components/ui/button';
import {GramIcon} from '@/components/gram/GramIcon';
import {experienceHead} from '@/lib/experience';
import {spinModes,spinOdds,type SpinMode} from '@/lib/ceyo-economy';
import {useCeyoPayment} from '@/hooks/use-ceyo-account';
import {claimReferralSpin,claimCharacterSpin} from '@/lib/ceyo.functions';
export const Route=createFileRoute('/spin')({head:()=>experienceHead('Spin','Referral and GRAM spins with published CEYO odds.'),component:SpinPage});
function SpinPage(){const payment=useCeyoPayment();const referralSpin=useServerFn(claimReferralSpin);const characterSpin=useServerFn(claimCharacterSpin);const [spinning,setSpinning]=useState(false);const [mode,setMode]=useState<SpinMode>('referral');const [pending,setPending]=useState<string|null>(null);const [result,setResult]=useState<number|null>(null);const reel=useRef<HTMLDivElement>(null);const selected=spinModes.find(x=>x.id===mode)??spinModes[0];const spins=payment.account.data?.spins??0;const dailySpins=payment.account.data?.dailySpins??0;
 const reveal=(reward:number)=>{setResult(null);const target=selected.rewards.findIndex(x=>x===reward);const element=reel.current;if(!element){setResult(reward);return}const animation=element.animate([{transform:'translateX(0)'},{transform:`translateX(${-((15+Math.max(0,target))*116)}px)`}],{duration:matchMedia('(prefers-reduced-motion: reduce)').matches?1:2600,easing:'cubic-bezier(.12,.75,.15,1)',fill:'forwards'});animation.onfinish=()=>setResult(reward)};
 const spin=async()=>{setSpinning(true);try{if(mode==='referral'){if(!payment.account.initData)throw new Error('Open CEYO in Telegram to spin.');const r=await (dailySpins>0?characterSpin:referralSpin)({data:{initData:payment.account.initData}});reveal(Number(r.reward));await payment.account.refetch();return}if(pending){const r=await payment.check(pending);if(r.status==='confirmed'){setPending(null);reveal(Number(r.reward))}else toast.info('Awaiting network confirmation');return}const id=await payment.pay('spin',mode);if(id){setPending(id);toast.info('Payment sent. Confirm when processed.')}}catch(e){toast.error(e instanceof Error?e.message:'Spin unavailable')}finally{setSpinning(false)}};
 return <AppScreen><section className="cx-spin-head" data-enter><small>Spins</small><h1>{spins+dailySpins}<span> free</span></h1><p>{dailySpins?`${dailySpins} daily character spin${dailySpins>1?'s':''} ready`:'1 verified friend = 1 free spin'}</p></section>
 <div className="spin-mode-grid" role="group" aria-label="Spin modes">{spinModes.map(item=><Button key={item.id} variant="ghost" aria-pressed={mode===item.id} onClick={()=>{setMode(item.id);setResult(null);setPending(null)}}>{item.id==='referral'?<Gift/>:item.id==='epic'?<Sparkles/>:<RotateCw/>}<span>{item.name.replace(' spin','')}</span><span className="spin-mode-price">{item.price?<><GramIcon className="size-3"/>{item.price}</>:`${spins+dailySpins} free`}</span></Button>)}</div>
 <div className="spin-window"><div className="spin-pointer"/><div className="spin-reel" ref={reel}>{Array.from({length:25},(_,i)=>{const reward=selected.rewards[i%selected.rewards.length]??0;return <div className="spin-prize" key={i}><strong>{reward}</strong><small>CEYO</small></div>})}</div><div className="spin-selection"/></div>
 <div className="spin-probabilities">{selected.rewards.map((reward,i)=><span key={reward}><strong>{reward}</strong><small>{spinOdds[i]}%</small></span>)}</div>
 {result!=null&&<div role="status" className="spin-result"><Sparkles className="size-5"/>+{result} CEYO</div>}
 <Button disabled={payment.busy||spinning||(mode==='referral'&&spins+dailySpins<1)} onClick={spin} className="primary-action w-full">{payment.busy?'Processing…':mode==='referral'?(dailySpins?'Use daily character spin':spins?'Use referral spin':'Invite a friend to unlock'):pending?'Confirm payment':<><GramIcon className="size-5"/>Spin for {selected.price} GRAM</>}</Button>
 <p className="spin-note">Every verified referral grants one free spin. Paid rewards are credited only after network confirmation.</p></AppScreen>}
