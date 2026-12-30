// ai.js: everything about phi3 lives here

// send an instruction and a text to phi3, get its answer
async function askAI(instruction, text, format) {
  const response = await fetch("http://127.0.0.1:11434/api/generate", {
    method: "POST",
    body: JSON.stringify({
      model: "phi3",
      prompt: instruction + "\n\n" + text.slice(0, 2000), // only the first 2000 characters
      format: format,   // "json" when we want JSON back
      stream: false, keep_alive: "1h",    // send the whole answer at once
    }),
  });

  if (!response.ok) {
    throw new Error("Ollama is not answering");
  }

  const data = await response.json();
  return data.response; // the text phi3 wrote
}

// "export" lets server.js use these two functions
export async function makeSummary(text) {
  return askAI("Summarize this text in 3 short points:", text);
}

export async function makeQuiz(text, count) {
  const instruction =
    "Write exactly " + count + ' multiple choice questions about this text, each with 4 options. Reply in JSON like this: {"questions":[{"question":"","options":["","","",""],"answer":0}]}. "answer" is the position of the right option, starting at 0.';
  const reply = await askAI(instruction, text, "json");
  const questions = [];

  for (const item of JSON.parse(reply).questions) {
    if (!item.question || !Array.isArray(item.options)) {
      continue; // skip broken questions
    }
    // phi3 sometimes writes the answer as text instead of a number
    let answer = item.options.indexOf(item.answer);
    if (answer === -1) {
      answer = Number(item.answer);
    }
    if (item.options[answer] !== undefined) {
      questions.push({ question: item.question, options: item.options, answer: answer });
    }
  }

  if (questions.length === 0) {
    throw new Error("phi3 sent no usable questions");
  }
  return { questions: questions.slice(0, count) };
}