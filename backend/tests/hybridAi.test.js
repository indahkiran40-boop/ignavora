const {test}=require("node:test");
const assert=require("node:assert/strict");
const {generateItinerary}=require("../src/services/aiService");
const input={destination:"Tokyo",durationDays:2,travelers:1};
const env={AI_PROVIDER:"hybrid",APP_ENV:"staging",DB_MODE:"ephemeral",OPENROUTER_API_KEY:"test",GEMINI_API_KEY:"test"};
test("hybrid falls back to labeled rules when providers fail",async()=>{const calls=[];const result=await generateItinerary(input,{env,run:async(_,p)=>{calls.push(p);throw Error("unavailable");}});assert.deepEqual(calls,["openrouter"]);assert.equal(result.generation_source,"rules");assert.equal(result.daily_itinerary.length,2);});
test("hybrid skips missing keys",async()=>{const result=await generateItinerary(input,{env:{...env,OPENROUTER_API_KEY:"",GEMINI_API_KEY:""},run:async()=>assert.fail("unexpected provider")});assert.equal(result.generation_source,"rules");});
test("hybrid rejects production and shared database",async()=>{for(const overrides of [{APP_ENV:"production"},{DATABASE_URL:"test"}])await assert.rejects(generateItinerary(input,{env:{...env,...overrides}}),/isolated staging/);});

test("hybrid rejects incomplete provider itinerary even with plausible activities",async()=>{const calls=[];const result=await generateItinerary(input,{env,run:async(_,p)=>{calls.push(p);return {trip_title:"Tokyo",disclaimer:"Estimate",hotel_recommendations:[],daily_itinerary:[1,2].map(day=>({day,activities:[{place_name:"Museum",search_keyword:"Tokyo museum"}]}))};}});assert.deepEqual(calls,["openrouter"]);assert.equal(result.generation_source,"rules");});

test("hybrid rejects whitespace-only required fields but accepts a complete provider plan",async()=>{
  const fixture={trip_title:"Tokyo",destination_summary:"City trip",estimated_total_cost:"Estimate",currency:"JPY",disclaimer:"Estimate",hotel_recommendations:[],daily_itinerary:[1,2].map(day=>({day,theme:"Culture",activities:[{time_slot:"Morning",place_name:"Museum",description:"Visit museum",estimated_cost:"Unknown",transport_tip:"Train",search_keyword:"Tokyo museum"}]}))};
  for(const field of ["trip_title","currency","disclaimer"]){
    const result=await generateItinerary(input,{env,run:async()=>({...fixture,[field]:"  \t"})});
    assert.equal(result.generation_source,"rules");
  }
  const nested=structuredClone(fixture);nested.daily_itinerary[0].activities[0].place_name=" ";
  assert.equal((await generateItinerary(input,{env,run:async()=>nested})).generation_source,"rules");
  assert.equal((await generateItinerary(input,{env,run:async()=>fixture})).generation_source,"openrouter");
});

test("hybrid rejects schema configuration before invoking any provider", async () => {
  await assert.rejects(generateItinerary(input, {env: {...env, DB_SCHEMA: "public"}, run: async () => assert.fail("provider must not run")}), /isolated staging/);
});

test("unknown provider never invokes a billable fallback", async () => {
  for (const AI_PROVIDER of [undefined, "", "typo"]) await assert.rejects(generateItinerary(input, {env: {...env, AI_PROVIDER}, run: async () => assert.fail("unexpected provider")}), /Unsupported AI provider/);
});

test("hybrid never invokes Gemini even when only its key is configured", async()=>{const result=await generateItinerary(input,{env:{...env,OPENROUTER_API_KEY:""},run:async()=>assert.fail("billable fallback forbidden")});assert.equal(result.generation_source,"rules");});

 test("hybrid rejects unexpected provider fields at root and nested levels", async () => {
 const fixture={trip_title:"Tokyo",destination_summary:"City trip",estimated_total_cost:"Estimate",currency:"JPY",disclaimer:"Estimate",hotel_recommendations:[],daily_itinerary:[1,2].map(day=>({day,theme:"Culture",activities:[{time_slot:"Morning",place_name:"Museum",description:"Visit museum",estimated_cost:"Unknown",transport_tip:"Train",search_keyword:"Tokyo museum"}]}))};
 assert.equal((await generateItinerary(input,{env,run:async()=>fixture})).generation_source,"openrouter");
 for (const target of ["root","nested"]) {
 const invalid=structuredClone(fixture);
 if(target==="root") invalid.owner_id="unexpected"; else invalid.daily_itinerary[0].activities[0].url="https://example.test";
 assert.equal((await generateItinerary(input,{env,run:async()=>invalid})).generation_source,"rules");
 }
 });

test("hybrid rejects incorrect day ordering and empty activity lists", async () => {
  const fixture={trip_title:"Tokyo",destination_summary:"City trip",estimated_total_cost:"Estimate",currency:"JPY",disclaimer:"Estimate",hotel_recommendations:[],daily_itinerary:[1,2].map(day=>({day,theme:"Culture",activities:[{time_slot:"Morning",place_name:"Museum",description:"Visit museum",estimated_cost:"Unknown",transport_tip:"Train",search_keyword:"Tokyo museum"}]}))};
  for (const mutate of [p=>p.daily_itinerary.reverse(),p=>{p.daily_itinerary[0].activities=[];},p=>{p.daily_itinerary.pop();}]) {
    const invalid=structuredClone(fixture); mutate(invalid);
    const result=await generateItinerary(input,{env,run:async()=>invalid});
    assert.equal(result.generation_source,"rules");
    assert.match(result.disclaimer,/DEMO NON-AI/);
  }
});

test("hybrid rejects excessive activity and hotel counts", async () => {
  const activity={time_slot:"Morning",place_name:"Museum",description:"Visit",estimated_cost:"Unknown",transport_tip:"Train",search_keyword:"Tokyo museum"};
  const hotel={name:"Hotel",area:"Tokyo",price_per_night_estimate:"Unknown",why_recommended:"Location",search_keyword:"Tokyo hotel"};
  const fixture={trip_title:"Tokyo",destination_summary:"City trip",estimated_total_cost:"Estimate",currency:"JPY",disclaimer:"Estimate",hotel_recommendations:[],daily_itinerary:[1,2].map(day=>({day,theme:"Culture",activities:[activity]}))};
  for(const mutate of [p=>{p.daily_itinerary[0].activities=Array(13).fill(activity);},p=>{p.hotel_recommendations=Array(21).fill(hotel);},p=>{p.destination_summary="x".repeat(4001);}]){
    const invalid=structuredClone(fixture);mutate(invalid);
    const result=await generateItinerary(input,{env,run:async()=>invalid});
    assert.equal(result.generation_source,"rules");
    assert.match(result.disclaimer,/DEMO NON-AI/);
  }
});
