// run "node test-ai.js" to check phi3, no server or database needed
import { makeSummary, makeQuiz } from "./ai.js";

const text = "React is a JavaScript library for building interfaces. Components are reusable pieces. State lets a component remember information.";

console.log(await makeSummary(text));
console.log(JSON.stringify(await makeQuiz(text), null, 2));
