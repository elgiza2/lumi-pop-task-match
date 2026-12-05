import { createFileRoute } from '@tanstack/react-router';
import { Check, Pickaxe, Wallet, Users, Gem, Rocket } from 'lucide-react';
import { AppScreen } from '@/components/gram/AppScreen';
import { PageHeader } from '@/components/experience/PageHeader';
import { experienceHead } from '@/lib/experience';
export const Route = createFileRoute('/roadmap')({head:()=>experienceHead('Roadmap','CEYO mining, community and planned airdrop milestones.'),component:RoadmapPage});
function RoadmapPage(){return <AppScreen><PageHeader title="Roadmap" back/><ol className="roadmap-timeline">{[
  {Icon:Pickaxe,title:'Mining & companions',detail:'CEYO mining and verified character upgrades',status:'Live'},
  {Icon:Wallet,title:'TON payments',detail:'Wallet, paid spins and task campaigns',status:'Live'},
  {Icon:Users,title:'Whitelist',detail:'50,000 places · community and referrals',status:'Live'},
  {Icon:Gem,title:'Rare companion NFTs',detail:'Airdrop collection · allocation to be announced',status:'Planned'},
  {Icon:Rocket,title:'CEYO listing',detail:'Network and launch details to be confirmed',status:'Planned'},
].map(({Icon,title,detail,status})=><li key={title}><span className="roadmap-icon"><Icon/></span><div><small>{status==='Live'?<Check className="size-3"/>:null}{status}</small><h2>{title}</h2><p>{detail}</p></div></li>)}</ol></AppScreen>}