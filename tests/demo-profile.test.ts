import {describe,it,expect} from "vitest";
import {emptyProfile,restoreProfile,validateProfile,profileKey} from "../src/features/account/demo-profile";
describe("Demo account profile storage",()=>{
  it("restores bounded, validated sample data and keeps the default address consistent",()=>{
    const addresses=[{id:"a",label:"Home",address:"Sample address"}];
    const raw={name:" Demo ",email:"demo@example.com",addresses,primaryAddress:"missing"};
    expect(restoreProfile(JSON.stringify(raw))).toEqual({name:"Demo",email:"demo@example.com",addresses,primaryAddress:"a"});
    expect(validateProfile({...raw,addresses:[],primaryAddress:"a"})?.primaryAddress).toBe("");
  });
  it("rejects malformed, oversized and duplicate address data",()=>{
    expect(restoreProfile("invalid")).toEqual(emptyProfile);
    expect(restoreProfile("x".repeat(16001))).toEqual(emptyProfile);
    expect(validateProfile({...emptyProfile,email:"not an email"})).toBeUndefined();
    const address={id:"a",label:"Home",address:"Sample address"};
    expect(validateProfile({...emptyProfile,addresses:[address,address]})).toBeUndefined();
    expect(validateProfile({...emptyProfile,addresses:Array.from({length:11},(_,i)=>({...address,id:String(i)}))})).toBeUndefined();
  });
  it("keeps profile keys scoped to the sample phone",()=>{
    expect(profileKey("09120000000")).not.toBe(profileKey("09120000001"));
  });
});
