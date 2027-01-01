// quick test for your Gemini key: node test-ai.js
import "dotenv/config";
import { makeSummary } from "./ai.js";

console.log("Asking Gemini...");
try {
  console.log(await makeSummary("The water cycle moves water around the Earth. The sun heats the sea and water becomes vapor. The vapor cools into clouds, then falls as rain and flows back to the sea."));
  console.log("\nYour key works!");
} catch (error) {
  console.log("It didn't work:", error.message);
}
