const { GoogleGenerativeAI, SchemaType } = require("@google/generative-ai");

const responseSchema = {
  type: SchemaType.OBJECT,
  properties: {
    trip_title: { type: SchemaType.STRING },
    destination_summary: { type: SchemaType.STRING },
    estimated_total_cost: { type: SchemaType.STRING },
    currency: { type: SchemaType.STRING },
    daily_itinerary: {
      type: SchemaType.ARRAY,
      items: {
        type: SchemaType.OBJECT,
        properties: {
          day: { type: SchemaType.INTEGER },
          theme: { type: SchemaType.STRING },
          activities: {
            type: SchemaType.ARRAY,
            items: {
              type: SchemaType.OBJECT,
              properties: {
                time_slot: { type: SchemaType.STRING },
                place_name: { type: SchemaType.STRING },
                description: { type: SchemaType.STRING },
                estimated_cost: { type: SchemaType.STRING },
                transport_tip: { type: SchemaType.STRING },
                search_keyword: { type: SchemaType.STRING },
              },
              required: ["time_slot", "place_name", "description", "estimated_cost", "transport_tip", "search_keyword"],
            },
          },
        },
        required: ["day", "theme", "activities"],
      },
    },
    hotel_recommendations: {
      type: SchemaType.ARRAY,
      items: {
        type: SchemaType.OBJECT,
        properties: {
          name: { type: SchemaType.STRING },
          area: { type: SchemaType.STRING },
          price_per_night_estimate: { type: SchemaType.STRING },
          why_recommended: { type: SchemaType.STRING },
          search_keyword: { type: SchemaType.STRING },
        },
        required: ["name", "area", "price_per_night_estimate", "why_recommended", "search_keyword"],
      },
    },
    disclaimer: { type: SchemaType.STRING },
  },
  required: ["trip_title", "destination_summary", "estimated_total_cost", "currency", "daily_itinerary", "hotel_recommendations", "disclaimer"],
};

function createAiModel(apiKey, GoogleGenerativeAIClass = GoogleGenerativeAI) {
  const genAI = new GoogleGenerativeAIClass(apiKey);
  return genAI.getGenerativeModel({
    model: process.env.GEMINI_MODEL || "gemini-3.5-flash-lite",
    generationConfig: {
      responseMimeType: "application/json",
      responseSchema,
    },
  });
}

function demoItinerary(input) {
  const themes = ["Budaya", "Kuliner", "Alam"];
  const categories = [["Museum", "Kawasan sejarah", "Galeri"], ["Pasar", "Kuliner lokal", "Kafe"], ["Taman", "Jalur jalan kaki", "Ruang terbuka"]];
  const offset = /kuliner/i.test(input.travelStyle || "") ? 1 : /alam|petualangan/i.test(input.travelStyle || "") ? 2 : 0;
  const budgetTip = input.budget === "Ekonomis" ? "Utamakan transportasi umum dan aktivitas gratis." : input.budget === "Premium" ? "Pertimbangkan tur privat dan transportasi nyaman." : "Seimbangkan aktivitas gratis dan berbayar.";
  const pace = input.travelStyle === "Keluarga" ? "Sediakan jeda istirahat keluarga." : input.travelStyle === "Pasangan" ? "Sisihkan waktu santai berdua." : input.travelStyle === "Solo" ? "Pilih rute publik yang mudah." : "Sesuaikan tempo perjalanan.";
  return {
    trip_title: input.destination + " — DEMO NON-AI",
    destination_summary: "Rencana berbasis aturan; kategori aktivitas, bukan lokasi terverifikasi.",
    estimated_total_cost: "Belum diverifikasi", currency: "",
    daily_itinerary: Array.from({length: input.durationDays}, (_, i) => {
      const index = (i + offset) % themes.length;
      return {day: i+1, theme: themes[index], activities: categories[index].map((category,j) => ({
        time_slot: ["Pagi","Siang","Sore"][j], place_name: category,
        description: "Cari pilihan sesuai anggaran " + (input.budget || "standar") + "; alternatif: " + categories[(index+1)%3][j],
        estimated_cost: "Belum diverifikasi", transport_tip: budgetTip + " " + pace + " Periksa rute dan jam buka.",
        search_keyword: input.destination + " " + category
      }))};
    }),
    hotel_recommendations: [],
    disclaimer: "DEMO NON-AI. Harga, lokasi, ketersediaan dan pemesanan tidak diverifikasi."
  };
}

function validateItinerary(itinerary, input) {
  const schema = JSON.parse(JSON.stringify(responseSchema), (key, value) => key === "type" && typeof value === "string" ? value.toLowerCase() : value);
  function valid(node, value) {
    if (node.type === "object") return value && typeof value === "object" && !Array.isArray(value) && node.required.every(k => Object.hasOwn(value, k) && valid(node.properties[k], value[k])) && Object.keys(value).every(k => Object.hasOwn(node.properties, k));
    if (node.type === "array") return Array.isArray(value) && value.length <= 100 && value.every(v => valid(node.items,v));
    if (node.type === "integer") return Number.isInteger(value);
    return typeof value === node.type && (node.type !== "string" || (value.trim().length > 0 && value.length <= 4000));
  }
  if (!valid(schema,itinerary) || itinerary.daily_itinerary.length !== input.durationDays || itinerary.daily_itinerary.some((day, index) => day.day !== index + 1 || day.activities.length === 0 || day.activities.length > 12) || itinerary.hotel_recommendations.length > 20) throw new Error("Invalid itinerary");

  return itinerary;
}

async function generateWithProvider(input, provider) {
  if (provider === "demo") {
    if (process.env.APP_ENV !== "staging" || process.env.DB_MODE !== "ephemeral" || process.env.DATABASE_URL || process.env.DB_SCHEMA) throw new Error("Demo restricted to isolated staging");
    return demoItinerary(input);
  }


  const language = input.language === "en" ? "English" : "Bahasa Indonesia";
  const prompt = `Create a realistic travel itinerary in ${language}.
Destination: ${input.destination}
Start date: ${input.startDate || "flexible"}
Duration: ${input.durationDays} days
Travelers: ${input.travelers}
Budget: ${input.budget || "moderate"}
Travel style: ${input.travelStyle || "balanced"}
Use practical local recommendations and specific affiliate search keywords.`;

  if (provider === "openrouter") {
    if (!process.env.OPENROUTER_API_KEY) throw new Error("OPENROUTER_API_KEY belum dikonfigurasi");
    const schema = JSON.parse(JSON.stringify(responseSchema), (key, value) => key === "type" && typeof value === "string" ? value.toLowerCase() : value);
    function strict(node) {
      if (node.properties) { node.additionalProperties = false; Object.values(node.properties).forEach(strict); }
      if (node.items) strict(node.items);
    }
    strict(schema);
    try {
      const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
        method: "POST",
        headers: { Authorization: "Bearer " + process.env.OPENROUTER_API_KEY, "Content-Type": "application/json" },
        signal: AbortSignal.timeout(25000),
        body: JSON.stringify({ model: "openrouter/free", messages: [{role:"user",content:prompt}], provider:{require_parameters:true}, response_format:{type:"json_schema",json_schema:{name:"itinerary",strict:true,schema}} })
      });
      if (!response.ok) throw new Error("OpenRouter request failed");
      const data = await response.json();
      const choice = data?.choices?.[0];
      if (data?.error || choice?.error || !choice || choice.finish_reason !== "stop" || choice.message?.refusal || typeof choice.message?.content !== "string") throw new Error("Incomplete OpenRouter response");
      const itinerary = JSON.parse(choice.message.content);
      validateItinerary(itinerary, input);
      itinerary.disclaimer += " AI-generated estimates; verify prices, availability, opening hours and travel requirements independently.";
      return itinerary;
    } catch {
      throw new Error("OPENROUTER_API_KEY or AI service unavailable");
    }
  }
  if (!process.env.GEMINI_API_KEY) throw new Error("GEMINI_API_KEY belum dikonfigurasi");
  const model = createAiModel(process.env.GEMINI_API_KEY);
  const result = await model.generateContent(prompt, { timeout: 25000 });
  return validateItinerary(JSON.parse(result.response.text()), input);
}

async function generateItinerary(input, options = {}) {
  const env = options.env || process.env;
  const run = options.run || generateWithProvider;
  if (!["hybrid", "demo", "openrouter", "gemini"].includes(env.AI_PROVIDER)) throw new Error("Unsupported AI provider");
  if (env.AI_PROVIDER !== "hybrid") return run(input, env.AI_PROVIDER);
  if (env.APP_ENV !== "staging" || env.DB_MODE !== "ephemeral" || env.DATABASE_URL || env.DB_SCHEMA) throw new Error("Hybrid preview restricted to isolated staging");
  for (const [provider, key] of [["openrouter", "OPENROUTER_API_KEY"]]) {
    if (!env[key]) continue;
    try {
      const plan = await run(input, provider);
      validateItinerary(plan, input);
      return {...plan, generation_source: provider, disclaimer: plan.disclaimer + " AI-generated; verify all travel details independently."};
    } catch { /* Continue without exposing credentials or provider errors. */ }
  }
  return {...demoItinerary(input), generation_source:"rules"};
}
module.exports = { createAiModel, generateItinerary };
