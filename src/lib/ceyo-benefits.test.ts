import { describe, expect, it } from 'vitest';
import { ownedCharacter, miningMultiplier, boostedReward, remainingDailySpins, passEligible, PASS_CAPACITY, PASS_PRICE } from './ceyo-benefits';
describe('verified character benefits',()=>{
  it('never boosts an unowned character',()=>expect(ownedCharacter('mech',[])).toBe('ghost'));
  it('applies Titan 150 percent mining increase',()=>expect(miningMultiplier(ownedCharacter('mech',['mech']))).toBe(2.5));
  it('applies Titan 50 percent spin bonus',()=>expect(boostedReward(5,'mech')).toBe(7.5));
  it('limits Titan to seven daily spins',()=>{expect(remainingDailySpins('mech',6)).toBe(1);expect(remainingDailySpins('mech',7)).toBe(0)});
});
describe('Pass rules',()=>{
  it('costs 0.1 TON',()=>expect(PASS_PRICE).toBe(0.1));
  it('requires payment',()=>expect(passEligible(false,true,1,0)).toBe(false));
  it('requires community membership',()=>expect(passEligible(true,false,1,0)).toBe(false));
  it('requires one verified friend',()=>{expect(passEligible(true,true,0,0)).toBe(false);expect(passEligible(true,true,1,0)).toBe(true)});
  it('caps issuance at 50000',()=>{expect(PASS_CAPACITY).toBe(50000);expect(passEligible(true,true,1,50000)).toBe(false)});
});