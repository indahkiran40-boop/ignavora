const test = require("node:test");
const assert = require("node:assert/strict");

const { buildPartnerUrl } = require("../src/services/affiliateService");

test("buildPartnerUrl replaces affiliate placeholders and encodes the search keyword", () => {
  const url = buildPartnerUrl(
    "https://agoda.com{QUERY}&cid={AFF_ID}",
    "hotel in Bali",
    "AGODA123"
  );

  assert.equal(url, "https://agoda.comhotel%20in%20Bali&cid=AGODA123");
});
