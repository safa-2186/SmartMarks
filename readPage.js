// reads the text of a web page, using Cheerio
import * as cheerio from "cheerio";
import { lookup } from "node:dns/promises";
import { BlockList } from "node:net";

// private addresses: nobody should make our server visit these
const privateAddresses = new BlockList();
for (const [address, size] of [["0.0.0.0", 8], ["10.0.0.0", 8], ["127.0.0.0", 8],
  ["169.254.0.0", 16], ["172.16.0.0", 12], ["192.168.0.0", 16]]) {
  privateAddresses.addSubnet(address, size);
}

// stop if the link goes to a private address
async function checkAddress(url) {
  const { protocol, hostname } = new URL(url);
  const result = await lookup(hostname, { family: 4 }); // find the site's number (IP address)
  if (!protocol.startsWith("http") || privateAddresses.check(result.address)) {
    throw new Error("This address is not allowed");
  }
}

export default async function readPage(url) { // takes a link, gives back its title and text
  let response;

  // some sites send us to another link: follow it 3 times at most, checking each one
  for (let step = 0; step < 4; step++) {
    await checkAddress(url);
    response = await fetch(url, {
      redirect: "manual",
      signal: AbortSignal.timeout(10000), // give up after 10 seconds
      headers: { "User-Agent": "SmartMarks/1.0 (student project)" }, // tell the site who we are
    });
    const next = response.headers.get("location");
    if (response.status < 300 || response.status > 399 || !next) {
      break; // not sent anywhere else: we arrived
    }
    url = new URL(next, url).href;
  }
  if (!response.ok) { // the site said something went wrong
    throw new Error("Page not found");
  }

  // PDFs, videos and pictures are not web pages
  if (!(response.headers.get("content-type") || "").includes("text/html")) {
    throw new Error("This link is not a web page");
  }

  const page = cheerio.load(await response.text()); // hand the page's code to Cheerio
  const title = page("title").first().text().trim();
  page("script, style, nav, footer, noscript, svg").remove(); // throw away menus and other noise

  // keep only the words. First try the article itself, then the whole page
  const words = (part) => page(part).first().text().replace(/\s+/g, " ").trim();
  const text = [words("article"), words("main"), words("body")].find((part) => part.length >= 200);

  if (!text) { // almost empty: probably needs a login
    throw new Error("Not enough text on this page");
  }
  return { title, text };
}
