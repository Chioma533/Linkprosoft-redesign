import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const componentUrl = new URL("../src/components/buyer/ProfessionalCard.jsx", import.meta.url);

test("professional-card avatar fallback remains in React state rather than innerHTML", async () => {
  const source = await readFile(componentUrl, "utf8");

  assert.match(source, /const \[imageFailed, setImageFailed\] = useState\(false\)/);
  assert.match(source, /onError=\{\(\) => setImageFailed\(true\)\}/);
  assert.match(source, /name\.trim\(\)\.charAt\(0\)\.toUpperCase\(\) \|\| "\?"/);
  assert.doesNotMatch(source, /innerHTML/);
});
