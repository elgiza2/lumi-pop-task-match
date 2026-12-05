import {createFileRoute} from '@tanstack/react-router';
import {useEffect,useRef,useState} from 'react';
import useEmblaCarousel from 'embla-carousel-react';
import {ArrowLeft,ArrowRight,Check,Gem,Pickaxe,RotateCw} from 'lucide-react';
import {useServerFn} from '@tanstack/react-start';
import {toast} from 'sonner';
import {AppScreen} from '@/components/gram/AppScreen';
import {Button} from '@/components/ui/button';
import {useCharacter} from '@/components/experience/ThemeProvider';
import {characters,experienceHead} from '@/lib/experience';
import {characterPurchase} from '@/lib/character-purchase';
import {GramIcon} from '@/components/gram/GramIcon';
import {Companion} from '@/components/experience/Companion';
import {useCeyoPayment} from '@/hooks/use-ceyo-account';
import {useQuery} from '@tanstack/react-query';
import {readCeyoAvailability,saveCeyoCharacter} from '@/lib/ceyo.functions';
export const Route=createFileRoute('/characters')({head:()=>experienceHead('Characters','Choose your original CEYO companion and pay securely in GRAM.'),component:CharactersPage});
function CharactersPage(){const {ready}=useCharacter();return <AppScreen>{ready?<CharacterCollection/>:<div className="character-fullscreen"/>}</AppScreen>}
function CharacterCollection(){
 const {character,select}=useCharacter();const readAvailability=useServerFn(readCeyoAvailability);const availability=useQuery({queryKey:["ceyo-availability"],queryFn:()=>readAvailability(),refetchInterval:15000});const payment=useCeyoPayment();const save=useServerFn(saveCeyoCharacter);
 const [index,setIndex]=useState(Math.max(0,characters.findIndex(x=>x.id===character)));
 const [emblaRef,embla]=useEmblaCarousel({align:'center',containScroll:false,startIndex:index});
 const wheelAt=useRef(0);const [pending,setPending]=useState<string|null>(null);
 useEffect(()=>{if(!embla)return;const change=()=>{const i=embla.selectedScrollSnap();setIndex(i);const item=characters[i];if(item)select(item.id)};embla.on('select',change);return()=>{embla.off('select',change)}},[embla,select]);
 const current=characters[index]??characters[0];const offer=characterPurchase(current.id);const owned=payment.account.data?.owned.includes(current.id)??offer.free;
 const stock=availability.data?.characters.find(x=>x.character_id===current.id);const soldOut=stock?.capacity!=null&&stock.claimed>=stock.capacity;
 const purchase=async()=>{try{const id=await payment.pay('character',current.id);if(id){setPending(id);toast.info('Payment sent. Confirm after network processing.')}}catch(e){toast.error(e instanceof Error?e.message:'Payment failed')}};
 const confirm=async()=>{if(!pending)return;try{const r=await payment.check(pending);if(r.status==='confirmed'){setPending(null);toast.success('Character unlocked')}else toast.info('Transfer is still awaiting confirmation')}catch(e){toast.error(e instanceof Error?e.message:'Confirmation failed')}};
 return <section className="character-fullscreen" aria-label="Character collection" onWheel={e=>{if(Math.abs(e.deltaX)<20||Date.now()-wheelAt.current<450)return;wheelAt.current=Date.now();e.deltaX>0?embla?.scrollNext():embla?.scrollPrev()}}>
  <div className="character-page-viewport" ref={emblaRef}><div className="character-page-track">{characters.map((item,i)=><article key={item.id} className={`character-page-slide ${i===index?'is-selected':''}`} aria-hidden={i!==index}>
   <div className="character-hero-avatar">{Math.abs(i-index)<=1&&<Companion type={item.id} size={250} paused={i!==index}/>}</div><h1>{item.name}</h1>
  </article>)}</div></div>
  <div className="character-offer" key={current.id}>
   <div className="character-upgrades">
    <div><strong>+{offer.upgrades.mining}%</strong><span><Pickaxe/>Mining</span></div>
    <div><strong>+{offer.upgrades.spins}</strong><span><RotateCw/>Daily spins</span></div>
    <div><strong>+{offer.upgrades.rewards}%</strong><span><Gem/>Spin rewards</span></div>
   </div>
   {!offer.free&&<div className="character-rarity"><div><Gem/><strong>{current.rarity} edition</strong><span>{stock?`${stock.claimed.toLocaleString()} / ${stock.capacity?.toLocaleString()} claimed`:'Checking availability'}</span></div><p>Rare NFT at airdrop <small>Planned · allocation not guaranteed</small></p>{stock?.capacity&&<progress value={stock.claimed} max={stock.capacity}/>}</div>}
   <Button className="character-buy" disabled={payment.busy||(!owned&&soldOut)} onClick={()=>{if(pending){void confirm();return}if(owned){if(!payment.account.initData){toast.error('Open CEYO in Telegram to equip your character');return}void save({data:{initData:payment.account.initData,character:current.id}}).then(async()=>{await payment.account.refetch();toast.success('Character equipped')}).catch(e=>toast.error(e.message));return}void purchase()}}>
    <span>{pending?'Confirm payment':owned?(payment.account.data?.equipped===current.id?'Equipped':offer.free?'Free · Equip':'Equip character'):soldOut?'Sold out':'Unlock character'}</span><span>{owned?<Check/>:<><GramIcon className="size-5"/>{offer.price.toLocaleString('en-US')}</>}</span>
   </Button>
  </div>
  <div className="character-switcher"><Button variant="ghost" size="icon" aria-label="Previous character" disabled={index===0} onClick={()=>embla?.scrollPrev()}><ArrowLeft/></Button><div className="character-selector">{characters.map((item,i)=><Button key={item.id} variant="ghost" className="character-selector-item" aria-label={`Select ${item.name}`} aria-pressed={i===index} onClick={()=>embla?.scrollTo(i)}>{item.name}</Button>)}</div><Button variant="ghost" size="icon" aria-label="Next character" disabled={index===characters.length-1} onClick={()=>embla?.scrollNext()}><ArrowRight/></Button></div>
 </section>
}
