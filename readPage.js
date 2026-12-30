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

export default async function readPage(url) {
  const website = new URL(url).hostname; // for example "react.dev"
  const result = await lookup(website, { family: 4 }); // its IP address
  if (privateAddresses.check(result.address)) {
    throw new Error("This address is not allowed");
  }

  // don't follow redirects, and give up after 10 seconds
  const response = await fetch(url, { redirect: "error", signal: AbortSignal.timeout(10000) });
  if (!response.ok) {
    throw new Error("Page not found");
  }

  const page = cheerio.load(await response.text());
  page("script, style, nav, footer").remove(); // remove what we don't need
  return page("body").text().trim();
}
