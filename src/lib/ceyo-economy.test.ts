import { describe,it,expect } from 'vitest';
import { spinModes,spinOdds,spinReward } from './ceyo-economy';
describe('server spin economics',()=>{
 it('has a free referral spin and 0.1/0.5 GRAM paid modes',()=>expect(spinModes.map(x=>x.price)).toEqual([0,0.1,0.5]));
 it('uses 50/30/15/4/1 percent odds',()=>expect(spinOdds).toEqual([50,30,15,4,1]));
 it('maps every roll to the committed CEYO prize',()=>{
  const totals=new Map<number,number>(); for(let i=0;i<100;i++){const r=spinReward('classic',i);totals.set(r,(totals.get(r)??0)+1)}
  expect([...totals]).toEqual([[1,50],[2,30],[5,15],[10,4],[25,1]]);
 });
 it('rejects invalid random values',()=>{expect(()=>spinReward('epic',100)).toThrow();expect(()=>spinReward('epic',-1)).toThrow()});
});
