import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "lessons_in_html");

const replacements = [
  ["Leaning to print", "Learning to print"],
  ["leaning-to-print", "learning-to-print"],
  ["01-leaning-to-print", "01-learning-to-print"],
  ["Forgot about zero", "Forget about zero"],
  ["forgot-about-zero", "forget-about-zero"],
  ["00-forgot-about-zero", "00-forget-about-zero"],
  [">make a list<", ">Make a list<"],
  ["GAME SKELETON", "Game skeleton"],
  ["basic python we", "basic Python we"],
  ["do your thing!</p>", "do your thing!&#39;</p>"],
  ["vegtables", "vegetables"],
  ["square brakets", "square brackets"],
  ["and the we use", "and then we use"],
  [" alot ", " a lot "],
  ["milk.That", "milk. That"],
  ["for a item", "for an item"],
  ["do different.", "do things differently."],
  [
    "make a list of your favorite things be sure",
    "Make a list of your favorite things. Be sure",
  ],
  ["            make a list\n", "            Make a list\n"],
  ["names of vegtables", "names of vegetables"],
  ["all of the vegtables", "all of the vegetables"],
  ["say vegtables = carrots", "say vegetables = \"carrots\""],
  ["say vegtables = peas", "say vegetables = \"peas\""],
];

function patchFile(filePath) {
  let text = fs.readFileSync(filePath, "utf8");
  let changed = false;
  for (const [from, to] of replacements) {
    if (text.includes(from)) {
      text = text.split(from).join(to);
      changed = true;
    }
  }
  if (changed) fs.writeFileSync(filePath, text, "utf8");
}

function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full);
    else if (entry.name.endsWith(".html") || entry.name === "course.json") {
      patchFile(full);
    }
  }
}

walk(root);
console.log("Spelling fixes applied.");
