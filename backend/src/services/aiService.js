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

async function generateItinerary(input) {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error("GEMINI_API_KEY belum dikonfigurasi");
  }

  const model = createAiModel(process.env.GEMINI_API_KEY);

  const language = input.language === "en" ? "English" : "Bahasa Indonesia";
  const prompt = `Create a realistic travel itinerary in ${language}.
Destination: ${input.destination}
Start date: ${input.startDate || "flexible"}
Duration: ${input.durationDays} days
Travelers: ${input.travelers}
Budget: ${input.budget || "moderate"}
Travel style: ${input.travelStyle || "balanced"}
Use practical local recommendations and specific affiliate search keywords.`;

  const result = await model.generateContent(prompt);
  return JSON.parse(result.response.text());
}

module.exports = { createAiModel, generateItinerary };
