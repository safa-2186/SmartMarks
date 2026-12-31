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

export default async function readPage(url) { // takes a link, gives back its text
  const website = new URL(url).hostname; // just the site name, like "react.dev"
  const result = await lookup(website, { family: 4 }); // find the site's number (IP address)
  if (privateAddresses.check(result.address)) { // is it on our forbidden list?
    throw new Error("This address is not allowed"); // yes: stop right here
  }

  // open the page: no jumping to another link, give up after 10 seconds
  const response = await fetch(url, { redirect: "error", signal: AbortSignal.timeout(10000) });
  if (!response.ok) { // the site said something went wrong
    throw new Error("Page not found");
  }

  const page = cheerio.load(await response.text()); // hand the page's code to Cheerio
  page("script, style, nav, footer").remove(); // throw away menus, styles and other noise
  return page("body").text().trim(); // keep only the words
}
