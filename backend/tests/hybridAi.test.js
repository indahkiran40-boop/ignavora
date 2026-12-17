const {test}=require("node:test");
const assert=require("node:assert/strict");
const {generateItinerary}=require("../src/services/aiService");
const input={destination:"Tokyo",durationDays:2,travelers:1};
const env={AI_PROVIDER:"hybrid",APP_ENV:"staging",DB_MODE:"ephemeral",OPENROUTER_API_KEY:"test",GEMINI_API_KEY:"test"};
test("hybrid falls back to labeled rules when providers fail",async()=>{const calls=[];const result=await generateItinerary(input,{env,run:async(_,p)=>{calls.push(p);throw Error("unavailable");}});assert.deepEqual(calls,["openrouter","gemini"]);assert.equal(result.generation_source,"rules");assert.equal(result.daily_itinerary.length,2);});
test("hybrid skips missing keys",async()=>{const result=await generateItinerary(input,{env:{...env,OPENROUTER_API_KEY:"",GEMINI_API_KEY:""},run:async()=>assert.fail("unexpected provider")});assert.equal(result.generation_source,"rules");});
test("hybrid rejects production and shared database",async()=>{for(const overrides of [{APP_ENV:"production"},{DATABASE_URL:"test"}])await assert.rejects(generateItinerary(input,{env:{...env,...overrides}}),/isolated staging/);});

test("hybrid rejects incomplete provider itinerary even with plausible activities",async()=>{const calls=[];const result=await generateItinerary(input,{env,run:async(_,p)=>{calls.push(p);return {trip_title:"Tokyo",disclaimer:"Estimate",hotel_recommendations:[],daily_itinerary:[1,2].map(day=>({day,activities:[{place_name:"Museum",search_keyword:"Tokyo museum"}]}))};}});assert.deepEqual(calls,["openrouter","gemini"]);assert.equal(result.generation_source,"rules");});
