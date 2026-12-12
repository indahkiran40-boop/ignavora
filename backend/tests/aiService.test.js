const test = require("node:test");
const assert = require("node:assert/strict");

const { createAiModel } = require("../src/services/aiService");

test("createAiModel requests the currently supported Gemini travel model", () => {
  let receivedConfig;
  class FakeGoogleGenerativeAI {
    constructor(apiKey) {
      assert.equal(apiKey, "test-api-key");
    }

    getGenerativeModel(config) {
      receivedConfig = config;
      return { requestedModel: config.model };
    }
  }

  const model = createAiModel("test-api-key", FakeGoogleGenerativeAI);

  assert.equal(model.requestedModel, "gemini-3.5-flash-lite");
  assert.equal(receivedConfig.generationConfig.responseMimeType, "application/json");
});
