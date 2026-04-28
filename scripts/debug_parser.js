import fs from "fs";

const html = fs.readFileSync("./scripts/nav.html", "utf-8");

// Find all URLs in background-image
const urlMatches = html.match(/background-image:\s*url\(['"]?([^)'"]+)['"]?\)/g);
console.log("Total URLs encontradas:", urlMatches?.length || 0);
if (urlMatches) {
  urlMatches.slice(0, 5).forEach((match, i) => {
    console.log(`[${i}]`, match);
  });
}

// Find all h3 and h4
const h3Matches = html.match(/<h3[^>]*>([^<]+)<\/h3>/g);
const h4Matches = html.match(/<h4[^>]*>([^<]+)<\/h4>/g);
console.log("\nTotal <h3>:", h3Matches?.length || 0);
console.log("Total <h4>:", h4Matches?.length || 0);

if (h3Matches) {
  h3Matches.slice(0, 3).forEach((match, i) => {
    console.log(`H3[${i}]:`, match.substring(0, 60) + "...");
  });
}
