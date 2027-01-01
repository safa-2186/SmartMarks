// demoData.js: the pages of the demo account
// the AI texts are already written, so the demo works without Gemini

export const demoBookmarks = [
  {
    title: "Basic Concepts of Flexbox",
    url: "https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Flexible_box_layout/Basic_concepts",
    content: "Flexbox is a CSS layout method for arranging items in one direction, a row or a column. You turn it on by setting display: flex on the parent. The main axis follows flex-direction and the cross axis is perpendicular to it. justify-content places items along the main axis, and align-items places them along the cross axis. flex-wrap lets items move to a new line, and gap adds space between them.",
    summary: {
      main: "Flexbox arranges items in one direction, either a row or a column. You control everything from the parent, and the items share the space for you.",
      simple: "Imagine books on a shelf. You tell the shelf how to spread the books, and they move by themselves. You never measure each book.",
      points: [
        { title: "Start with the parent", text: "Set display: flex on the container and its children become flex items." },
        { title: "There are two axes", text: "The main axis follows flex-direction. The cross axis goes the other way." },
        { title: "Two properties align", text: "justify-content works on the main axis, align-items on the cross axis." },
        { title: "Items can wrap", text: "flex-wrap sends items to a new line when there is no more room." }
      ]
    },
    cards: [
      { question: "How do you turn on flexbox?", answer: "Set display: flex on the parent element." },
      { question: "What does justify-content do?", answer: "It places items along the main axis." },
      { question: "What does align-items do?", answer: "It places items along the cross axis." },
      { question: "Which property changes the direction?", answer: "flex-direction. It can be row or column." },
      { question: "How do you add space between items?", answer: "Use gap on the parent." }
    ],
    quiz: [
      {
        question: "Where do you write display: flex?",
        options: ["On each item", "On the parent", "On the body only", "On the last item"],
        answer: 1,
        why: "The parent becomes the container and controls its items."
      },
      {
        question: "Which property works on the main axis?",
        options: ["align-items", "font-size", "justify-content", "z-index"],
        answer: 2,
        why: "justify-content spreads the items along the main axis."
      },
      {
        question: "What does flex-wrap: wrap allow?",
        options: ["Items on a new line", "Text in bold", "Rounded corners", "Hidden items"],
        answer: 0,
        why: "Items move to the next line when there is no more room."
      },
      {
        question: "What does flex-direction: column do?",
        options: ["Hides the items", "Makes three columns", "Centers the text", "Stacks the items"],
        answer: 3,
        why: "The main axis becomes vertical, so items stack."
      },
      {
        question: "Which property adds space between items?",
        options: ["float", "gap", "color", "display"],
        answer: 1,
        why: "gap on the parent keeps the spacing in one place."
      }
    ],
    score: 100
  },
  {
    title: "Spaced Repetition",
    url: "https://en.wikipedia.org/wiki/Spaced_repetition",
    content: "Spaced repetition is a learning technique where you review information at growing intervals. New or difficult flashcards are shown more often, and older or easier ones less often. It uses the spacing effect: we remember better when study is spread over time instead of packed into one session. Hermann Ebbinghaus described how quickly memory fades in the 1880s. In the Leitner system, cards move between boxes depending on whether you answer correctly.",
    summary: {
      main: "You remember more when you review a little at a time, with longer and longer breaks. Difficult cards come back soon, easy cards come back later.",
      simple: "It is like watering a plant. A little water every few days works better than a whole bucket once a month.",
      points: [
        { title: "Spread your study", text: "Short sessions on different days work better than one long night." },
        { title: "Breaks get longer", text: "Each time you remember, you can wait more before the next review." },
        { title: "Hard cards come first", text: "You see what you forget more often than what you know." },
        { title: "Boxes make it easy", text: "In the Leitner system, a card moves to the next box when you get it right." }
      ]
    },
    cards: [
      { question: "What is spaced repetition?", answer: "Reviewing something again and again, with longer breaks each time." },
      { question: "What is the spacing effect?", answer: "We remember better when study is spread over time." },
      { question: "Which cards should you see more often?", answer: "The new ones and the difficult ones." },
      { question: "How does the Leitner system work?", answer: "Cards move between boxes when you answer right or wrong." },
      { question: "Who studied how fast we forget?", answer: "Hermann Ebbinghaus, in the 1880s." }
    ]
  },
  {
    title: "HTTP",
    url: "https://en.wikipedia.org/wiki/HTTP",
    content: "HTTP is the protocol that browsers and servers use to exchange web pages. The browser, called the client, sends a request, and the server sends back a response. A request has a method, such as GET to read something or POST to send data, an address, and headers with extra information. The response has a status code: 200 means everything went well, 404 means the page was not found, and 500 means the server had a problem. HTTP is stateless, which means each request is independent, so websites use cookies to remember who you are. HTTPS is the secure version: it encrypts the messages so that nobody in between can read them."
  },
  {
    title: "Photosynthesis",
    url: "https://en.wikipedia.org/wiki/Photosynthesis",
    content: "Photosynthesis is the process plants, algae and some bacteria use to turn light into food. It takes place in chloroplasts, which contain a green pigment called chlorophyll. Plants take in carbon dioxide from the air and water from the soil. Light energy splits the water and oxygen is released. In the second stage, called the Calvin cycle, the plant uses that energy to build sugar from carbon dioxide. The sugar feeds the plant, and the oxygen is what animals breathe.",
    summary: {
      main: "Plants use light to turn water and carbon dioxide into sugar. This feeds the plant and releases the oxygen that we breathe.",
      simple: "Think of a leaf as a tiny kitchen. Sunlight is the stove, water and air are the ingredients, and sugar is the meal. Oxygen is the steam that goes out of the window.",
      points: [
        { title: "It happens in chloroplasts", text: "These small parts of the leaf hold chlorophyll, which catches the light." },
        { title: "Green means chlorophyll", text: "Chlorophyll reflects green light, so leaves look green." },
        { title: "Oxygen comes from water", text: "Light splits water, and the oxygen is released into the air." },
        { title: "Sugar is built second", text: "The Calvin cycle uses the stored energy to make sugar from carbon dioxide." }
      ]
    },
    cards: [
      { question: "What does a plant need for photosynthesis?", answer: "Light, water and carbon dioxide." },
      { question: "Where does photosynthesis happen?", answer: "In the chloroplasts, small parts inside the leaf cells." },
      { question: "Why are most leaves green?", answer: "Chlorophyll reflects green light and absorbs mostly red and blue." },
      { question: "Where does the oxygen come from?", answer: "From water. Light splits it and the oxygen goes into the air." },
      { question: "What does the Calvin cycle make?", answer: "Sugar, built from carbon dioxide with stored energy." }
    ],
    quiz: [
      {
        question: "Which gas do plants take in?",
        options: ["Oxygen", "Carbon dioxide", "Nitrogen", "Hydrogen"],
        answer: 1,
        why: "Plants use carbon dioxide from the air to build sugar."
      },
      {
        question: "Where does photosynthesis take place?",
        options: ["In the roots", "In the flower", "In the chloroplasts", "In the seeds"],
        answer: 2,
        why: "Chloroplasts hold the chlorophyll that catches light."
      },
      {
        question: "What is released when light splits water?",
        options: ["Oxygen", "Sugar", "Chlorophyll", "Carbon dioxide"],
        answer: 0,
        why: "The oxygen we breathe comes from the water."
      },
      {
        question: "What does the Calvin cycle produce?",
        options: ["Light", "Water", "Oxygen", "Sugar"],
        answer: 3,
        why: "It uses stored energy to build sugar from carbon dioxide."
      },
      {
        question: "Why do leaves look green?",
        options: ["They absorb green light", "They reflect green light", "They contain green water", "They are full of oxygen"],
        answer: 1,
        why: "Chlorophyll reflects green light, so that is the color we see."
      }
    ],
    score: 60
  }
];
