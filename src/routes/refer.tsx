import {createFileRoute} from '@tanstack/react-router';
import {AppScreen} from '@/components/gram/AppScreen';
import {TaskSection} from '@/components/experience/TaskSection';
import {pricesQuery,usePrices} from '@/lib/gram-price';
import {experienceHead} from '@/lib/experience';
export const Route=createFileRoute('/refer')({head:()=>experienceHead('Earn','CEYO community tasks.'),loader:({context})=>context.queryClient.ensureQueryData(pricesQuery),component:ReferPage});
function ReferPage(){const prices=usePrices(Route.useLoaderData());
 return <AppScreen><div className="section-heading earn-heading"><h2>Tasks</h2></div><TaskSection coinPrice={prices.coin}/></AppScreen>
}
