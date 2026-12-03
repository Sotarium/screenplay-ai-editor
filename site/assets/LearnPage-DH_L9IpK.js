import{p as re,f as ie,o as se,r as oe,u as ae,g as s,z as A,h as d,K,i4 as le,i as Y,j as ce,c as j,d as de,n as F,t as W,L as O,x as U,l as E,q as he,s as pe,I as ue,k as me}from"./Icon-CN63-Md9.js";import"./index-DIK0ts2U.js";const fe=`# 1. What is ScreenPlay, really?\r
\r
> In this chapter you'll learn: what the app does (as a story), what "code" actually is,\r
> and the four tools ScreenPlay is built from. No typing yet.\r
\r
## The app, as a story\r
\r
Imagine a movie scene that takes place on someone's computer screen. Windows pop open. A\r
mouse glides over, grabs a window, and drags it aside. Another window closes. The camera\r
pushes in on a chat conversation while someone types.\r
\r
ScreenPlay builds that fake screen. You drop videos, images and sounds into a **media\r
pool** (a storage shelf inside the app). You place them as **clips** (chunks of time) on\r
**timelines** (horizontal strips where time runs left to right). Each video or image clip\r
becomes a window on the fake desktop. A single simulated mouse cursor — not your real\r
one, a drawn one — does all the acting: opening windows, dragging them, closing them.\r
\r
Then you press Render, and the app draws every single frame and packs them into a real\r
MP4 video file, up to 4K. Matte passes (silhouette videos, all black-and-white) come out\r
too, so you can do fancy compositing in DaVinci Resolve afterwards.\r
\r
The important trick: there is no server somewhere doing work. The whole app runs inside a\r
browser tab on your own computer. Your projects save themselves into a database built\r
into the browser (called IndexedDB — you'll meet it properly in a later chapter).\r
\r
## So what IS the app made of?\r
\r
Text files. Thousands of lines of text, organized into folders. That is all any program\r
is: text files full of instructions, written in languages the computer can be taught to\r
understand.\r
\r
Here is the one idea to hold onto for the whole course:\r
\r
> **Code is a recipe.** You describe *what should happen*; the computer figures out\r
> *what the screen looks like* at every instant.\r
\r
When ScreenPlay plays your project, it is answering the same question sixty times per\r
second: "it is now 3.5 seconds in — what should the screen look like?" Almost everything\r
in the codebase exists to answer that one question well.\r
\r
## What code actually looks like\r
\r
A promise for the whole course: from here on, you will read **real code from the app**,\r
walked through line by line — you can't learn to swim from a book *about* water. Here is\r
your first piece, copied unchanged from \`src/lib/easing.ts\` (the little file of math\r
that makes motion feel smooth):\r
\r
\`\`\`ts\r
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;\r
\`\`\`\r
\r
Don't try to *understand* it yet — just notice its parts, because every line of code\r
you will ever read is built from these:\r
\r
- **\`lerp\`** is a name somebody invented (short for *linear interpolation* — "slide from\r
  a to b"). Code is full of invented names; reading it is mostly learning what the names\r
  mean.\r
- **\`(a: number, b: number, t: number)\`** — three inputs, each wearing a TypeScript\r
  name-tag (\`: number\` = "I am a number").\r
- **\`a + (b - a) * t\`** — the recipe proper, and it's just arithmetic. With \`a = 100\`,\r
  \`b = 200\`, \`t = 0.5\` it answers \`150\`: halfway from 100 to 200.\r
- **\`export\`** — "other files are allowed to use this." (Its opposite, \`import\`, shows\r
  up in chapter 4.)\r
\r
That's honestly 80% of reading code: names, inputs, arithmetic, \`export\`. This one line\r
runs thousands of times while your project plays — nearly every smooth slide passes\r
through it. You'll meet its neighbours (with a console experiment) in chapter 5.\r
\r
## The four tools it's built from\r
\r
Every app is built *with* tools and *from* a language. ScreenPlay uses four big ones.\r
You don't need to know them yet — just recognize their names.\r
\r
**JavaScript / TypeScript — the language.**\r
JavaScript is the only language browsers understand natively. TypeScript is JavaScript\r
with name-tags added: every piece of data gets a label saying what kind of thing it is\r
(a number, a sentence of text, a clip…), so whole categories of mistakes are caught\r
*before* the app even runs. ScreenPlay's files end in \`.ts\` (TypeScript) and \`.svelte\`\r
(components). You'll learn to read the labels in chapter 7.\r
\r
**Svelte — the LEGO system.**\r
A **component** is a reusable brick: one file holding the HTML (structure), CSS (looks)\r
and JavaScript (behaviour) for one piece of the screen — a button, a window, a whole\r
timeline. Svelte is the tool that turns those \`.svelte\` bricks into fast JavaScript.\r
ScreenPlay has one component per thing you see: \`MacWindow.svelte\` draws one window,\r
\`Button.svelte\` draws one button, and so on.\r
\r
**Tailwind — paint by numbers.**\r
CSS is the language of looks (colours, sizes, spacing). Tailwind lets you write looks as\r
tiny class names right inside the HTML — \`text-white\` means white text — instead of\r
separate CSS files. You'll mostly *read* Tailwind classes, not write them, for a while.\r
\r
**Vite — the kitchen server.**\r
While you work, Vite runs a little server on your computer that hands the code to your\r
browser and re-sends just the piece you changed (that's why edits show up instantly).\r
When you ship, Vite bundles everything into optimized files. You will meet it in the\r
very next chapter.\r
\r
## Where everything lives\r
\r
Open the project folder. The top level looks crowded, but only a few places matter:\r
\r
| Folder / file | What it is |\r
|---|---|\r
| \`src/\` | **The app itself.** Almost all of this course lives in here. |\r
| \`src/lib/\` | The brain — the math and the data. No buttons live here. |\r
| \`src/components/\` | The editor you click — every panel, timeline and window. |\r
| \`src/elements/\` | The *look* of special windows (chat, code, sticky note…). |\r
| \`src/landing/\` | The website's landing page (what you see before opening the editor). |\r
| \`docs/\` | All the manuals — including this course. |\r
| \`tools/\` | Helper programs that aren't the app (the recorders, the checkers). |\r
| \`public/\` | Files served exactly as-is (icons, pictures for the manual). |\r
| \`index.html\` | The one skeleton page everything hangs off. |\r
| \`package.json\` | The recipe card: what the app needs and what commands exist. |\r
\r
Two folders you can ignore for a long time: \`node_modules/\` (downloaded libraries —\r
huge, never edited by hand) and \`dist/\` (the shipped build, made by Vite).\r
\r
## Try it\r
\r
### 1. See the three regions\r
\r
Open the editor (the next chapter shows you how, if it isn't running yet), and find the\r
three big regions on screen:\r
\r
1. The **media pool** — the left panel, where imported files sit as tiles.\r
2. The **preview** — the center stage, where the fake desktop is drawn.\r
3. The **timelines** — the bottom strips, where clips and actions live on a time axis.\r
\r
**What you should see:** three areas matching those descriptions. Drag any video file\r
from your computer onto the app — it lands in the media pool. Drag its tile down onto a\r
timeline — a clip block appears, and a window pops into the preview. Press the play\r
button in the bottom status bar — the drawn mouse starts acting.\r
\r
**Why you're doing this:** every chapter from now on talks about these three regions as\r
*code*. Having a picture in your head makes the code make sense.\r
\r
## What you learned\r
\r
- ScreenPlay fakes a computer desktop so you can direct "screen movies", and renders\r
  them to real MP4 files — all inside a browser tab.\r
- A program is text files full of instructions. Code is a recipe, not a machine with\r
  a mind.\r
- ScreenPlay is written in TypeScript, built from Svelte components, styled with\r
  Tailwind, and served by Vite.\r
- The app lives in \`src/\`; the brain is \`src/lib/\`; the clickable editor is\r
  \`src/components/\`.\r
- Code is names, inputs and arithmetic — you read your first real line (\`lerp\`, from\r
  \`src/lib/easing.ts\`) and took it apart.\r
\r
## Check yourself\r
\r
1. In one sentence: what question does ScreenPlay answer sixty times a second?\r
2. What is a component?\r
3. Which folder holds the math, and which holds the buttons?\r
4. Why is there no company server involved when you render a video?\r
5. In \`lerp(100, 200, 0.5)\`, what are the three inputs, and what answer comes out?\r
\r
## Up next\r
\r
Chapter 2 gets your workshop running: Node, npm, and the dev server — what they are and\r
what to type, with every command explained.\r
`,ge=`# 2. Setting up your workshop\r
\r
> In this chapter you'll learn: what Node.js and npm are, what \`package.json\` is for,\r
> and how to start the app yourself — with every command explained before you type it.\r
\r
Everything in this chapter is safe to try. Stopping or restarting the server loses\r
nothing, and \`npm install\` can be re-run as many times as you like.\r
\r
## The terminal: talking to the computer by typing\r
\r
Before any commands: a **terminal** is a window where you type instructions as text\r
instead of clicking buttons. Programmers use it because text is precise and repeatable.\r
\r
Your editor has one built in. Open it with the menu **Terminal → New Terminal**. It\r
appears at the bottom of the window, and it starts already sitting inside the project\r
folder — so every command you type acts on this project.\r
\r
Two habits for everything you'll ever type there:\r
\r
1. Type the command exactly as written, then press **Enter**.\r
2. Read what comes back. Computers almost always answer.\r
\r
## Node.js: JavaScript without a browser\r
\r
**JavaScript** was invented to run inside browsers. **Node.js** is a program that runs\r
JavaScript *outside* a browser — so developers can write tools (like Vite) in the same\r
language as their app. ScreenPlay's build tools all run on Node.\r
\r
**Try it — check Node is installed.** Type:\r
\r
\`\`\`bash\r
node --version\r
\`\`\`\r
\r
**What you should see:** something like \`v24.18.0\`. Any version from 22.18 up is fine\r
for this project. If you instead see "command not found", Node isn't installed yet —\r
that's a fixable, five-minute detour (nodejs.org, the LTS button), and worth asking for\r
help with if it happens.\r
\r
## npm and the recipe card\r
\r
**npm** comes with Node and does two jobs:\r
\r
1. **It downloads libraries.** A *library* is code other people wrote that your app\r
   uses — ScreenPlay uses ~40 of them (one decodes video, one speaks text out loud…).\r
2. **It runs scripts** — named commands the project defines.\r
\r
Both jobs are driven by one file: \`package.json\`, the recipe card in the project root.\r
Open it now — and here is its real \`"scripts"\` section, trimmed to the commands you'll\r
meet first:\r
\r
\`\`\`json\r
"scripts": {\r
  "dev": "vite",\r
  "build": "node tools/licenses/collect.mjs && vite build",\r
  "typecheck": "svelte-check --tsconfig ./tsconfig.json",\r
  "test": "vitest run",\r
  "model:check": "node tools/code-model/check.mjs",\r
  "size:check": "node tools/code-split/size.mjs --check"\r
},\r
\`\`\`\r
\r
Read it as a menu. \`npm run dev\` literally means "run the command written next to\r
\`dev\`" — and next to \`dev\` it says \`vite\`. So \`npm run dev\` *is* \`vite\`, one nickname\r
removed. (\`"build"\` chains two commands with \`&&\`, which means "do the first, and only\r
if it succeeded, do the second.") You'll meet the other entries as the course needs\r
them; \`typecheck\` and \`test\` get their moment at the end of this chapter.\r
\r
The recipe card's other two sections are the shopping list — \`"dependencies"\` (libraries\r
the app needs to *run*) and \`"devDependencies"\` (tools needed only to *build and check*\r
it). Three entries you can already recognize by name:\r
\r
\`\`\`json\r
"mediabunny": "^1.61.5",\r
"svelte": "^5.36.0",\r
"vite": "^6.4.0"\r
\`\`\`\r
\r
Svelte and Vite are the LEGO system and the kitchen server from chapter 1. \`mediabunny\`\r
is the library that packs rendered frames into a real MP4 — the last step of the\r
pipeline from the story that opened this course. The \`^\` in front of each version means\r
"this version, or a compatible newer one."\r
\r
**Try it — install the ingredients** (skip if \`node_modules\` already exists and the app\r
runs; it does no harm either way):\r
\r
\`\`\`bash\r
npm install\r
\`\`\`\r
\r
This reads \`package.json\` plus \`package-lock.json\` (a file that pins every library's\r
exact version, so everyone gets identical ingredients) and downloads them into a new\r
\`node_modules/\` folder. It takes a minute the first time.\r
\r
**What you should see:** a progress line, then something like \`added 412 packages\`.\r
\r
Three rules about \`node_modules/\`:\r
\r
- It's huge. That's normal.\r
- Never edit anything inside it — your changes would be wiped by the next install.\r
- It's in \`.gitignore\` (the list of files Git deliberately ignores), so it never travels\r
  to GitHub. Anyone can rebuild it anytime with \`npm install\`.\r
\r
## The dev server: your app, live while you work\r
\r
A **server** is a program that hands files to whoever asks. Vite's **dev server** hands\r
your code to your browser *and* watches your files, so when you save a change it pushes\r
just that piece into the open page. This is what makes editing feel instant.\r
\r
**Try it — start the app.** In the terminal, run:\r
\r
\`\`\`bash\r
npm run dev\r
\`\`\`\r
\r
**What you should see:** a few lines ending with something like\r
\r
\`\`\`\r
  VITE v7.x  ready in 800 ms\r
  ➜  Local:   http://localhost:5199/\r
\`\`\`\r
\r
Two words in that address deserve explaining:\r
\r
- **localhost** means "this very computer". The server isn't on the internet — it's a\r
  program on your own machine talking to your own browser.\r
- **:5199** is a **port** — a numbered door. One computer can run many servers at once;\r
  ports keep them apart. ScreenPlay's server insists on door 5199 exactly (the desktop\r
  app's window is pre-pointed at it), so if something else is already using 5199, Vite\r
  will say so instead of sneaking to another door.\r
\r
That insistence isn't a convention, it's code — the real lines from \`vite.config.ts\`\r
(Vite's settings file, in the project root):\r
\r
\`\`\`ts\r
server: {\r
  port: Number(process.env.PORT) || 5199,\r
  strictPort: true,\r
\`\`\`\r
\r
\`port: Number(process.env.PORT) || 5199\` reads "use the door named in the environment,\r
**or** (\`||\`) 5199" — nobody names one, so it's 5199. And \`strictPort: true\` is the\r
"insists": rather than quietly moving to door 5200 when 5199 is busy, Vite stops and\r
tells you. Settings files are just code too.\r
\r
Now open **Chrome or Edge** and visit \`http://localhost:5199/\`.\r
\r
**What you should see:** the ScreenPlay landing page — the website. Then visit\r
\`http://localhost:5199/?app\`. The editor opens. That \`?app\` in the address is literally\r
what decides which of the two you get (you'll read the code that does it in chapter 4).\r
\r
**Why Chrome or Edge specifically?** Rendering video needs a browser feature called\r
WebCodecs — machinery for encoding video frames — and only Chromium-based browsers\r
(Chrome, Edge) have the full version. Editing mostly works anywhere; *rendering* doesn't.\r
\r
**If it didn't work:** "Port 5199 is in use" → the server is already running somewhere\r
(another terminal); just use the page. A red wall of text → read the top line of it;\r
it's usually honest about what's wrong. Otherwise, copy the message and ask.\r
\r
## Leaving it running, and stopping it\r
\r
The dev server is meant to stay running while you work. To stop it: click into the\r
terminal and press **Ctrl+C**. That's the universal "please stop" for terminal programs.\r
Stopping is like turning off the stove — nothing is lost, and \`npm run dev\` starts it\r
again in a second.\r
\r
## Two more commands worth knowing on day one\r
\r
You don't need these yet, but you'll use them constantly later:\r
\r
- \`npm run typecheck\` — the spell-checker. It reads every \`.ts\` and \`.svelte\` file and\r
  reports type mistakes (a name-tag that doesn't match what it's attached to). This is\r
  the project's real correctness check; you'll learn why \`npm run build\` is *not* a\r
  substitute in a later chapter.\r
- \`npm test\` — runs the project's small test suite (automated checks that re-verify one\r
  tricky piece of the saving machinery).\r
\r
## What you learned\r
\r
- The terminal is a type-instead-of-click window; your editor has one built in.\r
- Node runs JavaScript outside browsers; npm downloads libraries and runs the scripts\r
  listed in \`package.json\`.\r
- \`npm install\` builds \`node_modules/\` from the recipe card. It's safe to re-run, and\r
  \`node_modules\` is never edited by hand or sent to GitHub.\r
- \`npm run dev\` starts Vite's dev server on port 5199. \`localhost\` = your own computer.\r
  \`/\` is the landing page; \`?app\` is the editor. Chrome or Edge only, because of\r
  WebCodecs.\r
- Ctrl+C stops a terminal program safely.\r
\r
## Check yourself\r
\r
1. What are npm's two jobs?\r
2. What does \`npm run dev\` literally do (hint: look at \`"scripts"\` in \`package.json\`)?\r
3. Why does \`localhost:5199\` not mean a website on the internet?\r
4. A friend clones this project from GitHub and has no \`node_modules\`. What single\r
   command fixes that, and why does it work?\r
\r
## Up next\r
\r
Chapter 3 makes your first change to the app and watches the browser update itself —\r
the moment the whole thing starts to feel like yours.\r
`,be=`# 3. Your first change\r
\r
> In this chapter you'll learn: how an edit travels from your keyboard to the browser,\r
> by making two safe, visible changes yourself.\r
\r
Before you start: the dev server should be running (chapter 2's \`npm run dev\`), with the\r
landing page open at \`http://localhost:5199/\`. Every change in this chapter is undoable\r
with **Ctrl+Z** — nothing here can hurt the app.\r
\r
## The magic trick: hot reload\r
\r
Normally, changing a program means rebuilding and restarting it. With Vite, you just\r
save the file. Vite notices, rebuilds *only that one file*, and pushes it into the open\r
page, which swaps the new piece in without even reloading. This is called **hot module\r
replacement** (HMR) — "module" meaning one file, "hot" meaning while the app keeps\r
running.\r
\r
You are about to see it happen twice.\r
\r
## Try it 1 — rename the browser tab\r
\r
Every browser tab gets its name from one line in \`index.html\`, the skeleton page the\r
whole app hangs off. Here is the whole skeleton (trimmed of its social-media metadata —\r
the lines that make link previews pretty):\r
\r
\`\`\`html\r
<!doctype html>\r
<html lang="en" class="dark">\r
  <head>\r
    <meta charset="UTF-8" />\r
    <title>ScreenPlay — Motion Studio</title>\r
    <!-- …icons and descriptions… -->\r
  </head>\r
  <body style="background:#0a0a0a">\r
    <div id="app"></div>\r
    <script type="module" src="/src/main.ts"><\/script>\r
  </body>\r
</html>\r
\`\`\`\r
\r
Notice how little there is. \`<head>\` is the tab's paperwork (character set, title,\r
icons). \`<body>\` holds exactly two things:\r
\r
- **\`<div id="app"></div>\`** — an empty box with a name tag (\`id="app"\`). This is the\r
  hook the whole app hangs on.\r
- **\`<script type="module" src="/src/main.ts">\`** — "browser, load and run\r
  \`src/main.ts\`." That's the front door; chapter 4 walks through it.\r
\r
So the entire editor grows out of one empty box and one script line. Now, the change:\r
\r
1. Open \`index.html\` (it's in the project root, not inside \`src/\`).\r
2. Find the \`<title>\` line, near the top.\r
3. Change the words between \`<title>\` and \`</title>\` to anything you like —\r
   \`My Motion Studio\`, your name, anything. Keep the two \`<title>\` tags themselves.\r
4. Save with **Ctrl+S**, then look at the browser tab.\r
\r
**What you should see:** the tab's name changes to your words within a second. (This\r
file is special — the page may fully reload. That's normal for \`index.html\` and doesn't\r
happen for files inside \`src/\`.)\r
\r
**If it didn't work:** check the terminal — Vite prints errors there. Then Ctrl+Z your\r
edit and try again.\r
\r
## Try it 2 — rewrite the landing page's tagline\r
\r
The landing page's big heading lives in a component: \`src/landing/Landing.svelte\`. Here\r
is the real neighborhood the tagline lives in (two lines, exactly as written):\r
\r
\`\`\`svelte\r
<h1 class="m-0 text-[clamp(56px,9vw,140px)] leading-none font-[650] tracking-[-.045em]"><DegradeText text="ScreenPlay" {...degrade} /></h1>\r
<p class="m-0 text-[clamp(17px,1.7vw,24px)] font-[450] text-white/82"><DegradeText text="The screen life editor you didn't know you needed." {...degrade} swap={false} /></p>\r
\`\`\`\r
\r
Read the shape, not the details: \`<h1>\` (the biggest heading) holds the word\r
**ScreenPlay**; the \`<p>\` (paragraph) under it holds the tagline. Both wrap a component\r
called \`DegradeText\` (a brick that makes letters crumble near the mouse), and both feed\r
it an input: \`text="…"\`. Inputs passed to a brick like this are called **props**\r
(short for *properties*) — you'll hear that word constantly. The \`class="…"\` alphabet\r
soup is Tailwind, the paint-by-numbers from chapter 1: \`text-white/82\` is "white text,\r
82% opaque," and that's all you need to read there for now.\r
\r
Your turn:\r
\r
1. Open \`src/landing/Landing.svelte\`.\r
2. Press **Ctrl+F** (find *inside this file*) and search for \`didn't know you needed\` —\r
   you'll land on the second line above.\r
3. Change only the words between the double quotes after \`text=\`. Write your own\r
   tagline. Two small rules: keep the surrounding \`"\` quotes, and an apostrophe (like in\r
   \`didn't\`) is fine, but a \`"\` of your own would end the text early.\r
4. Save, and look at the landing page.\r
\r
**What you should see:** your tagline, in place, instantly — no reload, no flicker. That\r
was HMR swapping one component for its new version while the page kept running.\r
\r
**If it didn't work:** a red overlay on the page is Vite's error message, and it names\r
the file and line it couldn't understand. Read it, fix or Ctrl+Z, save again.\r
\r
## What just happened?\r
\r
Both times, the path was the same:\r
\r
1. **You saved a text file.** Nothing magic yet — just bytes on disk.\r
2. **Vite's watcher noticed.** It re-read that one file and re-translated it into\r
   JavaScript the browser understands.\r
3. **Vite pushed the new piece** over a live connection to the open page.\r
4. **Svelte swapped the piece in.** For a component, that means removing the old brick\r
   and clicking the new one into place — while everything else on the page stayed put.\r
\r
This is why web development feels immediate: the loop from *idea* to *seeing it* is\r
about a second long.\r
\r
## Try it 3 — break it on purpose (seriously)\r
\r
This sounds silly and is one of the most useful habits you can build: get comfortable\r
seeing errors when *you* caused them on purpose, so they stop being scary when they\r
happen by accident.\r
\r
1. Still in \`Landing.svelte\`, delete one \`<\` character from any tag and save.\r
2. Look at the page: a red overlay appears, naming the file and the exact spot.\r
3. Read the message — actually read it. Then press **Ctrl+Z** and save.\r
\r
**What you should see:** the red overlay disappears and the page is whole again.\r
\r
**Why you're doing this:** an error message is not the app being broken; it's the app\r
telling you *where* it's confused. For the rest of this course, red text is a\r
conversation, not a failure.\r
\r
## What you learned\r
\r
- Saving a file is all it takes: Vite hot-replaces just that file in the running page.\r
- \`index.html\` is the one skeleton page; changing its \`<title>\` renames the tab.\r
- Visible text lives inside components like \`Landing.svelte\`; Ctrl+F finds any phrase.\r
- Error overlays name the file and the spot. Breaking things on purpose, then undoing,\r
  is practice, not vandalism.\r
\r
## Check yourself\r
\r
1. What does "hot module replacement" mean, word by word?\r
2. Why did the tagline change appear without a reload, but the \`<title>\` change reload\r
   the page?\r
3. When a red overlay appears, what are the two things it always tells you?\r
\r
## Up next\r
\r
Chapter 4 teaches the skill that separates programmers from everyone else: reading code\r
like a detective, starting from the app's front door.\r
`,ye=`# 4. Reading code like a detective\r
\r
> In this chapter you'll learn: the single most-used skill in programming — reading code\r
> you didn't write — by tracing the app's first eight lines yourself.\r
\r
Here's a secret from professional programming: you read code *far* more than you write\r
it. Reading well — knowing where to start and how to follow a thread — is most of the\r
job. This chapter gives you the thread-pulling tools, then pulls a real thread.\r
\r
## The front door\r
\r
Every web app starts at one HTML file. Ours is \`index.html\`, and its last line is the\r
important one:\r
\r
\`\`\`html\r
<script type="module" src="/src/main.ts"><\/script>\r
\`\`\`\r
\r
That says: "browser, load and run \`/src/main.ts\`." So \`src/main.ts\` is the front door —\r
the first code that runs. Open it. It's eight lines, and here it is in full:\r
\r
\`\`\`ts\r
// THE ENTRY. A browser tab at the bare site root gets the website's LANDING page (src/landing, docs/dev/landing.md);\r
// everything else gets the EDITOR (editorMain.ts): the desktop app, \`?app\` (what the landing's ScreenPlay icon opens),\r
// and every dev mode (\`?bench\`, \`?kit\`, \`?stageprobe\`…). Each loads on demand, so the landing page never downloads the\r
// editor until someone opens it.\r
import { isDesktopApp } from './lib/host';\r
\r
if (!isDesktopApp() && location.search === '') void import('./landing/landingMain');\r
else void import('./editorMain');\r
\`\`\`\r
\r
Let's read it the way a detective would — line by line, in plain words.\r
\r
**The comment block (lines starting with \`//\`).** Text after \`//\` is a *comment*: notes\r
for humans, ignored by the computer. This one answers the file's big question up front:\r
*bare address → landing page; anything else → the editor.* Comments in this codebase are\r
unusually honest and dense — when a file has one, read it first. It's the author leaving\r
you a map.\r
\r
**\`import { isDesktopApp } from './lib/host';\`** An **import** says "this file uses a\r
tool from another file." Read it as: *bring in the thing called \`isDesktopApp\` from the\r
file \`./lib/host\`.* The \`./\` means "start from this file's folder", so \`./lib/host\` is\r
\`src/lib/host.ts\`. An import list is a file's shopping list — the first thing to skim in\r
any file.\r
\r
**\`if (!isDesktopApp() && location.search === '')\`** An **if** is a fork in the road:\r
*if this is true, do the first thing; otherwise do the other.* In plain words this one\r
says: "if we are **not** (\`!\` means *not*) in the desktop app **and** (\`&&\` means *and*)\r
the address has **no question-mark part**…" — \`location.search\` is the browser's name\r
for the \`?app\` bit of the address, and \`=== ''\` means "is exactly empty".\r
\r
**\`void import('./landing/landingMain');\`** The same word \`import\`, used as an action:\r
*load that file **now**, on demand.* This is the "loads on demand" trick from the\r
comment — a visitor who only reads the landing page never downloads a single byte of the\r
editor. \`void\` just means "we're starting this; we don't need to wait for the answer."\r
\r
**\`else void import('./editorMain');\`** Otherwise, load the editor's front door instead.\r
\r
And that's the whole file: *look at the address, then load the right front door.* You\r
just read the app.\r
\r
## The three detective tools\r
\r
Reading code is 10% eyes and 90% these three editor shortcuts:\r
\r
| Tool | Shortcut | What it does |\r
|---|---|---|\r
| Jump to file | **Ctrl+P** | Type part of a file's name (\`landing\`, \`geometry\`), jump straight to it. |\r
| Search everywhere | **Ctrl+Shift+F** | Search every file for a word. "Where is \`isDesktopApp\` *used*?" |\r
| Jump to definition | **Ctrl+Click** (or F12) | Click a name in code, teleport to where it's *defined*. "Where does \`isDesktopApp\` come from?" |\r
\r
That third one is the superpower. Ctrl+Click \`isDesktopApp\` in \`main.ts\` and you land\r
inside \`src/lib/host.ts\`, the file that defines it. Here's what you'd find there, copied\r
in full:\r
\r
\`\`\`ts\r
/** Is this the desktop app (either shell) rather than a browser tab? */\r
export function isDesktopApp(): boolean {\r
  return desktopHost() !== null;\r
}\r
\`\`\`\r
\r
Three new shapes, all friendly:\r
\r
- **\`/** … */\`** is a *block comment* — same idea as \`//\`, for more than one line. This\r
  codebase puts one over almost every function. Read them; they're the labels on the\r
  jars.\r
- **\`function … (): boolean\`** — a function (a named machine: values in, one value out)\r
  whose answer is name-tagged \`: boolean\`, meaning *yes or no*.\r
- **\`return desktopHost() !== null;\`** — \`return\` hands back the answer. It asks\r
  another function, \`desktopHost()\`, which shell we're in, and answers "yes" whenever\r
  that **is not** (\`!==\`) \`null\` — the value that means *deliberately nothing*. (Chapter\r
  5 gives \`null\` its moment.)\r
\r
And \`desktopHost\` is defined a few lines above it in the same file — so the chain\r
continues. Ctrl+Click works on almost every name in the codebase: functions, types,\r
components. When you don't know what a name means, teleport to its definition and read.\r
\r
## Following the thread\r
\r
Detectives follow threads; so do we. From the front door, there are two:\r
\r
**Thread A — the landing page.** \`main.ts\` loads \`src/landing/landingMain.ts\`, which\r
puts the landing page component (\`Landing.svelte\` — you already edited it!) on the\r
screen.\r
\r
**Thread B — the editor.** \`main.ts\` loads \`src/editorMain.ts\`. Open that file and skim\r
its import block — the shopping list. You'll recognize the shape from \`main.ts\`, just\r
longer: fonts, styles, the app component. Then the address gets read *again* — because\r
the editor has special side-doors used only while developing. The real lines:\r
\r
\`\`\`ts\r
const params = new URLSearchParams(location.search);\r
const BENCH = import.meta.env.DEV && params.has('bench');\r
const KIT = (import.meta.env.DEV && params.has('kit')) || BENCH;\r
const learnPage = import.meta.glob<{ default: typeof App }>('./learn/LearnPage.svelte')['./learn/LearnPage.svelte'];\r
const LEARN = import.meta.env.DEV && params.has('learn') && !!learnPage;\r
const target = document.getElementById('app')!;\r
const app = KIT || LEARN ? null : mount(App, { target });\r
\`\`\`\r
\r
Detective reading, line by line:\r
\r
- **\`const params = new URLSearchParams(location.search)\`** — parse the \`?…\` part of the\r
  address into something you can ask questions of. \`const\` (from chapter 5's world)\r
  makes a name that can't be re-pointed; \`new\` builds the thing.\r
- **\`const BENCH = … params.has('bench')\`** — "does the address say \`?bench\`?" There's\r
  one of these per side-door: \`?bench\` is a performance test rig, \`?kit\` a component\r
  gallery, \`?learn\` a local reading room for *this very course* — if you're reading this\r
  in the app, you came through that line. **\`import.meta.env.DEV\`** means "only while\r
  developing": in a shipped build these doors don't exist at all.\r
- **\`const target = document.getElementById('app')!\`** — grab the empty box from\r
  \`index.html\` (chapter 3's \`<div id="app">\`) by its name tag.\r
- **\`const app = KIT || LEARN ? null : mount(App, { target });\`** — the \`? :\` shape is a\r
  one-line \`if\`: *if* KIT or LEARN, *then* \`null\` (a side-door mounts its own page),\r
  *otherwise* the normal thing:\r
\r
**\`mount\`** is Svelte's word for "put this component on the page." \`App\` is\r
\`src/App.svelte\` — the root component, the big LEGO baseplate every other brick clicks\r
into. Everything you see in the editor is \`App.svelte\` or something it contains.\r
\r
So the whole story so far fits in one breath: *the browser loads \`index.html\`, which\r
runs \`main.ts\`, which picks a front door — landing or editor — and the editor door\r
mounts \`App.svelte\`.*\r
\r
## One last pattern: the barrel\r
\r
Ctrl+Click something imported from \`./types\` or \`./geometry\` and you'll land on a file\r
like \`src/lib/types.ts\` that contains *only* lines like this — this one is real and\r
untouched, giant shopping list and all:\r
\r
\`\`\`ts\r
export type { CursorParkClip, CursorApproach, CursorHideClip, CursorCircleClip, CursorGlyph, CursorConfig, Project, CursorVariant, CursorSnapshot, MotionZone, DragState, WinState, LensConfig, RenderResult } from './types/project';\r
\`\`\`\r
\r
This is a **barrel**: a file whose only job is to re-**export** (re-sell) things from\r
other files, so callers get one door instead of twenty. The word **export** means "this\r
file offers this to the outside world" — imports buy, exports sell. Read that line as:\r
*\`Project\`, \`WinState\` and twelve of their friends are actually defined in\r
\`types/project.ts\`; this file just re-sells them.* The \`type\` in \`export type\` means\r
these are name-tags (shapes of data), not runnable machinery — chapter 7 is about those.\r
\r
So when you jump to a definition and land in a barrel, jump *once more* to reach the\r
real home. Why the indirection? So a hundred files can write \`from './types'\` without\r
caring which of the files in \`types/\` each name lives in — and so the inside can be\r
reorganized without any caller noticing. \`geometry.ts\` does the same for the math\r
folder. You'll meet this pattern everywhere in \`src/lib/\`.\r
\r
## Try it\r
\r
### 1. The full trace (10 minutes, no typing)\r
\r
Trace the editor's path yourself, using only Ctrl+P and Ctrl+Click:\r
\r
1. Ctrl+P → \`main.ts\`. Read the fork again.\r
2. Ctrl+P → \`editorMain.ts\`. Find the \`mount(App, …)\` line.\r
3. Ctrl+Click \`App\` → you're in \`src/App.svelte\`. Read its top comment or import block.\r
4. In \`App.svelte\`, Ctrl+F for \`DesktopEditor\` — find where the desktop editor component\r
   is loaded. (It's the shell holding the preview and the timelines.)\r
\r
**What you should see:** a chain of four files, each one naming the next — the same\r
chain this chapter just walked.\r
\r
### 2. Count a shopping list\r
\r
1. Open \`src/landing/Landing.svelte\` and count its \`import\` lines.\r
2. For each, say out loud where it comes from: another landing file? \`src/lib/\`? A\r
   library (imports with no \`./\` — like \`'svelte'\` — come from \`node_modules\`)?\r
\r
**Why you're doing this:** reading import blocks fluently is the fastest way to size up\r
an unfamiliar file. Imports are the answer to "what does this file need to do its job?"\r
\r
## What you learned\r
\r
- The app starts at \`index.html\` → \`src/main.ts\`, which forks: bare address → landing\r
  page, anything else → the editor, which mounts \`App.svelte\`. The editor forks once\r
  more for dev-only side-doors (\`?kit\`, \`?bench\`, \`?learn\` — the page you may be reading\r
  this on).\r
- \`//\` starts a comment; in this codebase, top-of-file comments are maps — read them\r
  first.\r
- Imports are a file's shopping list; exports are what it sells. \`import()\` with\r
  parentheses loads a file on demand.\r
- Ctrl+P, Ctrl+Shift+F, and Ctrl+Click are the detective tools. Use them constantly.\r
- A barrel re-exports from other files so callers get one door; jump twice to find the\r
  real definition.\r
\r
## Check yourself\r
\r
1. What decides whether you see the landing page or the editor?\r
2. Why does \`main.ts\` use \`import('./editorMain')\` with parentheses instead of a normal\r
   import at the top?\r
3. You Ctrl+Click a name and land in a file full of nothing but \`export … from …\` lines.\r
   What are you looking at, and what do you do next?\r
4. What's the difference between \`import { mount } from 'svelte'\` and\r
   \`import App from './App.svelte'\` — where does each one come from?\r
\r
## Up next\r
\r
Chapter 5 opens Part 1 with the one big idea the entire app is built on: *time in,\r
picture out.*\r
`,we=`# 5. The one big idea: time in, picture out\r
\r
> In this chapter you'll learn: the single idea the entire app is built on, how it's\r
> split into three ingredients, and you'll call a real piece of the app's brain from the\r
> browser console — no setup needed.\r
\r
This is the most important chapter in the course. Everything after it is detail.\r
\r
## The flipbook\r
\r
Think about a flipbook: 100 pages, each with a drawing, and flipping them makes a movie.\r
The magic property of a flipbook is that **page 43 is fixed** — it's the same drawing\r
every time you look at it, no matter what page you're on now.\r
\r
ScreenPlay works the same way. For any moment in time — say, exactly 3.5 seconds in —\r
the app can compute *the complete picture*: where every window is, how big it is, whether\r
it's see-through, where the mouse cursor sits and what it looks like, whether the camera\r
has zoomed in. Ask twice, get the same answer twice. There is no memory, no "it depends\r
what happened before" — the picture at 3.5 seconds is a pure calculation from the\r
project's data and the number 3.5.\r
\r
That is the one big idea:\r
\r
> **Time in, picture out.** The whole app is a machine for answering\r
> "what does the screen look like at time *t*?"\r
\r
Play is just asking that question 60 times a second with a *t* that keeps increasing.\r
Rendering is asking it once per frame and saving the answers.\r
\r
## The three ingredients\r
\r
The machine is built from three kinds of code, and nearly every file in \`src/\` is one of\r
them:\r
\r
**1. DATA — the recipe.** One big JavaScript object (a bundle of named values) called\r
the **Project**. It holds everything you've authored: the desktop size, the list of\r
clips, where each window sits, what the cursor should do, the wallpaper. It lives in\r
\`src/lib/types/project.ts\`, and chapter 7 walks through it. An object is just a labelled\r
box of values: \`{ name: "demo", width: 2000 }\` is an object with two labels.\r
\r
**2. MATH — the brain.** Files in \`src/lib/geometry/\` full of **pure functions**. A\r
*function* is a named machine: values go in, one value comes out. *Pure* means it only\r
uses what it's handed and changes nothing outside itself — same question in, same answer\r
out, every time, like a math problem. A math problem can't secretly rearrange your desk,\r
and a pure function can't secretly rearrange your project.\r
\r
**3. PAINT — the hands.** Code that takes the math's answers and shows them. ScreenPlay\r
has **two** painters, and their agreement is sacred — the last section of this chapter\r
is about that.\r
\r
## The question, as a real function\r
\r
Here is the most important function in the app, \`windowStateAt\` — "where is this window\r
at this moment?" It's in \`src/lib/geometry/windowState.ts\`. Its first lines:\r
\r
\`\`\`ts\r
export function windowStateAt(clip: Clip, project: Project, t: number): WinState | null {\r
  const lt = t - clip.start;\r
  if (lt < 0 || lt > clip.duration) return null;\r
\`\`\`\r
\r
Let's read it like detectives, plain words first:\r
\r
- **\`(clip: Clip, project: Project, t: number)\`** — the inputs, with their TypeScript\r
  name-tags: a clip, the project, and \`t\`, the time in seconds. The name-tags are\r
  promises: hand me something shaped like a \`Clip\`, and so on.\r
- **\`: WinState | null\`** — the name-tag on the *answer*: "either a \`WinState\` (a\r
  where-is-the-window answer sheet), or \`null\`."\r
- **\`const lt = t - clip.start;\`** — make a new name, \`lt\` ("local time"), holding the\r
  time *on the clip's own clock*. If a clip starts at 2 seconds on the timeline, then\r
  timeline time 3.5 is its local time 1.5. \`const\` means this name can't be re-pointed\r
  at a different value later.\r
- **\`if (lt < 0 || lt > clip.duration) return null;\`** — if we're asking about a moment\r
  before the clip begins or after it ends (\`||\` means *or*), the answer is \`null\`.\r
\r
**\`null\`** deserves its own sentence: it's the value that means "deliberately nothing."\r
A window outside its clip's lifetime doesn't exist — so the painters draw nothing. Every\r
\`…StateAt\` function in \`geometry/\` plays this same game: *time in, state out — or\r
nothing.*\r
\r
## The answer sheet\r
\r
When the window *does* exist, \`windowStateAt\` returns a \`WinState\` — defined in\r
\`src/lib/types/project.ts\` like this (trimmed):\r
\r
\`\`\`ts\r
export interface WinState {\r
  cx: number;      // centre x, in pixels\r
  cy: number;      // centre y, in pixels\r
  w: number;       // content width\r
  h: number;       // content height\r
  animScale: number; // the open/close pop's whole-window zoom\r
  rot: number;     // rotation\r
  opacity: number; // 0 = invisible, 1 = solid\r
}\r
\`\`\`\r
\r
An **interface** is a form: a list of fields a value must fill in to count as a\r
\`WinState\`. Notice what's in it — position, size, see-through-ness — and what isn't: no\r
video, no title, no colours. The math doesn't paint; it just fills in the form, and the\r
painters do the rest.\r
\r
## Positions are fractions (and why)\r
\r
One detail in the data surprises everyone: a window's position \`clip.x\` is **not**\r
pixels. It's a **fraction of the desktop**, from 0 to 1. \`x: 0.5\` means "halfway\r
across", whatever "across" measures. On a 2000-pixel-wide desktop, the math multiplies:\r
\`0.5 × 2000 = 1000\` pixels.\r
\r
Why store fractions? Because then *resizing the desktop rescales everything for free.*\r
If you change the project from 2000 to 1000 pixels wide, "halfway across" is still\r
halfway across — no window positions to fix up. Storing *meaning* ("halfway") instead of\r
*measurements* ("1000px") is a move you'll see all over this codebase.\r
\r
## Try it — play with the brain from the console\r
\r
Browsers come with a **console**: a text line where you can run JavaScript right inside\r
the open page. It's the perfect playground, because \`geometry\`'s functions are pure —\r
asking them questions can never disturb the app.\r
\r
1. Open the editor at \`http://localhost:5199/?app\` in Chrome or Edge.\r
2. Press **F12** (or Ctrl+Shift+I) and click the **Console** tab.\r
3. The first time you paste into a console, Chrome may block it and ask you to type\r
   \`allow pasting\` — do that, then paste freely. (It's a scam-guard; in *your* app it's\r
   fine.)\r
\r
**Experiment A — an easing curve.** An easing curve turns even progress in *time* into\r
uneven progress in *motion*, which is what makes movement feel real. Paste:\r
\r
\`\`\`js\r
const { easeInOutCubic } = await import('/src/lib/easing.ts')\r
\`\`\`\r
\r
(\`await import(...)\` means "go fetch that module now"; \`const { easeInOutCubic }\` picks\r
one function out of it.) Then ask it questions, one per line:\r
\r
\`\`\`js\r
easeInOutCubic(0)\r
easeInOutCubic(0.25)\r
easeInOutCubic(0.5)\r
easeInOutCubic(0.75)\r
easeInOutCubic(1)\r
\`\`\`\r
\r
**What you should see:** \`0\`, \`0.0625\`, \`0.5\`, \`0.9375\`, \`1\`. Read it as a journey: at\r
25% of the *time* you've covered only 6% of the *distance* (slow start); by halfway\r
you're exactly halfway; then you cover the rest early and glide in (slow stop). That's\r
the curve under most of the app's motion — and you just ran it yourself.\r
\r
**Experiment B — the timecode formatter.** The timeline's \`0:02.15\`-style readouts come\r
from \`fmtTime\` in \`src/lib/format.ts\`:\r
\r
\`\`\`js\r
const { fmtTime } = await import('/src/lib/format.ts')\r
fmtTime(61.5, 30)\r
\`\`\`\r
\r
**What you should see:** \`"1:01.15"\` — 61.5 seconds at 30 frames per second is 1 minute,\r
1 second, and 15 frames. (The number after the dot is *frames*, not decimals — the whole\r
story of that choice is a war story in the gotchas chapter.)\r
\r
**Experiment C — ask geometry a question.** \`fullscreenStateAt(clip, lt)\` reports how\r
grown a window is during a fullscreen span: 0 = its authored size, 1 = filling the\r
desktop. The function only reads the clip's \`fullscreens\` list, so a hand-made clip with\r
just that field is enough:\r
\r
\`\`\`js\r
const { fullscreenStateAt } = await import('/src/lib/geometry.ts')\r
const clip = { fullscreens: [{ start: 1, end: 3, transition: 0.5 }] }\r
fullscreenStateAt(clip, 1.25)\r
fullscreenStateAt(clip, 1.75)\r
fullscreenStateAt(clip, 2.9)\r
\`\`\`\r
\r
**What you should see:** about \`0.5\`, then \`1\`, then about \`0.03\`. A fullscreen span\r
from 1s to 3s with a half-second transition: a quarter-second in, the window is\r
half-grown (eased); in the middle it's fully grown; near the end it's nearly back. You\r
built fake data, fed it to the real brain, and watched the ramp with your own eyes.\r
\r
**One console rule for this course:** asking questions is always safe; *changing the\r
app's live state* from the console is not (one specific trap is so sneaky it earned its\r
own gotcha — chapter 24). Pure functions like these three only ever answer.\r
\r
**If it didn't work:** \`Cannot use import statement\` → you left out \`await\` or typed\r
\`import\` at the top level without parentheses — use the exact \`await import('...')\`\r
shape. \`404\` on the import → check the path spelling, including \`/src/\` and the \`.ts\`.\r
\r
## The golden rule\r
\r
Two painters read the same math:\r
\r
- **The preview** (\`Preview.svelte\` + \`MacWindow.svelte\`) paints with real DOM elements\r
  — the same stuff web pages are made of — so you can scrub and edit live.\r
- **The export** (\`canvasRenderer.ts\`, driven by \`render.ts\`) paints onto a canvas,\r
  frame by frame, for the video file.\r
\r
And the rule that keeps them honest, straight from the developer handoff:\r
\r
> **Preview must equal export.** Never compute a visual in one painter that the other\r
> can't derive from the same \`geometry\` functions. If a change shows up in only one of\r
> them, that's the bug.\r
\r
This is why the math is pure and separate: it's the *single source of truth* — one\r
recipe, read by two kitchens, so the tasting plate and the delivered meal always match.\r
\r
## What you learned\r
\r
- The app is a flipbook machine: time \`t\` in → the complete picture out, with no memory.\r
- Code sorts into three ingredients: DATA (the Project object), MATH (pure functions in\r
  \`geometry/\`), and PAINT (preview DOM + export canvas).\r
- \`windowStateAt(clip, project, t)\` answers "where is this window then" — and answers\r
  \`null\`, "nowhere", outside the clip's lifetime.\r
- An interface is a form a value must fill in; TypeScript's name-tags enforce it.\r
- Positions are stored as fractions (0–1) so resizing the desktop rescales everything.\r
- The browser console runs real app code on demand — a safe playground for pure\r
  functions.\r
\r
## Check yourself\r
\r
1. Why does it matter that asking about 3.5 seconds gives the same answer every time?\r
   (Hint: what would the export video look like otherwise?)\r
2. In \`const lt = t - clip.start;\`, what does \`lt\` mean, and why subtract at all?\r
3. What two things can \`windowStateAt\` return, and what does each mean?\r
4. A window sits at \`x: 0.25\` on a 2000-pixel desktop. Where is it, in pixels? The\r
   desktop is resized to 1000 pixels — what changes, and what did you *not* have to edit?\r
5. Why is "preview must equal export" an argument for pure functions specifically?\r
\r
## Up next\r
\r
Part 1 continues with [a tour of the map](06-a-tour-of-the-map.md): how 539 files stay\r
organized — folders, barrels, and the project's famous 800-line rule.\r
`,ve=`# 6. A tour of the map: folders, barrels, and the 800-line rule\r
\r
> In this chapter you'll learn: how 539 source files stay findable — the folder system,\r
> the barrel pattern in its real form, and the one rule that keeps any single file from\r
> growing teeth.\r
\r
Chapter 4 taught you to follow one thread. This chapter is about the map itself — why\r
the files are where they are, and the two tricks that keep a codebase this size\r
navigable instead of terrifying.\r
\r
## The size of the thing\r
\r
First, honesty about scale. Right now, \`src/\` holds **539** TypeScript and Svelte files.\r
The big chunks:\r
\r
| Place | Files | Job (from chapter 1) |\r
|---|---|---|\r
| \`src/lib/\` | 267 | The brain — math, data, saving, media machinery |\r
| \`src/components/\` | 194 | The editor you click |\r
| \`src/elements/\` | 45 | The look of special windows (chat, code, sticky note…) |\r
\r
Nobody holds 539 files in their head. Nobody needs to. The trick is that you never\r
search all of them — you follow the structure down, like finding a book in a library by\r
section, then shelf, then title. The folders *are* the sections, and they follow the\r
DATA / MATH / PAINT split from chapter 5: data shapes in \`src/lib/types/\`, math in\r
\`src/lib/geometry/\`, the painters in \`src/components/\` and \`src/lib/canvasRenderer/\`.\r
\r
## Barrels, for real this time\r
\r
Chapter 4 introduced the barrel: a file that only re-exports, so callers get one door.\r
Here's what that buys, with real numbers. The folder \`src/lib/geometry/\` holds **23**\r
modules — one per concern: \`windowState.ts\`, \`fades.ts\`, \`cursor.ts\`, \`camera.ts\`,\r
\`motionBlur.ts\`… And here is the entire first section of the door, \`src/lib/geometry.ts\`:\r
\r
\`\`\`ts\r
// THE GEOMETRY — pure math both renderers read (the dev handbook §3). Every part lives in src/lib/geometry/, one\r
// module per concern; this file only re-exports them, so \`import … from './geometry'\` stays the one door.\r
\r
export { closedCatmullRom, compLayerRect, movePosAt, moveSubjectPosAt, walkKeys, transitionTarget, actionTransitions, transitionSpan, cutsIn, sizeAt, recClockAt, kfStateAt } from './geometry/motion';\r
export { sourceTimeAt, sourceRateAt, posterizeLocalT, videoSourceTimeAt, wallpaperTimeAt, unfrozenSourceTimeAt, isFrozen, sourceReversedAt, sourceLimitFor, entranceDur, exitDur, effZAt } from './geometry/clipTime';\r
export { volumeAt, xfGainAt, audioXfades, videoXfades, compileAudioXfades, compileVideoXfades, fadeTimes, groupHolding, audioJoinWindowFade, heardClip, levelAt, baseLevelAt, fadeSpans, fadeGainAt } from './geometry/fades';\r
\`\`\`\r
\r
The whole file is 45 lines like that. Two things to notice:\r
\r
1. **The top comment is the map.** \`// THE GEOMETRY — pure math both renderers read\` —\r
   in four words it says what the folder is *for* and who reads it (both painters, per\r
   the golden rule). Chapter 4's advice scales: top comments are the library's signage.\r
2. **Each line is one module, alphabetized by concern.** A caller writes\r
   \`import { windowStateAt } from './geometry'\` and never learns that it lives in\r
   \`windowState.ts\`. The folder can be reorganized tomorrow; no caller notices.\r
\r
So a barrel is a *table of contents the compiler enforces*. When you're hunting a\r
function and land on one of these lines, the last word of the line —\r
\`from './geometry/motion'\` — is the shelf the book actually sits on.\r
\r
## The 800-line rule\r
\r
Now the rule that *keeps* the map this clean. Files want to grow — every feature adds\r
lines, and left alone, one file becomes 4,000 lines that nobody dares touch. This\r
project's developer handoff (the the dev handbook file the AI tools read) states the fix\r
bluntly:\r
\r
> **No source file over 800 lines.** A file that passes 800 lines is split into a\r
> FOLDER of modules, one concern each, and the old path stays as a BARREL that only\r
> re-exports them (\`geometry.ts\` → \`geometry/*.ts\` is the pattern).\r
\r
That's why the map looks the way it does. \`geometry.ts\` was once presumably one big\r
file; today it's a 45-line barrel in front of 23 small modules. \`state.svelte.ts\` (the\r
store — next chapter) is a 29-line barrel in front of 23 more. The rule is enforced by\r
a script, not by willpower — you ran past its name in chapter 2:\r
\r
\`\`\`json\r
"size:check": "node tools/code-split/size.mjs --check"\r
\`\`\`\r
\r
\`npm run size:check\` fails the build checks if any file crosses 800 lines. A rule with a\r
script behind it is a rule that survives.\r
\r
Why does this matter to *you*, reading? Because it means every file you open is small\r
enough to read in one sitting, and it does one thing. When a file feels too long, that's\r
not you being slow — it's the file violating the house style.\r
\r
## The self-describing project\r
\r
One more piece of the map, for later: the project keeps a *second* map of itself, in\r
\`docs/code-model/\` — tables listing every function, what triggers it, and what state it\r
touches, plus feature notes in \`docs/dev/\`. You don't need it yet (chapters 23 and 24\r
are about it), but file this away: when you can't find where a behaviour lives, asking\r
"which \`docs/code-model/map-*.md\` row mentions it?" is faster than reading files at\r
random. The map is checked by a script too (\`npm run model:check\`), so it can't quietly\r
rot the way documentation usually does.\r
\r
## Try it\r
\r
### 1. Count the library yourself\r
\r
In the terminal (the dev server can keep running — open a *second* terminal with the\r
**+** button on the terminal panel):\r
\r
\`\`\`bash\r
find src -name '*.ts' -o -name '*.svelte' | wc -l\r
\`\`\`\r
\r
\`find\` lists files, \`|\` ("pipe") hands the list to the next command, and \`wc -l\` counts\r
lines. **What you should see:** the same number this chapter claims (or more — the app\r
keeps growing, and that's fine).\r
\r
### 2. Run the ruler\r
\r
\`\`\`bash\r
npm run size:check\r
\`\`\`\r
\r
**What you should see:** \`size: 0 files over 800 lines, 0 new, 0 grown\` — the rule,\r
passing. You just ran one of the same checks the project runs on every change.\r
\r
### 3. Find a barrel in the wild\r
\r
Ctrl+P → \`canvasRenderer.ts\`. If it's a barrel, you'll see the tell: only \`export …\r
from './canvasRenderer/…'\` lines. Then Ctrl+Click any one name on those lines to jump to\r
the real module. **Why you're doing this:** the barrel/jump-twice move from chapter 4,\r
rehearsed until it's a reflex.\r
\r
## What you learned\r
\r
- The codebase is big (539 files) but sectioned like a library: \`src/lib/\` is the brain,\r
  \`src/components/\` the editor, \`src/elements/\` the special windows.\r
- A barrel is a one-door re-export file; \`geometry.ts\` (45 lines) fronts 23 modules. The\r
  \`from './geometry/motion'\` tail of each line tells you where a name really lives.\r
- The 800-line rule forces big files to split into folder + barrel, and\r
  \`npm run size:check\` enforces it with a script.\r
- The project also maps itself: \`docs/code-model/\` lists every unit of logic and is\r
  checked by \`npm run model:check\`.\r
\r
## Check yourself\r
\r
1. Why can a caller keep writing \`from './geometry'\` even when the insides of\r
   \`geometry/\` are reorganized?\r
2. What happens to a file that grows past 800 lines in this project — and who notices?\r
3. You need the function that positions the cursor. Guess which *folder* it's in before\r
   you search. Which barrel line would confirm the guess?\r
4. What's the difference between \`docs/code-model/\` and the barrels — what does each map?\r
\r
## Up next\r
\r
Chapter 7 opens the DATA ingredient properly: the \`Project\` interface — the one object\r
that describes everything you've authored — field by field, from the real file.\r
`,ke=`# 7. The Project: one big object that describes everything\r
\r
> In this chapter you'll learn: the shape of the single object that holds everything you\r
> author — read straight from the real file, field group by field group — and you'll\r
> inspect your *live* project from the console.\r
\r
Chapter 5 sorted the app into DATA, MATH and PAINT. This chapter opens DATA properly.\r
The claim, which the rest of the chapter proves: **your whole project is one JavaScript\r
object** — one labelled box of values — and every editor action you've ever done is, in\r
the end, a fancy way of writing into that box.\r
\r
## The form of all projects\r
\r
An object can hold any values, so TypeScript writes down which values a *project* must\r
hold. That form is the \`Project\` interface in \`src/lib/types/project.ts\`. Here it is,\r
trimmed to its greatest hits (the real one is longer — same shape throughout):\r
\r
\`\`\`ts\r
export interface Project {\r
  name: string;\r
  width: number;\r
  height: number;\r
  fps: number;\r
  duration: number;     // playback/export END, in seconds\r
  start?: number;       // playback/export START — may be negative\r
  // …window chrome: barH, titleFont, windowRadius, windowBorder…\r
  wallpaper: { kind: 'preset' | 'image' | 'video'; preset: WallpaperPreset; url: string | null; color?: string };\r
  folders: DesktopFolder[];   // desktop icons, visible for the whole project\r
  cursor: CursorConfig;       // the drawn mouse: its glyphs, parks, hides\r
  sfx: SfxConfig;             // interaction sounds: open / close / click / drag / type\r
  compositions: Record<string, Composition>;\r
  clips: Clip[];              // every clip on every timeline\r
  actions?: Action[];         // every scripted thing the mouse/camera/windows do\r
}\r
\`\`\`\r
\r
You already know the grammar — now let's collect the new vocabulary this one file uses:\r
\r
- **\`: number\`, \`: string\`** — name-tags, as always. \`width: 2000\` is a number; the\r
  quotes in \`name: "demo"\` make it a string.\r
- **\`?\` after a name means optional.** \`start?: number\` — a project may carry it or not.\r
  (Why so many fields are optional is its own story, below.)\r
- **\`Clip[]\` means "a list of Clips"** — \`[]\` on any type makes it a list of those.\r
  \`clips: Clip[]\` is the timelines' entire contents: every video window, image, text\r
  card, audio block.\r
- **\`{ kind: …, preset: … }\`** — an object can hold another object. \`wallpaper\` is a\r
  box with its own labelled compartments.\r
- **\`'preset' | 'image' | 'video'\`** — the \`|\` in a *type* position means "one of\r
  these exact strings". The wallpaper's kind can only be one of those three; TypeScript\r
  refuses anything else.\r
- **\`Record<string, Composition>\`** — a *dictionary*: a box where the labels are strings\r
  you choose (here, composition IDs) and every value is a \`Composition\`. Like a real\r
  dictionary: look up a word (the string key), get a definition (the value).\r
\r
Read the interface once more with fresh eyes and notice what it *isn't*: there's no\r
"how to draw a window" in it, no code at all — just the shape of the facts. That's DATA.\r
The MATH and PAINT ingredients read this form and do the rest.\r
\r
## Why the comments keep saying "additive"\r
\r
Skim the real file and one word repeats in the comments: *"Additive — absent on any\r
project saved before this existed."* Here's the story. Your projects save themselves\r
into the browser's database as plain data. When the app gains a feature — say, dock\r
support — the \`Project\` form gains a field, but **your old saved projects don't have\r
it**. Two choices: rewrite every old save (risky), or make the new field optional and\r
fill it in when an old project loads. This codebase always chooses the second. The\r
\`*?\` fields and their "additive" comments are growth rings — each one marks a feature\r
the app learned after some projects were already saved. The filling-in machinery\r
(migrations) gets its own chapter in Part 5.\r
\r
## Where a blank project comes from\r
\r
Forms don't fill themselves in. When you make a new project, \`defaultProject()\` in\r
\`src/lib/state/store.svelte.ts\` returns a fresh object with every field set. The real\r
thing, trimmed:\r
\r
\`\`\`ts\r
export function defaultProject(name = 'Untitled'): Project {\r
  return {\r
    name,\r
    width: 2000,\r
    height: 2000,\r
    fps: 30,\r
    duration: 10,\r
    start: 0,\r
    // …\r
    startClock: 9 * 3600 + 41 * 60,   // desktop clock start = 9:41\r
    wallpaper: { kind: 'preset', preset: 'aurora', url: null },\r
    // …\r
    cursor: { show: true, scale: 1, /* …one glyph per cursor mood… */ park: [], hide: [], circle: [] },\r
    clips: [],\r
    actions: [],\r
    actionsVersion: 1,\r
  };\r
}\r
\`\`\`\r
\r
Read it and you now know facts about the app you never asked for: new desktops are\r
2000×2000 pixels at 30 fps and ten seconds long; the wallpaper starts as the \`aurora\`\r
preset. And one gem — \`9 * 3600 + 41 * 60\` is 9:41 in the morning, in seconds. That's\r
the time on the fake desktop's clock, and it's a deliberate nod: Apple keynote slides\r
have shown iPhones at 9:41 since the very first one. The codebase is full of these small\r
jokes; reading it rewards attention.\r
\r
## Where the live project sits\r
\r
One object, alive, while the editor runs — this real line from the same file:\r
\r
\`\`\`ts\r
export const project: Project = $state(defaultProject('(loading…)'));\r
\`\`\`\r
\r
Piece by piece: \`export const project\` — one exported name for the whole app's project.\r
\`: Project\` — it must always fit the form. \`= $state(…)\` — wrap a fresh default project\r
in something called \`$state\`, which is the topic of the *entire next chapter* (for now:\r
it makes the object "live", so edits show on screen). And \`'(loading…)'\` is the name a\r
project wears for the few moments before your saved one loads — the code chooses a name\r
that *says* it's a placeholder, so it can never be mistaken for your real work.\r
\r
## Try it — inspect your live project\r
\r
The console playground again (chapter 5's rules apply: ask questions only, change\r
nothing). Open the editor at \`http://localhost:5199/?app\`, F12 → Console, then:\r
\r
\`\`\`js\r
const s = await import('/src/lib/state.svelte.ts')\r
s.project.name\r
s.project.width\r
s.project.fps\r
\`\`\`\r
\r
**What you should see:** your project's real name, \`2000\` (or your desktop's width), \`30\`\r
— the live values, read off the one object. Now the full key list:\r
\r
\`\`\`js\r
Object.keys(s.project)\r
\`\`\`\r
\r
**What you should see:** a list of strings — \`name\`, \`width\`, \`clips\`… Compare it with\r
the interface above: the form and the facts match.\r
\r
Finally, watch the object *change* as you edit:\r
\r
\`\`\`js\r
s.project.clips.length\r
\`\`\`\r
\r
Note the number. In the editor, drag any media tile onto a timeline (pool empty? drag\r
any video file onto the app first). Run the line again.\r
\r
**What you should see:** the number grew by one. That is the deepest truth in this\r
course, felt with your own hands: *clicking "add a clip" is writing into \`project.clips\`.\r
The editor is a very elaborate keyboard for one object.*\r
\r
**If it didn't work:** \`s.project is undefined\` → check the import path spelling,\r
\`/src/lib/state.svelte.ts\`, \`.svelte.ts\` and all.\r
\r
## What you learned\r
\r
- One object — matching the \`Project\` interface in \`src/lib/types/project.ts\` — holds\r
  everything you author: stage size, wallpaper, cursor, clips, actions.\r
- Type vocabulary: \`?\` = optional, \`X[]\` = a list of X, \`'a' | 'b'\` = one of these exact\r
  strings, \`Record<string, X>\` = a dictionary, objects nest inside objects.\r
- "Additive" optional fields are growth rings: new features never break old saves;\r
  migrations back-fill them on load.\r
- \`defaultProject()\` builds a fresh project (2000×2000, 30 fps, 10 s, aurora wallpaper,\r
  9:41 on the clock); \`export const project = $state(…)\` is the single live one.\r
- The console can read the live project — and you watched \`clips.length\` grow as you\r
  edited.\r
\r
## Check yourself\r
\r
1. Which three fields set the stage's size and frame rate?\r
2. What does \`start?: number\` mean that \`duration: number\` doesn't?\r
3. Why does the app prefer optional "additive" fields over rewriting old saves?\r
4. In \`Record<string, Composition>\`, what's the key and what's the value?\r
5. Where does the fake desktop's 9:41 come from — and why 9:41?\r
\r
## Up next\r
\r
Chapter 8 explains the \`$state\` wrapper you saw today — and its two siblings, \`$derived\`\r
and \`$effect\`. It's how the page *reacts* when the data changes: Svelte's runes.\r
`,Le=`# 8. Runes: how Svelte makes the page react\r
\r
> In this chapter you'll learn: the three runes — \`$state\`, \`$derived\`, \`$effect\` — that\r
> make the screen follow the data, using two pieces of code you've already *used*: the\r
> live store, and this course's own reader page.\r
\r
Chapter 7 ended with a mystery wrapped in a promise:\r
\r
\`\`\`ts\r
export const project: Project = $state(defaultProject('(loading…)'));\r
\`\`\`\r
\r
What does \`$state(...)\` *do*? Answering that is answering "how does anything on screen\r
ever update?" — so it's worth a whole chapter.\r
\r
## The problem runes solve\r
\r
Plain JavaScript has no idea your screen exists. If a plain variable changes, nothing\r
redraws:\r
\r
\`\`\`ts\r
let score = 0;\r
score = 1;   // the variable changed. The page? Unaware.\r
\`\`\`\r
\r
For the page to react, *someone* has to notice the change and re-run the drawing code.\r
Old-school web code did that by hand — every edit ended with "and now update these five\r
spots on the page." That way lies madness: forget one spot and the screen lies.\r
\r
Svelte's answer: mark the values the screen depends on, and let the framework notice.\r
The marks are **runes** — words starting with \`$\` that look like function calls but are\r
really instructions to the Svelte compiler (the translator from chapter 1). There are\r
three you need to read fluently. Think spreadsheet: \`$state\` is a cell you type into,\r
\`$derived\` is a cell with a formula, and \`$effect\` is "when these cells change, *do*\r
something."\r
\r
## \`$state\` — the live value\r
\r
The store's real line, decoded: \`defaultProject('(loading…)')\` builds a fresh project\r
object; \`$state(…)\` makes its plain objects and arrays reactive. Svelte tracks the\r
properties read while evaluating templates, derived values, and effects. Writes through\r
the reactive object notify the work that depends on those properties. Reading once in\r
the console is not a subscription, and not every kind of object is deeply wrapped.\r
Think of the reactive object as wearing a bell; the relevant Svelte consumers listen.\r
\r
You'll also spot runes in the file *names*: \`store.svelte.ts\`. The \`.svelte.\` in the\r
middle means "runes work in this file, even though it isn't a component." Plain \`.ts\`\r
files don't get rune magic — that's a real rule of the toolchain, not a style choice.\r
\r
## \`$derived\` — the formula cell\r
\r
For the example, look at the page you might be reading this sentence on. The course\r
reader (\`src/learn/LearnPage.svelte\`) routes by the address bar's \`#\` hash. Its three\r
lines of state:\r
\r
\`\`\`ts\r
let current = $state(location.hash.slice(1) || 'README.md');\r
const chapter = $derived(chapters.find((c) => c.file === current) ?? chapters[0]);\r
const html = $derived(renderMarkdown(chapter.src));\r
\`\`\`\r
\r
- \`current\` is the input cell: which chapter file is open.\r
- \`chapter\` is a formula: *find the chapter matching \`current\`.* When a tracked input\r
  changes, Svelte marks the derived value as needing an update. It recomputes when the\r
  value is next read, rather than running unrelated work immediately.\r
- \`html\` is a formula on a formula: *render that chapter's Markdown to HTML.*\r
\r
Clicking a sidebar button changes \`location.hash\`. The reader's \`hashchange\` listener\r
then assigns the new path to \`current\`. When the template reads \`html\`, Svelte obtains\r
the current chapter and its rendered content. Nobody manually replaces the article's\r
text in the click handler. (\`??\` means "use the right side if the left side is null or\r
undefined": no matching chapter → fall back to the first chapter.)\r
\r
## \`$effect\` — when this changes, do that\r
\r
Formulas produce values. Sometimes you need an *action* instead — something that isn't\r
itself data. Same file:\r
\r
\`\`\`ts\r
$effect(() => { void chapter.file; mainEl?.scrollTo(0, 0); });\r
\`\`\`\r
\r
Read: whenever \`chapter.file\` changes, scroll the article back to the top — which you\r
felt every time you switched chapters and the page jumped up. \`$effect\` is for exactly\r
these *side effects*: scrolling, saving, logging — actions the world outside the data\r
can see. The odd \`void chapter.file;\` is the developer telling Svelte on purpose "the\r
thing I depend on is \`chapter.file\`" — effects re-run when what they *read* changes, so\r
the read is stated bare. The \`mainEl?.\` means "if the article element exists" — \`?.\`\r
only continues if the left side isn't empty.\r
\r
## The whole loop, one breath\r
\r
Now the editor's full reaction cycle fits in one breath:\r
\r
> You drag → a store function writes into \`project\` (\`$state\`) → the geometry formulas\r
> re-run (\`$derived\`-style recomputation) → the painters repaint the preview.\r
\r
Data changes; picture follows. It's chapter 5's *time in, picture out* with a second\r
trigger added: *edit in, picture out.* Same machine, two pedals.\r
\r
## Try it — watch the live store breathe\r
\r
Console, editor open at \`?app\` (chapter 5's console rules: read, don't write). The store\r
keeps its *interface* state — playhead, playing or not — in one \`$state\` object called\r
\`ui\`:\r
\r
\`\`\`js\r
const s = await import('/src/lib/state.svelte.ts')\r
s.ui.playing\r
s.ui.currentTime\r
\`\`\`\r
\r
**What you should see:** \`false\`, and the playhead's position in seconds.\r
\r
Now press the **play button** in the editor's bottom status bar, let it run a moment,\r
then run both lines again.\r
\r
**What you should see:** \`true\`, and a later time, unless playback has looped or already\r
reached the end. The playback loop updates \`ui.currentTime\`, and the timeline responds\r
to that value. Browser animation callbacks are not guaranteed to run exactly sixty\r
times per second. Pause, run the lines again: \`false\`, and a stopped time.\r
\r
**If it didn't work:** check the import path, including \`.svelte.ts\`. An import error\r
means the module did not load; an undefined-property error can also mean a mistaken\r
variable or property name. If the app is playing but these values stay frozen after\r
source edits, the development server may have loaded different module versions. Reload\r
the app normally and repeat the read-only exercise; do not try to repair it by assigning\r
into the imported store.\r
\r
## What you learned\r
\r
- Plain variable changes are invisible to the page; runes are how Svelte notices.\r
- \`$state(x)\` wraps a value so reads and writes are tracked. \`.svelte.ts\` in a file name\r
  means "runes work here."\r
- \`$derived(formula)\` is a formula cell — recomputed only when its inputs change,\r
  cached otherwise.\r
- \`$effect(fn)\` re-runs its action when what it reads changes — for scrolling, saving,\r
  and other side effects.\r
- The editor's loop: edit writes \`$state\` → math re-derives → painters repaint. Same\r
  machine as time-in-picture-out, driven by edits instead of time.\r
\r
## Check yourself\r
\r
1. Why isn't a plain \`let playing = false\` enough for the play button?\r
2. In the course reader, why is \`chapter\` a \`$derived\` and not a \`$state\`?\r
3. What kinds of work belong in \`$effect\`? When a chapter changes, which state is\r
   assigned, which values are derived, and which effect runs?\r
4. What does the \`.svelte.\` in \`store.svelte.ts\` buy the file?\r
5. Describe the main data-to-picture steps after you drop a clip onto a timeline.\r
\r
**Answers:** a plain variable does not notify Svelte consumers; the chapter is computed\r
from the current route rather than edited independently; effects perform actions such\r
as scrolling, while \`current\` is assigned, \`chapter\`/\`html\` are derived, and the scroll\r
effect runs; the filename enables rune compilation; an editing operation changes the\r
reactive project, dependent calculations update, and the preview reflects them. The\r
\`$state\` initializer itself does not rerun every time you click a chapter.\r
\r
## Up next\r
\r
Part 2 opens the brain folder: pure functions properly, then \`windowStateAt\` in full —\r
the machine that answers "where is this window at this instant?"\r
`,xe=`# 9. Pure functions — answers without hidden changes\r
\r
> In this chapter you will read real ScreenPlay functions, trace their inputs and outputs, and learn to spot the exact line where a calculation becomes an edit. You will run safe exercises without changing a saved project.\r
\r
Chapter 8 explained how Svelte notices changing data. This chapter asks a different question: which code should change that data, and which code should only answer questions about it?\r
\r
## One small piece of real code\r
\r
This is the complete \`lerp\` declaration from \`src/lib/easing.ts\`, line 5:\r
\r
\`\`\`ts\r
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;\r
\`\`\`\r
\r
**Lerp** is short for linear interpolation: finding a value partway between two endpoints. “Linear” means the change is evenly proportional to progress.\r
\r
Read the syntax from left to right:\r
\r
- \`export\` lets other files import the function.\r
- \`const lerp\` gives the function a name whose binding will not be reassigned.\r
- \`(a: number, b: number, t: number)\` declares three numeric parameters, the names the function uses for its inputs.\r
- \`=>\` introduces an arrow function. Because there are no body braces here, the expression after the arrow is returned automatically.\r
- \`a + (b - a) * t\` is the answer. Parentheses first, then multiplication, then addition.\r
- \`;\` ends the declaration.\r
\r
Suppose a window moves from x=100 to x=300. With progress \`t=0.25\`, or one quarter of the journey, the calculation is:\r
\r
\`\`\`text\r
lerp(100, 300, 0.25)\r
100 + (300 - 100) * 0.25\r
100 + 200 * 0.25\r
100 + 50\r
150\r
\`\`\`\r
\r
The parameter \`t\` here is a progress fraction, not necessarily seconds. Variable names alone do not tell you the units.\r
\r
No window moved when we calculated 150. The function returned a number. Other code decides what to do with it.\r
\r
## Two requirements for purity\r
\r
A **pure function** has two properties:\r
\r
1. The same input values give the same output value.\r
2. Running it has no observable side effects: it does not change the caller's objects, write a file, update the screen, or send a message.\r
\r
\`lerp\` satisfies both. Call it before breakfast, after clicking a timeline, or during export: for the same three numbers its calculation is the same.\r
\r
**Deterministic** means repeatable for the same inputs. That is only the first requirement. A function can return a repeatable answer while still changing something it should not.\r
\r
“Same output value” does not require returning the same object reference. Two fresh objects can describe the same range while still being distinct objects in memory.\r
\r
## The hidden-input trap\r
\r
This is a teaching example, not ScreenPlay source:\r
\r
\`\`\`js\r
let outsideSpeed = 2;\r
function travel(distance) {\r
  return distance / outsideSpeed;\r
}\r
\r
console.log(travel(10));\r
outsideSpeed = 5;\r
console.log(travel(10));\r
\`\`\`\r
\r
The output is 5, then 2. Both calls visibly received 10. The second input was hidden in the surrounding variable \`outsideSpeed\`.\r
\r
You can make the dependency explicit:\r
\r
\`\`\`js\r
function travelWithSpeed(distance, speed) {\r
  return distance / speed;\r
}\r
console.log(travelWithSpeed(10, 2));\r
console.log(travelWithSpeed(10, 5));\r
\`\`\`\r
\r
Now the two answers differ because the arguments differ. This example assumes a positive speed; it is illustrating explicit inputs, not building a complete travel validator.\r
\r
A computer clock such as \`Date.now()\` and a random number from \`Math.random()\` are also hidden sources of changing information. Neither belongs in a scene calculation that must give the same picture when the timeline revisits the same moment. If a design needs randomness, it must supply a repeatable seed or precomputed data instead of secretly taking a new random sample each frame.\r
\r
Reading an immutable constant is different from reading mutable outside state. A helper is not impure merely because it uses \`Math.PI\` or calls another pure helper.\r
\r
## Why ScreenPlay cares\r
\r
ScreenPlay may ask for pictures in very different orders:\r
\r
\`\`\`text\r
Normal playback:  0, 1/30, 2/30, 3/30, ...\r
Scrubbing:        8, 2, 7, 2, ...\r
Export:           each output frame in sequence\r
\`\`\`\r
\r
**Scrubbing** means moving the playhead around to inspect different moments. If the window at second 2 depended on which frame you visited before it, the second visit to 2 could show the wrong picture.\r
\r
The intended model is:\r
\r
\`\`\`text\r
project data + requested time → calculated scene state\r
calculated scene state → drawing\r
\`\`\`\r
\r
The drawing step is not pure: it changes canvas pixels or browser elements. That is its job. The calculation before it should not secretly advance a timer or move an object a little farther each time someone asks where it is.\r
\r
A shared calculation also helps the preview and export agree. Purity alone does not guarantee matching pictures: both drawing paths still need to use the same values and drawing rules.\r
\r
## Returning an object does not mean changing one\r
\r
Here is another real function, \`markIn\` from \`src/lib/inOut.ts\`, lines 17–22:\r
\r
\`\`\`ts\r
export function markIn(cur: InOut, t: number, dur: number, min: number): InOut {\r
  const inT = clamp(t, 0, Math.max(0, dur - min));\r
  // past (or within \`min\` of) the out point: the out point goes to the end of the source\r
  if (inT > cur.out - min + 1e-9) return { in: inT, out: dur };\r
  return { in: inT, out: cur.out };\r
}\r
\`\`\`\r
\r
An In/Out range chooses a section of a source recording. The type \`InOut\` describes an object with numeric \`in\` and \`out\` properties. **Clamp** means hold a number inside bounds.\r
\r
Read the function as a small decision:\r
\r
1. Bring the requested In into the source's allowed range.\r
2. If that In is too close to, or beyond, the old Out, release Out to the end of the source.\r
3. Otherwise keep the old Out.\r
4. Return a new range object in either case.\r
\r
The tiny \`1e-9\`, or one billionth, gives decimal calculations a little tolerance. The complete [inOut.ts walkthrough](files/foundations/05-in-out.md) explains the condition, its units, every type, and every remaining line.\r
\r
The key distinction is between a read and a write:\r
\r
\`\`\`js\r
cur.out                 // reading a property\r
({ in: 7, out: 12 })     // creating a fresh object\r
cur.out = 12            // changing the caller's object\r
\`\`\`\r
\r
Only the last expression changes \`cur\`. It is not present in \`markIn\`.\r
\r
## What an intentional mutation looks like\r
\r
A **mutation** is a change to an existing value or object. ScreenPlay cannot be all pure calculations; pressing a trim button eventually has to edit the clip.\r
\r
This is \`clipMarkIn\` from the same source file, lines 49–53:\r
\r
\`\`\`ts\r
export function clipMarkIn(c: TrimmedClip, t: number, o: ClipTrimRoom): void {\r
  const { sp, r } = marked(markIn, c, t, o);\r
  c.duration = Math.min(o.room, quantizeToFrame(Math.max(0.05, (r.out - r.in) / sp), o.fps));\r
  c.offset = r.in;\r
}\r
\`\`\`\r
\r
- \`c\` is the clip object supplied by the caller.\r
- \`t\` is the requested source time; \`o\` holds source duration, frame rate, and available timeline room.\r
- \`marked\` prepares the current range and calls the supplied \`markIn\` rule. It returns speed \`sp\` and the calculated range \`r\`.\r
- \`const {sp, r}\` unpacks those two returned properties into names.\r
- \`c.duration = ...\` and \`c.offset = ...\` are the important difference: they write into the input object.\r
- \`: void\` describes a function with no useful return value. The change to \`c\` is the result.\r
\r
\`void\` is a clue, not a purity detector. A pure function could return nothing; an impure function could return a useful number. You must inspect what it reads and changes.\r
\r
The long duration expression converts source seconds to timeline seconds, rounds to a frame, and respects available room. You do not need to memorize that expression to recognize its final assignment as a mutation.\r
\r
## Local changes can still be pure\r
\r
Another real excerpt from \`src/lib/easing.ts\`, lines 8–12:\r
\r
\`\`\`ts\r
export function lerpFields<T extends object>(a: T, b: T, t: number): T {\r
  const p = a as Record<string, number>, q = b as Record<string, number>, out: Record<string, number> = {};\r
  for (const k of Object.keys(p)) out[k] = lerp(p[k], q[k], t);\r
  return out as T;\r
}\r
\`\`\`\r
\r
This interpolates each numeric field of two objects. With \`{x: 0, y: 10}\` and \`{x: 20, y: 30}\`, halfway gives \`{x: 10, y: 20}\`.\r
\r
There is an assignment: \`out[k] = ...\`. Why is this still a pure calculation for the intended plain numeric inputs? Because \`out\` was created inside this call. Nobody handed it in, and nobody outside can observe it while it is being filled. The input objects are read but not modified.\r
\r
- \`<T extends object>\` is a **generic**, a type parameter that connects the input and output types.\r
- \`Record<string, number>\` describes properties with string keys and numeric values.\r
- \`as\` is a type assertion, telling TypeScript how the programmer intends to treat a value. It does not validate that value at runtime.\r
- \`Object.keys(p)\` lists the first object's own enumerable string keys.\r
- The loop looks up the same key on both inputs and calls the existing \`lerp\` formula.\r
\r
The signature accepts more than the implementation safely handles: a generic object could contain strings or missing numeric counterparts. Callers must supply matching numeric fields. TypeScript annotations are not a substitute for understanding a function's real input contract.\r
\r
## Try it — predict before pressing Enter\r
\r
Open the developer console on [the local course page](http://localhost:5199/?learn). The following imports load math helpers only. The objects belong to this exercise, not the project library.\r
\r
\`\`\`js\r
const pureMath = await import('/src/lib/easing.ts');\r
const pureTrim = await import('/src/lib/inOut.ts');\r
console.log(pureMath.lerp(100, 300, 0.25));\r
console.log(pureMath.lerp(100, 300, 0.25));\r
console.log(pureMath.lerp(100, 300, 1.5));\r
\`\`\`\r
\r
**Expected:** \`150\`, \`150\`, \`400\`. The last result matters: pure does not mean “clamped to a sensible-looking range.” This implementation allows progress beyond 1, which continues past the second endpoint. Whether that input is appropriate depends on its caller.\r
\r
Now compare input and output objects:\r
\r
\`\`\`js\r
const pureBefore = { in: 2, out: 5 };\r
const pureAfter = pureTrim.markIn(pureBefore, 7, 12, 0.1);\r
console.log(JSON.stringify(pureBefore));\r
console.log(JSON.stringify(pureAfter));\r
console.log(pureBefore === pureAfter);\r
\`\`\`\r
\r
**Expected:** \`{"in":2,"out":5}\`, \`{"in":7,"out":12}\`, and \`false\`. Object equality with \`===\` asks whether both names refer to the same object, not whether their properties happen to match.\r
\r
Finally, intentionally change a practice clip:\r
\r
\`\`\`js\r
const purePractice = { offset: 2, duration: 3, speed: 2 };\r
const pureReturn = pureTrim.clipMarkIn(purePractice, 4, { dur: 12, fps: 30, room: 4 });\r
console.log(pureReturn);\r
console.log(JSON.stringify(purePractice));\r
\`\`\`\r
\r
**Expected:** \`undefined\` and \`{"offset":4,"duration":2,"speed":2}\`. This time the original object changed. The exercise is safe because you created that isolated object rather than borrowing one from the app.\r
\r
**If it did not work:** these source imports need the local development server, not the public site. Paste the JavaScript exercises rather than the TypeScript source excerpts. If the console reports a name is already declared, reload this course tab and repeat. Do not open or modify projects through console imports.\r
\r
## Check yourself\r
\r
1. Is a function pure just because it always returns \`true\`?\r
2. Is reading a global clock an explicit input?\r
3. Is writing into a newly created local output object necessarily a side effect?\r
4. Does \`const clip = {...}\` prevent \`clip.offset = 4\`?\r
5. Why does scrubbing make hidden accumulated scene state dangerous?\r
6. Does a pure function automatically validate its inputs?\r
\r
**Answers:** no, it might also change something; no; no, not when the object is private until returned; no, \`const\` prevents rebinding the name, not changing the object's properties; the picture could depend on previously visited frames instead of the requested time; no.\r
\r
## What you learned\r
\r
You can identify explicit inputs, hidden dependencies, returned values, and mutations. You can now read the boundary between ScreenPlay's calculation code and editing code instead of labeling a whole file “pure” because its opening comment says so.\r
\r
## Up next\r
\r
The next planned chapter follows \`windowStateAt\`, the calculation that describes a window at one requested moment. While that chapter is being written, the complete [easing walkthrough](files/foundations/03-easing.md) and [trimming walkthrough](files/foundations/05-in-out.md) let you practice these ideas against every line of real files.\r
`,Te=`# Learn ScreenPlay — how your app is built, from zero\r
\r
This is both a beginner course and a growing line-by-line guide to ScreenPlay's source.\r
It assumes you have never programmed before. The goal is to understand every file, not\r
just recognize the biggest functions or trust an AI's summary.\r
\r
There are two reading paths. **The course** introduces concepts in order, with exercises.\r
**Every file** quotes complete source files in numbered sections and explains each line,\r
including imports, comments, optional fields, edge cases, and closing syntax. Practice\r
examples are separate from the quoted source so you can tell what is real app code.\r
\r
The complete-codebase guide is **not finished**. The verified file coverage below says\r
exactly what is written; missing files are not silently counted as explained.\r
\r
## Who this is for\r
\r
You. You built this app alongside AI tools, and now you want to understand what you\r
actually have — so the tools get sharper in your hands, and so you always know what to\r
ask for next.\r
\r
No experience is assumed. Every technical word is defined in half a sentence the first\r
time it appears. Sentences are short on purpose.\r
\r
## How to use this course\r
\r
- **Read the chapters in order the first time.** Each one trusts only the chapters\r
  before it.\r
- **Do every Try it.** They are short, they run inside your own app, and they are where\r
  the learning actually happens.\r
- **Keep practice separate from real work.** File walkthroughs use local practice\r
  objects or read-only math calls. When a chapter asks for a source edit, save your work\r
  first and undo that specific edit afterward. Git only protects changes actually saved\r
  into its history; not every file or project edit is automatically backed up.\r
- **Read these pages in the app itself.** With the dev server running (chapter 2 shows\r
  how), open [http://localhost:5199/?learn](http://localhost:5199/?learn) — the whole\r
  course renders there as its own docs site, with a chapter menu and next/previous\r
  buttons. That page only exists in dev mode, on your computer; it is never built into\r
  the real app. (Your editor's Markdown preview works too, but the in-app page is nicer.)\r
\r
If a chapter ever disagrees with what you see in the app, the chapter is stale — the app\r
moved on. That is worth flagging; keeping these pages true is part of changing code.\r
\r
## The other manuals (so you know which book you're holding)\r
\r
| Book | What it's for |\r
|---|---|\r
| \`docs/guide/\` | How to **use** ScreenPlay — which button does what |\r
| the dev handbook + \`docs/dev/\` | The terse developer handoff — written for whoever is changing the code (often an AI) |\r
| \`docs/learn/\` (this) | How the code **works**, gently, from the beginning |\r
\r
## Every file — verified coverage\r
\r
**12 complete file walkthroughs, covering 1,534 source lines.** Each numbered source range\r
is quoted without omissions, and the ranges have been checked against the actual file.\r
This verifies the quotations and coverage; the explanations and exercises still require\r
careful reading and testing, not just a matching line count.\r
\r
Read the foundations first if the type syntax is new to you. You can also jump directly\r
to a file you are working on using the sidebar.\r
\r
### Foundations\r
\r
- [types.ts — the type barrel](files/foundations/01-types-barrel.md) — all 14 lines;\r
  imports, exports, and where each family of data shapes lives.\r
- [copy.ts — deep copying plain data](files/foundations/02-copy.md) — all 3 lines;\r
  generics, nested function calls, JSON, and shallow-versus-deep copies.\r
- [easing.ts — time into motion](files/foundations/03-easing.md) — all 136 lines;\r
  interpolation, binary search, cubic curves, Newton's method, bisection, and parsing.\r
- [format.ts — seconds, frames, and clocks](files/foundations/04-format.md) — all 187 lines;\r
  frame grids, floating-point boundaries, timecode, regular expressions, and countdowns.\r
- [inOut.ts — choosing a source range](files/foundations/05-in-out.md) — all 65 lines;\r
  pure calculations versus clip mutations, source/timeline clocks, higher-order functions, and trim limits.\r
- [retime.ts — changing playback speed](files/foundations/06-retime.md) — all 50 lines;\r
  source-span preservation, edge anchors, shared constraints, and impossible short-input limits.\r
\r
### Data shapes\r
\r
- [subtitles.ts — words attached to sound](files/types/01-subtitles.md) — all 67 lines;\r
  source time versus timeline time, arrays, optional properties, and saved-data migration.\r
- [recordings.ts — a take's source](files/types/02-recordings.md) — all 68 lines;\r
  event tuples, recording coordinates, scene recipes, and generated-speech provenance.\r
- [desktop.ts — dock, markers, groups, and links](files/types/03-desktop.md) — all 125 lines;\r
  defaults versus overrides, null versus absent, and editor organization versus scene data.\r
- [moreActions.ts — action lifetimes](files/types/04-more-actions.md) — all 154 lines;\r
  inherited fields, fullscreen, selection, scrolling, raising, timer jumps, and resizing.\r
- [media.ts — assets, layers, and compositions](files/types/05-media.md) — all 219 lines;\r
  media references, effects, text, source marks, recording metadata, and nested timelines.\r
- [clip.ts — every field of a timeline placement](files/types/06-clip.md) — all 446 lines;\r
  clocks, coordinates, transforms, crops, inheritance, audio, window behavior, and compiled fields.\r
\r
### Still to write\r
\r
The remaining type files, the state modules, geometry, renderers, components, media and\r
persistence code, styling, entry points, tests, configuration, and tooling still need\r
file-level lessons. The introductory excerpts below are not substitutes for that work.\r
The sidebar only lists lessons that actually exist.\r
\r
## The course\r
\r
### Getting started — step by step\r
\r
1. [What is ScreenPlay, really?](01-what-is-screenplay.md) — what the app does, what\r
   "code" actually is, and the four tools it is built from\r
2. [Setting up your workshop](02-setting-up.md) — Node, npm, and the dev server,\r
   explained instead of just typed\r
3. [Your first change](03-your-first-change.md) — edit a file, save, watch the browser\r
   update itself\r
4. [Reading code like a detective](04-reading-code.md) — follow the thread from the\r
   front door of the app to the screen you see\r
\r
### Part 1 — The big ideas\r
\r
5. [The one big idea: time in, picture out](05-the-one-big-idea.md) — the flipbook\r
   trick the whole app is built on\r
6. [A tour of the map](06-a-tour-of-the-map.md) — folders, barrels, and the 800-line\r
   rule that keeps files small\r
7. [The Project: one big object that describes everything](07-the-project-object.md) —\r
   the DATA ingredient, field by field\r
8. [Runes: how Svelte makes the page react](08-runes.md) — \`$state\`, \`$derived\`,\r
   \`$effect\`\r
\r
### Part 2 — The brain *(in progress)*\r
\r
9. [Pure functions — answers without hidden changes](09-pure-functions.md) — explicit inputs,\r
   returned values, intentional mutations, and why scrubbing needs repeatable calculations\r
10. \`windowStateAt\`: a window's whole life at one instant *(planned)*\r
11. One mouse, many jobs — the cursor and its "holds" *(planned)*\r
12. Easing: how motion gets its feel *(planned)*\r
\r
### Part 3 — Drawing *(planned)*\r
\r
13. Canvas crash course\r
14. Two painters, one recipe — the preview-must-equal-export rule\r
15. \`tokens.ts\`: the design ruler\r
\r
### Part 4 — The editor you click *(planned)*\r
\r
16. Components: LEGO bricks\r
17. The kit and the bento chrome\r
18. Timelines: the shared time axis and the drag machinery\r
\r
### Part 5 — Media machines *(planned)*\r
\r
19. Getting media in: import and conform\r
20. The export factory: decode, draw, encode\r
21. Saving everything: IndexedDB and the autosave\r
\r
### Part 6 — Becoming dangerous *(planned)*\r
\r
22. Debugging the way this project does\r
23. The code model: how this project documents itself\r
24. The gotchas gallery — every scar in \`the dev handbook §9\` is a lesson\r
25. Where to go next\r
\r
## Conventions used in every chapter\r
\r
- \`Text like this\` is code, a file name, or something to type.\r
- **Try it** boxes are hands-on. Each step says what to do, then **what you should\r
  see**, then **if it didn't work**.\r
- **What you learned** and **Check yourself** close every chapter. If a Check-yourself\r
  question stumps you, re-read the section it's from — the answer is always in the\r
  chapter.\r
`,Ae="# types.ts — the front door to data shapes\r\n\r\nSource: `src/lib/types.ts`\r\n\r\nThis file has only 14 lines, but its long lines name many of the app's most important concepts. We will read every line. This lesson covers the **barrel**, not the full definitions of the types behind it; those need their own file walkthroughs.\r\n\r\nA **module** is a file that imports or exports names. A **barrel** is a module that collects exports from other files. Imagine a reception desk directing you to the right room. The desk is useful, but it does not do every job performed in those rooms.\r\n\r\n## Lines 1–3 — the stated job\r\n\r\n```ts\r\n// ALL DATA SHAPES (the dev handbook §4). Every part lives in src/lib/types/, one module per concern; this file only\r\n// re-exports them, so `import type … from './types'` stays the one door.\r\n\r\n```\r\n\r\n- **Line 1** says the definitions live inside `src/lib/types/`. A **data shape** specifies fields, value types, and allowed alternatives.\r\n- **Line 2** gives the reason for the barrel: callers have a stable place to import names, even if the definitions are reorganized internally.\r\n- **Line 3** is a blank separator.\r\n\r\nThe `…` in the comment is prose shorthand, not actual runnable syntax.\r\n\r\n## Line 4 — media and compositions\r\n\r\n```ts\r\nexport type { MediaKind, ClipKind, TextLayer, ClipEffects, GapFill, CropRect, CodePos, CodeSelection, CodeScroll, StickySegment, TextDeleteStyle, LoopMode, WindowShadow, Composition, MediaAsset } from './types/media';\r\n```\r\n\r\nRead the grammar once, then use it on every remaining line:\r\n\r\n- `export` makes names available to another module.\r\n- `type` says these are type exports, not runtime values.\r\n- `{ ... }` lists the names to re-export. These braces are not an object literal creating values.\r\n- `from './types/media'` identifies the module defining them. It is relative to this file; TypeScript resolves the file extension.\r\n- `;` ends the statement.\r\n\r\n**Line 4** exposes the media vocabulary. `GapFill` describes what a media window shows between its clips (backdrop, hold, loop or ping-pong). `MediaKind` and `ClipKind` classify things; `TextLayer`, `ClipEffects`, and `CropRect` describe text, effects, and cropping; `CodePos`, `CodeSelection`, and `CodeScroll` describe a code pane; `StickySegment`, `TextDeleteStyle`, and `LoopMode` describe text segments and behavior; `WindowShadow` describes a shadow; `Composition` describes a nested timeline; `MediaAsset` describes an imported or generated media item.\r\n\r\nThis line tells you where to find those types, not all their fields. In particular, `MediaAsset` is not an actual imported video created here.\r\n\r\n## Line 5 — how media was made\r\n\r\n```ts\r\nexport type { RecordedCursor, RecordedKey, StageRecEvent, SceneSource, RecordingSource, RecordedTaskbarButtons, SpeechSource, SystemCursorPicture } from './types/recordings';\r\n```\r\n\r\n**Line 5** exposes recording cursor and key categories, the event tuple union, the three source-recipe shapes (scene, recording, and speech), plus `RecordedTaskbarButtons` and `SystemCursorPicture` for taskbar and cursor pictures captured with a take. Follow `./types/recordings` to inspect them; the walkthrough for that file explains every alternative and field.\r\n\r\n## Line 6 — clips and desktop items\r\n\r\n```ts\r\nexport type { Keyframe, ZKeyframe, VolumeKeyframe, VolumeAct, ApproachKeys, VolumeKeys, MoveAction, EntranceKind, ExitKind, ShatterParams, EdgeDir, MotionVector, WindowTheme, WindowStyle, ClipHideRegion, RecordPlayerWidget, MusicInfo, CallMember, MediaXform, CropKey, LabelKey, EqBand, ClipEq, Clip, WallpaperPreset, SfxEventType, SfxSlot, SfxConfig, SfxTrigger, Hotspot, MediaPoolFolder, DesktopFolder, Bin } from './types/clip';\r\n```\r\n\r\n**Line 6** is long because the clip module provides a large family of shapes. Do not mistake length for a special kind of statement; its grammar is unchanged.\r\n\r\nThe names fall into smaller reading groups:\r\n\r\n- `Keyframe`, `ZKeyframe`, `VolumeKeyframe`, `VolumeAct`, `ApproachKeys`, and `VolumeKeys` relate to timed changes.\r\n- `MoveAction`, `EntranceKind`, `ExitKind`, `ShatterParams`, `EdgeDir`, and `MotionVector` describe motion and entrances or exits (`ShatterParams` tunes the glass-break exit).\r\n- `WindowTheme`, `WindowStyle`, and `ClipHideRegion` describe window appearance and hidden spans.\r\n- `RecordPlayerWidget`, `MusicInfo`, and `CallMember` describe content-specific data.\r\n- `MediaXform`, `CropKey`, `LabelKey`, `EqBand`, and `ClipEq` describe transforms, cropping, labels, and audio equalization.\r\n- `Clip` is the central clip shape. `WallpaperPreset` names wallpaper choices.\r\n- `SfxEventType`, `SfxSlot`, `SfxConfig`, and `SfxTrigger` describe sound-effect configuration and triggers.\r\n- `Hotspot`, `MediaPoolFolder`, and `DesktopFolder` describe a cursor's active point and two different kinds of folder. `Bin` is the general shape `MediaPoolFolder` is made from: a named label that media-pool items and library projects are filed under.\r\n\r\nThe barrel does not declare that these types are interchangeable. Their real definitions determine that.\r\n\r\n## Line 7 — subtitle shapes\r\n\r\n```ts\r\nexport type { SubtitleWord, SubtitlePlace, SubtitleTrack, SubtitleTextLook, SubtitleHideRegion, SubtitleMode, LegacySubtitleTrack } from './types/subtitles';\r\n```\r\n\r\n**Line 7** re-exports the seven types from the subtitle walkthrough: a timed word, where a track shows (`SubtitlePlace`), the track itself, its text look (`SubtitleTextLook`), and three older shapes kept for saves from before subtitles became actions (a hidden interval, the display-mode union, and the audio-pinned `LegacySubtitleTrack`).\r\n\r\n## Line 8 — dock and editing organization\r\n\r\n```ts\r\nexport type { DockItem, DockGlass, DockConfig, WinTaskbar, Marker, Break, StemPart, AudioJoinWindow, ActionGroup, Link } from './types/desktop';\r\n```\r\n\r\n**Line 8** exposes three dock shapes, the window taskbar (`WinTaskbar`), timeline markers, timeline breaks, stem categories, two group shapes, and links. All are types. Exporting `Link` does not select anything; selection behavior lives elsewhere.\r\n\r\n## Line 9 — project and evaluated scene state\r\n\r\n```ts\r\nexport type { CursorParkClip, CursorApproach, CursorHideClip, CursorCircleClip, CursorGlyph, CursorConfig, Project, ThemeLink, CursorVariant, CursorSnapshot, MotionZone, DragState, WinState, LensConfig, RenderResult } from './types/project';\r\n```\r\n\r\n**Line 9** exposes several different roles from the project module:\r\n\r\n- `CursorParkClip`, `CursorApproach`, `CursorHideClip`, and `CursorCircleClip` describe authored cursor behavior.\r\n- `CursorGlyph` and `CursorConfig` describe cursor artwork and settings.\r\n- `Project` describes the saved scene data.\r\n- `CursorVariant`, `CursorSnapshot`, `MotionZone`, `DragState`, and `WinState` describe cursor or window-related state.\r\n- `LensConfig` describes lens settings.\r\n- `RenderResult` describes an export result.\r\n\r\nA key distinction: `Project` is the recipe. An evaluated state such as `WinState` describes the window at a particular moment. They have different purposes even though this one line exports both.\r\n\r\n## Line 10 — the main action family\r\n\r\n```ts\r\nexport type { ActionKind, WindowKind, RecKey, SpawnAction, DragAction, BakeLink, LegacyTakeFields, RecBakeSettings, ParkAction, CircleAction, FilterAction, ClipFilterRegion, ArrowAction, ArrowShape, ArrowLayer, ArrowElbowRoute, ComposeAction, TakeActAction, ClearAction, MoveWindowAction, CloseAction, HideWindowAction, HideCursorAction, ShowWindowAction, Action } from './types/actions';\r\n```\r\n\r\n**Line 10** exposes action categories, window categories, recording-key and baking data, and individual action shapes, including `TakeActAction`. **Baking** here means turning recorded behavior into editable action data.\r\n\r\n`SpawnAction` opens a window. Names such as `ParkAction`, `CircleAction`, `MoveWindowAction`, `CloseAction`, and `HideCursorAction` point to different jobs. `ArrowShape`, `ArrowLayer`, and `ArrowElbowRoute` are supporting types for arrows, not necessarily independent actions. `Action` is the broader action type.\r\n\r\nAn important reading boundary: seeing a name here is not proof that the editor still offers it as a new action. Types can remain to describe older saves.\r\n\r\n## Line 11 — animation curves and camera actions\r\n\r\n```ts\r\nexport type { EaseCurve, FHandleType, FHandle, FKey, ChannelKeys, CameraKeys, CamBlockAfter, CameraBase, CameraFocusParams, FocusBase, MotionBlurParams, MotionBlurBase, CameraTransformAction, CameraNoise, CameraNoiseParams, CameraZoomAction, CameraPanAction, CameraFocusAction, CameraNoiseAction, MotionBlurAction, CameraLensParams, CameraLensAction, CameraTrackAction } from './types/camera';\r\n```\r\n\r\n**Line 11** exposes the camera module's vocabulary:\r\n\r\n- `EaseCurve` describes timing-curve handles.\r\n- `FHandleType`, `FHandle`, and `FKey` describe editable animation keys and handles.\r\n- `ChannelKeys` and `CameraKeys` organize keys by animated property.\r\n- `CamBlockAfter` describes behavior after a block ends.\r\n- `CameraBase`, `CameraFocusParams`, `FocusBase`, `MotionBlurParams`, and `MotionBlurBase` describe settings.\r\n- `CameraTransformAction`, `CameraZoomAction`, `CameraPanAction`, `CameraFocusAction`, `CameraNoiseAction`, `MotionBlurAction`, `CameraLensAction`, and `CameraTrackAction` describe action data, including retained older shapes.\r\n- `CameraNoise`, `CameraNoiseParams`, and `CameraLensParams` describe noise and lens parameters.\r\n\r\nThe function that evaluates a curve is not exported from this type barrel. `EaseCurve` is a shape; `cubicBezierAt` in the easing module is a function.\r\n\r\n## Line 12 — additional action types\r\n\r\n```ts\r\nexport type { FullscreenAction, SelectAction, ScrollAction, RaiseAction, RecJumpAction, SubtitleAction, SubtitleHideAction, TrackMix, TrackDuck, ResizeAction, SettingsAction, IconFrameAction } from './types/moreActions';\r\n```\r\n\r\n**Line 12** collects another action family, now including `SubtitleAction`, the clip that carries a subtitle's text, plus `TrackMix`, an audio-track settings shape. The module split keeps files manageable; it does not create a second action system.\r\n\r\n## Lines 13–14 — the validator owns the manifest\r\n\r\n```ts\r\n/** manifest.json. Inferred from the validator's schema, which is its one definition. */\r\nexport type { StageRecManifest } from './validation/recording';\r\n```\r\n\r\n- **Line 13** explains the exception to the folder pattern. A **schema** describes valid incoming data and can be used to check it at runtime. **Inferred** means TypeScript derives the corresponding type from that schema instead of requiring another manual field list.\r\n- **Line 14** re-exports that derived type directly from the validator module. It keeps the public import location convenient without copying the manifest's definition.\r\n\r\n## Try it — follow a name rather than search blindly\r\n\r\nIn the code editor, open `src/lib/types.ts`. Put the caret on `SubtitleTrack` on line 7 and use **Go to Definition** from the editor's context menu. Many editors also support F12.\r\n\r\n**What you should see:** the declaration in `src/lib/types/subtitles.ts`, not a runtime subtitle object. Find the `place` field and follow `SubtitlePlace` the same way.\r\n\r\n**If it did not work:** open `src/lib/types/subtitles.ts` manually and search for `export interface SubtitleTrack`. Navigation shortcuts can differ; the import path remains useful.\r\n\r\nFor a typing experiment, use an unsaved TypeScript editor tab. The following is an example, not code to add to the source file:\r\n\r\n```ts\r\ntype PracticePlace = 'cursor' | 'bottom';\r\nconst practicePlace: PracticePlace = 'bottom';\r\n```\r\n\r\nChange the value to `'top'`. A TypeScript-aware editor should underline it because it is outside the union. Discard the unsaved tab when finished. This does not change your app or project.\r\n\r\n## Check yourself\r\n\r\n1. Does the barrel create a `Project` object?\r\n2. Where should you look to learn `SubtitleTrack`'s fields?\r\n3. Why not define `StageRecManifest` again in this file?\r\n4. Is every exported action type necessarily offered by today's action menu?\r\n\r\n**Answers:** no; the subtitle module; a second definition could drift from the validator; no, older saved shapes can remain.\r\n\r\n## What you learned\r\n\r\nYou have read every line of the type barrel. More importantly, you know what it cannot tell you: it locates definitions, but it does not replace reading those definitions or their runtime consumers.\r\n",Se=`# copy.ts — one line, a real deep copy\r
\r
Source: \`src/lib/copy.ts\`\r
\r
This entire source file is three lines. We will read all three and then take the last line apart expression by expression. Small files can carry important rules.\r
\r
## Lines 1–3 — the entire module\r
\r
\`\`\`ts\r
// THE deep copy of plain data: through JSON, so it also works on a \`$state\` proxy (which structuredClone refuses) and\r
// leaves out what JSON can't hold (undefined fields, functions). Projects, scripts and records are plain data.\r
export const jsonCopy = <T>(v: T): T => JSON.parse(JSON.stringify(v)) as T;\r
\`\`\`\r
\r
- **Line 1** states the job: make a deep copy of plain data. A **deep copy** has new nested objects and arrays, not just a new outer container. Svelte's \`$state\` can wrap an object in a **proxy**, an object that intercepts reads and writes to support reactivity. The comment explains why this helper uses JSON rather than \`structuredClone\` for that data.\r
- **Line 2** states the important limitation. **JSON** is a text format for strings, numbers, booleans, null, arrays, and objects. It cannot preserve every JavaScript value. The helper is for data compatible with that format, not arbitrary classes or browser objects.\r
- **Line 3** declares the helper and exports it. Its expression first turns the value into JSON text, then reads the text back into fresh data.\r
\r
## Take line 3 apart\r
\r
The following are pieces of the same line, not new source code.\r
\r
\`export const jsonCopy\` gives the function a name and makes it available to import elsewhere. \`const\` prevents assigning a different value to that name; it does not freeze the objects the function copies.\r
\r
\`<T>\` introduces a **generic type parameter**, a placeholder for the caller's type. If the input is a project-shaped value, TypeScript treats the result as the same shape. \`T\` is a type placeholder, not a runtime variable.\r
\r
\`(v: T)\` declares the input parameter \`v\` and says its type is \`T\`.\r
\r
The \`: T\` after the parentheses declares the result type. It says what the function promises to return.\r
\r
\`=>\` makes this an arrow function. With an expression directly after the arrow, that expression's result is returned automatically; no \`return\` keyword is needed.\r
\r
\`JSON.stringify(v)\` converts the input into a JSON string. It happens first because its result is the argument passed into the outer function call.\r
\r
\`JSON.parse(...)\` reads that string and creates a new value. Nested JSON objects and arrays are constructed again, so they no longer share identity with the original nested objects and arrays.\r
\r
\`as T\` is a **type assertion**: “checker, treat this result as \`T\`.” It does not validate the data or restore values lost during JSON conversion. This is a promise made by the author, so the plain-data restriction matters.\r
\r
The final \`;\` ends the statement.\r
\r
## Follow a concrete value through it\r
\r
Here is a practice value, not source code from the module:\r
\r
\`\`\`js\r
const original = { name: 'Draft', position: { x: 0.5, y: 0.25 } };\r
\`\`\`\r
\r
The inner call produces text resembling:\r
\r
\`\`\`json\r
{"name":"Draft","position":{"x":0.5,"y":0.25}}\r
\`\`\`\r
\r
The outer call reads it into a new object with a new \`position\` object. The numbers match, but the objects are separate. **Equal contents** and **the same object** are different ideas.\r
\r
Compare that with \`{ ...original }\`, an object spread. It makes a new outer object but still points to the same nested \`position\`. That is a **shallow copy**.\r
\r
## Try it — prove which position is shared\r
\r
On this course page, open the browser developer console. The development server can compile the real TypeScript module for the browser. This import loads only the copy helper; the exercise does not import project state or modify saved work.\r
\r
\`\`\`js\r
const copyLesson = await import('/src/lib/copy.ts');\r
const practiceOriginal = { position: { x: 0.5 }, tags: ['first'] };\r
const practiceShallow = { ...practiceOriginal };\r
const practiceDeep = copyLesson.jsonCopy(practiceOriginal);\r
\r
practiceShallow.position.x = 0.8;\r
console.log(practiceOriginal.position.x);\r
console.log(practiceDeep.position.x);\r
console.log(practiceOriginal.position === practiceDeep.position);\r
\`\`\`\r
\r
**Expected:** \`0.8\`, \`0.5\`, and \`false\`. Changing the shallow copy changes the shared position. The deep copy kept its independent position.\r
\r
Now test a limitation:\r
\r
\`\`\`js\r
console.log(copyLesson.jsonCopy({ present: 1, absent: undefined }));\r
\`\`\`\r
\r
**Expected:** an object with \`present: 1\` and no \`absent\` property. The JSON round trip omitted the unsupported property value.\r
\r
**If it did not work:** the module import needs the local development server. Use this course at \`http://localhost:5199/?learn\`, not a downloaded HTML file or the public site. Reload only the course tab if practice variable names were already declared.\r
\r
## What this helper does not promise\r
\r
- Circular references cannot be serialized this way; JSON conversion throws.\r
- Dates become strings rather than fresh Date instances.\r
- Functions and undefined object fields are omitted; undefined array entries become null.\r
- A top-level \`undefined\` cannot complete this JSON round trip.\r
- The generic signature does not magically prevent callers from passing unsuitable values. Its intended inputs are plain saved-data shapes.\r
\r
These are reasons to use the existing helper for its documented job, not to treat it as a universal clone function.\r
\r
## Check yourself\r
\r
1. Which operation runs first: parse or stringify?\r
2. Does \`as T\` check that every value survived unchanged?\r
3. Does object spread make independent nested objects?\r
4. Why is the comment's “plain data” restriction important?\r
\r
**Answers:** stringify; no; no; JSON cannot preserve arbitrary JavaScript values.\r
\r
## What you learned\r
\r
You can now explain every symbol in this helper, trace the nested function calls, and test the difference between sharing data and copying it. The code has one owner so callers do not invent slightly different copying rules.\r
`,Ie=`# easing.ts — turn time into motion\r
\r
Source: \`src/lib/easing.ts\`\r
\r
This walkthrough covers every source line, including the search algorithm, the curve solver, and the final two functions that can overshoot. Nothing is replaced with “the rest is similar.”\r
\r
An **easing function** changes how progress feels. At halfway through an animation, the moving object need not be halfway to its destination. Progress is usually a fraction: 0 is the beginning and 1 is the end.\r
\r
This module mostly contains **pure functions**: functions whose result depends on their inputs rather than the live project or the current wall clock. You can ask for the same moment repeatedly and get the same result.\r
\r
## Lines 1–5 — clamp and interpolate\r
\r
\`\`\`ts\r
import type { EaseCurve } from './types';\r
\r
export const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));\r
export const clamp01 = (v: number) => clamp(v, 0, 1);\r
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;\r
\`\`\`\r
\r
- **Line 1** imports the timing-curve type through the public type barrel. It brings in a shape, not a running animation.\r
- **Line 2** is blank.\r
- **Line 3** declares \`clamp\`. The inner \`Math.max(min, v)\` stops the value falling below the minimum; the outer \`Math.min(max, ...)\` stops it exceeding the maximum. \`clamp(12, 0, 10)\` returns 10. The function expects its bounds to be in the correct order.\r
- **Line 4** specializes that same rule to 0–1, rather than repeating the min/max formula.\r
- **Line 5** declares **linear interpolation**, shortened to \`lerp\`: start at \`a\` and travel fraction \`t\` of the difference to \`b\`. For \`a=100\`, \`b=300\`, and \`t=0.25\`, the result is \`100 + 200 × 0.25 = 150\`.\r
\r
\`lerp\` does not call \`clamp01\`. It can extrapolate beyond an endpoint: \`lerp(0, 10, 1.2)\` is 12. Whether progress is bounded is a caller's decision.\r
\r
## Lines 6–12 — interpolate matching fields\r
\r
\`\`\`ts\r
/** Every field of two records of numbers with the same fields, eased by \`t\` — \`lerp\` per field (a camera rect, a wobble's\r
 *  sample, its amplitudes). */\r
export function lerpFields<T extends object>(a: T, b: T, t: number): T {\r
  const p = a as Record<string, number>, q = b as Record<string, number>, out: Record<string, number> = {};\r
  for (const k of Object.keys(p)) out[k] = lerp(p[k], q[k], t);\r
  return out as T;\r
}\r
\`\`\`\r
\r
- **Lines 6–7** state the assumption: both records have the same fields, holding numbers. A **record** here is an object used as a name-to-value collection.\r
- **Line 8** declares a generic function. \`<T extends object>\` means the caller's type \`T\` must be an object type. Both inputs and the output use that type. The generic constraint alone does not prove every property is numeric; the documented contract is stricter.\r
- **Line 9** gives \`a\` and \`b\` numeric-record views named \`p\` and \`q\`, then creates an empty output object. \`as\` is a type assertion, not a conversion of the input's contents. The comma separates three declarations under one \`const\`.\r
- **Line 10** walks each key from \`p\`. \`p[k]\` and \`q[k]\` access values by a computed property name. The shared \`lerp\` computes each output field. This line does not mutate the inputs.\r
- **Line 11** returns the output and tells the type checker to view it as \`T\`.\r
- **Line 12** closes the function.\r
\r
For \`{x: 0, y: 10}\` and \`{x: 20, y: 30}\` at \`t=0.5\`, the result is \`{x: 10, y: 20}\`. Missing matching fields would violate this helper's contract; the type assertion would not repair them.\r
\r
## Lines 13–20 — find the two keys around a value\r
\r
\`\`\`ts\r
/** Binary search: the index \`lo\` (0 … n−2) of the segment [lo, lo+1] holding \`v\`, for keys that ascend along \`keyAt\`.\r
 *  The caller has settled \`v\` outside the first / last key (there is no segment there). */\r
export function segmentAt(n: number, keyAt: (i: number) => number, v: number): number {\r
  let lo = 0, hi = n - 1;\r
  while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (keyAt(mid) <= v) lo = mid; else hi = mid; }\r
  return lo;\r
}\r
\r
\`\`\`\r
\r
- **Line 13** introduces **binary search**, repeatedly cutting a sorted search interval in half. A segment lies between neighboring keys.\r
- **Line 14** states a precondition: the caller handles values outside the first and last keys. This helper does not supply those endpoint rules.\r
- **Line 15** accepts \`n\`, the number of keys; \`keyAt\`, a function returning the numeric position of a key by index; and \`v\`, the position to locate. \`(i: number) => number\` is the type of that callback function.\r
- **Line 16** starts at the first and last indices. \`let\` permits changing those bounds. Indices start at zero, so the last is \`n - 1\`.\r
- **Line 17** loops until the bounds are neighbors. \`(lo + hi) >> 1\` shifts the integer sum right by one bit, giving the middle index for these nonnegative array indices. If the middle key is at or before \`v\`, move the low bound there; otherwise move the high bound there.\r
- **Line 18** returns the lower neighbor's index.\r
- **Line 19** closes the function.\r
- **Line 20** is blank.\r
\r
With key positions \`[0, 2, 5, 9]\` and \`v=4\`, the segment is between 2 and 5, so the function returns index 1. It returns an index, not the key value 2 and not an interpolated value.\r
\r
## Lines 21–28 — named progress curves\r
\r
\`\`\`ts\r
export const easeOutCubic = (p: number) => 1 - Math.pow(1 - clamp01(p), 3);\r
export const easeInCubic = (p: number) => Math.pow(clamp01(p), 3);\r
export const easeInOutCubic = (p: number) => {\r
  p = clamp01(p);\r
  return p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;\r
};\r
export const easeOutQuint = (p: number) => 1 - Math.pow(1 - clamp01(p), 5);\r
\r
\`\`\`\r
\r
- **Line 21** defines ease-out cubic: quick progress first, then a gentle arrival. \`Math.pow(value, 3)\` cubes a value. At \`p=0.5\`, the result is \`1 - 0.5³ = 0.875\`.\r
- **Line 22** defines ease-in cubic: slow departure, fast arrival. At \`p=0.5\`, the result is \`0.5³ = 0.125\`.\r
- **Line 23** starts the two-sided version. Because the arrow has a statement block, it needs an explicit return inside.\r
- **Line 24** clamps the local parameter to 0–1. Assigning this local number does not change a caller's variable.\r
- **Line 25** uses a **conditional expression**: \`condition ? valueIfTrue : valueIfFalse\`. Before halfway it uses the rising cubic; after halfway it mirrors the curve to settle gently. Both sides meet at 0.5.\r
- **Line 26** closes the function body and the declaration.\r
- **Line 27** uses a fifth power, giving a stronger ease-out shape than the cubic.\r
- **Line 28** separates the next section.\r
\r
To move from x=100 to x=300 with ease-out progress, compose the helpers: \`lerp(100, 300, easeOutCubic(p))\`. At half the time, progress is 0.875 and x is 275. The easing changes progress; \`lerp\` converts that progress into position.\r
\r
## Lines 29–36 — keep authored handles within bounds\r
\r
\`\`\`ts\r
// ---------- authored timing curves (cubic bezier) ----------------------------------------------------\r
\r
/** A handle pulled back inside the unit square — see \`EaseCurve\` for why both axes are bounded. */\r
export function clampCurve(c: EaseCurve): EaseCurve {\r
  const r = (v: number) => Math.round(clamp01(Number.isFinite(v) ? v : 0) * 1000) / 1000;\r
  return { x1: r(c.x1), y1: r(c.y1), x2: r(c.x2), y2: r(c.y2) };\r
}\r
\r
\`\`\`\r
\r
- **Line 29** is a section heading comment.\r
- **Line 30** is blank.\r
- **Line 31** describes a **unit square**, the region with x and y both between 0 and 1. A curve handle is a control point that shapes the curve.\r
- **Line 32** accepts a curve and returns a curve shape.\r
- **Line 33** defines a small local helper \`r\`. It replaces a non-finite number with 0, clamps the result, multiplies by 1000, rounds, then divides back down. That stores three decimal places. \`Number.isFinite\` rejects \`NaN\` and infinities.\r
- **Line 34** builds a new object by applying that same rule to both coordinates of both handles.\r
- **Line 35** closes the function.\r
- **Line 36** is blank.\r
\r
For a value of \`0.12349\`, rounding produces \`0.123\`. For \`1.4\`, clamping produces 1 first.\r
\r
## Lines 37–53 — a Bezier curve has two different inputs\r
\r
\`\`\`ts\r
/**\r
 * How far along a transition is at time-fraction \`p\`, for an authored bezier curve — CSS's\r
 * \`cubic-bezier()\` evaluated exactly. PURE and allocation-free, because the camera calls it every frame\r
 * in the preview and the export alike (the dev handbook §3).\r
 *\r
 * The curve is parametric (\`x(s)\`, \`y(s)\`), so this first SOLVES \`x(s) = p\` for \`s\` — Newton's method,\r
 * which converges in a couple of steps almost everywhere, with a bisection fallback for the flat spots\r
 * where the derivative vanishes and Newton can't be trusted — and then returns \`y(s)\`.\r
 * \`overshoot\` leaves the y handles free (a Figma back easing goes past 0 / 1); ScreenPlay's own curves keep the\r
 * default, clamped, because the house motion never overshoots.\r
 */\r
export function cubicBezierAt(curve: EaseCurve, p: number, overshoot = false): number {\r
  if (p <= 0) return 0;\r
  if (p >= 1) return 1;\r
  const fy = overshoot ? (v: number) => v : clamp01;\r
  const x1 = clamp01(curve.x1), y1 = fy(curve.y1), x2 = clamp01(curve.x2), y2 = fy(curve.y2);\r
  if (x1 === y1 && x2 === y2) return p;                       // the linear curve, exactly\r
\`\`\`\r
\r
- **Line 37** opens the function's explanation.\r
- **Line 38** states the input: a fraction of elapsed transition time.\r
- **Line 39** identifies the CSS curve model. “Exactly” describes the intended model, not infinite arithmetic precision: the implementation below stops at small error tolerances.\r
- **Line 40** explains why shared evaluation matters for preview and export.\r
- **Line 41** is blank inside the comment.\r
- **Line 42** introduces a **parametric curve**: another variable \`s\` locates a point along the mathematical curve, which gives both \`x(s)\` and \`y(s)\`. The requested time is x, so we must find the \`s\` whose x matches \`p\`.\r
- **Line 43** names two solution methods. Newton's method uses the local slope to improve a guess. Bisection narrows an interval by halves.\r
- **Line 44** says when to switch methods and what to return afterward. A **derivative** is the local slope; you do not need a calculus course to follow the fallback's logic.\r
- **Line 45** closes the comment.\r
- **Line 46** begins the actual function.\r
- **Line 47** returns the starting progress for times at or before the start.\r
- **Line 48** returns the ending progress for times at or beyond the end.\r
- **Line 49** bounds the four handle coordinates.\r
- **Line 50** recognizes a diagonal curve. If both handles have equal x and y, output progress equals input time, so no solving is necessary. \`===\` compares values without converting their types; \`&&\` requires both comparisons to be true.\r
\r
The subtle point: substituting \`p\` directly into the y polynomial is usually wrong. Time is an x coordinate, not generally the curve's internal parameter \`s\`.\r
\r
## Lines 54–66 — improve a guess using its slope\r
\r
\`\`\`ts\r
  // Polynomial form of each axis: ((a·s + b)·s + c)·s, with the ends pinned at 0 and 1.\r
  const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx;\r
  const cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;\r
  const xAt = (s: number) => ((ax * s + bx) * s + cx) * s;\r
  let s = p;\r
  for (let i = 0; i < 8; i++) {\r
    const err = xAt(s) - p;\r
    if (Math.abs(err) < 1e-7) return ((ay * s + by) * s + cy) * s;\r
    const d = (3 * ax * s + 2 * bx) * s + cx;\r
    if (Math.abs(d) < 1e-6) break;\r
    s -= err / d;\r
    if (s < 0 || s > 1) break;                                 // wandered off the curve — bisect instead\r
  }\r
\`\`\`\r
\r
- **Line 51** writes the curve as a **polynomial**, a sum of powers of a variable. The nested form avoids separately calculating every power.\r
- **Line 52** computes the x polynomial's three coefficients from its handles and fixed endpoints. Coefficients are the numbers multiplying the powers.\r
- **Line 53** computes the corresponding y coefficients.\r
- **Line 54** creates a local function to evaluate x at a proposed parameter.\r
- **Line 55** starts with the guess \`s=p\`.\r
- **Line 56** permits at most eight Newton improvements. \`i++\` increases the counter by one after each pass.\r
- **Line 57** measures the error between the guessed x and the requested x.\r
- **Line 58** returns the y polynomial when the absolute error is below \`1e-7\`, meaning 0.0000001. Absolute value removes the sign, so an error on either side is treated equally.\r
- **Line 59** computes the x curve's slope at this guess.\r
- **Line 60** leaves the Newton loop if the slope is nearly zero. Dividing by a tiny slope could launch the next guess far away.\r
- **Line 61** adjusts the guess by error divided by slope. \`s -= ...\` means \`s = s - ...\`.\r
- **Line 62** abandons this method if the guess leaves 0–1. \`||\` means either condition is enough.\r
- **Line 63** closes the Newton loop, not the entire function.\r
\r
You do not need to derive Newton's formula to understand the control flow: try a bounded number of quick improvements, return if accurate enough, otherwise use a slower but predictable method.\r
\r
## Lines 67–77 — the fallback halves an interval\r
\r
\`\`\`ts\r
  let lo = 0, hi = 1;\r
  s = p;\r
  for (let i = 0; i < 40; i++) {\r
    const x = xAt(s);\r
    if (Math.abs(x - p) < 1e-7) break;\r
    if (x < p) lo = s; else hi = s;\r
    s = (lo + hi) / 2;\r
  }\r
  return ((ay * s + by) * s + cy) * s;\r
}\r
\r
\`\`\`\r
\r
- **Line 64** starts with the full possible parameter interval.\r
- **Line 65** resets the guess rather than reusing a failed out-of-bounds Newton guess.\r
- **Line 66** allows at most forty bisection passes.\r
- **Line 67** evaluates the guessed x.\r
- **Line 68** stops if it is close enough to the requested time.\r
- **Line 69** moves the low or high bound according to which side of the target the guess reached.\r
- **Line 70** chooses the middle of the remaining interval.\r
- **Line 71** closes the loop.\r
- **Line 72** evaluates y using the final parameter. That y is the eased progress.\r
- **Line 73** closes \`cubicBezierAt\`.\r
- **Line 74** is blank.\r
\r
Both paths use the same y polynomial; the difference is how they find its parameter. The finite iteration counts prevent an unending search.\r
\r
## Lines 78–86 — one rule for an absent curve\r
\r
\`\`\`ts\r
/**\r
 * THE ONE PLACE AN OPTIONAL CURVE IS RESOLVED. Unset = the exact \`easeInOutCubic\` every camera move and\r
 * focus ramp used before curves could be authored, so a project saved before them renders identically\r
 * (the \`smooth\` preset below is only a very close bezier stand-in for it, used to DRAW the default).\r
 */\r
export function easeWith(curve: EaseCurve | undefined, p: number): number {\r
  return curve ? cubicBezierAt(curve, clamp01(p)) : easeInOutCubic(p);\r
}\r
\r
\`\`\`\r
\r
- **Line 75** opens the explanation.\r
- **Line 76** gives the default behavior one owner.\r
- **Line 77** explains the compatibility goal: older projects should keep the same motion.\r
- **Line 78** makes a crucial distinction: the smooth preset's Bezier handles are a close visual stand-in, not the exact cubic function.\r
- **Line 79** closes the comment.\r
- **Line 80** allows a curve or \`undefined\`, meaning no curve supplied.\r
- **Line 81** selects the authored solver when there is a curve; otherwise it uses the exact original cubic easing. Both routes bound progress.\r
- **Line 82** closes the function.\r
- **Line 83** is blank.\r
\r
Do not replace this with \`cubicBezierAt(curve ?? DEFAULT_EASE, p)\` and assume it is equivalent. The comment explicitly says why it is not.\r
\r
## Lines 87–102 — presets are data\r
\r
\`\`\`ts\r
export interface EasePreset { id: string; label: string; hint: string; curve: EaseCurve }\r
/**\r
 * Named starting points for the curve editor. Every one stays inside the unit square, so none of them\r
 * overshoots — there is no "back" or "elastic" here on purpose (motion-taste-no-spring).\r
 */\r
export const EASE_PRESETS: EasePreset[] = [\r
  { id: 'smooth', label: 'Smooth', hint: 'Ease in and out — the default. Gets going gently and settles gently.', curve: { x1: 0.65, y1: 0, x2: 0.35, y2: 1 } },\r
  { id: 'linear', label: 'Linear', hint: 'No easing at all — constant speed, so it starts and stops dead.', curve: { x1: 0, y1: 0, x2: 1, y2: 1 } },\r
  { id: 'gentle', label: 'Gentle', hint: 'A softer ease in and out, closer to constant speed in the middle.', curve: { x1: 0.42, y1: 0, x2: 0.58, y2: 1 } },\r
  { id: 'strong', label: 'Strong', hint: 'A long, slow start and a long, slow landing with a quick middle.', curve: { x1: 0.83, y1: 0, x2: 0.17, y2: 1 } },\r
  { id: 'in', label: 'Ease in', hint: 'Starts slow and arrives at full speed — no settle at the end.', curve: { x1: 0.32, y1: 0, x2: 0.67, y2: 0 } },\r
  { id: 'out', label: 'Ease out', hint: 'Leaves at full speed and settles slowly into place.', curve: { x1: 0.33, y1: 1, x2: 0.68, y2: 1 } },\r
];\r
/** What an UNSET curve is drawn as — the bezier stand-in for \`easeInOutCubic\`. */\r
export const DEFAULT_EASE: EaseCurve = EASE_PRESETS[0].curve;\r
\r
\`\`\`\r
\r
- **Line 84** describes one preset: a stable ID, a displayed label, an explanatory hint, and a curve.\r
- **Lines 85–88** explain why the preset menu excludes overshooting handles. This restriction concerns these authored presets; the file still contains separate overshooting helpers at its end.\r
- **Line 89** starts an actual runtime array of presets. Unlike the interface, the array remains available in JavaScript.\r
- **Line 90** gives the smooth preset its handles and label.\r
- **Line 91** stores the diagonal linear curve. It activates the exact shortcut on line 50.\r
- **Line 92** stores a gentler two-sided curve.\r
- **Line 93** stores a stronger two-sided curve with a quicker middle.\r
- **Line 94** stores an ease-in preset: slow start, no settling at the end.\r
- **Line 95** stores an ease-out preset: immediate departure, slow arrival.\r
- **Line 96** closes the array.\r
- **Line 97** says the next value is the default's drawing representation.\r
- **Line 98** references the first preset's curve. \`[0]\` selects the first element; \`.curve\` selects its curve property. It does not make a deep copy.\r
- **Line 99** is blank.\r
\r
## Lines 103–109 — compare values with a tolerance\r
\r
\`\`\`ts\r
/** Do two curves match to the precision the editor stores (3 decimals)? */\r
export function sameCurve(a: EaseCurve | undefined, b: EaseCurve | undefined): boolean {\r
  if (!a || !b) return a === b;\r
  const e = 0.0015;\r
  return Math.abs(a.x1 - b.x1) < e && Math.abs(a.y1 - b.y1) < e && Math.abs(a.x2 - b.x2) < e && Math.abs(a.y2 - b.y2) < e;\r
}\r
\r
\`\`\`\r
\r
- **Line 100** describes comparison at practical stored precision.\r
- **Line 101** accepts two optional curves and returns a boolean.\r
- **Line 102** handles missing values before accessing fields. Two missing curves match; only one missing does not. \`!a\` means “not truthy.”\r
- **Line 103** defines the allowed difference, a **tolerance**.\r
- **Line 104** requires every coordinate difference to be smaller than the tolerance. It compares values, not whether the objects are the same object.\r
- **Line 105** closes the function.\r
- **Line 106** is blank.\r
\r
## Lines 110–115 — write a curve as CSS text\r
\r
\`\`\`ts\r
/** \`cubic-bezier(0.65, 0, 0.35, 1)\` — the form every other motion tool reads and writes. */\r
export function fmtCurve(c: EaseCurve): string {\r
  const n = (v: number) => String(Math.round(v * 1000) / 1000);\r
  return \`cubic-bezier(\${n(c.x1)}, \${n(c.y1)}, \${n(c.x2)}, \${n(c.y2)})\`;\r
}\r
\r
\`\`\`\r
\r
- **Line 107** shows the intended output format.\r
- **Line 108** declares a curve-to-string function.\r
- **Line 109** rounds a coordinate to three decimals and converts it to text. It does not clamp it here.\r
- **Line 110** creates a **template string**. Backticks allow \`\${...}\` expressions to insert each formatted number into the surrounding text.\r
- **Line 111** closes the function.\r
- **Line 112** is blank.\r
\r
## Lines 116–123 — read numbers out of pasted text\r
\r
\`\`\`ts\r
/** Reads anything with four numbers in it — \`cubic-bezier(.17,.67,.83,.67)\`, \`0.4 0 0.2 1\`, … — so a\r
 *  curve can be pasted straight from CSS, After Effects' Flow, or another project. Clamped on the way in. */\r
export function parseCurve(s: string): EaseCurve | null {\r
  const nums = (s.match(/-?\\d*\\.?\\d+(?:e-?\\d+)?/gi) ?? []).map(Number).filter(Number.isFinite);\r
  if (nums.length < 4) return null;\r
  return clampCurve({ x1: nums[0], y1: nums[1], x2: nums[2], y2: nums[3] });\r
}\r
\r
\`\`\`\r
\r
- **Lines 113–114** describe permissive parsing rather than strict CSS validation. At least four finite numbers are needed; extra numbers are ignored by the returned four-field object.\r
- **Line 115** returns either a curve or \`null\` for failure.\r
- **Line 116** uses a **regular expression**, a pattern for finding text. \`-?\` allows a minus sign; \`\\d*\` allows leading digits; \`\\.?\` allows a decimal point; \`\\d+\` requires digits; \`(?:e-?\\d+)?\` permits the supported exponent form. Flags \`g\` and \`i\` mean find all matches and ignore letter case. \`?? []\` substitutes an empty array when no match exists. \`map(Number)\` converts matches to numbers; \`filter(Number.isFinite)\` removes non-finite results.\r
- **Line 117** reports failure when fewer than four numbers remain.\r
- **Line 118** maps the first four to the handle coordinates and sends them through the single clamping-and-rounding helper.\r
- **Line 119** closes the parser.\r
- **Line 120** is blank.\r
\r
## Lines 124–129 — an overshooting helper really exists\r
\r
\`\`\`ts\r
export function easeOutBack(p: number, s = 1.35): number {\r
  p = clamp01(p);\r
  const c3 = s + 1;\r
  return 1 + c3 * Math.pow(p - 1, 3) + s * Math.pow(p - 1, 2);\r
}\r
\r
\`\`\`\r
\r
- **Line 121** declares \`easeOutBack\` with an optional strength parameter defaulting to 1.35. This default is an actual parameter initializer, unlike a default merely described by an interface comment.\r
- **Line 122** bounds input progress.\r
- **Line 123** computes a coefficient from the strength.\r
- **Line 124** evaluates a polynomial that can exceed 1 before returning to 1 at the end. Bounded input does not imply bounded output.\r
- **Line 125** closes the function.\r
- **Line 126** is blank.\r
\r
At \`p=0.8\` with the default strength, this returns approximately \`1.0352\`. The authored preset menu above avoids this behavior, but this separate helper still contains it. A file walkthrough must show that fact rather than claim every function here is incapable of overshoot. Whether a particular feature uses it is a separate call-site question.\r
\r
## Lines 130–139 — go past the target, then settle\r
\r
\`\`\`ts\r
/**\r
 * Human-ish drag easing with a slight overshoot past the target\r
 * before settling — accelerate, decelerate past 100%, ease back.\r
 */\r
export function easeDrag(p: number): number {\r
  p = clamp01(p);\r
  const o = 0.045;\r
  if (p < 0.8) return easeInOutCubic(p / 0.8) * (1 + o);\r
  return 1 + o - o * easeOutCubic((p - 0.8) / 0.2);\r
}\r
\`\`\`\r
\r
- **Line 127** opens the last comment.\r
- **Line 128** announces slight overshoot.\r
- **Line 129** describes its two stages: pass the destination, then come back.\r
- **Line 130** closes the comment.\r
- **Line 131** begins the helper.\r
- **Line 132** bounds the time input.\r
- **Line 133** sets the overshoot fraction to 0.045, or 4.5%.\r
- **Line 134** spends the first 80% of time moving to 104.5% of the distance. Dividing by 0.8 maps this shorter time interval back onto 0–1 for the easing function.\r
- **Line 135** spends the remaining 20% removing that excess. \`(p - 0.8) / 0.2\` normalizes the last interval to 0–1.\r
- **Line 136** closes the function and completes the file.\r
\r
At \`p=0.8\` the result is 1.045. At \`p=1\` the formula aims for 1; JavaScript's decimal rounding can display \`0.9999999999999999\`. This is a two-stage formula, not a simulation that must remember its previous frame.\r
\r
## Try it — run the actual pure functions\r
\r
Use the developer console on the local course page. This imports the math module and creates practice values only; it does not edit your project.\r
\r
\`\`\`js\r
const easingLesson = await import('/src/lib/easing.ts');\r
console.log(easingLesson.lerp(100, 300, 0.25));\r
console.log(easingLesson.easeInCubic(0.5));\r
console.log(easingLesson.easeOutCubic(0.5));\r
console.log(easingLesson.easeInOutCubic(0.5));\r
const practiceTimes = [0, 2, 5, 9];\r
console.log(easingLesson.segmentAt(practiceTimes.length, i => practiceTimes[i], 4));\r
console.log(easingLesson.lerpFields({ x: 0, y: 10 }, { x: 20, y: 30 }, 0.5));\r
\`\`\`\r
\r
**Expected:** \`150\`, \`0.125\`, \`0.875\`, \`0.5\`, \`1\`, and \`{x: 10, y: 20}\`.\r
\r
Test the edges too:\r
\r
\`\`\`js\r
console.log(easingLesson.easeOutCubic(-2), easingLesson.easeOutCubic(3));\r
console.log(easingLesson.parseCurve('not a curve'));\r
console.log(easingLesson.fmtCurve(easingLesson.parseCurve('0 0 1 1')));\r
console.log(easingLesson.easeDrag(0.8), easingLesson.easeDrag(1));\r
\`\`\`\r
\r
**Expected:** \`0 1\`, \`null\`, \`cubic-bezier(0, 0, 1, 1)\`, and \`1.045 1\` (minor floating-point display differences are possible for decimal arithmetic).\r
\r
**If it did not work:** run on the development course page. A public production site does not expose source modules at these paths. Use the JavaScript exercise rather than pasting TypeScript declarations. Reload only the course tab to clear previously declared exercise variables.\r
\r
## Check yourself\r
\r
1. Why does \`lerp\` accept eased progress instead of implementing a particular ease itself?\r
2. What does \`segmentAt\` return?\r
3. Why does the Bezier solver find \`s\` from x before evaluating y?\r
4. Is \`DEFAULT_EASE\` numerically identical to the no-curve fallback for every input?\r
5. Can \`easeDrag\` return more than 1 even though it clamps its input?\r
\r
**Answers:** separating position interpolation from timing keeps each rule reusable; a lower-neighbor index; elapsed time is x, not generally the curve parameter; no; yes, input bounds and output bounds are different.\r
\r
## What you learned\r
\r
You have read every helper in the file: arithmetic, field interpolation, binary search, easing polynomials, bounded numerical solving, defaults, preset data, comparison, formatting, parsing, and overshoot. You can now trace a real call from time fraction to final position rather than only recognize the function's name.\r
`,Ce=`# format.ts — seconds, frames, and readable clocks\r
\r
Source: \`src/lib/format.ts\`\r
\r
This lesson covers all 187 lines in order. The whole file works with numbers and strings; it does not need a live project to format a time.\r
\r
A **formatter** turns a value into readable text. A **parser** turns text back into a value. A frame grid is a set of allowed moments, such as 0, 1/30, 2/30, and so on at 30 frames per second.\r
\r
The most important distinction in this file: **the digits after the dot in an editing timecode are frames, not decimal seconds.** \`2.15\` at 30 fps means two seconds and fifteen frames: 2.5 seconds.\r
\r
## Lines 1–12 — one frame-rate rule\r
\r
\`\`\`ts\r
/**\r
 * The frame rate every time↔frame conversion in the app uses: at least 1, and WHOLE.\r
 *\r
 * \`Math.round\` is not decoration — an encoder and a timecode field both count whole frames, so a saved\r
 * fractional fps (29.97) must resolve the same way everywhere or a badge and its field disagree. It was\r
 * re-spelled inline in \`fmtTime\` and \`parseTimecode\` and with three different guards (\`Math.max(1, fps)\`,\r
 * \`fps || 30\`, \`fps\` raw) across the timeline components; those are all this function now.\r
 */\r
export function frameRate(fps: number): number {\r
  return Math.max(1, Math.round(fps));\r
}\r
\r
\`\`\`\r
\r
- **Line 1** opens a documentation comment.\r
- **Line 2** states this app's conversion rule: use a whole-number rate of at least 1.\r
- **Line 3** separates comment paragraphs.\r
- **Line 4** explains why rounding is intentional rather than visual cleanup.\r
- **Line 5** uses 29.97 as an example. Here it resolves to 30 for these conversions. This helper is not an implementation of professional 29.97 drop-frame timecode.\r
- **Lines 6–7** explain why one shared function replaced different inline calculations. **Inline** means the formula was written directly at each use site.\r
- **Line 8** closes the comment.\r
- **Line 9** declares an exported function accepting a number and returning a number.\r
- **Line 10** rounds first, then takes the larger of the result and 1.\r
- **Line 11** closes the function.\r
- **Line 12** is blank.\r
\r
For ordinary finite numeric inputs, \`frameRate(29.97)\` returns 30 and \`frameRate(0)\` returns 1. This is not a general validator: \`Math.round(undefined)\` is \`NaN\`, not zero. The parameter type expects a number.\r
\r
## Lines 13–27 — snap to the nearest frame\r
\r
\`\`\`ts\r
/**\r
 * THE FRAME GRID — \`t\` seconds nudged to the nearest whole frame at \`fps\`.\r
 *\r
 * The unit every timeline edit lands on: a block edge, a trim handle, a dropped window, a typed timecode.\r
 * Nine components each re-declared this as a local \`q\`/\`grid\`/\`snap\` with a different fps guard, so the\r
 * same drag could land a hair off the frame the ruler says it is on. One definition.\r
 *\r
 * Negative times are legal and stay negative (the render range's START can be before t=0 — the dev handbook §11),\r
 * and \`fps\` goes through \`frameRate\`, so a 0 or absent rate quantises at 1 rather than dividing by zero.\r
 */\r
export function quantizeToFrame(t: number, fps: number): number {\r
  const f = frameRate(fps);\r
  return Math.round(t * f) / f;\r
}\r
\r
\`\`\`\r
\r
- **Line 13** opens the explanation.\r
- **Line 14** states the nearest-frame operation. **Quantize** means choose a position on a discrete grid.\r
- **Line 15** is blank inside the comment.\r
- **Line 16** gives consumers: edges, handles, drops, and typed fields.\r
- **Lines 17–18** explain the old duplication problem and why the grid rule must have one owner.\r
- **Line 19** separates paragraphs.\r
- **Line 20** says the timeline can extend before zero. The calculation does not clamp negative time to zero, though a very small negative value can round to zero.\r
- **Line 21** describes the zero-rate guard. Its phrase “or absent” is broader than the code actually supports: this numeric helper does not turn \`undefined\` into 1. Read the implementation, not only the comment.\r
- **Line 22** closes the comment.\r
- **Line 23** declares the function.\r
- **Line 24** obtains the shared normalized frame rate.\r
- **Line 25** converts seconds to frames, rounds to a whole frame, then converts back to seconds.\r
- **Line 26** closes the function.\r
- **Line 27** is blank.\r
\r
At 30 fps, \`0.06 × 30 = 1.8\` frames. Rounding gives frame 2. Dividing by 30 gives about \`0.0666667\` seconds.\r
\r
## Lines 28–37 — snap down to the displayed frame\r
\r
\`\`\`ts\r
/**\r
 * \`t\` snapped DOWN to the frame that is SHOWING at \`t\` — the floor on the same grid, with \`fmtTime\`'s \`+1e-6\`\r
 * boundary nudge (gotcha 12) so a frame time stored as 0.49999999 is still its own frame, not the one behind.\r
 * What the playhead lands on when playback PAUSES: the frame on screen, never the next one.\r
 */\r
export function floorToFrame(t: number, fps: number): number {\r
  const f = frameRate(fps);\r
  return Math.floor(t * f + 1e-6) / f;\r
}\r
\r
\`\`\`\r
\r
- **Line 28** opens the comment.\r
- **Line 29** distinguishes **floor**, rounding down, from rounding to the nearest integer. It also names a tiny boundary correction.\r
- **Line 30** gives the floating-point problem. Computers approximate many decimal fractions, so a nominal boundary can be stored just below itself.\r
- **Line 31** describes the pause use case: retain the frame currently showing rather than jump to the nearest later one.\r
- **Line 32** closes the comment.\r
- **Line 33** declares the function.\r
- **Line 34** uses the shared frame-rate rule.\r
- **Line 35** multiplies into frames, adds \`1e-6\` (one millionth of a frame), floors, then divides back to seconds.\r
- **Line 36** closes the function.\r
- **Line 37** is blank.\r
\r
At 30 fps and \`t=0.06\`, this chooses frame 1, unlike nearest-frame quantization, which chooses frame 2. These functions serve different jobs; they are not competing copies of the same rule.\r
\r
## Lines 38–52 — sample just inside a video frame\r
\r
\`\`\`ts\r
/**\r
 * THE FRAME IN FRONT — how far past a frame boundary a PICTURE is sampled.\r
 *\r
 * Everything that picks a video frame picks "the last one at or before t": a \`<video>\` seek, mediabunny's sample\r
 * walk (\`videoDecode\`), a stepped capture. A playhead ON a boundary (\`k / fps\`) is ambiguous to all of them: float\r
 * arithmetic puts the same second a hair above or below the boundary depending on how it was reached\r
 * (\`start + i / fps\` in the export, \`offset + lt * speed\` in the preview), and Chromium truncates \`currentTime\` to\r
 * whole microseconds — so the frame shown at the playhead was sometimes the one BEHIND it. Sampling this far\r
 * forward lands inside frame \`k\` every time, and it is far below any real frame (a 240 fps frame is 4.2 ms).\r
 *\r
 * Applied ONCE, where a source second becomes a frame — \`geometry.videoSourceTimeAt\`, \`geometry.wallpaperTimeAt\`,\r
 * the source viewers' seeks — never to the timeline clock itself, which stays on the grid.\r
 */\r
export const FRAME_SAMPLE_EPS = 1e-4;\r
\r
\`\`\`\r
\r
- **Line 38** opens the explanation.\r
- **Line 39** introduces a picture-sampling offset, not a timeline edit.\r
- **Line 40** separates paragraphs.\r
- **Line 41** describes choosing the last available frame at or before a requested source time.\r
- **Line 42** shows why exactly \`k / fps\` can be a boundary case. \`k\` is a frame index.\r
- **Line 43** identifies floating-point arithmetic as one source of disagreement.\r
- **Line 44** gives two ways to calculate the nominal same time and notes browser truncation.\r
- **Line 45** explains how a slightly low value can select the previous frame.\r
- **Line 46** motivates moving a tiny amount inside the intended frame. This is a practical assumption about supported video rates, not a mathematical guarantee for arbitrarily high fps.\r
- **Line 47** is blank inside the comment.\r
- **Line 48** names the conversion boundary where the offset belongs.\r
- **Line 49** says not to add it repeatedly or move the timeline's own clock.\r
- **Line 50** closes the comment.\r
- **Line 51** declares \`0.0001\` seconds, or 0.1 milliseconds. \`EPS\` abbreviates epsilon, a conventional name for a tiny quantity.\r
- **Line 52** is blank.\r
\r
Compare the units: the earlier \`1e-6\` was added to a **frame count**; this \`1e-4\` is a **time in seconds**. Similar-looking constants are not interchangeable.\r
\r
## Lines 53–75 — display minutes, seconds, and frames\r
\r
\`\`\`ts\r
/**\r
 * m:ss.ff — seconds and FRAMES (not decimal seconds).\r
 *\r
 * Converts to a whole frame count FIRST, then splits. The old form computed frames as\r
 * \`floor((t - floor(t)) * fps)\`, which is wrong at frame boundaries: a time that is exactly frame 15\r
 * is stored as something like 0.49999999, so \`× 30\` gives 14.999999 and floors to **14**. Every\r
 * badge using this could sit one frame low, and it made \`fmtTime → parseTimecode → fmtTime\`\r
 * unstable for a quarter of all frames. The \`1e-6\` nudge absorbs that representation error without\r
 * promoting a genuinely mid-frame time to the next frame.\r
 */\r
export function fmtTime(t: number, fps: number): string {\r
  const f = frameRate(fps);\r
  // SIGNED: time before t=0 is real, authorable and (since the render range gained an adjustable\r
  // START — \`project.start\`) renderable, so it has to be readable in every badge and typable into\r
  // every timecode field rather than being flattened to 0. Magnitude is formatted exactly as before.\r
  const sign = t < -1e-6 ? '-' : '';\r
  const totalFrames = Math.max(0, Math.floor(Math.abs(t) * f + 1e-6));\r
  const frames = totalFrames % f;\r
  const totalSecs = Math.floor(totalFrames / f);\r
  const m = Math.floor(totalSecs / 60);\r
  const s = totalSecs % 60;\r
  return \`\${sign}\${m}:\${String(s).padStart(2, '0')}.\${String(frames).padStart(2, '0')}\`;\r
}\r
\`\`\`\r
\r
- **Line 53** opens the explanation.\r
- **Line 54** specifies the format. \`m\` means minutes, \`ss\` seconds, and \`ff\` frames.\r
- **Line 55** is blank inside the comment.\r
- **Line 56** states the ordering rule: make one whole frame count before splitting it.\r
- **Line 57** shows the previous fractional-seconds-first formula.\r
- **Line 58** illustrates its rounding error.\r
- **Lines 59–60** describe the symptom and the correction. A **round trip** means formatting, parsing, and formatting again.\r
- **Line 61** explains why the correction is tiny.\r
- **Line 62** closes the comment.\r
- **Line 63** declares the formatter.\r
- **Line 64** normalizes fps.\r
- **Lines 65–67** explain signed time and the need to preserve time before zero.\r
- **Line 68** chooses a minus sign for a sufficiently negative value, or an empty string otherwise. The tiny threshold avoids a minus sign caused by values extremely close to zero.\r
- **Line 69** takes the magnitude with \`Math.abs\`, converts to frames, applies the boundary correction, and floors. \`Math.max(0, ...)\` prevents a negative magnitude count.\r
- **Line 70** uses \`%\`, the remainder operator, to get the frames left after whole seconds.\r
- **Line 71** divides total frames by fps and floors to get total whole seconds.\r
- **Line 72** converts whole seconds into minutes.\r
- **Line 73** keeps the remaining seconds below one minute.\r
- **Line 74** assembles a template string. \`String(...)\` converts a number to text; \`.padStart(2, '0')\` puts a leading zero on a one-digit value.\r
- **Line 75** closes the function.\r
\r
For \`t=62.5\` and \`fps=30\`: total frames = 1875, frame remainder = 15, total seconds = 62, minutes = 1, seconds = 2. The result is \`1:02.15\`.\r
\r
## Lines 76–97 — turn typed timecode back into seconds\r
\r
\`\`\`ts\r
\r
/**\r
 * Parse a timecode back to seconds — the inverse of \`fmtTime\`, so a field can DISPLAY \`m:ss.ff\` and\r
 * still be typed into. Digits after the separator are FRAMES, not a decimal fraction: at 30fps\r
 * "2.15" is 2s+15f = 2.5s, not 2.15s. Accepts \`m:ss.ff\`, \`ss.ff\`, \`ss\`, and tolerates \`:\` as the\r
 * frame separator too (\`0:02:15\`). Frames are clamped to fps-1 so "2.99" can't roll into the next\r
 * second. A leading minus (ASCII \`-\` or the typographic \`−\` a ruler label might be copied from) gives\r
 * NEGATIVE time — the inverse of \`fmtTime\`'s sign, so a field showing "-0:02.00" round-trips.\r
 * Returns null for anything unparseable, so the caller can leave the field untouched.\r
 */\r
export function parseTimecode(input: string, fps: number): number | null {\r
  const s = input.trim();\r
  if (!s) return null;\r
  const m = /^([-−])?(?:(\\d+):)?(\\d+)(?:[.:](\\d+))?$/.exec(s);\r
  if (!m) return null;\r
  const f = frameRate(fps);\r
  const mins = m[2] ? +m[2] : 0;\r
  const secs = +m[3];\r
  const frames = m[4] ? Math.min(+m[4], f - 1) : 0;\r
  return (m[1] ? -1 : 1) * (mins * 60 + secs + frames / f);\r
}\r
\r
\`\`\`\r
\r
- **Line 76** is a separator.\r
- **Line 77** opens the comment.\r
- **Lines 78–79** describe the inverse direction and repeat the frame-digit distinction.\r
- **Line 80** gives the 2.15 example and accepted shorthand forms.\r
- **Line 81** permits a colon before the frames and describes frame clamping.\r
- **Line 82** permits two minus-sign characters.\r
- **Line 83** explains negative-time round trips.\r
- **Line 84** uses \`null\` as a failure signal; the parser does not directly change a field.\r
- **Line 85** closes the comment.\r
- **Line 86** declares a function returning a number or null.\r
- **Line 87** removes surrounding whitespace with \`trim()\`.\r
- **Line 88** rejects empty input.\r
- **Line 89** matches a regular expression. \`^\` and \`$\` anchor the entire input. Capture group 1 is the optional minus, group 2 optional minutes before a colon, group 3 required seconds, and group 4 optional frames after a dot or colon. \`\\d+\` means one or more digits; \`(?:...)\` groups syntax without creating another captured result.\r
- **Line 90** rejects a nonmatching string.\r
- **Line 91** uses the shared fps rule.\r
- **Line 92** reads minutes if group 2 exists, otherwise zero. The unary \`+\` converts a numeric string to a number.\r
- **Line 93** converts the required seconds group.\r
- **Line 94** reads frames if present and caps them at \`f - 1\`; at 30 fps, frame indices within a second are 0–29.\r
- **Line 95** sums minutes, seconds, and fractional seconds from frames, then applies the sign.\r
- **Line 96** closes the function.\r
- **Line 97** is blank.\r
\r
This is a parser for the app's input syntax, not a general time-language parser. For example, words such as “two seconds” fail. \`1:15\` follows the optional-minutes form: one minute, fifteen seconds.\r
\r
## Lines 98–109 — compact ruler labels and rounding\r
\r
\`\`\`ts\r
/** short ruler label: m:ss at every zoom, with decimals only for a step under a second ("0:04", "0:04.5", "0:04.25") */\r
export function fmtRuler(t: number, step: number): string {\r
  const dec = step >= 1 ? 0 : step < 0.5 ? 2 : 1;\r
  const r = +t.toFixed(dec), m = Math.floor(r / 60);\r
  const s = (r - m * 60).toFixed(dec);\r
  return \`\${m}:\${s.padStart(dec ? dec + 3 : 2, '0')}\`;\r
}\r
\r
export function round2(v: number): number {\r
  return Math.round(v * 100) / 100;\r
}\r
\r
\`\`\`\r
\r
- **Line 98** introduces short timeline-ruler text rather than editable frame timecode.\r
- **Line 99** receives both a time and the spacing between ruler ticks.\r
- **Line 100** picks the decimals: none from a one-second step up, one below that, two below a 0.5-second step. The label is \`m:ss\` at every zoom (phone critic r2: it used to switch to \`4.0s\`).\r
- **Line 101** rounds the time to those decimals first (so 59.96 s carries into the minutes) and splits whole minutes off.\r
- **Line 102** prints the remaining seconds with those decimals.\r
- **Line 103** returns padded \`minutes:seconds\` text.\r
- **Line 104** closes \`fmtRuler\`.\r
- **Line 105** separates functions.\r
- **Line 106** begins a helper returning a rounded number, not a formatted string.\r
- **Line 107** moves two decimal places left, rounds, then moves them back.\r
- **Line 108** closes \`round2\`.\r
- **Line 109** is blank.\r
\r
Read the limits accurately: \`fmtRuler\` rounds the whole time before it splits, so a minute boundary carries; it still shows no hours and is meant for the ruler's chosen tick positions.\r
\r
## Lines 110–118 — a 12-hour wall clock\r
\r
\`\`\`ts\r
/** A wall-clock time (12-hour, e.g. "9:41 AM") from seconds-since-midnight, wrapping at 24h. */\r
export function fmtClock(secondsOfDay: number): string {\r
  const total = Math.floor(((secondsOfDay % 86400) + 86400) % 86400 / 60);   // whole minutes into the day\r
  const h24 = Math.floor(total / 60), min = total % 60;\r
  const ampm = h24 < 12 ? 'AM' : 'PM';\r
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;\r
  return \`\${h12}:\${String(min).padStart(2, '0')} \${ampm}\`;\r
}\r
\r
\`\`\`\r
\r
- **Line 110** distinguishes clock-of-day text from elapsed editing time.\r
- **Line 111** accepts seconds measured relative to midnight.\r
- **Line 112** wraps into one day, then converts to whole minutes. There are 86,400 seconds in a day. JavaScript's \`%\` can return a negative remainder; \`((value % size) + size) % size\` produces the wrapped nonnegative result for a positive size.\r
- **Line 113** splits total minutes into a 24-hour hour and a minute remainder.\r
- **Line 114** chooses AM before noon and PM from noon onward.\r
- **Line 115** converts to 12-hour display and writes 12 instead of 0 at midnight or noon.\r
- **Line 116** builds the final clock string.\r
- **Line 117** closes the function.\r
- **Line 118** is blank.\r
\r
The function does not call \`new Date()\` or read your computer's current clock. Give it the same seconds and it prints the same clock, which is necessary when rendering a fictional desktop at a particular timeline moment.\r
\r
## Lines 119–136 — add the day to a chat timestamp\r
\r
\`\`\`ts\r
/** Which day \`seconds\` (an absolute clock value; day 0 = the project's clock day) falls on.\r
 *  Negative message times push earlier: -1 = yesterday, -2 = two days back, … */\r
export function dayIndex(seconds: number): number {\r
  return Math.floor(seconds / 86400);\r
}\r
\r
/** A chat bubble's timestamp, day-aware: "9:41 AM" today, "Yesterday 10:15 PM", "3 days ago 2:10 PM".\r
 *  \`seconds\` is absolute (project.startClock + clip.start + msg.start) and may be negative — a message\r
 *  placed before t=0 is conversation history and reads on an earlier day. */\r
export function fmtChatStamp(seconds: number): string {\r
  const d = dayIndex(seconds);\r
  const t = fmtClock(seconds);\r
  if (d === 0) return t;\r
  if (d === -1) return \`Yesterday \${t}\`;\r
  if (d < -1) return \`\${-d} days ago \${t}\`;\r
  return d === 1 ? \`Tomorrow \${t}\` : \`In \${d} days \${t}\`;   // only reachable if the clock start is late in the day\r
}\r
\r
\`\`\`\r
\r
- **Lines 119–120** define the day index. The project's reference day is day 0; negative indices are earlier days.\r
- **Line 121** declares the day-index function.\r
- **Line 122** divides by seconds per day and floors. At -1 second, floor gives -1, not 0: that is the previous day.\r
- **Line 123** closes it.\r
- **Line 124** separates functions.\r
- **Line 125** introduces day-aware chat text.\r
- **Line 126** describes the caller's absolute clock calculation: project clock start plus placement and message offsets.\r
- **Line 127** describes historical messages. Precisely, it is the resulting absolute clock value that determines the day; merely being before timeline zero does not always cross midnight.\r
- **Line 128** begins the formatter.\r
- **Line 129** computes the day using the existing owner.\r
- **Line 130** computes the clock text using the existing owner.\r
- **Line 131** returns the clock alone for day 0.\r
- **Line 132** prefixes Yesterday for day -1.\r
- **Line 133** negates a more-negative index to print a positive “days ago” count.\r
- **Line 134** handles future days. The trailing comment describes a common project situation, not a mathematical restriction: any input at least one day ahead reaches this branch.\r
- **Line 135** closes the function.\r
- **Line 136** is blank.\r
\r
## Lines 137–153 — a recorder's elapsed badge\r
\r
\`\`\`ts\r
/**\r
 * A recorder's elapsed readout for the \`webcam\` window's REC badge — \`0:07\`, \`12:34\`, \`1:02:03\`.\r
 *\r
 * SECONDS ONLY, no frames: this is set dressing meant to read as a camera's own display, and a\r
 * frame counter ticking 30 times a second reads as a timecode burn-in instead. It counts from the\r
 * moment the window opens, which is what a recorder shows — and it is a pure function of the\r
 * clip-local time, so preview and export produce the same string at the same moment (§3).\r
 */\r
export function fmtRecTime(seconds: number): string {\r
  const total = Math.max(0, Math.floor(seconds));\r
  const s = total % 60;\r
  const m = Math.floor(total / 60) % 60;\r
  const h = Math.floor(total / 3600);\r
  const mm = h > 0 ? String(m).padStart(2, '0') : String(m);\r
  return \`\${h > 0 ? \`\${h}:\` : ''}\${mm}:\${String(s).padStart(2, '0')}\`;\r
}\r
\r
\`\`\`\r
\r
- **Line 137** opens the explanation.\r
- **Line 138** gives examples of an elapsed recorder clock.\r
- **Line 139** separates comment paragraphs.\r
- **Line 140** specifies whole-second visual updates.\r
- **Line 141** distinguishes this scene decoration from a frame-accurate editing readout.\r
- **Line 142** explains the window-local timing and pure-function goal.\r
- **Line 143** ties that goal to matching preview and export.\r
- **Line 144** closes the comment.\r
- **Line 145** begins the formatter.\r
- **Line 146** floors to whole elapsed seconds and clamps negatives to zero. This differs deliberately from signed timeline timecode.\r
- **Line 147** gets seconds within a minute.\r
- **Line 148** gets minutes within an hour.\r
- **Line 149** gets total hours.\r
- **Line 150** pads minutes only when an hour part is present.\r
- **Line 151** assembles the optional hours, minute text, and padded seconds. A template string can contain another template string inside an expression.\r
- **Line 152** closes the function.\r
- **Line 153** is blank.\r
\r
\`fmtRecTime(3723)\` becomes \`1:02:03\`. \`fmtRecTime(7)\` becomes \`0:07\`. There is no frame suffix.\r
\r
## Lines 154–164 — parse an elapsed time field\r
\r
\`\`\`ts\r
/** The inverse of \`fmtRecTime\` for a typed field: \`h:mm:ss\`, \`m:ss\`, \`ss\` or plain seconds (\`90\`, \`1.5\`) → seconds.\r
 *  Null for anything unparseable, so the field keeps its value. */\r
export function parseRecTime(input: string): number | null {\r
  const s = input.trim();\r
  if (!s) return null;\r
  if (/^\\d+(\\.\\d+)?$/.test(s)) return +s;\r
  const m = /^(?:(\\d+):)?(\\d{1,2}):(\\d{1,2})$/.exec(s);\r
  if (!m) return null;\r
  return (m[1] ? +m[1] * 3600 : 0) + +m[2] * 60 + +m[3];\r
}\r
\r
\`\`\`\r
\r
- **Line 154** lists the input formats, including decimal plain seconds.\r
- **Line 155** describes the null failure signal.\r
- **Line 156** declares the parser.\r
- **Line 157** trims surrounding whitespace.\r
- **Line 158** rejects empty input.\r
- **Line 159** accepts an unsigned whole or decimal number directly as seconds. Unlike editing timecode, \`1.5\` means 1.5 seconds here.\r
- **Line 160** otherwise matches optional hours plus minute and second fields. \`{1,2}\` means one or two digits. The whole string must match.\r
- **Line 161** rejects nonmatches.\r
- **Line 162** converts each captured field to seconds and adds them. This line does not constrain minute and second fields to 0–59; the regex constrains digit counts, not numeric ranges.\r
- **Line 163** closes the parser.\r
- **Line 164** is blank.\r
\r
The two parsers answer different questions. At 30 fps, \`parseTimecode('1.5', 30)\` means one second plus five frames; \`parseRecTime('1.5')\` means one and a half seconds.\r
\r
## Lines 165–187 — a human-readable countdown\r
\r
\`\`\`ts\r
/**\r
 * How long until a limit lifts — "in 38s", "in 47m", "in 2h 13m", "in 3d 4h".\r
 *\r
 * SECONDS IN, a phrase out. The Claude Code window's limit banner counts down to its reset time, and\r
 * that countdown has to be a pure function of the timeline moment (the dev handbook §3) or the preview and\r
 * the export would disagree about what it says — the same reason the webcam badge's elapsed time is\r
 * derived rather than accumulated.\r
 *\r
 * MINUTE RESOLUTION ABOVE A MINUTE, on purpose. A seconds field ticking 60 times a minute under a\r
 * "come back later" message reads as a stopwatch, and on a short video it is just a flickering\r
 * number; under a minute there is nothing left BUT seconds, so it switches to them. Past a day the\r
 * minutes go the same way — "in 3d 4h 17m" is more precision than anyone waiting a week wants.\r
 */\r
export function fmtCountdown(seconds: number): string {\r
  const s = Math.max(0, Math.floor(seconds));\r
  if (s < 60) return \`in \${s}s\`;\r
  const mins = Math.floor(s / 60);\r
  if (mins < 60) return \`in \${mins}m\`;\r
  const hours = Math.floor(mins / 60), m = mins % 60;\r
  if (hours < 24) return m ? \`in \${hours}h \${m}m\` : \`in \${hours}h\`;\r
  const d = Math.floor(hours / 24), h = hours % 24;\r
  return h ? \`in \${d}d \${h}h\` : \`in \${d}d\`;\r
}\r
\`\`\`\r
\r
- **Line 165** opens the explanation.\r
- **Line 166** gives expected phrase styles.\r
- **Line 167** separates paragraphs.\r
- **Line 168** names the input unit and its scene use case.\r
- **Line 169** says the result must depend on timeline time, not on when you happen to export.\r
- **Lines 170–171** contrast **derived** values, calculated from a given moment, with accumulated values repeatedly advanced by a timer.\r
- **Line 172** is blank inside the comment.\r
- **Line 173** explains reducing precision for longer waits.\r
- **Line 174** describes avoiding a distracting stopwatch-like display.\r
- **Line 175** retains seconds for waits below a minute.\r
- **Line 176** drops minute detail for waits measured in days.\r
- **Line 177** closes the comment.\r
- **Line 178** declares the function.\r
- **Line 179** floors and clamps the remaining seconds.\r
- **Line 180** handles waits below one minute with an early return.\r
- **Line 181** obtains total whole minutes.\r
- **Line 182** handles waits below one hour.\r
- **Line 183** obtains total hours and the remaining minutes.\r
- **Line 184** handles waits below one day, omitting the minute part when it is zero. In this numeric condition, zero is false and a positive remainder is true.\r
- **Line 185** obtains days and remaining hours.\r
- **Line 186** returns days with an optional nonzero hour part.\r
- **Line 187** closes the final function.\r
\r
## Try it — predict, then run\r
\r
Open the developer console on the local course page. These are read-only calls into the real formatting module; they do not touch your project.\r
\r
\`\`\`js\r
const formatLesson = await import('/src/lib/format.ts');\r
console.log(formatLesson.frameRate(29.97));\r
console.log(formatLesson.fmtTime(62.5, 30));\r
console.log(formatLesson.parseTimecode('1:02.15', 30));\r
console.log(formatLesson.fmtTime(-2.5, 30));\r
console.log(formatLesson.fmtClock(9 * 3600 + 41 * 60));\r
console.log(formatLesson.fmtChatStamp(-1));\r
console.log(formatLesson.fmtRecTime(3723));\r
console.log(formatLesson.fmtCountdown(7980));\r
\`\`\`\r
\r
**Expected, in order:** \`30\`, \`1:02.15\`, \`62.5\`, \`-0:02.15\`, \`9:41 AM\`, \`Yesterday 11:59 PM\`, \`1:02:03\`, and \`in 2h 13m\`.\r
\r
Check two edge cases and compare the grids:\r
\r
\`\`\`js\r
console.log(formatLesson.fmtTime(0.49999999, 30));\r
console.log(formatLesson.parseTimecode('not a time', 30));\r
console.log(formatLesson.quantizeToFrame(0.06, 30));\r
console.log(formatLesson.floorToFrame(0.06, 30));\r
console.log(formatLesson.parseRecTime('1.5'));\r
console.log(formatLesson.parseTimecode('1.5', 30));\r
\`\`\`\r
\r
**Expected:** \`0:00.15\`, \`null\`, about \`0.0666667\`, about \`0.0333333\`, \`1.5\`, and about \`1.1666667\`. The last difference is intentional: decimal seconds versus five frames.\r
\r
**If it did not work:** source-module imports work on the local development page, not the public app. Paste the JavaScript exercise rather than the source's TypeScript declarations. Reload only this course tab if practice names were already declared.\r
\r
## Check yourself\r
\r
1. Why convert to whole frames before splitting a timecode?\r
2. Which chooses the nearest frame: \`quantizeToFrame\` or \`floorToFrame\`?\r
3. What does \`% 60\` extract from a nonnegative whole-second count?\r
4. Does \`fmtClock\` read today's computer clock?\r
5. Why do the two parsers interpret \`'1.5'\` differently?\r
\r
**Answers:** to avoid frame-boundary rounding errors; \`quantizeToFrame\`; seconds remaining after whole minutes; no; their fields use different formats, frames versus decimal seconds.\r
\r
## What you learned\r
\r
You can now trace each conversion in the file, explain its units, and distinguish frame timecode, ruler labels, wall clocks, elapsed recorder time, and countdown phrases. You also know where comments state intentions more broadly than the actual input handling guarantees.\r
`,je=`# inOut.ts — choosing which part of a source to use\r
\r
Source: \`src/lib/inOut.ts\`\r
\r
This walkthrough covers all 65 source lines. **Trimming** means choosing the beginning and end of the part of a recording you want, not deleting the original recording. An **In point** is that beginning; an **Out point** is that end.\r
\r
This file is especially useful after [the pure-functions chapter](09-pure-functions.md). Its first two exported functions calculate new ranges without changing their inputs. Its last two exported functions deliberately change the clip object they receive. Both are useful; they have different responsibilities.\r
\r
## Before the code — two clocks\r
\r
A source video has its own clock. A placed clip also occupies time on the project's timeline. These clocks are not interchangeable.\r
\r
Imagine a clip with these practice values:\r
\r
\`\`\`js\r
const trimExample = { offset: 4, duration: 3, speed: 2 };\r
\`\`\`\r
\r
It starts reading the source at second 4. It occupies 3 timeline seconds. At double speed it plays \`3 * 2 = 6\` source seconds, so its source range is 4 through 10. Here \`duration\` does not mean the length of the entire original file.\r
\r
**Source span = timeline duration × playback speed.** Therefore **timeline duration = source span ÷ playback speed**. Keep those units beside the arithmetic as you read.\r
\r
## Lines 1–13 — the shared rule and one import\r
\r
\`\`\`ts\r
/**\r
 * THE IN / OUT RULE — marking a source range at the head, the one way both viewers do it (the Source viewer's marks\r
 * on a pool item, the Trim dialog's in-point / length on a placed clip).\r
 *\r
 * An editor marks In and Out in either order. Setting the IN point AT OR PAST the out point is not an error and is\r
 * not clamped back behind it: the out point LETS GO to the end of the source and the in point lands where the head\r
 * is — NLE behaviour (a new In after the Out clears the Out). Mirror for OUT: set behind the in point, the in point\r
 * lets go to the start of the source and the out lands at the head. \`min\` is the smallest range that counts as a\r
 * range (the viewers' 0.1 s, in SOURCE seconds), and \`dur\` is the source's length. Pure; times in source seconds,\r
 * already on the frame grid when they arrive (the callers quantize the head).\r
 */\r
import { quantizeToFrame } from './format';\r
\r
\`\`\`\r
\r
- **Line 1** opens a documentation comment. The computer does not execute this prose.\r
- **Lines 2–3** explain why there is one shared rule: both the source viewer and a placed clip's trim controls need the same behavior.\r
- **Lines 4 and 13** are spacing, inside and after the comment respectively.\r
- **Lines 5–7** describe setting In beyond the old Out: move In to the requested place and release Out to the source's end. **NLE** means nonlinear editor, a video editor that lets you rearrange footage freely.\r
- **Lines 7–8** describe the mirror case: an Out before the old In releases In to zero.\r
- **Lines 8–9** define \`min\` and \`dur\`. The distinction between the plain range helpers and the later placed-clip wrappers matters: those wrappers convert a 0.1-second timeline minimum into source seconds using speed.\r
- **Line 10** gives a calling requirement: the head, the position currently being viewed, should already be on a frame boundary. The placed-clip wrapper also explicitly rounds it below.\r
- **Line 11** closes the comment.\r
- **Line 12** imports the existing frame-rounding function. Read its implementation in [format.ts](files/foundations/04-format.md); this file does not invent another frame-rounding formula.\r
\r
The opening word “Pure” accurately describes \`markIn\` and \`markOut\`, but not every function in the expanded file. You will see assignments into the caller's clip on lines 51–52 and 59–60.\r
\r
## Lines 14–23 — calculate a new In\r
\r
\`\`\`ts\r
export interface InOut { in: number; out: number }\r
\r
/** Mark IN at \`t\`. */\r
export function markIn(cur: InOut, t: number, dur: number, min: number): InOut {\r
  const inT = clamp(t, 0, Math.max(0, dur - min));\r
  // past (or within \`min\` of) the out point: the out point goes to the end of the source\r
  if (inT > cur.out - min + 1e-9) return { in: inT, out: dur };\r
  return { in: inT, out: cur.out };\r
}\r
\r
\`\`\`\r
\r
- **Line 14** exports an interface, TypeScript's description of an object shape. Its two required numeric properties are \`in\` and \`out\`. The braces here describe a type; they do not create a range object. A property can be named \`in\` even though \`in\` also has a special operator meaning elsewhere in JavaScript.\r
- **Line 15** is blank.\r
- **Line 16** labels the function below.\r
- **Line 17** declares four inputs: current range \`cur\`, requested source time \`t\`, source duration \`dur\`, and minimum range \`min\`. The \`: InOut\` after the parentheses describes the returned shape.\r
- **Line 18** creates a local value \`inT\`. **Clamp** means keep a number between bounds. The upper bound leaves room for the minimum length; \`Math.max(0, dur - min)\` avoids a negative upper bound when the source itself is shorter than the minimum.\r
- **Line 19** explains the special case.\r
- **Line 20** checks whether the new In would leave less than the minimum before the old Out. \`1e-9\` means \`0.000000001\`, a tiny tolerance for decimal rounding. If the condition is true, \`return\` immediately finishes the function with a fresh object whose Out is the end of the source.\r
- **Line 21** handles the ordinary case by preserving the old Out. It also creates a new object.\r
- **Line 22** closes the function; **line 23** separates it from the next one.\r
\r
Notice what is absent: there is no \`cur.in = ...\` assignment. Reading \`cur.out\` does not change \`cur\`.\r
\r
For \`cur = {in: 2, out: 5}\`, \`t = 7\`, \`dur = 12\`, and \`min = 0.1\`, line 18 keeps 7. Line 20 compares \`7 > 4.900000001\`, which is true. The answer is \`{in: 7, out: 12}\`. The old range is still \`{in: 2, out: 5}\`.\r
\r
## Lines 24–31 — calculate a new Out\r
\r
\`\`\`ts\r
/** Mark OUT at \`t\`. */\r
export function markOut(cur: InOut, t: number, dur: number, min: number): InOut {\r
  const outT = clamp(t, Math.min(min, dur), dur);\r
  // behind (or within \`min\` of) the in point: the in point goes to the start of the source\r
  if (outT < cur.in + min - 1e-9) return { in: 0, out: outT };\r
  return { in: cur.in, out: outT };\r
}\r
\r
\`\`\`\r
\r
- **Line 24** labels the inverse operation.\r
- **Line 25** has the same input and output types as \`markIn\`.\r
- **Line 26** clamps the requested Out. Its lower bound is the smaller of \`min\` and the full source duration. Its upper bound is the source duration.\r
- **Line 27** explains when the old In must be released.\r
- **Line 28** checks the minimum gap with the same tiny tolerance, now subtracted because the comparison points the other way. On that branch the new range begins at zero.\r
- **Line 29** otherwise preserves the old In.\r
- **Line 30** closes the function; **line 31** is blank.\r
\r
With the old range \`{in: 2, out: 5}\` and a requested Out of 1, the result is \`{in: 0, out: 1}\`. The function does not swap the points and does not modify the old range.\r
\r
## Lines 32–49 — the placed clip and the room around it\r
\r
\`\`\`ts\r
/** A PLACED clip's trim: what \`markIn\` / \`markOut\` change on it. \`offset\` is its in-point in source seconds, \`duration\`\r
 *  its length on the timeline, \`speed\` the source seconds per timeline second. */\r
export interface TrimmedClip { offset: number; duration: number; speed?: number }\r
/** Where a placed clip may go: the source's length \`dur\`, the frame rate, and \`room\` — the most timeline seconds it may\r
 *  last before the next clip on its track (\`tracks.trackRoom\`). */\r
export interface ClipTrimRoom { dur: number; fps: number; room: number; linked?: LinkedTrim }\r
/** A placed clip's LINKED PARTNER — a picture and its sound (\`Clip.detachedFrom\`, \`state.linkedTrimOf\`) — and the room\r
 *  IT has on its own track. A mark or a slip caps the length by both rooms and gives the partner the same in point and\r
 *  length, so picture and sound stay in sync (2026-10-31, on request: an NLE trims linked A/V as one). */\r
export interface LinkedTrim { clip: TrimmedClip; room: number }\r
\r
/** The linked partner takes the clip's in point and length. */\r
function follow(c: TrimmedClip, linked: LinkedTrim | undefined): void {\r
  if (!linked) return;\r
  linked.clip.offset = c.offset;\r
  linked.clip.duration = c.duration;\r
}\r
\r
\`\`\`\r
\r
- **Lines 32–33** document the two clocks and their speed conversion.\r
- **Line 34** declares the minimum shape this trimming code needs. A real clip can have many more properties. \`speed?\` means the property is optional, not that it is automatically initialized to 1 by this interface.\r
- **Lines 35–36** introduce a second object containing the limits supplied by the caller. This file does not search the timeline for neighboring clips.\r
- **Line 37** requires source duration \`dur\`, frame rate \`fps\` in frames per second, and available timeline length \`room\` in seconds.\r
- **Line 38** separates these types from the calculation.\r
\r
An interface is not a runtime validator. These helpers assume the app supplies meaningful nonnegative lengths, valid frame rates, and a positive usable playback speed.\r
\r
## Lines 50–64 — pass a function into another function\r
\r
\`\`\`ts\r
/** \`rule\` (markIn / markOut) applied to a placed clip's current range at \`t\` (on the frame grid), its min 0.1 s of\r
 *  timeline time in source seconds; \`room\` is the room the mark has — the clip's own, and its linked partner's. */\r
function marked(rule: typeof markIn, c: TrimmedClip, t: number, o: ClipTrimRoom): { sp: number; r: InOut; room: number } {\r
  const sp = c.speed ?? 1;\r
  const cur = { in: c.offset, out: Math.min(o.dur, c.offset + c.duration * sp) };\r
  const room = o.linked ? Math.min(o.room, o.linked.room) : o.room;\r
  return { sp, r: rule(cur, quantizeToFrame(t, o.fps), o.dur, 0.1 * sp), room };\r
}\r
/** Land a mark: the clip plays from \`inPt\` to the marked out, its length on a whole frame and capped by the room; the\r
 *  linked partner follows. */\r
function land(c: TrimmedClip, inPt: number, m: ReturnType<typeof marked>, o: ClipTrimRoom): void {\r
  c.offset = inPt;\r
  c.duration = Math.min(m.room, quantizeToFrame(Math.max(0.05, (m.r.out - inPt) / m.sp), o.fps));\r
  follow(c, o.linked);\r
}\r
\`\`\`\r
\r
- **Lines 39–40** explain the common preparation needed by both placed-clip operations.\r
- **Line 41** declares a private function: no \`export\`, so other modules cannot import it by name. \`rule: typeof markIn\` means “a function with the same input/output type as \`markIn\`.” It accepts \`markOut\` too because the signatures match. The return type describes an object containing speed \`sp\` and range \`r\`.\r
- **Line 42** uses \`??\`, the nullish-coalescing operator: use \`c.speed\` unless it is \`null\` or \`undefined\`; otherwise use 1. Unlike \`||\`, it does not replace zero. A valid speed is the caller's responsibility.\r
- **Line 43** converts the placed clip into a source range. Multiplication happens before addition. \`Math.min\` prevents its computed Out from extending beyond the source.\r
- **Line 44** invokes the supplied rule, not necessarily \`markIn\`. \`quantizeToFrame\` rounds \`t\` to a frame; \`0.1 * sp\` converts the timeline minimum into source time. \`{sp, ...}\` is shorthand for \`{sp: sp, ...}\`.\r
- **Line 45** closes the helper.\r
\r
Passing a function as an argument is called a **higher-order** pattern. Nothing mystical happens: a function is a value, and \`rule(...)\` calls whichever function was handed in. The source-range construction and unit conversion have one implementation instead of one copy per button.\r
\r
## Lines 65–71 — change a clip's In\r
\r
\`\`\`ts\r
/** Set a placed clip's IN at source time \`t\` by the rule above. The IN is what was set, so it is the anchor: the room\r
 *  caps the length (the out moves earlier if it must). The length lands on a whole frame. The Trim dialog and the clip\r
 *  panel both trim through here. A linked partner (\`o.linked\`) gets the same in point and length. */\r
export function clipMarkIn(c: TrimmedClip, t: number, o: ClipTrimRoom): void {\r
  const m = marked(markIn, c, t, o);\r
  land(c, m.r.in, m, o);\r
}\r
\`\`\`\r
\r
- **Lines 46–48** identify the anchor, the point the operation tries to preserve. Here it is the newly selected In. A neighbor may force the Out earlier.\r
- **Line 49** exports a function returning \`void\`: no useful returned value. Its result is a change to \`c\`, not a new clip object.\r
- **Line 50** calls the shared preparation with \`markIn\`. **Destructuring**, the braces in \`const {sp, r}\`, takes those two properties from the returned object into local names.\r
- **Line 51** performs three operations from inside outward. Divide source span by speed to get timeline duration; keep at least 0.05 before rounding; round to a whole frame; then cap by available room. Finally assign the number into \`c.duration\`.\r
- **Line 52** assigns the new source In to \`c.offset\`.\r
- **Line 53** closes the function.\r
\r
The 0.1 minimum used by the marking rule and the 0.05 floor before frame rounding are different steps in this source. Do not silently replace one with the other in your explanation. The final room cap can produce less than those floors when room is smaller; because the cap follows rounding, a frame-aligned result also relies on frame-aligned room from the caller.\r
\r
This function does not change a clip's timeline start. Changing its source offset chooses different footage at the same placement.\r
\r
## Lines 72–84 — change a clip's Out\r
\r
\`\`\`ts\r
/** Set a placed clip's OUT at source time \`t\`. The OUT is what was set, so when the in point let go (an Out behind the\r
 *  In) the room caps the length from the out back; otherwise the in stays and the room caps the length. */\r
export function clipMarkOut(c: TrimmedClip, t: number, o: ClipTrimRoom): void {\r
  const m = marked(markOut, c, t, o);\r
  land(c, m.r.in !== c.offset ? Math.max(m.r.in, m.r.out - m.room * m.sp) : m.r.in, m, o);\r
}\r
/** SLIP a placed clip to in point \`at\` (source seconds): the same length, another stretch of the source — clamped so\r
 *  the out point stays inside it. A linked partner slips with it. The Trim dialog and the clip panel slip through here. */\r
export function clipSlip(c: TrimmedClip, at: number, o: Pick<ClipTrimRoom, 'dur' | 'linked'>): void {\r
  c.offset = clamp(at, 0, Math.max(0, o.dur - c.duration * (c.speed ?? 1)));\r
  follow(c, o.linked);\r
}\r
\r
\`\`\`\r
\r
- **Lines 54–55** explain two cases: the In released to the source's beginning, or the original In stayed in place.\r
- **Line 56** declares the mutating Out operation, also returning \`void\`.\r
- **Line 57** uses the shared preparation with \`markOut\` this time.\r
- **Line 58** uses a **conditional expression**, \`condition ? yesValue : noValue\`. \`!==\` tests strict inequality. If the rule changed the In, the code moves the In forward as needed to fit the available room while aiming to preserve the chosen Out. \`o.room * sp\` expresses that room in source seconds. Otherwise the rule's In stays.\r
- **Line 59** writes the computed In into the clip.\r
- **Line 60** computes timeline duration from this final In to Out, applies the same floor and frame rounding, then caps it by room.\r
- **Line 61** closes the function; **line 62** is blank.\r
\r
When the original In stays, the room cap can shorten the result before the requested Out. Frame rounding can also adjust the represented endpoint slightly. “Set Out” is an editing intention under constraints, not a promise to ignore neighboring clips or the frame grid.\r
\r
## Lines 85–87 — the local numeric clamp\r
\r
\`\`\`ts\r
function clamp(v: number, lo: number, hi: number): number {\r
  return Math.min(hi, Math.max(lo, v));\r
}\r
\`\`\`\r
\r
- **Line 63** declares a private numeric helper. Function declarations can be called earlier in the file; JavaScript establishes their bindings before running this module's ordinary statements.\r
- **Line 64** first takes the larger of \`lo\` and \`v\`, then the smaller of that result and \`hi\`. For valid ordered bounds, the result lies between them.\r
- **Line 65** closes the helper and finishes the file.\r
\r
You may recognize this formula from [easing.ts](files/foundations/03-easing.md). This file currently has its own local implementation; recognizing repeated logic is different from pretending the import already exists. This lesson describes the actual source without refactoring it.\r
\r
## Try it — calculate first, apply second\r
\r
Open the developer console on the local course page. This exercise imports only the trimming math and changes only a fresh practice object. It does not import the project store or touch your saved library. Reloading this course tab clears the practice values.\r
\r
\`\`\`js\r
const trimLesson = await import('/src/lib/inOut.ts');\r
const oldMarks = { in: 2, out: 5 };\r
console.log(trimLesson.markIn(oldMarks, 7, 12, 0.1));\r
console.log(trimLesson.markOut(oldMarks, 1, 12, 0.1));\r
console.log(JSON.stringify(oldMarks));\r
\`\`\`\r
\r
**Expected:** \`{in: 7, out: 12}\`, \`{in: 0, out: 1}\`, then \`{"in":2,"out":5}\`. The original did not change. \`JSON.stringify\` produces a text snapshot so the console cannot show a later object value when you expand it.\r
\r
Now use the mutating wrapper on your own object:\r
\r
\`\`\`js\r
const practiceClip = { offset: 2, duration: 3, speed: 2 };\r
const availableRoom = { dur: 12, fps: 30, room: 4 };\r
const returned = trimLesson.clipMarkIn(practiceClip, 4, availableRoom);\r
console.log(returned);\r
console.log(JSON.stringify(practiceClip));\r
trimLesson.clipMarkOut(practiceClip, 1, availableRoom);\r
console.log(JSON.stringify(practiceClip));\r
\`\`\`\r
\r
**Expected:** \`undefined\`, then \`{"offset":4,"duration":2,"speed":2}\`, then \`{"offset":0,"duration":0.5,"speed":2}\`.\r
\r
Trace it: the initial source Out is \`2 + 3 * 2 = 8\`. Moving In to 4 leaves four source seconds, or two timeline seconds. Setting Out to 1 then releases In to zero; one source second at double speed lasts half a timeline second.\r
\r
Test the room constraint separately:\r
\r
\`\`\`js\r
const tightClip = { offset: 2, duration: 3, speed: 2 };\r
trimLesson.clipMarkIn(tightClip, 4, { dur: 12, fps: 30, room: 1 });\r
console.log(JSON.stringify(tightClip));\r
\`\`\`\r
\r
**Expected:** \`{"offset":4,"duration":1,"speed":2}\`. The requested In remains 4; one timeline second at double speed now ends at source second 6, not 8.\r
\r
**If it did not work:** source imports need the local development server. Paste the JavaScript exercises, not TypeScript declarations containing \`interface\`. If a name was already declared, reload only the course tab and repeat. Do not substitute a real project clip for these practice objects.\r
\r
## Check yourself\r
\r
1. Does \`markIn\` modify the \`cur\` object?\r
2. Why does \`marked\` multiply timeline duration by speed?\r
3. Does \`speed?: number\` itself create a default value?\r
4. Why can \`marked\` accept either marking function?\r
5. Why is \`clipMarkIn\` not a pure function even though it uses pure calculations?\r
6. Which point does \`clipMarkIn\` preserve when available room is too short?\r
\r
**Answers:** no; to obtain source seconds; no, the runtime fallback is \`c.speed ?? 1\`; their function signatures match; it writes into its input object; the new In, while shortening the duration.\r
\r
## What you learned\r
\r
You can distinguish a returned range from a mutated clip, convert between source and timeline seconds, trace frame rounding and neighbor limits, and read a function passed into another function. Most importantly, you can point to the exact assignments where a calculation becomes an edit.\r
`,Ee=`# retime.ts — changing speed without choosing different footage\r
\r
Source: \`src/lib/retime.ts\`\r
\r
This lesson covers all 50 source lines. **Retiming** changes how quickly footage plays. **Trimming** changes which part plays. If you stretch four seconds of footage to occupy eight seconds on the timeline, you have retimed it to half speed; you have not selected eight seconds of footage.\r
\r
Read [the source/timeline clock explanation](files/foundations/05-in-out.md) first. This file uses the same unit relationship:\r
\r
\`\`\`text\r
source span = timeline duration × playback speed\r
\`\`\`\r
\r
Here **span** means the number of source seconds consumed, not the position of the source's beginning.\r
\r
## Lines 1–13 — the intended editing behavior\r
\r
\`\`\`ts\r
/**\r
 * THE RETIME RULE — stretching or compressing a clip's TIME while it keeps playing the same stretch of its source.\r
 *\r
 * A clip plays \`duration * speed\` seconds of its media (its SPAN). A retime keeps that span and changes how long it\r
 * takes: drag an edge longer and the footage slows (speed falls), shorter and it quickens (speed rises) — slow-mo /\r
 * fast-forward, never a trim. The Retime tool (R) drags an edge (\`retimeEdge\`), the clip panel's Speed slider sets\r
 * the speed and the length follows (\`retimeToSpeed\`): one rule, two handles. The in-point (\`offset\`) never moves.\r
 *\r
 * \`SPEED_MIN\` … \`SPEED_MAX\` is THE speed range (a take's \`state.setTakeSpeed\` clamps to it too). The track room\r
 * (\`tracks.trackRoom\`) caps how far an edge can grow — the clip can't run into its neighbour — and a clip is never\r
 * shorter than \`MIN_DUR\`, the same floor the trim uses. The right edge anchors the start; the left edge anchors the\r
 * end. Pure: hand it the clip's timing and the room, write back what it returns.\r
 */\r
\`\`\`\r
\r
- **Line 1** opens a documentation comment.\r
- **Line 2** states the main goal: change the time taken without choosing a different source range.\r
- **Lines 3 and 8** separate paragraphs.\r
- **Line 4** gives the formula for source span.\r
- **Lines 5–7** connect the two editor controls to two functions. Both call one private fitting calculation later. \`offset\` is the source's starting point; it is not part of the timing object returned here.\r
- **Line 9** identifies shared speed limits and another consumer.\r
- **Line 10** introduces **track room**, the time available before reaching neighboring clips.\r
- **Line 11** names a minimum length and the edge anchors: moving the right edge preserves the left/start; moving the left edge preserves the right/end. Its mention of “the trim” is contextual, not a universal claim that every source-mark helper uses this same minimum. The inOut wrappers have their own explicitly visible floors.\r
- **Line 12** states the calling pattern: calculate a new timing object, then let the caller apply it.\r
- **Line 13** closes the comment.\r
\r
Comments describe the intended normal operation. Below, we will also inspect how the implementation resolves impossible combinations of minimum duration, limited room, and speed limits. The source is more precise than saying all constraints are always satisfiable.\r
\r
## Lines 14–20 — limits and the two input shapes\r
\r
\`\`\`ts\r
export const SPEED_MIN = 0.1;\r
export const SPEED_MAX = 8;\r
const MIN_DUR = 0.2;\r
\r
export interface Timing { start: number; duration: number; speed: number }\r
export interface Room { prevEnd: number; nextStart: number }\r
\r
\`\`\`\r
\r
- **Line 14** exports the lowest allowed speed: 0.1×, one tenth of normal speed.\r
- **Line 15** exports the highest speed: 8× normal.\r
- **Line 16** declares a private minimum timeline duration of 0.2 seconds. There is no \`export\`, so another module cannot import this name.\r
- **Lines 17 and 20** are spacing.\r
- **Line 18** exports a TypeScript interface with three required numbers. \`start\` is the timeline start, \`duration\` is timeline seconds, and \`speed\` is source seconds per timeline second.\r
- **Line 19** exports the neighboring limits. \`prevEnd\` is where the preceding clip ends; \`nextStart\` is where the next one begins, on the same timeline clock as \`start\`.\r
\r
These declarations do not create a clip or inspect a track. The caller supplies the values. A \`number\` type alone does not guarantee a positive finite duration or a sensible ordering of neighbors.\r
\r
## Lines 21–26 — moving an edge proposes a duration\r
\r
\`\`\`ts\r
/** Drag one edge to \`t\` under the Retime tool. \`t\` is already on the frame grid (the shared trim quantizes it). */\r
export function retimeEdge(orig: Timing, edge: 'left' | 'right', t: number, room: Room): Timing {\r
  const end = orig.start + orig.duration;\r
  return fit(orig, edge, edge === 'right' ? t - orig.start : end - t, room);\r
}\r
\r
\`\`\`\r
\r
- **Line 21** says the caller supplies a frame-aligned target time. This function does not itself call a frame-rounding helper.\r
- **Line 22** declares the original timing, chosen edge, target timeline time, and neighbor room. \`'left' | 'right'\` is a **union** of two allowed string values. The return type is another \`Timing\` object.\r
- **Line 23** calculates the original end from start plus duration.\r
- **Line 24** calls \`fit\`. The conditional expression asks which edge moved. Moving the right edge gives wanted duration \`t - orig.start\`; moving the left gives \`end - t\` because the old end stays anchored.\r
- **Line 25** closes the function; **line 26** is blank.\r
\r
For a clip starting at 10 with duration 4, the old end is 14. Move the right edge to 18 and you request duration 8. Move the left edge to 6 and you also request duration 8, but from a different start. The next helper will decide whether the request fits.\r
\r
## Lines 27–32 — a speed request also proposes a duration\r
\r
\`\`\`ts\r
/** Set the speed outright (the Speed slider): the start stays, the length follows, as far as the room allows. */\r
export function retimeToSpeed(orig: Timing, speed: number, room: Room): Timing {\r
  const span = orig.duration * orig.speed;\r
  return fit(orig, 'right', span / clamp(speed, SPEED_MIN, SPEED_MAX), room);\r
}\r
\r
\`\`\`\r
\r
- **Line 27** explains why a speed edit is treated like moving the right edge: the start stays fixed.\r
- **Line 28** accepts the original timing, requested speed, and room.\r
- **Line 29** calculates source span.\r
- **Line 30** first clamps the requested speed into the allowed range, then divides source span by that speed to propose a timeline duration. It sends the proposal through the same \`fit\` owner as the edge tool.\r
- **Line 31** closes the function; **line 32** separates the next declaration.\r
\r
A requested speed is not necessarily the returned speed. If half speed would reach the next clip, \`fit\` shortens the duration and recomputes a faster feasible speed. The UI's request is constrained by the timeline.\r
\r
## Lines 33–35 — a readable speed label\r
\r
\`\`\`ts\r
/** The speed as a clip badge or a slider reads it: \`1.5×\`, \`0.25×\`. */\r
export const fmtSpeed = (v: number) => \`\${+v.toFixed(2)}×\`;\r
\r
\`\`\`\r
\r
- **Line 33** gives examples of the displayed text.\r
- **Line 34** exports an arrow function with an implicit return. \`v.toFixed(2)\` produces text with two decimal places; unary \`+\` turns that text back into a number, removing unnecessary trailing zeros. The template literal puts the value beside the multiplication sign \`×\`.\r
- **Line 35** is blank.\r
\r
\`fmtSpeed(1.5)\` yields \`1.5×\`, not \`1.50×\`. This is presentation rounding; it does not write a rounded speed into a clip, and it does not enforce the speed limits.\r
\r
## Lines 36–47 — one calculation fits both controls\r
\r
\`\`\`ts\r
function fit(orig: Timing, edge: 'left' | 'right', wantDur: number, room: Room): Timing {\r
  const span = orig.duration * orig.speed;          // source seconds played — what a retime keeps\r
  const end = orig.start + orig.duration;\r
  const lo = Math.max(MIN_DUR, span / SPEED_MAX);\r
  const roomMax = edge === 'right' ? room.nextStart - orig.start : end - room.prevEnd;\r
  const hi = Math.max(lo, Math.min(span / SPEED_MIN, roomMax));\r
  const duration = clamp(wantDur, lo, hi);\r
  // the span over the length it now takes — inside the range unless a clip too short for MIN_DUR forced it out\r
  const speed = clamp(span / duration, SPEED_MIN, SPEED_MAX);\r
  return { start: edge === 'right' ? orig.start : end - duration, duration, speed };\r
}\r
\r
\`\`\`\r
\r
- **Line 36** declares the private shared function. \`wantDur\` is a proposal, not yet a promise.\r
- **Line 37** computes the original source span. The trailing comment documents the quantity retiming aims to preserve.\r
- **Line 38** computes the original timeline end for left-edge anchoring.\r
- **Line 39** calculates the lower duration bound. It must be at least 0.2 seconds, and long enough that playing the source span does not require more than 8× speed. \`Math.max\` takes the stricter of these two minimums.\r
- **Line 40** calculates available duration according to the anchored edge. A right-edge edit can run from the fixed start to the next clip. A left-edge edit can extend backward from the fixed end to the previous clip's end.\r
- **Line 41** calculates the upper duration bound. \`span / SPEED_MIN\` is the longest duration at the slowest allowed speed. The inner \`Math.min\` also respects neighbor room. The outer \`Math.max(lo, ...)\` ensures the upper bound is not below the lower bound.\r
- **Line 42** clamps the requested duration between those bounds.\r
- **Line 43** calls attention to a short-input exception.\r
- **Line 44** divides original source span by chosen timeline duration to recover speed, then clamps that speed too.\r
- **Line 45** returns a fresh object. A right-edge edit keeps the old start; a left-edge edit sets start to the old end minus the new duration. \`duration\` and \`speed\` use object shorthand for properties with the same-named values.\r
- **Line 46** closes \`fit\`; **line 47** is blank.\r
\r
### Trace a normal request\r
\r
Take \`{start: 10, duration: 4, speed: 1}\` with room \`{prevEnd: 0, nextStart: 30}\`. Ask for a right edge at 18.\r
\r
\`\`\`text\r
span = 4 × 1 = 4 source seconds\r
end = 10 + 4 = 14\r
lo = max(0.2, 4 / 8) = 0.5\r
roomMax = 30 - 10 = 20\r
hi = max(0.5, min(4 / 0.1, 20)) = 20\r
duration = clamp(8, 0.5, 20) = 8\r
speed = clamp(4 / 8, 0.1, 8) = 0.5\r
result = {start: 10, duration: 8, speed: 0.5}\r
\`\`\`\r
\r
The output still consumes \`8 * 0.5 = 4\` source seconds. There is no assignment into \`orig\`.\r
\r
### Read the awkward cases honestly\r
\r
If available room is smaller than \`lo\`, line 41 chooses \`lo\` anyway. This function prioritizes a valid duration-bound interval rather than solving an impossible arrangement by making a clip vanish. The broad opening claim about never hitting neighbors therefore relies on callers supplying a feasible original arrangement.\r
\r
If the original source span is too short to satisfy both the 0.2-second floor and the 0.1× minimum speed, the final clamp can change the consumed source span. For example, a duration of 0.1 at speed 0.1 consumes 0.01 source seconds. Raising duration to 0.2 while keeping speed at least 0.1 consumes at least 0.02 source seconds. Those constraints cannot preserve the old 0.01 span simultaneously.\r
\r
Also, no line in this file quantizes the returned duration to a frame grid. Even though an edge target arrives on the grid, a calculated speed bound or a speed-slider request can produce a fractional-frame duration. Follow the caller before claiming a later frame-rounding step exists.\r
\r
## Lines 48–50 — the private clamp\r
\r
\`\`\`ts\r
function clamp(v: number, lo: number, hi: number): number {\r
  return Math.min(hi, Math.max(lo, v));\r
}\r
\`\`\`\r
\r
- **Line 48** declares the local numeric helper.\r
- **Line 49** holds \`v\` between ordered lower and upper bounds by applying maximum then minimum.\r
- **Line 50** closes the helper and completes the file.\r
\r
This formula also appears in the [inOut walkthrough](files/foundations/05-in-out.md) and [easing walkthrough](files/foundations/03-easing.md). The current source repeats that small helper; the retiming behavior itself is shared through \`fit\`. Describing that distinction avoids confusing a repeated primitive with two separately implemented retime algorithms.\r
\r
## Try it — stretch, speed up, and meet a neighbor\r
\r
Open the console on the local course page. These functions only read fresh practice objects and return new values. They do not import project storage or edit your timeline.\r
\r
\`\`\`js\r
const retimeLesson = await import('/src/lib/retime.ts');\r
const retimeOriginal = { start: 10, duration: 4, speed: 1 };\r
const retimeRoom = { prevEnd: 0, nextStart: 30 };\r
console.log(retimeLesson.retimeEdge(retimeOriginal, 'right', 18, retimeRoom));\r
console.log(retimeLesson.retimeEdge(retimeOriginal, 'left', 6, retimeRoom));\r
console.log(retimeLesson.retimeToSpeed(retimeOriginal, 2, retimeRoom));\r
console.log(JSON.stringify(retimeOriginal));\r
\`\`\`\r
\r
**Expected:** \`{start: 10, duration: 8, speed: 0.5}\`, \`{start: 6, duration: 8, speed: 0.5}\`, \`{start: 10, duration: 2, speed: 2}\`, and the unchanged original text \`{"start":10,"duration":4,"speed":1}\`.\r
\r
Now put a neighbor at second 14, leaving only four seconds of room:\r
\r
\`\`\`js\r
console.log(retimeLesson.retimeToSpeed(retimeOriginal, 0.5, { prevEnd: 0, nextStart: 14 }));\r
console.log(retimeLesson.fmtSpeed(1.5));\r
console.log(retimeLesson.fmtSpeed(0.256));\r
\`\`\`\r
\r
**Expected:** \`{start: 10, duration: 4, speed: 1}\`, \`1.5×\`, and \`0.26×\`. Half speed was requested but would need eight seconds; the available four seconds keep the result at normal speed.\r
\r
Test the short-span exception with an isolated input:\r
\r
\`\`\`js\r
const retimeTiny = { start: 0, duration: 0.1, speed: 0.1 };\r
const retimeTinyResult = retimeLesson.retimeToSpeed(retimeTiny, 0.1, { prevEnd: 0, nextStart: 10 });\r
console.log(retimeTinyResult);\r
console.log(retimeTiny.duration * retimeTiny.speed);\r
console.log(retimeTinyResult.duration * retimeTinyResult.speed);\r
\`\`\`\r
\r
**Expected:** \`{start: 0, duration: 0.2, speed: 0.1}\`, approximately \`0.01\`, and approximately \`0.02\`. JavaScript may display extra decimal digits. This exercises a boundary in the helper; it does not claim the editor normally creates such a clip.\r
\r
**If it did not work:** use the local development course page, paste JavaScript rather than interface declarations, and reload only that tab if a practice name is already declared. Leave actual project objects out of this experiment.\r
\r
## Check yourself\r
\r
1. Does retiming normally change the selected source span or the time taken to play it?\r
2. Which edge stays anchored when the speed slider is used?\r
3. Why do both exported editing helpers call \`fit\`?\r
4. Does \`fmtSpeed\` change the stored speed?\r
5. Can a speed request be refused by the available room?\r
6. Does this file itself round returned timings to frames?\r
\r
**Answers:** the time taken; the start/left edge; to share the same constraint calculation; no; yes, the returned speed may differ; no.\r
\r
## What you learned\r
\r
You can derive a duration from speed or an edge position, fit it against speed and neighbor bounds, preserve the correct anchor, and distinguish ordinary span preservation from impossible short-input constraints. You have also seen why a pure calculation can still have preconditions and limits.\r
`,Re=`# subtitles.ts — words on a track of clips\r
\r
Source: \`src/lib/types/subtitles.ts\`\r
\r
This walkthrough covers the entire file, in order. The numbered ranges refer to the source file, not this lesson. Every source line is quoted; blank lines just separate ideas. If another session changes the source, use the names as landmarks and recheck the numbers.\r
\r
A **type** describes what a value is allowed to look like. This file describes subtitle data. It does not transcribe audio, draw a bubble, or make subtitles appear. Those jobs belong to other files.\r
\r
You will learn \`interface\`, \`export\`, optional properties, arrays, and a union: a choice between several allowed types or values. Most importantly, you will learn how a subtitle is now an ordinary block on the timeline, and what became of the older design that pinned subtitles to an audio clip.\r
\r
## Lines 1–11 — a subtitle is an action\r
\r
\`\`\`ts\r
// Types: SUBTITLES — subtitle tracks (Cursor / Bottom) and the legacy transcription tracks they replaced.\r
\r
\r
// ======================================================================\r
// SUBTITLES — a TRACK of subtitle CLIPS on the Actions timeline (docs/dev/subtitles.md).\r
//\r
// A subtitle clip is an ACTION (\`SubtitleAction\`, kind 'subtitle'): a block of text with a start and a length, moved,\r
// trimmed, cut, copied and grouped like every other block. Its \`trackId\` names the \`SubtitleTrack\` it sits on, and the\r
// TRACK says where its clips show (\`place\`) and how they look — every clip on a track shares it.\r
// ======================================================================\r
\r
\`\`\`\r
\r
- **Line 1** names the subject: subtitle tracks, which show at the **Cursor** or the **Bottom**, and the legacy tracks they replaced. \`//\` begins a comment; JavaScript does not execute it.\r
- **Lines 2–3** are blank. They do not affect the program.\r
- **Lines 4–5** make a visual heading and say what the section is about: a *track* of subtitle *clips* on the Actions timeline. The equals signs are not an equation because they are inside comments.\r
- **Line 6** is a blank comment line.\r
- **Lines 7–8** say that a subtitle clip is an **action**: a block of text with a start and a length, of kind \`subtitle\`. It is moved, trimmed, cut, copied and grouped like every other block, so there is no special subtitle editing to learn. Its \`trackId\` names the track it sits on.\r
- **Line 9** says the *track* decides where its clips show (\`place\`) and how they look. Every clip on one track shares that look.\r
- **Line 10** closes the visual divider, not a JavaScript block.\r
- **Line 11** is blank.\r
\r
The clip itself, \`SubtitleAction\`, is not declared here. It lives in \`moreActions.ts\`, because every action type lives there or in its siblings. This file holds the pieces a clip points to.\r
\r
## Lines 12–18 — one word\r
\r
\`\`\`ts\r
export interface SubtitleWord {\r
  text: string;\r
  /** Seconds. In a legacy transcription track: SOURCE (media) time. In a subtitle clip: from the clip's start. */\r
  start: number;\r
  end: number;\r
}\r
\r
\`\`\`\r
\r
- **Line 12** declares a named shape. \`export\` makes it available to other modules. \`interface SubtitleWord\` means “an object matching this description.” \`{\` opens its property list.\r
- **Line 13** requires a property named \`text\`. \`string\` means text, such as \`"hello"\`. The colon separates a property's name from its type; the semicolon ends the declaration.\r
- **Line 14** documents the unit of the following numbers, and the one thing that changed. \`/** ... */\` is a documentation comment that editors can show when you hover. In a legacy transcription track a word's time is **source time**: seconds inside the original audio file. In a subtitle clip it counts from the clip's own start, so moving the clip moves the words with it.\r
- **Line 15** requires the word's starting second.\r
- **Line 16** requires its ending second.\r
- **Line 17** closes the shape. It does not create a word.\r
- **Line 18** is blank.\r
\r
Here is an example value, not an extra piece of the source file:\r
\r
\`\`\`ts\r
const word: SubtitleWord = { text: 'hello', start: 0.5, end: 0.9 };\r
\`\`\`\r
\r
\`number\` allows decimal values. The type does **not** check that \`end\` is after \`start\`. Types catch the wrong kind of value; additional rules must be enforced by the code that creates or validates the data.\r
\r
## Lines 19–27 — where a track shows\r
\r
\`\`\`ts\r
/**\r
 * Where a subtitle track's clips show.\r
 *   'cursor' — a chat bubble PINNED TO THE CURSOR, tail pointing at the pointer. Lives inside the camera transform,\r
 *              so it scales with the scene when the camera pushes in, and hides with the cursor.\r
 *   'bottom' — the same bubble, no tail, held at the bottom of the FRAME. Drawn in screen space (outside the camera\r
 *              transform) so it stays put while the camera moves, like a burned-in caption.\r
 */\r
export type SubtitlePlace = 'cursor' | 'bottom';\r
\r
\`\`\`\r
\r
- **Lines 19–20** open the documentation comment and say what it describes: where a track's clips show.\r
- **Lines 21–22** describe \`'cursor'\`: a chat bubble pinned to the cursor, its tail pointing at the pointer. It lives inside the **camera transform** (the position-and-scale operation applied to the whole scene), so it scales with the scene when the camera pushes in.\r
- **Line 22** adds that it hides with the cursor.\r
- **Lines 23–24** describe \`'bottom'\`: the same bubble with no tail, held at the bottom of the frame. It is drawn in screen space, outside the camera transform, so it stays put while the camera moves, like a caption burned into the video.\r
- **Line 25** closes the comment.\r
- **Line 26** declares a **type alias**, a name for a type expression. The \`|\` symbol means “or.” Only these two exact strings are valid \`SubtitlePlace\` values. \`"top"\` might be understandable English, but it is not in this type.\r
- **Line 27** is blank.\r
\r
Notice the difference between \`type\` and \`interface\`: this alias names a choice of strings; the interfaces describe objects with named properties.\r
\r
## Lines 28–47 — a track\r
\r
\`\`\`ts\r
/** One subtitle track: a band at the top of the Actions timeline. Order in \`project.subtitleTracks\` is the band order,\r
 *  and where two tracks of the same place both have a clip at one moment, the earlier track wins. */\r
export interface SubtitleTrack {\r
  id: string;\r
  name: string;\r
  place: SubtitlePlace;\r
  /** Bubble fill. Unset = the design's accent blue. */\r
  bubbleColor?: string;\r
  /** Text colour. Unset = white. */\r
  textColor?: string;\r
  /** Track off: its clips stay, nothing of it renders. */\r
  hidden?: boolean;\r
  /** HOW its clips look (2026-11-26, on request): 'bubble' (unset) = the bubble at the cursor / the caption box at the\r
   *  bottom; 'text' = the TEXT WINDOW look — the words alone, no bubble, outline or shadow, in \`textLook\`'s font, size and\r
   *  alignment and \`textColor\`. */\r
  look?: 'bubble' | 'text';\r
  /** The 'text' look's type. */\r
  textLook?: SubtitleTextLook;\r
}\r
\r
\`\`\`\r
\r
- **Lines 28–29** explain that a track is a band at the top of the Actions timeline. The order of \`project.subtitleTracks\` is the band order. If two tracks with the same place both have a clip at one moment, the earlier track wins.\r
- **Line 30** begins the shape for a track.\r
- **Line 31** requires the track's own identifier. A clip's \`trackId\` holds this value.\r
- **Line 32** requires a name to show on the band.\r
- **Line 33** requires a \`place\`, using the union above.\r
- **Lines 34–35** make the bubble fill optional. \`?\` means the property may be absent. It does not mean “random.” If present, its value is text, such as a colour. Absent means the design's accent blue.\r
- **Lines 36–37** do the same for text colour. Absent means white.\r
- **Lines 38–39** make \`hidden\` optional. A hidden track turns off rendering but keeps its clips; the words are not deleted.\r
- **Lines 40–43** make \`look\` optional: how the clips look. Absent (or \`'bubble'\`) is the bubble at the cursor and the caption box at the bottom; \`'text'\` is the **text window** look: the words alone, no bubble, outline or shadow.\r
- **Lines 44–45** make \`textLook\` optional: the font, size and alignment the \`'text'\` look uses. Its type is declared just below.\r
- **Line 46** closes the shape.\r
- **Line 47** is blank.\r
\r
Notice what is missing: no words, no times, no link to any audio. Those belong to the clips. The track is only a place and a look.\r
\r
## Lines 48–52 — the text look's type\r
\r
\`\`\`ts\r
import type { TextLayer } from './media';\r
/** The 'text' look's type — a text layer's keys: \`font\` (CSS family; unset = the desktop title font), \`size\` (desktop px;\r
 *  unset = the caption's own size), \`align\` (the lines in the caption's box; unset = centre). */\r
export type SubtitleTextLook = Pick<TextLayer, 'font' | 'size' | 'align'>;\r
\r
\`\`\`\r
\r
- **Line 48** brings in the \`TextLayer\` type from \`media.ts\`. \`import type\` loads only the type, nothing that runs. An import may sit anywhere at the top level of a module; this one sits beside the one type that uses it.\r
- **Lines 49–50** document the look's three settings and what each means when absent.\r
- **Line 51** builds the type out of an existing one. \`Pick<TextLayer, 'font' | 'size' | 'align'>\` means “an object with just these three properties of a text layer, typed exactly as there.” Nothing is typed twice, so a text layer and a subtitle's text look cannot disagree about what a font or an alignment is.\r
- **Line 52** is blank.\r
\r
## Lines 53–59 — the legacy section\r
\r
\`\`\`ts\r
// ---------- LEGACY: the transcription track pinned to an audio clip (before subtitle clips) ----------\r
// \`project.subtitles\` held these; \`state.ensureSubtitles\` turns each into a subtitle track of clips on load and empties\r
// the list. Kept only so an old save can be read.\r
\r
/** LEGACY: a stretch of timeline time where a transcription track's bubble was suppressed. */\r
export interface SubtitleHideRegion { id: string; start: number; end: number }\r
\r
\`\`\`\r
\r
- **Line 53** begins a divider for **legacy** types, meaning types kept to read data made by an older version.\r
- **Lines 54–55** say what they were: \`project.subtitles\` used to hold transcription tracks pinned to an audio clip. When a project loads, \`state.ensureSubtitles\` turns each into a subtitle track of clips and empties the old list. This is a **migration**, code that adapts older saved data to a newer shape.\r
- **Line 56** is blank.\r
- **Line 57** documents the first legacy shape: a stretch of timeline time where a transcription track's bubble was hidden.\r
- **Line 58** puts an entire interface on one line. \`id\` identifies the interval; \`start\` and \`end\` locate it in timeline seconds. The braces and semicolons have the same jobs as in the longer word interface.\r
- **Line 59** is blank.\r
\r
Today hiding is done with a \`subtitleHide\` action you can drag. This older interval remains only so an old save can be read.\r
\r
## Lines 60–62 — the old display mode\r
\r
\`\`\`ts\r
/** LEGACY display mode: 'bubble' = cursor, 'normal' = bottom, 'none' = off. */\r
export type SubtitleMode = 'bubble' | 'normal' | 'none';\r
\r
\`\`\`\r
\r
- **Line 60** labels the next type as legacy and gives the translation: \`'bubble'\` became place \`'cursor'\`, \`'normal'\` became \`'bottom'\`, and \`'none'\` meant off.\r
- **Line 61** declares a union of three exact strings. Only \`'bubble'\`, \`'normal'\` and \`'none'\` are valid \`SubtitleMode\` values.\r
- **Line 62** is blank.\r
\r
## Lines 63–75 — the old pinned track\r
\r
\`\`\`ts\r
/** LEGACY: the words transcribed from one audio clip, in SOURCE time. */\r
export interface LegacySubtitleTrack {\r
  id: string;\r
  clipId: string;\r
  mediaId: string;\r
  words: SubtitleWord[];\r
  maxChars: number;\r
  bubbleColor?: string;\r
  textColor?: string;\r
  hidden: SubtitleHideRegion[];\r
  mode?: SubtitleMode;\r
  enabled?: boolean;\r
}\r
\`\`\`\r
\r
- **Line 63** says what this was: the words transcribed from one audio clip, in **source** time.\r
- **Line 64** begins the shape. Its name starts with \`Legacy\` so nobody mistakes it for the current \`SubtitleTrack\`.\r
- **Line 65** is the track's identifier.\r
- **Line 66** stores the ID of the audio clip the words were pinned to. It is an ID, not a copy of the clip.\r
- **Line 67** stores the ID of the media asset the words came from. A clip is a placement on the timeline; a media asset is the underlying file. Several clips can use one asset.\r
- **Line 68** requires an array of words. \`SubtitleWord[]\` means “zero or more values of the shape defined above.” \`[]\` is allowed; a single string is not.\r
- **Line 69** is how many characters showed in the bubble at once.\r
- **Lines 70–71** are the optional colours, which carried over to the new track.\r
- **Line 72** is the array of hidden intervals from the legacy section.\r
- **Line 73** is the display mode, optional because older saves were made before modes existed.\r
- **Line 74** is an even older on/off switch, optional for the same reason.\r
- **Line 75** closes the shape and ends the file.\r
\r
This is a small example of **data modeling**: deciding which facts belong together and how they refer to other facts. The old design tied the words to an audio clip; the new one gives the words to a clip of their own.\r
\r
## Try it — see what a track holds and what a clip holds\r
\r
Open the browser developer console on this course page. These examples create local practice objects only; they do not import or change your project. Reloading the page clears them.\r
\r
\`\`\`js\r
const practiceTrack = { id: 'sub-1', name: 'Captions', place: 'bottom' };\r
const practiceClip = {\r
  id: 'a-1', kind: 'subtitle', trackId: 'sub-1', start: 4, duration: 3,\r
  text: 'hello there',\r
  words: [{ text: 'hello', start: 0, end: 0.5 }, { text: 'there', start: 0.5, end: 1 }]\r
};\r
console.log(practiceClip.trackId === practiceTrack.id);\r
console.log(practiceTrack.bubbleColor);\r
console.log(practiceClip.start + practiceClip.words[1].start);\r
\`\`\`\r
\r
**What you should see:** \`true\`, \`undefined\`, and \`4.5\`. The clip finds its track by ID. The absent optional colour is \`undefined\`. The last line adds the clip's start to a word's time, because word times count from the clip's start.\r
\r
Change only \`start: 4\` to \`start: 10\`. The last line becomes \`10.5\`; the word's own \`start\` has not changed.\r
\r
**If it didn't work:** the console runs JavaScript, so paste the \`js\` exercise, not an \`interface\` declaration. If it says the name was already declared, reload this course tab before repeating it. Do not reload an editor tab in the middle of unsaved work.\r
\r
## Check yourself\r
\r
1. Does \`interface SubtitleWord\` create a word in memory?\r
2. Where does a subtitle's text live: on the track or on the clip?\r
3. What does a track's \`place\` decide?\r
4. In a subtitle clip, what do the words' times count from?\r
5. Why does \`LegacySubtitleTrack\` still exist?\r
\r
**Answers:** no; on the clip, the track holds only the place and the look; where its clips show, at the cursor or at the bottom of the frame; from the clip's own start; so an old save can be read and migrated on load.\r
\r
## What you learned\r
\r
You have now read every declaration in this file, including the legacy types rather than skipping them. You can distinguish a type from a value, a required field from an optional field, a track from a clip, and the old audio-pinned design from the current one.\r
`,Oe="# recordings.ts — remember where a take came from\r\n\r\nSource: `src/lib/types/recordings.ts`\r\n\r\nThis is a complete, source-order walkthrough. The line ranges cover the whole file; blank lines are separators. The code fences under those ranges are the actual source. Later practice examples are labeled separately.\r\n\r\nA **recording** needs more than a video. ScreenPlay also keeps mouse events, timing, and facts about how the media was produced. This file describes those facts using types. It does not start recording your screen or run a speech model.\r\n\r\nYou will learn type-only imports, string unions, tuples, references to other types, and optional data kept for later editing.\r\n\r\n## Lines 1–9 — imports and units\r\n\r\n```ts\r\n// Types: RECORDINGS (.sor, plans/recorders.md §1) and the sources an asset is made from (scene, recording, speech).\r\nimport type { StageRecManifest } from '../validation/recording';\r\nimport type { SubtitleWord } from './subtitles';\r\n\r\n// ---------- RECORDINGS (.sor, plans/recorders.md §1) ----------\r\n// A `.sor` is a STORED zip of manifest.json + events.json + video.mp4 (no cursor in the pixels),\r\n// written by the window recorder or the browser extension. These are the shapes of its two JSON files.\r\n// Times are VIDEO seconds (t = 0 is the first frame) and positions are FRACTIONS of the recorded frame.\r\n\r\n```\r\n\r\n- **Line 1** is the file label. `.sor` is the recording package extension; it is not a TypeScript keyword.\r\n- **Line 2** imports a type from the recording validator. `../` goes up one folder, from `types` to `lib`. The **manifest** is the package's description. Its type comes from the validation schema rather than a second hand-written shape here.\r\n- **Line 3** imports the existing word shape. `./` means the current folder. Reusing `SubtitleWord` keeps speech timings and subtitle timings structurally consistent.\r\n- **Line 4** is blank.\r\n- **Line 5** is a comment heading.\r\n- **Line 6** describes a ZIP archive containing separate description, event, and video files. **STORED** means its ZIP entries are not compressed by ZIP. The MP4 video already has its own compression. “No cursor in the pixels” allows ScreenPlay to draw and edit a cursor separately.\r\n- **Line 7** names the recording sources. The type declarations still do not perform the recording or validate an imported archive.\r\n- **Line 8** defines the units. Time zero is the video's first frame. An `x` of `0.5` means halfway across the recorded frame, not half a pixel.\r\n- **Line 9** is another separator.\r\n\r\n`import type` disappears when TypeScript is converted to JavaScript. It supplies information to the checker, not a value you can print in the browser console.\r\n\r\n## Lines 10–14 — approved cursor names and key classes\r\n\r\n```ts\r\n/** What the recorder saw the cursor as (`none`: hidden while typing, until the next change). ScreenPlay decides what it becomes (`recording/translate.ts`). */\r\nexport type RecordedCursor = 'default' | 'pointer' | 'text' | 'wait' | 'grab' | 'grabbing' | 'move' | 'resize' | 'other' | 'none';\r\n/** A key's CLASS only — key identities are never recorded (plans/recorders.md §0.6). */\r\nexport type RecordedKey = 'char' | 'enter' | 'backspace' | 'mod' | 'other';\r\n\r\n```\r\n\r\n- **Line 10** separates the observed cursor name from the cursor ScreenPlay later chooses to draw. Translation belongs to another file.\r\n- **Line 11** defines a **union of string literals**: any one of these exact strings is allowed. `default` is the ordinary cursor; `pointer` a pointing cursor; `text` a text cursor; `wait` a busy cursor; `grab` and `grabbing` distinguish a ready hand from a holding hand; `move` and `resize` describe those gestures; `other` covers the remaining category; `none` means the pointer is hidden, as an operating system hides it while you type, until the next cursor change. These are recorded names, not necessarily the renderer's names.\r\n- **Line 12** documents a privacy choice in this data format: a key's category, not its individual letter, is stored.\r\n- **Line 13** lists those categories. `char` means a character key; `enter` and `backspace` get their own categories; `mod` means a modifier such as Shift; `other` is the remaining category. This union is a description of this event field, not a claim that the entire recording can contain no private information: screen pixels can still show private text.\r\n- **Line 14** separates this section from events.\r\n\r\n## Lines 15–27 — a row can have one of ten shapes\r\n\r\n```ts\r\n/** One row of `events.json`. Compact tuples, ascending time. */\r\nexport type StageRecEvent =\r\n  | ['m', number, number, number]                  // move: t, x, y\r\n  | ['c', number, RecordedCursor]                  // cursor type changed\r\n  | ['d', number, number, number, 0 | 1 | 2]       // button down: t, x, y, button (0 left, 1 middle, 2 right)\r\n  | ['u', number, number, number, 0 | 1 | 2]       // button up\r\n  | ['w', number, number, number, number, number]  // wheel: t, x, y, dx, dy (CSS/logical px; +dy = content moves up)\r\n  | ['k', number, RecordedKey]                     // key class\r\n  | ['l', number]                                  // pointer left the recorded area\r\n  | ['n', number, number, number]                  // pointer entered again at x, y\r\n  | ['t', number, string]                          // target hint: nearest [data-stage] name (extension only)\r\n  | ['r', number, number, number];                 // recorded area resized to w, h (encoded px)\r\n\r\n```\r\n\r\nA **tuple** is an array whose positions have specific meanings and types. It is not “any array of anything.” In this type, the first position tells the reader which tuple shape follows. That distinguishing value is often called a **discriminant**.\r\n\r\n- **Line 15** says rows are expected in time order. A type alias does not sort them or enforce ordering.\r\n- **Line 16** starts the alias; the alternatives continue onto later lines. A leading `|` is legal and makes the choices line up visually.\r\n- **Line 17** declares a move: `['m', time, x, y]`. Example: `['m', 1.2, 0.5, 0.25]` means move at 1.2 seconds to halfway across and a quarter down.\r\n- **Line 18** declares a cursor-type change: `['c', time, cursorName]`. The last value must belong to `RecordedCursor`.\r\n- **Line 19** declares a button press. The last number must be `0`, `1`, or `2`, not any number. This `|` is a smaller union nested inside the tuple.\r\n- **Line 20** declares the corresponding release with the same position and button fields.\r\n- **Line 21** declares a wheel event. There are six entries total: the tag, time, cursor coordinates, and two scroll distances. `dx` and `dy` use logical pixels, unlike the fractional cursor coordinates.\r\n- **Line 22** stores a key class, not the character typed.\r\n- **Line 23** says the pointer left the captured area. There are no coordinates in this shape.\r\n- **Line 24** records re-entry and its coordinates.\r\n- **Line 25** stores a target hint from a page's `data-stage` name. It is a hint for later interpretation, not a DOM element stored in JSON.\r\n- **Line 26** records the new captured width and height in encoded pixels. The semicolon closes the entire union declaration.\r\n- **Line 27** is blank.\r\n\r\nPractice reading a tuple out loud: `['d', 4, 0.1, 0.8, 0]` means “left button down, four seconds into the recording, ten percent across and eighty percent down.” The zero is a button code, not another coordinate.\r\n\r\n## Lines 28–35 — a take made from a scene script\r\n\r\n```ts\r\n/** `MediaAsset.scene`: which scene template made the take, and its script. */\r\nexport interface SceneSource {\r\n  template: import('../scenes/scene').SceneTemplate;\r\n  script: import('../scenes/scene').SceneScript;\r\n  /** Render pipeline version; only matching versions have safe chunk boundaries for reuse. */\r\n  renderVersion?: number;\r\n}\r\n\r\n```\r\n\r\n- **Line 28** tells you where this object belongs: on a media asset's `scene` property.\r\n- **Line 29** begins an exported object shape.\r\n- **Line 30** requires a template value with a type defined in the scene module. `import('...').SceneTemplate` is an **import type expression** here, not a runtime dynamic import. It names a type without adding an import statement at the top.\r\n- **Line 31** uses the same syntax for the script that describes the scene.\r\n- **Line 32** explains why a version is retained. Reusing part of an earlier render is safe only when its pipeline version agrees with the new one.\r\n- **Line 33** makes the version optional. `?` allows an older asset without that field to remain representable.\r\n- **Line 34** closes the interface.\r\n- **Line 35** separates it from the next source kind.\r\n\r\nA **template** supplies a kind of scene. Its **script** supplies what happens in this particular take. The type declaration does not render either one.\r\n\r\n## Lines 36–73 — a take made by recording\r\n\r\n```ts\r\n/** `MediaAsset.recording`: the manifest, plus the raw events kept as a blob so they persist and can be\r\n *  re-translated. `eventsUrl` is an ordinary `blob:` string, so persistence walks and re-keys it like any\r\n *  other (`persist.collectBlobUrls`). */\r\nexport interface RecordingSource {\r\n  manifest: StageRecManifest;\r\n  eventsUrl: string;\r\n  /** A window of a several-windows take whose video ENDED before its part of the take did (the window went still: the\r\n   *  recorder stopped encoding it, `windowsTake.videoHolds`): the recording lasts this many seconds from its first frame,\r\n   *  holding its last frame past the file's end. Unset = the file's length. */\r\n  holdTo?: number;\r\n  /** A recorded window's APP ICON (manifest `windows[].iconFile`), a pool picture's URL: its window's title and taskbar icon. */\r\n  appIcon?: string;\r\n  /** The take's audio streams as pool items (`startMs` = first sample vs the first video frame). Dropping the\r\n   *  take onto the timeline lays each one under its window (`state.addRecordingAtTime`). */\r\n  audio?: { mediaId: string; source: 'system' | 'mic'; startMs: number }[];\r\n  /** A SEVERAL-WINDOWS take (`manifest.area === 'windows'`): each window as a recording of its own, in the manifest's\r\n   *  `windows` order. The take OWNS them like its audio (`state.takeOwnedIds`); dropping the take places one window per\r\n   *  entry, stacked (`state.addRecordingAtTime`). */\r\n  windows?: string[];\r\n  /** Each window's LATER PIECES (`manifest.windows[i].segments`: a new video per size it settled at), as recordings of\r\n   *  their own owned by the take, in `windows` order; '' = a piece that didn't import. */\r\n  pieces?: string[][];\r\n  /** A several-windows take's DESKTOP (`manifest.desktop`): each icon's picture (a pool item in the Folder Icons bin;\r\n   *  `url` its live URL, persisted like `eventsUrl`) with its label and centre on the recorded screen (px), the\r\n   *  wallpaper picture's URL, the background colour. The drop rebuilds the project's desktop from it\r\n   *  (`state.placeDesktopIcons`). Not owned by the take: the folders go on using the pictures. */\r\n  desktop?: { icons: { mediaId: string; url: string; name: string; x: number; y: number }[]; wallpaper?: string; wallpaperFit?: string; color?: string;\r\n    /** The taskbar as the take began: its picture (a pool item, Recordings bin) and where it sat, px on the screen. */\r\n    taskbar?: { mediaId: string; url: string; x: number; y: number; w: number; h: number; } & RecordedTaskbarButtons; iconPx?: number; labelPx?: number; labelFont?: string; labelWeight?: number };\r\n  /** THE USER'S OWN CURSORS when the take was made (manifest `cursors`): each a pool picture. The drop makes them the\r\n   *  project's custom glyphs (`state.applyCursorGlyphs`). */\r\n  cursors?: SystemCursorPicture[];\r\n}\r\n\r\n/** One of the user's own cursor pictures, filed in the pool (`lib/systemCursors`): a cursor glyph's key, the picture's\r\n *  URL and size, and the hotspot in its px. From a take (`RecordingSource.cursors`) or the desktop app. */\r\nexport interface SystemCursorPicture { key: 'arrow' | 'pointer' | 'loading' | 'beam' | 'grab' | 'hand'; mediaId: string; url: string; w: number; h: number; hotX: number; hotY: number }\r\n\r\n```\r\n\r\n- **Line 36** introduces the recording-specific source data. A **blob** is a browser object holding file-like bytes.\r\n- **Lines 37–38** explain why the raw events are kept: they can be translated again. A `blob:` URL is a temporary browser reference, not a durable filename. The save/load machinery remaps it; this interface does not do that work.\r\n- **Line 39** begins `RecordingSource`.\r\n- **Line 40** requires the manifest shape imported on line 2.\r\n- **Line 41** stores a reference to the event bytes, not the event array itself.\r\n- **Lines 42–43** describe audio that accompanies the video and point to the placement function. Audio need not begin at exactly the video's first frame.\r\n- **Line 44** contains several ideas. `audio?` makes the property optional. `{ ... }[]` means an array of objects, each with `mediaId`, `source`, and `startMs`. `source` must be exactly `system` or `mic`. `startMs` measures the first audio sample relative to the first video frame in **milliseconds**: 1000 milliseconds equal one second.\r\n- **Lines 45–47** describe a recording of several windows at once: the take keeps one media item per window, and the take owns them the way it owns its audio.\r\n- **Line 48** stores those items as an optional array of media IDs (`string[]`), in the same order as the windows in the manifest.\r\n- **Lines 49–50** describe a window recorded in pieces: a video has one size, so a window that was resized and held its new size has a new video from there. `''` marks a piece that failed to import.\r\n- **Line 51** stores them as an array of arrays (`string[][]`): one list of piece IDs per window.\r\n- **Lines 52–55** describe the recorded desktop: the icons' pictures, labels and places, and the wallpaper.\r\n- **Line 56** stores it as an optional object. `icons` is an array of small objects; `x` and `y` are px on the recorded screen; `wallpaper` and `color` are optional strings.\r\n- **Line 57** closes the shape.\r\n- **Line 58** is blank.\r\n\r\nDo not mix `startMs` with event time: most numbers above are seconds. TypeScript sees both as `number`, so the units must be respected by people and by the conversion functions.\r\n\r\n## Lines 74–83 — a take made by text to speech\r\n\r\n```ts\r\n/**\r\n * TEXT-TO-SPEECH provenance for a generated voice-over take. The bytes are an ordinary WAV imported like\r\n * any dropped file — this only records what produced them, so the line can be edited and re-voiced.\r\n */\r\nexport interface SpeechSource {\r\n  text: string;\r\n  /** Kokoro voice id, e.g. `'af_heart'` — one of `speech.SPEECH_VOICES`. */\r\n  voice: string;\r\n  /** Speaking-rate multiplier; 1 = the voice's natural pace. Changes timing, never pitch. */\r\n  speed: number;\r\n```\r\n\r\n- **Lines 59–62** explain **provenance**, meaning where something came from. The generated WAV is the sound; this object keeps the recipe used to produce it.\r\n- **Line 63** begins the speech recipe's shape.\r\n- **Line 64** requires the words to speak.\r\n- **Line 65** documents a voice ID. It is an identifier, not the actual voice-model bytes.\r\n- **Line 66** stores that identifier as a string. Because the type is `string`, checking that it names an available voice happens elsewhere.\r\n- **Line 67** documents the meaning of speed: a multiplier with 1 as the ordinary pace.\r\n- **Line 68** stores the number. This declaration itself does not change audio timing or pitch.\r\n\r\n## Lines 84–104 — estimated word timing and split takes\r\n\r\n```ts\r\n  /** Where each word of `text` falls in the take, in SOURCE seconds (`speech.assembleTake`). It is what lets\r\n   *  a cut or trimmed clip label itself with only the words it holds (`speech.speechClipText`). Kokoro gives\r\n   *  no timestamps, so these are ESTIMATED: piece boundaries are exact, words inside a piece are spread by\r\n   *  letter count and snapped to the quietest point nearby. Absent on takes made before this existed —\r\n   *  those are estimated from the text on the fly. */\r\n  words?: SubtitleWord[];\r\n  /** Set on a take FORKED by a blade cut (`state.splitAudioClipAt`): the stretch of these (shared) bytes, in\r\n   *  source seconds, that this take stands for. `text`/`words` hold only what is said in it, so re-voicing\r\n   *  one half of a cut line re-speaks that half alone, and the clip playing exactly this span gets the whole\r\n   *  new take (`state.retakeSpeechAsset`). A freshly generated take has none. */\r\n  span?: [number, number];\r\n}\r\n\r\n/** A recorded taskbar's BUTTONS (`taskbar.rs`, 2026-11-05): the bar's picture with its buttons cleared, how Windows aligns\r\n *  them, and each button — Start, Task View, one per app — as its own picture (pool items, Recordings bin) with what the\r\n *  taskbar calls it, its app id and its rect, px relative to the bar. Absent on a take from before. */\r\nexport interface RecordedTaskbarButtons {\r\n  clear?: { mediaId: string; url: string };\r\n  align?: 'left' | 'center';\r\n  buttons?: { mediaId: string; url: string; name: string; appId: string; x: number; y: number; w: number; h: number }[];\r\n}\r\n```\r\n\r\n- **Line 69** uses the audio file's source clock for word positions.\r\n- **Line 70** names the consumer that chooses a clip label from those words. It also says the speech model does not supply exact word timestamps.\r\n- **Line 71** distinguishes exact generated-piece boundaries from estimated positions inside a piece.\r\n- **Line 72** describes the estimation approach and notes older takes can lack the data.\r\n- **Line 73** describes estimating those older takes when needed.\r\n- **Line 74** stores the optional array, reusing `SubtitleWord` from line 3. Missing and empty are different: missing means no array supplied; empty means an array supplied with zero words.\r\n- **Line 75** introduces a **fork**: a separate editable take that can initially refer to the same underlying sound bytes.\r\n- **Line 76** says the chosen span is measured in source seconds and its text is only the words in that span.\r\n- **Lines 77–78** describe the purpose: re-voice one split half without having to speak the entire original line again. New unsplit takes lack a `span`.\r\n- **Line 79** declares an optional two-number tuple. `[number, number]` means exactly two positions, unlike `number[]`, whose length can vary. The pair represents source start and end; this type alone does not check their order.\r\n- **Line 80** closes the file's final interface.\r\n\r\n## Try it — decode a tiny mouse log\r\n\r\nUse the browser developer console on this course page. This practice log is invented for the exercise; it never touches a real recording or your project.\r\n\r\n```js\r\nconst practiceEvents = [\r\n  ['m', 1, 0.25, 0.5],\r\n  ['d', 1.2, 0.25, 0.5, 0],\r\n  ['u', 1.3, 0.25, 0.5, 0],\r\n  ['k', 1.5, 'char']\r\n];\r\nconsole.log(practiceEvents[1][0]);\r\nconsole.log(practiceEvents[1][1]);\r\nconsole.log(practiceEvents[1][4]);\r\nconsole.log(practiceEvents[3][2]);\r\n```\r\n\r\n**What you should see:** `d`, `1.2`, `0`, and `char`. The first bracket selects a row; the second selects a position in that row. Both start counting from zero.\r\n\r\nAt a frame size of 1920 by 1080, calculate the move point:\r\n\r\n```js\r\nconsole.log(practiceEvents[0][2] * 1920, practiceEvents[0][3] * 1080);\r\n```\r\n\r\n**Expected:** `480 540`. This demonstrates fractions becoming pixels. It is not a replacement for ScreenPlay's recording-coordinate conversion.\r\n\r\n**If it didn't work:** paste the JavaScript exercise, not the type declarations. Reload only this course tab if you need to clear already-declared practice names.\r\n\r\n## Check yourself\r\n\r\n1. What distinguishes a move tuple from a cursor-change tuple?\r\n2. Does `RecordedKey` record the letter someone typed?\r\n3. Is the `import()` on line 30 downloading a module in the browser?\r\n4. Why keep text and voice if the WAV already exists?\r\n5. How does `span?: [number, number]` differ from `words?: SubtitleWord[]`?\r\n\r\n**Answers:** the first entry (`m` versus `c`) and the positions it implies; no, it records a class; no, it is a type expression; to edit and regenerate the take; `span` is a fixed two-number pair, while `words` is a variable-length array of word objects.\r\n\r\n## What you learned\r\n\r\nThis file describes three origins of media: a scene recipe, a captured recording, and generated speech. You can now read every tuple alternative, explain its units, and distinguish the sound or video bytes from the editable recipe kept beside them.\r\n",De=`# desktop.ts — furniture, markers, groups, and links\r
\r
Source: \`src/lib/types/desktop.ts\`\r
\r
This walkthrough covers all 125 source lines in order. These are data descriptions, not drawing or editing functions. We will read the comments too, including a comment whose placement is misleading.\r
\r
The main question is: **does this object describe something in the finished picture, or something that helps you edit?** A dock belongs in the picture. A marker helps you edit. A group organizes items. A link says items should be selected and moved together.\r
\r
## Lines 1–16 — why the dock is not a clip\r
\r
\`\`\`ts\r
// Types: the DOCK, markers, stems, audio / action groups, links.\r
import type { WindowShadow } from './media';\r
import type { LabelKey } from './clip';\r
\r
// ======================================================================\r
// DOCK — a macOS-style glassmorphic pill of icons along the bottom of the desktop.\r
//\r
// Like \`DesktopFolder\`, dock items are NOT timeline clips: the dock is furniture that exists for the\r
// whole project. Unlike folders, items have no position of their own — the dock lays them out in a row\r
// and they can't be dragged, which is the point of a dock.\r
//\r
// An item may be LINKED to a window (\`windowId\` = a \`SpawnAction\`'s id). When that window opens, the\r
// icon pops the way a macOS dock icon does on launch, and a running dot shows underneath while the\r
// window is open. That link is the only time-dependent thing about the dock.\r
// ======================================================================\r
\r
\`\`\`\r
\r
- **Line 1** identifies this module's subjects.\r
- **Line 2** imports the shared shadow type. \`import type\` is for the type checker; it does not load a shadow image.\r
- **Line 3** is a blank separator.\r
- **Lines 4–6** form the dock heading. **Glassmorphic** describes a translucent, glass-like visual style. **Pill** describes the rounded container.\r
- **Line 7** distinguishes desktop furniture from time-bounded media clips.\r
- **Line 8** says individual icons do not carry their own positions; a layout rule computes the row.\r
- **Line 9** describes the scene behavior. It is not a TypeScript restriction on what an editor could allow in future.\r
- **Line 10** separates the two comment paragraphs.\r
- **Line 11** introduces a reference to the action that opens a window. That is what \`SpawnAction\` means here.\r
- **Line 12** describes an icon's launch animation and running indicator.\r
- **Line 13** ties that appearance to the window's open state rather than an independent icon timeline.\r
- **Line 14** ends the divider.\r
- **Line 15** is blank.\r
\r
## Lines 17–42 — one dock icon\r
\r
\`\`\`ts\r
export interface DockItem {\r
  id: string;\r
  /** Icon artwork. null = a plain placeholder tile, so a half-built dock still lays out correctly. */\r
  iconUrl: string | null;\r
  /** For the Inspector list and tooltips. The dock itself draws no labels, matching macOS. */\r
  label: string;\r
  /** A \`SpawnAction\` id. Set → this icon pops when that window opens and shows a running dot while it's\r
   *  open. Unset → a purely decorative icon. */\r
  windowId?: string;\r
  /** A RECORDED TASKBAR's button (\`style: 'win-taskbar'\`): the windows it stands for (spawn ids). It shows while any of\r
   *  them exists; when they are all deleted it goes, unless \`pinned\` (then it stays, without its running line). */\r
  windowIds?: string[];\r
  pinned?: boolean;\r
  /** A Windows taskbar's icon for a window with no picture of its own (a procedural window: a take, code, chat, a note…): a\r
   *  Segoe Fluent Icons character (\`win11AppGlyph\`), drawn by \`WinIcon\` / canvas \`drawWinIcon\`. */\r
  glyph?: string;\r
  /** Its picture's size in desktop px (\`win-taskbar\`). */\r
  w?: number;\r
  h?: number;\r
}\r
\r
/** A RECORDED WINDOWS TASKBAR (\`DockConfig.style: 'win-taskbar'\`): the bar's picture with its buttons cleared, its rect in\r
 *  desktop px, and where the buttons line up — \`align\` as Windows had it, \`anchor\` the row's left edge (left) or its\r
 *  centre (center), desktop px. */\r
export interface WinTaskbar { url: string; x: number; y: number; w: number; h: number; align: 'left' | 'center'; anchor: number }\r
\r
\`\`\`\r
\r
- **Line 16** begins an exported interface, a named object shape other files may use.\r
- **Line 17** requires the item's own identity string.\r
- **Line 18** documents how a missing picture is represented.\r
- **Line 19** requires \`iconUrl\`, but its value may be either a string or \`null\`. The \`|\` means “or.” \`null\` deliberately says “there is no picture.”\r
- **Line 20** explains that a label is useful even when the rendered dock has no visible captions. A **tooltip** is text shown when you hover over a control.\r
- **Line 21** stores that label.\r
- **Lines 22–23** explain the optional window reference. With no window ID, the icon is decorative.\r
- **Line 24** declares that optional string. Compare \`windowId?: string\` with \`iconUrl: string | null\`: the first property may be absent; the second is required but may explicitly contain \`null\`.\r
- **Line 25** closes the interface.\r
- **Line 26** is a blank separator.\r
\r
## Lines 43–58 — overrides rather than a second design\r
\r
\`\`\`ts\r
/** The dock's GLASS, as overrides on the design (\`elements/dock/design.ts\`): every field unset = the design's own value, so a save that\r
 *  never touched it looks as it always did. Sizes are px at the dock's 1× (they scale with \`DockConfig.scale\`, like the design's own). */\r
export interface DockGlass {\r
  /** Backdrop blur radius. */\r
  blur?: number;\r
  /** The wash over the blurred backdrop: a \`#rrggbb\` colour and its 0..1 strength. */\r
  tint?: string;\r
  tintOpacity?: number;\r
  /** The hairline edge highlight's 0..1 strength (it is white). */\r
  edge?: number;\r
  /** Pill corner radius (the layout still caps it at half the pill's height). */\r
  radius?: number;\r
  /** Gap between icons. */\r
  iconGap?: number;\r
}\r
\r
\`\`\`\r
\r
An **override** is a chosen replacement for an existing default. All fields here are optional: you can change one aspect without restating the entire design.\r
\r
- **Line 27** identifies the design file as the default's owner. An empty override object does not mean everything should become zero.\r
- **Line 28** gives the size unit: pixels at ordinary dock scale, later multiplied by the dock's scale.\r
- **Line 29** opens \`DockGlass\`.\r
- **Line 30** labels the blur field. **Backdrop** means what lies behind the glass.\r
- **Line 31** optionally overrides its blur radius.\r
- **Line 32** describes the colour wash and its strength. \`#rrggbb\` means hexadecimal red, green, and blue components, such as \`#336699\`.\r
- **Line 33** stores the optional tint colour.\r
- **Line 34** stores optional opacity, the amount of the tint that is visible. The documented scale is 0 to 1.\r
- **Line 35** describes a thin white outline highlight.\r
- **Line 36** stores its optional strength.\r
- **Line 37** documents a corner-radius limit applied by the layout code, not by this interface.\r
- **Line 38** stores the optional corner radius.\r
- **Line 39** labels the icon-spacing field.\r
- **Line 40** stores that optional spacing.\r
- **Line 41** closes the interface.\r
- **Line 42** is blank.\r
\r
None of these \`number\` declarations enforce a range. The field type would also accept \`1000\`; interpretation and clamping belong to the code that consumes the value.\r
\r
## Lines 59–90 — the entire dock\r
\r
\`\`\`ts\r
export interface DockConfig {\r
  /** false = don't render the dock at all (the default for a new project — see the dev handbook §1: this app\r
   *  historically had no dock on purpose, so it stays opt-in). */\r
  enabled: boolean;\r
  /** Unset = the StageOS glass dock. Retro uses the same items/window links in a full-width taskbar; 'win11-taskbar' is\r
   *  the Windows 11 bar drawn from \`elements/dock/design.ts\` WIN11_TASKBAR. */\r
  style?: 'xp-taskbar' | 'win-taskbar' | 'win11-taskbar';\r
  /** \`win11-taskbar\`: where the buttons sit, as Windows' "Taskbar alignment" (unset = left, the owner's setting). */\r
  align?: 'left' | 'center';\r
  /** \`win11-taskbar\`: the date under the clock, as written (unset = today's, in the M/D/YYYY Windows shows). */\r
  clockDate?: string;\r
  /** The recorded bar (\`style: 'win-taskbar'\`). */\r
  winBar?: WinTaskbar;\r
  /** Space between the dock's edge and its icons (a taskbar: a tab's edge and its icon), reference px pre-\`scale\`;\r
   *  unset = the design's (\`elements/dock/design.ts\`: pill.paddingX, XP_TASKBAR.iconInset). */\r
  iconMargin?: number;\r
  items: DockItem[];\r
  /** Universal size multiplier for the whole dock — pill, icons, paddings, pop distance. */\r
  scale: number;\r
  /** EXTRA px of clearance above the desktop's bottom edge, added to the design's own \`bottomMargin\`.\r
   *  Separate from \`scale\` on purpose: how high the dock floats is a framing choice, not a size one, and\r
   *  scaling the dock shouldn't move it. Unset/0 = sit at the design's default height. */\r
  bottomOffset?: number;\r
  /** The drop shadow under the pill (Desktop ▸ Shadows). Unset = the design's own (\`elements/dock/design.ts\`); \`null\` = none. */\r
  shadow?: WindowShadow | null;\r
  /** The pill's glass (Desktop ▸ Dock). Unset = the design's own. */\r
  glass?: DockGlass;\r
  /** A DOCK DESIGNED IN FIGMA (plans/themes.md T3, lib/frames \`DOCK_SLOTS\`): drawn instead of the glass pill, its \`Item\`\r
   *  repeated per icon. Its design is the file text, like a window frame's. Unset = the macOS pill. */\r
  frame?: { name: string; design: string };\r
}\r
\r
\`\`\`\r
\r
- **Line 43** begins the dock configuration shape.\r
- **Lines 44–45** explain the opt-in behavior of new projects. The default is created elsewhere; the comment is not an assignment.\r
- **Line 46** requires an on/off boolean.\r
- **Line 47** requires an array of \`DockItem\` objects. An empty array is allowed by the type.\r
- **Line 48** says size is a multiplier shared by all dock parts.\r
- **Line 49** stores it. \`scale: 2\` describes twice ordinary size, not two pixels.\r
- **Line 50** describes extra bottom clearance in pixels.\r
- **Line 51** explains why clearance and size are independent settings.\r
- **Line 52** describes no additional offset when the field is absent or zero.\r
- **Line 53** declares the optional offset.\r
- **Line 54** describes three shadow states: missing means use the design, \`null\` means no shadow, and an object means custom shadow settings.\r
- **Line 55** encodes those three possibilities. The \`?\` and \`| null\` are both needed to express the distinction.\r
- **Line 56** describes the default glass behavior.\r
- **Line 57** optionally uses the \`DockGlass\` shape we just read. This is composition of types: a bigger shape contains a smaller one.\r
- **Line 58** closes the dock configuration.\r
- **Line 59** is blank.\r
\r
## Lines 91–107 — a marker helps the editor, not the video\r
\r
\`\`\`ts\r
/**\r
 * A timeline MARKER — a named point in time you can see and snap your eye to while authoring. Purely a\r
 * reference: markers are never read by the renderers, the cursor model or the export, so adding one can\r
 * never change what the video looks like.\r
 *\r
 * \`t\` is timeline seconds, stored (like every other time here) as a real number and quantized to a whole\r
 * frame when placed.\r
 */\r
export interface Marker {\r
  id: string;\r
  t: number;\r
  /** Shown next to the flag on the ruler. Empty is fine — the flag alone still reads. */\r
  label: string;\r
  /** CSS colour for the flag; unset falls back to the default marker colour. */\r
  color?: string;\r
}\r
\r
\`\`\`\r
\r
- **Line 60** opens a documentation comment.\r
- **Line 61** introduces a marker as an editing reference point.\r
- **Line 62** contrasts it with rendered scene content.\r
- **Line 63** explains the intended consequence: simply adding a marker should not change a video frame.\r
- **Line 64** separates paragraphs inside the comment.\r
- **Line 65** names timeline seconds as the unit and describes **quantization**, snapping a value to one of a discrete set of allowed positions.\r
- **Line 66** says those positions are whole frames when a marker is placed. \`number\` itself is not an integer-only type.\r
- **Line 67** closes the comment.\r
- **Line 68** starts \`Marker\`.\r
- **Line 69** requires its ID.\r
- **Line 70** requires its timeline position.\r
- **Line 71** permits an empty label while explaining where labels appear.\r
- **Line 72** requires a string, which can be \`''\`.\r
- **Line 73** describes the default marker colour.\r
- **Line 74** stores an optional replacement colour.\r
- **Line 75** closes the shape.\r
- **Line 76** separates the next section.\r
\r
## Lines 108–150 — an out-of-place comment, then stem names\r
\r
\`\`\`ts\r
/**\r
 * A timeline BREAK — a stretch the playhead SKIPS: playback jumps from \`start\` to \`end\`, the render leaves its frames\r
 * out, and the sound is cut there too. What its actions do still happens: the frame after the break shows the state\r
 * at \`end\`, so a break is how to change things INSTANTLY (move a window, swap a take…) while still authoring the change\r
 * as ordinary actions inside it. Timeline seconds, both on a frame; the skipped span is \`[start, end)\`.\r
 * \`geometry/breaks\` is the one rule.\r
 */\r
export interface Break {\r
  id: string;\r
  start: number;\r
  end: number;\r
  /** 'skip' (unset): no time passes in it — playback and the render jump it. 'lapse': a TIME-LAPSE (2026-11-01, the\r
   *  owner's) — the playhead plays through it \`speed\` times as fast; everything under it races, but footage on a track\r
   *  left out of \`tracks\` keeps 1×. Edits of a time-lapse never ripple: it plays what is under it. */\r
  mode?: 'skip' | 'lapse';\r
  /** A time-lapse's speed, × (unset: \`geometry/breaks\` \`LAPSE_SPEED\`). */\r
  speed?: number;\r
  /** TIME TRAVEL (2026-11-01, the owner's; a skip only): how far, in seconds of its own footage, media playing THROUGH the break\r
   *  (a window's comp, a sound) jumps at the cut — 0 = it carries on exactly where it was. Unset = the break's length.\r
   *  Recordings always keep pace with their baked mouse. \`geometry/breaks\` \`footageShifts\`. */\r
  skip?: number;\r
  /** The tracks it acts on — \`'V1'\`, \`'A2'\`… (a window's visual track, an audio track); unset = all. A skip: whose media\r
   *  jumps by \`skip\` (one left out plays through as if the break were its length). A time-lapse: whose footage races\r
   *  (one left out keeps 1×). */\r
  tracks?: string[];\r
  /** What ran across it has been CUT there (state/breaks \`cutAtBreak\`, 2026-11-09): set once the cut ran, so a break made\r
   *  before the cut existed gets it once, on load (\`ensureBreaksCut\`), and never again — what is moved into it later stays. */\r
  cut?: boolean;\r
}\r
\r
/**\r
 * An ACTION GROUP: several actions on the Actions timeline folded into one block you can move as a unit,\r
 * and opened (Tab) in their own small timeline window. PURELY AN AUTHORING CONTAINER, stored beside\r
 * \`project.actions\`, never inside it: the members stay ordinary actions in \`project.actions\`, so the\r
 * compiler (\`actionRuntime.compileProject\`), \`geometry\` and both renderers never see a group at all —\r
 * "flattening" a group is the identity. Grouping or ungrouping therefore cannot change a single frame.\r
 *\r
 * \`members\` are action ids. Ids that no longer resolve (an action deleted since) are simply skipped, and\r
 * \`state.pruneActionGroups\` drops them; a group with no live member is dropped too.\r
 */\r
/** The four parts HT-Demucs separates a mix into (lib/stems.ts), in the model's output order. */\r
export type StemPart = 'drums' | 'bass' | 'other' | 'vocals';\r
\r
\`\`\`\r
\r
- **Line 77** opens an explanation of action groups. The declaration it describes is lower down at line 107, not the stem alias immediately below. Read actual declarations rather than assuming every comment's placement is perfect.\r
- **Line 78** describes folding several action blocks into one editing container.\r
- **Line 79** says the opened group gets a small editor window. This is editor interface, not a window inside the exported scene.\r
- **Line 80** says members remain in the original action array. Grouping does not copy or nest the action objects.\r
- **Line 81** describes why picture-producing code can continue to consume ordinary actions.\r
- **Line 82** uses the mathematical word **identity**: doing the operation leaves its input effectively unchanged. There is no special scene data to unpack merely because the editor groups the actions.\r
- **Line 83** separates comment paragraphs.\r
- **Line 84** says membership uses IDs and can contain a reference whose object was deleted.\r
- **Line 85** names the function that removes those dead references and empty groups. **Pruning** means removing entries that no longer belong.\r
- **Line 86** ends the action-group comment.\r
- **Line 87** introduces stems, the separate sound parts produced from one audio mix.\r
- **Line 88** lists the allowed stem categories. A TypeScript union defines allowed values, not an ordered array you can loop over. Runtime ordering has to come from actual runtime data elsewhere.\r
- **Line 89** is blank.\r
\r
## Lines 151–167 — audio groups and their fades\r
\r
\`\`\`ts\r
/** AUDIO GROUP: audio clips that belong together — the stems of one song, typically (lib/stems.ts makes one per\r
 *  split). Authoring only, exactly like \`ActionGroup\`: the members stay plain clips in \`project.clips\`, so the\r
 *  mixdown and the preview never see a group. On the audio timeline the group is ONE block on ONE track\r
 *  (\`track\`); its members' own \`track\` is their LANE inside the group, seen when it's opened (OpenAudioJoinWindow).\r
 *  Same shape as \`ActionGroup\` plus \`track\`, so both are pruned by one function (\`state.pruneGroupList\`). */\r
export interface AudioJoinWindow {\r
  id: string;\r
  label: string;\r
  members: string[];\r
  /** The main audio track the group sits on. */\r
  track: number;\r
  /** The GROUP's own fades, over its whole span — the group plays like one clip of its own. Applied to every\r
   *  member through \`geometry.volumeAt\` (via the compiled \`Clip.outerFade\`), so preview, export and waveforms agree. */\r
  fadeIn?: number;\r
  fadeOut?: number;\r
}\r
\r
\`\`\`\r
\r
- **Line 90** introduces an audio group, often the stems of one song.\r
- **Line 91** says group membership does not move the clip objects out of the project's ordinary clip list.\r
- **Line 92** describes a single collapsed block in the editor. Do not interpret “authoring only” as “none of this group's settings affect sound”: the fade fields below explicitly do.\r
- **Line 93** distinguishes the group's main track from each member's internal lane. The same word \`track\` has a different context at each level.\r
- **Line 94** describes shared pruning. Its “same shape plus track” summary does not list the optional fades that now follow.\r
- **Line 95** opens the interface.\r
- **Line 96** requires an ID.\r
- **Line 97** requires a label.\r
- **Line 98** requires an array of member clip IDs. It contains strings, not copied clips.\r
- **Line 99** labels the main track number.\r
- **Line 100** requires that track.\r
- **Lines 101–102** describe a group fade being transferred into the compiled member representation. The low-level sound calculation can then use the members while still respecting the group's fade.\r
- **Line 103** stores optional fade-in duration.\r
- **Line 104** stores optional fade-out duration.\r
- **Line 105** closes the interface.\r
- **Line 106** is blank.\r
\r
This is a useful reading habit: when a broad comment says “only an editing container,” look for fields that qualify that claim. The actual field list and its consumers matter more than a slogan.\r
\r
## Lines 168–182 — the action-group shape\r
\r
\`\`\`ts\r
export interface ActionGroup {\r
  id: string;\r
  /** Shown on the group's block and its window's title (a v2 JOIN WINDOW's unique name: Window1, Window2…). */\r
  label: string;\r
  members: string[];\r
  /** A v2 JOIN WINDOW's own fades (2026-10-29, on request — an audio group's, \`AudioJoinWindow.fadeIn/fadeOut\`, for a join window of\r
   *  windows): over the span its windows sound in, the join window plays like one clip of its own. Applied to every sound in\r
   *  its windows through \`geometry.volumeAt\` (as \`Clip.outerFade\`, \`audioMix.audioPlays\`), so preview, export and\r
   *  waveforms agree. */\r
  fadeIn?: number;\r
  fadeOut?: number;\r
  /** Its block's label colour (a v2 join window's, the Label menu — as an action's or a clip's). */\r
  labelKey?: LabelKey;\r
}\r
\r
\`\`\`\r
\r
- **Line 107** declares the action-group shape described earlier.\r
- **Line 108** gives the group its own ID.\r
- **Line 109** documents the two editor locations that show the label.\r
- **Line 110** stores it.\r
- **Line 111** stores member action IDs. Notice there is no single track here and no copies of action objects.\r
- **Line 112** closes the shape.\r
- **Line 113** separates the final section.\r
\r
## Lines 183–194 — linked does not mean grouped\r
\r
\`\`\`ts\r
/**\r
 * A LINK: actions and audio clips PARENTED together, NLE-style — not a group. Nothing is folded away and\r
 * every member stays on its own timeline, band and track; selecting any member selects them all, and moving\r
 * one moves them all by the same time (\`state.editSelection\` expands through links; the timelines' drags\r
 * carry the whole selection — \`state.selectionRiders\`). Authoring only: the render never reads it. Ids that\r
 * no longer exist are dropped by \`state.pruneLinks\`.\r
 */\r
export interface Link {\r
  id: string;\r
  actions: string[];\r
  clips: string[];\r
}\r
\`\`\`\r
\r
- **Line 114** opens the last comment.\r
- **Line 115** introduces a link. **NLE** means nonlinear editor, a video editor in which clips can be rearranged freely rather than edited only in recording order.\r
- **Line 116** says links do not collapse members into a single visible block.\r
- **Line 117** describes shared selection and a shared time displacement when moving them.\r
- **Line 118** points to the selection machinery and says the render does not directly interpret link records. A link-driven move can still change the movie because it edits the members' timing.\r
- **Line 119** names the cleanup for missing IDs.\r
- **Line 120** closes the comment.\r
- **Line 121** opens \`Link\`.\r
- **Line 122** gives the link its own ID.\r
- **Line 123** lists linked action IDs.\r
- **Line 124** separately lists linked clip IDs. Keeping the lists separate tells the editor which collection to search.\r
- **Line 125** closes the interface and completes the file.\r
\r
## Try it — absent, null, and custom are different\r
\r
Paste this JavaScript into the course page's developer console. It creates practice values, not an actual dock.\r
\r
\`\`\`js\r
const practiceDefaultDock = { enabled: true, items: [], scale: 1 };\r
const practiceNoShadowDock = { ...practiceDefaultDock, shadow: null };\r
console.log('shadow' in practiceDefaultDock);\r
console.log('shadow' in practiceNoShadowDock);\r
console.log(practiceDefaultDock.shadow);\r
console.log(practiceNoShadowDock.shadow);\r
\`\`\`\r
\r
**Expected:** \`false\`, \`true\`, \`undefined\`, \`null\`.\r
\r
The \`in\` operator asks whether a property exists. The \`...\` spreads the first object's properties into another object. It is a **shallow copy**: the nested \`items\` array is still shared. That is fine for this read-only exercise, but it is not a safe recipe for duplicating an editable project.\r
\r
Now make a practice link:\r
\r
\`\`\`js\r
const practiceLink = { id: 'link-1', actions: ['open-1'], clips: ['sound-1'] };\r
console.log(practiceLink.actions.length, practiceLink.clips.length);\r
\`\`\`\r
\r
**Expected:** \`1 1\`. This object does nothing by itself. Selection code has to read it before the link affects an interaction.\r
\r
**If it didn't work:** use the \`js\` exercise rather than the TypeScript declarations. Reload only the course tab to clear an already-declared practice variable.\r
\r
## Check yourself\r
\r
1. Is \`scale\` a pixel size or a multiplier?\r
2. Does missing \`shadow\` mean the same thing as \`shadow: null\`?\r
3. Does a group's \`members\` field contain full action or clip objects?\r
4. Which group type has optional fade fields?\r
5. Does a link fold members into one block?\r
\r
**Answers:** multiplier; no, default shadow versus no shadow; no, IDs; \`AudioJoinWindow\`; no.\r
\r
## What you learned\r
\r
You can read every dock setting, marker field, stem category, group field, and link field in this file. You also practiced checking a comment against the declarations it describes instead of assuming comments can never become outdated.\r
`,Pe=`# moreActions.ts — different instructions, different lifetimes\r
\r
Source: \`src/lib/types/moreActions.ts\`\r
\r
This lesson reads all 167 source lines. It does not assume that every action's duration means the same thing: sometimes a block controls how long a state lasts; sometimes it controls how long a change takes.\r
\r
An **action** is data describing an instruction on the timeline. The compiler and geometry functions interpret it later. Writing an interface does not make the action happen.\r
\r
Most interfaces here \`extend ActionBase\`. **Extending** a type means including its fields, then adding or narrowing fields. The base already supplies \`id\`, \`kind\`, \`start\`, and \`duration\`, plus optional shared settings. You do not see those repeated in every interface below because the base owns them.\r
\r
## Lines 1–6 — reuse existing shapes\r
\r
\`\`\`ts\r
// Types: the fullscreen, select, scroll, raise, REC jump, subtitle, subtitle hide and resize actions; a track's mix.\r
import type { ActionBase, BakeLink } from './actions';\r
import type { ChannelKeys, EaseCurve } from './camera';\r
import type { CodePos } from './media';\r
import type { SubtitleWord } from './subtitles';\r
\r
\`\`\`\r
\r
- **Line 1** lists the file's topics. \`TrackMix\` is a settings shape rather than an action.\r
- **Line 2** imports the common action shape and the reference that ties a baked action back to a recording. These are type-only imports.\r
- **Line 3** imports shared animation-key and timing-curve shapes. A **channel** is one animated property, such as width.\r
- **Line 4** imports the code-position shape rather than inventing a second line-and-column format.\r
- **Line 5** imports \`SubtitleWord\`, the timed word from the subtitles file, so a subtitle clip can carry word timings without a second word shape.\r
- **Line 6** is a separator.\r
\r
## Lines 7–20 — fullscreen is bounded in time\r
\r
\`\`\`ts\r
/**\r
 * Maximizes a window to fill the whole desktop FOR THE ACTION'S SPAN, then restores it.\r
 *\r
 * \`duration\` is how long the window stays fullscreen — the block on the timeline literally is the\r
 * fullscreen period. The mouse clicks the green (zoom) traffic light at the start to maximize and again at\r
 * the end to restore, and the grow/shrink each take \`transition\` seconds inside that span. This mirrors\r
 * how a \`hidden\` region works (transition in, hold, transition out) rather than the one-way\r
 * "stays until something else says otherwise" rule \`hideWindow\` uses.\r
 *\r
 * Because it's bounded, several of these can target the same window over its life.\r
 *\r
 * A window with no traffic lights (\`plain\` — see \`geometry.hasCloseButton\`) has no button to\r
 * click, so it just grows and shrinks with no cursor involvement, matching how \`close\` treats those.\r
 */\r
\`\`\`\r
\r
- **Line 7** opens the comment.\r
- **Line 8** states the important behavior: fullscreen for a bounded span, then restoration.\r
- **Line 9** separates paragraphs.\r
- **Line 10** assigns meaning to inherited \`duration\`. It includes the transition period, not just a middle hold.\r
- **Line 11** describes a simulated click on the window's green control.\r
- **Line 12** describes restoring the window and keeping both transitions inside the span.\r
- **Line 13** compares this to a transition-in, hold, transition-out pattern.\r
- **Line 14** contrasts a persistent hide instruction, whose result stays in force until changed.\r
- **Line 15** is blank inside the comment.\r
- **Line 16** allows several bounded fullscreen periods for one window.\r
- **Line 17** separates paragraphs.\r
- **Line 18** considers a window style without controls.\r
- **Line 19** explains that no imaginary button should be clicked on that window.\r
- **Line 20** closes the comment.\r
\r
## Lines 21–37 — the fullscreen fields\r
\r
\`\`\`ts\r
export interface FullscreenAction extends ActionBase {\r
  kind: 'fullscreen';\r
  windowId: string;\r
  /** Seconds for the grow (and the shrink). Unset = auto, \`min(0.45, span / 2.5)\`, the same rule\r
   *  \`geometry.hideTransDur\` uses. Clamped so grow + shrink always fit inside the span. */\r
  transition?: number;\r
  /**\r
   * Hide the window's title bar while fullscreen, like macOS does — the bar's height ramps to 0 with the\r
   * grow and back on the shrink, so the content covers the entire desktop edge to edge.\r
   *\r
   * With the bar gone there's no green light left to click, so the RESTORE click is skipped (the\r
   * maximize one still happens — the bar is still there at that point). Same reasoning that excludes\r
   * \`plain\` windows from the close press.\r
   */\r
  hideBar?: boolean;\r
}\r
\r
\`\`\`\r
\r
- **Line 21** extends the base action fields with fullscreen-specific ones.\r
- **Line 22** narrows \`kind\` to the exact string \`fullscreen\`. This lets other code recognize the action variant.\r
- **Line 23** identifies the target window by ID rather than copying the window data.\r
- **Lines 24–25** document the transition's unit, automatic duration, and fitting rule. The named geometry helper implements the rule; the interface does not run \`min\`.\r
- **Line 26** makes a custom transition duration optional.\r
- **Line 27** opens the next field's explanation.\r
- **Lines 28–29** describe animating the title bar away and restoring it along with the window.\r
- **Line 30** is a blank comment line.\r
- **Line 31** explains skipping a restore click when there is no longer a button to click.\r
- **Line 32** distinguishes the initial maximize click, when the bar still exists.\r
- **Line 33** compares the same reasoning for plain windows.\r
- **Line 34** closes the comment.\r
- **Line 35** declares the optional on/off choice.\r
- **Line 36** closes the interface.\r
- **Line 37** is blank.\r
\r
This type remains in the source even though the resize action below is the newer authoring route described by this file. A retained type can represent older project data.\r
\r
## Lines 38–58 — a selection persists after its drag\r
\r
\`\`\`ts\r
/**\r
 * THE CURSOR DRAGS OUT A TEXT SELECTION in a code window — the one thing a code snippet pane does\r
 * over time, and the reason it isn't just a static image.\r
 *\r
 * **THE BLOCK IS THE DRAG.** \`duration\` is how long the cursor spends dragging the highlight out, so\r
 * the length you see on the timeline is the length of the motion — drag the block's edge and the drag\r
 * gets slower. Nothing else to set.\r
 *\r
 * The highlight then PERSISTS past the block, because that is what a selection does: it stays until\r
 * something replaces it. So a selection is one-way, like \`hideWindow\`, rather than a bounded span\r
 * like \`fullscreen\`. To clear one, author a later \`select\` whose \`from\` and \`to\` are the same\r
 * position — a zero-width selection, which is exactly what clicking once in an editor produces.\r
 *\r
 * (This replaced a first version where the block was how long the highlight stayed LIT and a separate\r
 * \`sweepDuration\` was the drag inside it. It made the one number on the timeline mean the thing you\r
 * were least likely to be adjusting, and left the actual motion length buried in a slider.)\r
 *\r
 * Positions are \`{line, ch}\` in the TAB-EXPANDED text (see \`CodePos\`), so \`ch\` is a visual column and\r
 * lines up with what the renderer draws. \`to\` before \`from\` is fine — the renderer normalises the\r
 * pair — so a right-to-left drag is authorable.\r
 */\r
\`\`\`\r
\r
- **Line 38** opens the comment.\r
- **Lines 39–40** introduce simulated text selection. The phrase “the one thing” is historical emphasis, not an exhaustive claim: this file also defines scrolling.\r
- **Line 41** separates paragraphs.\r
- **Line 42** assigns a different meaning to \`duration\`: the time spent dragging the selection out.\r
- **Line 43** relates the block's displayed width to drag duration.\r
- **Line 44** explains that a longer block means a slower drag over the same selection.\r
- **Line 45** is blank inside the comment.\r
- **Line 46** says the highlight remains after the dragging ends.\r
- **Line 47** calls that a one-way change rather than a bounded temporary state.\r
- **Lines 48–49** describe clearing by selecting a zero-width span: the same start and end position.\r
- **Line 50** separates paragraphs.\r
- **Lines 51–53** describe the previous design and why its extra sweep-duration setting was confusing. They are history, not current fields.\r
- **Line 54** is blank inside the comment.\r
- **Line 55** defines positions in tab-expanded text. A tab may occupy several displayed columns, so a visual column is not always the same as a raw string index.\r
- **Line 56** permits reversed endpoints and names normalization by the renderer.\r
- **Line 57** explains the benefit: selection can be dragged backward.\r
- **Line 58** closes the comment.\r
\r
## Lines 59–66 — selection endpoints\r
\r
\`\`\`ts\r
export interface SelectAction extends ActionBase {\r
  kind: 'select';\r
  /** The code window this selects inside. A non-code window has no text, so the action no-ops. */\r
  windowId: string;\r
  from: CodePos;\r
  to: CodePos;\r
}\r
\r
\`\`\`\r
\r
- **Line 59** extends the base action.\r
- **Line 60** fixes the variant to \`select\`.\r
- **Line 61** says a target without selectable code text yields no operation, often shortened to **no-op**.\r
- **Line 62** identifies the target window.\r
- **Line 63** stores the starting code position using the imported shape.\r
- **Line 64** stores the ending position using that same shape.\r
- **Line 65** closes the interface.\r
- **Line 66** is blank.\r
\r
\`from\` and \`to\` are object properties here, not JavaScript keywords performing a move by themselves.\r
\r
## Lines 67–80 — a scroll starts from the previous result\r
\r
\`\`\`ts\r
/**\r
 * THE CURSOR WHEEL-SCROLLS A CODE WINDOW. The pane eases from wherever it is to \`toLine\` over the\r
 * block's \`duration\`, and the mouse hovers over the pane for exactly that long — no press, no grab,\r
 * because a wheel scroll is neither.\r
 *\r
 * The block simply IS the scroll, the same way a \`SelectAction\`'s block is its drag. Where it differs\r
 * from a selection is that it FOLDS — each scroll starts from where the last one finished\r
 * (\`geometry.codeScrollAt\`), the same way \`MoveAction\` walks a window's position, so a second scroll\r
 * block means "and then a bit further" rather than an absolute position you have to recompute every\r
 * time you retime the first one.\r
 *\r
 * \`toLine\` is clamped to the real scroll range at render time, so a deliberately huge number is a\r
 * perfectly good way to author "scroll to the bottom" and stays correct if the snippet changes length.\r
 */\r
\`\`\`\r
\r
- **Line 67** opens the comment.\r
- **Line 68** describes moving from the current scroll position toward a target line.\r
- **Line 69** uses the action duration for both pane motion and cursor hovering.\r
- **Line 70** distinguishes a scroll from a button press or grab.\r
- **Line 71** is blank inside the comment.\r
- **Line 72** says the block's length represents the scroll movement.\r
- **Line 73** introduces a **fold**, processing changes in order while carrying the result into the next one.\r
- **Line 74** names \`codeScrollAt\` as the evaluator.\r
- **Lines 75–76** explain why a later scroll derives its starting position instead of requiring you to manually retime a second starting value. The stored \`toLine\` is still a target line, not a distance to add.\r
- **Line 77** is blank inside the comment.\r
- **Line 78** says the target is clamped to the actual available scroll range during evaluation.\r
- **Line 79** gives the practical use of a very large target: reach the bottom even if content length changes.\r
- **Line 80** closes the comment.\r
\r
## Lines 81–95 — scrolling and recording metadata\r
\r
\`\`\`ts\r
export interface ScrollAction extends ActionBase {\r
  kind: 'scroll';\r
  /** The window the mouse wheels over. Only a CODE window's text moves; on anything else (a recording,\r
   *  whose scroll is already in the pixels) the action is exactly "the mouse rests here and wheels". */\r
  windowId: string;\r
  /** CODE WINDOWS ONLY: the line that ends up at the TOP of the pane. Fractional is fine: it's a pixel\r
   *  offset in lines. Unset on other windows. */\r
  toLine?: number;\r
  /** Where the mouse rests while wheeling, content fractions. Unset = 0.62 / 0.45 (a hand on a wheel). */\r
  x?: number; y?: number;\r
  /** Recorded wheel travel in content px. Informational; moves nothing. */\r
  deltaY?: number;\r
  bake?: BakeLink;\r
}\r
\r
\`\`\`\r
\r
- **Line 81** starts the scroll-action shape.\r
- **Line 82** fixes its variant tag.\r
- **Lines 83–84** explain why a recording does not scroll its pixels a second time: that movement is already in its video.\r
- **Line 85** identifies the target window.\r
- **Lines 86–87** describe an optional top-line target, which may be fractional for smooth scrolling.\r
- **Line 88** declares it as an optional number.\r
- **Line 89** defines mouse position as fractions of the window's content area and documents fallback values.\r
- **Line 90** declares optional x and y on one source line. These are two separate fields; both use the same units.\r
- **Line 91** says recorded wheel distance is informational here.\r
- **Line 92** stores that optional distance.\r
- **Line 93** optionally connects the action to its original recording through \`BakeLink\`.\r
- **Line 94** closes the shape.\r
- **Line 95** is blank.\r
\r
## Lines 96–109 — bring a window forward\r
\r
\`\`\`ts\r
/**\r
 * BRING A WINDOW TO THE FRONT. A TRIGGER: the window is raised the instant the playhead reaches the\r
 * block's start (the z sweep in \`actionRuntime.compileProject\`); the block's length only sets how long the\r
 * mouse's click lingers. With \`click\` (the default) the cursor travels to the window and clicks its title\r
 * bar, like a real hand focusing a window; with \`click: false\` it pops forward on its own and the mouse\r
 * stays where it is.\r
 */\r
export interface RaiseAction extends ActionBase {\r
  kind: 'raise';\r
  windowId: string;\r
  /** Unset = true: the mouse goes to the window and clicks it. \`false\` = raise with no cursor. */\r
  click?: boolean;\r
}\r
\r
\`\`\`\r
\r
- **Line 96** opens the explanation.\r
- **Line 97** calls this a **trigger**, a change that happens at a particular instant.\r
- **Line 98** distinguishes the window's immediate layer-order change from the duration of the click animation. **Z-order** is front-to-back stacking order.\r
- **Line 99** describes the ordinary cursor click.\r
- **Line 100** describes disabling that click without disabling the raise.\r
- **Line 101** keeps the cursor where it was in that case.\r
- **Line 102** closes the comment.\r
- **Line 103** begins the interface and inherits timing from the base.\r
- **Line 104** identifies this variant as \`raise\`.\r
- **Line 105** identifies the window.\r
- **Line 106** documents an opt-out setting: missing means on, explicit false means off.\r
- **Line 107** encodes that optional boolean. Missing is not automatically false simply because it is optional.\r
- **Line 108** closes the shape.\r
- **Line 109** is blank.\r
\r
## Lines 110–122 — jump the decorative REC clock\r
\r
\`\`\`ts\r
/**\r
 * JUMP A WEBCAM WINDOW'S REC TIMER FORWARD by \`by\` seconds — the badge's clock skips ahead, as a cut in a\r
 * recording would. \`instant\` (unset = true) = the whole jump at \`start\`, the block being just the marker;\r
 * \`false\` = the timer runs ahead over the block's length. Authored from the window (Inspector ▸ its actions);\r
 * no cursor. Compiles to \`Clip.recJumps\`; read by \`geometry.recClockAt\`.\r
 */\r
export interface RecJumpAction extends ActionBase {\r
  kind: 'recJump';\r
  windowId: string;\r
  by: number;\r
  instant?: boolean;\r
}\r
\r
\`\`\`\r
\r
- **Line 110** opens the comment.\r
- **Line 111** describes a jump of the displayed recorder clock, not a seek of the underlying video.\r
- **Line 112** describes immediate application at action start.\r
- **Line 113** describes spreading the clock advance across the action's duration instead.\r
- **Line 114** names the compiled data and its reader, and says this action does not involve the cursor.\r
- **Line 115** closes the comment.\r
- **Line 116** extends the base action.\r
- **Line 117** fixes the tag to \`recJump\`.\r
- **Line 118** identifies the target window.\r
- **Line 119** stores the jump amount in seconds. \`number\` itself does not enforce “forward”; this is the intended meaning stated by the comment.\r
- **Line 120** stores the optional instant/gradual choice.\r
- **Line 121** closes the shape.\r
- **Line 122** is blank.\r
\r
## Lines 123–135 — A setting change\r
\r
\`\`\`ts\r
/**\r
 * A SETTING CHANGE (2026-11-15, on request: "change the wallpaper in a break"): from its first frame the desktop's settings —\r
 * every field of the desktop's groups (\`desktopFields.DESKTOP_GROUP_FIELDS\`: wallpaper, desktop icons, dock, window style and\r
 * theme, cursor look, sounds) plus the theme's name — take the values it holds; a field it leaves out stays as it was. It\r
 * SWITCHES, never eases, and holds after its end until a later setting change. Put inside a break, the switch happens across\r
 * the jump. Folded over the project at a time by \`geometry/settings.projectAt\` — both renderers draw from that.\r
 */\r
export interface SettingsAction extends ActionBase {\r
  kind: 'settings';\r
  /** The settings it changes, each a whole top-level field (\`cursor\`: its look only — never its park / hide regions). */\r
  values: Record<string, unknown>;\r
}\r
\r
\`\`\`\r
\r
A **setting change** switches the desktop's look from its first frame: whatever desktop fields its \`values\` hold (the wallpaper, the dock, the window style…) replace the project's own, and stay until a later setting change. It never eases — it switches.\r
\r
## Lines 136–143 — subtitle hiding\r
\r
\`\`\`ts\r
/** Blanks subtitles over its own span — the action-model form of \`SubtitleHideRegion\`, so hidden\r
 *  stretches are dragged on the timeline instead of typed as numbers. */\r
export interface SubtitleHideAction extends ActionBase {\r
  kind: 'subtitleHide';\r
  /** Unset = every track. */\r
  trackId?: string;\r
}\r
\r
\`\`\`\r
\r
- **Lines 123–124** describe a hidden interval authored as a draggable action rather than an older hidden-region record.\r
- **Line 125** inherits start and duration from the base action.\r
- **Line 126** identifies the action kind.\r
- **Line 127** gives the missing-target rule: affect every subtitle track.\r
- **Line 128** permits a particular track ID instead.\r
- **Line 129** closes the action shape.\r
- **Line 130** is blank.\r
\r
## Lines 144–155 — a subtitle clip is an action\r
\r
\`\`\`ts\r
/**\r
 * A SUBTITLE CLIP: \`text\` on the subtitle track \`trackId\`, shown for the block's span — at the cursor or at the bottom\r
 * of the frame, as its track says (\`SubtitleTrack.place\`). With \`words\` (a transcription or a spoken take filled it) the\r
 * text comes in ONE WORD AT A TIME at each word's \`start\`, in seconds from the clip's start; without, it shows whole.\r
 */\r
export interface SubtitleAction extends ActionBase {\r
  kind: 'subtitle';\r
  trackId: string;\r
  text: string;\r
  words?: SubtitleWord[];\r
}\r
\r
\`\`\`\r
\r
- **Lines 131–135** explain the action: some text, on one subtitle track, shown for the block's span. The track's \`place\` decides whether it shows at the cursor or at the bottom of the frame. If \`words\` are present, the text arrives one word at a time, each at that word's \`start\`; without them it shows whole.\r
- **Line 136** extends the base action, so the block has a start and a length like every other block on the timeline.\r
- **Line 137** fixes the kind to \`subtitle\`.\r
- **Line 138** names the subtitle track by ID instead of copying the track. The track holds the look; the clip holds the words.\r
- **Line 139** is the text itself.\r
- **Line 140** makes the word timings optional. \`SubtitleWord[]\` is the imported shape from line 5. Here each word's \`start\` counts from the clip's start, not from the audio file.\r
- **Line 141** closes the interface.\r
- **Line 142** is blank.\r
\r
Nothing here shows the text. Geometry reads these actions later and the renderers draw the bubble.\r
\r
## Lines 156–178 — a track's mix and its duck\r
\r
\`\`\`ts\r
/** One audio track's mix (Timeline Inspector ▸ Audio). \`db\` unset = 0 dB. A soloed track silences every unsoloed one.\r
 *  \`duck\`: the track dips while other tracks make sound (lib/ducking). */\r
export interface TrackMix { db?: number; muted?: boolean; solo?: boolean; duck?: TrackDuck }\r
\r
/**\r
 * AUDIO DUCKING (DaVinci Fairlight's Ducker, lib/ducking): the track's level drops by \`db\` while the tracks it listens to\r
 * (\`by\`, its sidechain; \`-1\` = A0, the windows' bus) are louder than \`threshold\`. The dip glides in over \`attack\`, stays\r
 * \`hold\` seconds after they go quiet, and glides back over \`release\`. Unset fields = \`ducking.DUCK_DEFAULT\`.\r
 */\r
export interface TrackDuck {\r
  by: number[];\r
  /** Switched off in its settings — kept, so switching it on again brings them back. */\r
  off?: boolean;\r
  /** How far the track dips, dB (≤ 0). */\r
  db?: number;\r
  /** The level (dBFS, RMS) the listened tracks must reach to duck. */\r
  threshold?: number;\r
  /** Seconds. */\r
  attack?: number;\r
  hold?: number;\r
  release?: number;\r
}\r
\r
\`\`\`\r
\r
- **Lines 143–144** explain an audio track's mix. **dB**, decibels, measure gain logarithmically; 0 dB means unchanged level, not silence. **Solo** means listening only to the soloed tracks, so a soloed track silences every unsoloed one. The second line points at \`duck\`.\r
- **Line 145** defines four optional fields on one line: \`db\` for level, \`muted\` for silence, \`solo\` for solo selection, and \`duck\` for ducking. It does not extend \`ActionBase\`, so it is not a timeline action with start and duration.\r
- **Line 146** is blank.\r
- **Lines 147–151** explain **ducking**, the way DaVinci's Fairlight ducker works: the track's level drops while other tracks — its **sidechain**, the tracks it listens to — are louder than a threshold. Attack, hold and release say how the dip moves in and out. \`-1\` names A0, the windows' bus.\r
- **Line 152** begins \`TrackDuck\`.\r
- **Line 153** is the only required field: the tracks it listens to.\r
- **Lines 154–155** are the off switch: a duck switched off in the mixer's dropdown keeps its settings, so switching it on again brings them back.\r
- **Lines 156–163** are the optional settings, each with its unit: the depth in dB, the threshold in dBFS, and three times in seconds. Unset fields take \`ducking.DUCK_DEFAULT\`.\r
- **Line 164** closes the interface.\r
- **Line 165** is blank.\r
\r
## Lines 179–207 — resize is a lasting change\r
\r
\`\`\`ts\r
/**\r
 * RESIZE A WINDOW (Inspector ▸ Sizing, dragged onto the timeline; it replaced the \`fullscreen\` action as the thing to\r
 * author). Like a \`move\`, it CHANGES the window from its start onward: over the block the window's content goes from\r
 * the size it has to \`w\` × \`h\` (and its media scale to \`scale\`), the mouse dragging its bottom-right corner — the\r
 * top-left stays put, as when you drag a real window's corner. \`full\` instead maximises it (the mouse clicks the green\r
 * light; \`hideBar\` hides the title bar while full) until a later resize gives it a size again, which restores it.\r
 */\r
export interface ResizeAction extends ActionBase {\r
  kind: 'resize';\r
  windowId: string;\r
  full?: boolean;\r
  /** A MAXIMISED place (2026-11-02): the window box fills this rect — desktop fractions, its top-left and size — instead of\r
   *  the whole desktop, with square corners and no shadow (a real maximised window: the work area, the taskbar left\r
   *  clear). A recorded maximise carries it. */\r
  fullRect?: import('./actions').FullRect;\r
  w?: number;\r
  h?: number;\r
  scale?: number;\r
  hideBar?: boolean;\r
  /** The shape of the resize (unset = the house ease in-out). */\r
  ease?: EaseCurve;\r
  /** NO HAND: the resize plays but the mouse doesn't do it (a keyboard snap; a recorded edge drag whose move carries the\r
   *  hand). Unset = the mouse drags the bottom-right corner. */\r
  noHand?: boolean;\r
  /** KEYED (plans/action-keyframes.md): W / H (content px) and Scale (×) each on its own F-curve, times from \`start\`; a\r
   *  hollow key holds the size the window has when the resize begins. \`w\` / \`h\` / \`scale\` / \`ease\` are then not read. A\r
   *  fullscreen resize (\`full\`) is never keyed. */\r
  keys?: ChannelKeys;\r
}\r
\`\`\`\r
\r
- **Line 166** opens the final comment.\r
- **Line 167** names resizing as the newer authoring route for this capability.\r
- **Line 168** explains its lasting effect: after the movement ends, the changed size remains.\r
- **Line 169** gives the width, height, and media-scale targets and describes dragging a corner.\r
- **Line 170** keeps the opposite corner fixed and introduces maximization with \`full\`.\r
- **Line 171** says fullscreen here persists until a later resize, unlike the bounded \`FullscreenAction\` at the top of the file.\r
- **Line 172** closes the comment.\r
- **Line 173** begins the interface, inheriting shared action fields.\r
- **Line 174** fixes the kind to \`resize\`.\r
- **Line 175** identifies the window.\r
- **Line 176** optionally requests maximization.\r
- **Line 177** optionally gives target content width in pixels.\r
- **Line 178** optionally gives target content height in pixels.\r
- **Line 179** optionally gives target media scale as a multiplier.\r
- **Line 180** optionally hides the bar while full.\r
- **Line 181** documents the default timing feel.\r
- **Line 182** optionally stores custom Bezier timing handles using the shared \`EaseCurve\` type.\r
- **Lines 183–184** describe **no hand**: the resize still plays, but ScreenPlay's mouse does not perform it — for a keyboard snap, or a recorded edge drag whose move already carries the hand.\r
- **Line 185** stores it as an optional boolean; unset means the mouse drags the bottom-right corner.\r
- **Line 186** introduces keyed channels. An **F-curve** describes how one numeric value changes with time. Key times are relative to the action's start.\r
- **Line 187** explains **hollow keys**, whose value comes from the state at the start, and says keyed evaluation replaces the ordinary target/ease fields.\r
- **Line 188** excludes fullscreen resize from keyed behavior. This is a consumer rule; these optional fields alone do not express every forbidden combination to TypeScript.\r
- **Line 189** stores the optional channel-to-key-list structure.\r
- **Line 190** closes the final interface.\r
\r
## Lines 208–219 — a desktop icon changes its picture\r
\r
\`\`\`ts\r
\r
/**\r
 * CHANGE ICON (Inspector ▸ Desktop ▸ Change icon, the selected desktop icon's grip): from its start, desktop icon \`folderId\`\r
 * shows \`frame\` — 0 = its own picture, 1… = \`frames[frame - 1]\` (its sprite frames, \`DesktopFolder.frames\`), or\r
 * \`ICON_HIDDEN\` (−1) = the icon is invisible: picture and name both gone, until a later change shows it.\r
 */\r
export interface IconFrameAction extends ActionBase {\r
  kind: 'iconFrame';\r
  /** The desktop icon that changes. '' = none picked yet. */\r
  folderId: string;\r
  frame: number;\r
}\r
\`\`\`\r
\r
- **Line 208** is blank.\r
- **Lines 209–213** explain Change icon. A desktop icon can hold several pictures, its **sprite frames** (\`DesktopFolder.frames\`); from the block's start the icon shows \`frame\`, or nothing at all when \`frame\` is −1 (\`ICON_HIDDEN\`), until a later change.\r
- **Line 214** declares the interface; it inherits \`id\`, \`kind\`, \`start\` and \`duration\` from \`ActionBase\`.\r
- **Line 215** fixes the kind to \`'iconFrame'\`.\r
- **Lines 216–217** name the icon that changes by its id; an empty string means none was picked yet.\r
- **Line 218** is the frame: 0 is the icon's own picture, 1 the first extra frame, −1 invisible.\r
- **Line 219** closes the interface.\r
\r
\`geometry.folderIconAt\` reads these actions to find the picture at a time, and \`geometry.folderRects\` leaves an invisible icon out of both renderers.\r
\r
## Try it — reason about the end of a block\r
\r
These are practice JavaScript objects, not inserted project actions. Run them in this course page's developer console if you want to inspect them.\r
\r
\`\`\`js\r
const practiceFullscreen = {\r
  id: 'full-1', kind: 'fullscreen', windowId: 'window-1', start: 2, duration: 3\r
};\r
const practiceResize = {\r
  id: 'size-1', kind: 'resize', windowId: 'window-1', start: 2, duration: 3, full: true\r
};\r
console.log(practiceFullscreen.start + practiceFullscreen.duration);\r
console.log(practiceResize.start + practiceResize.duration);\r
\`\`\`\r
\r
**Expected:** both print \`5\`. That arithmetic only finds their block ends. According to the action meanings, the first restores after its bounded span; the second changes the window into a maximized state that remains until another resize changes it. The object fields alone do not perform that evaluation.\r
\r
Now inspect a false-versus-missing default:\r
\r
\`\`\`js\r
const practiceRaise = { id: 'raise-1', kind: 'raise', windowId: 'window-1', start: 1, duration: 0.3 };\r
console.log(practiceRaise.click);\r
practiceRaise.click = false;\r
console.log(practiceRaise.click);\r
\`\`\`\r
\r
**Expected:** \`undefined\`, then \`false\`. The documented raise rule treats those differently: missing means click normally; false explicitly disables the click.\r
\r
**If it did not work:** paste the JavaScript objects rather than interfaces. Reload only the course tab to clear existing practice names.\r
\r
## Check yourself\r
\r
1. Why is \`duration\` not repeated inside each action interface?\r
2. Does a text highlight necessarily disappear when its select block ends?\r
3. Does \`deltaY\` scroll the pixels of a recording again?\r
4. Does \`TrackMix\` inherit start and duration?\r
5. What distinguishes bounded fullscreen from resize-to-fullscreen?\r
\r
**Answers:** the base supplies it; no; no; no; the former restores at the end of its span, while the latter persists until changed.\r
\r
## What you learned\r
\r
You can now read every field in this file and explain why the same basic timing fields mean different things for different action kinds. You also know why type declarations, evaluator rules, and editor controls must not be mistaken for one another.\r
`,Me="# media.ts — the shapes of media, layers, and nested timelines\r\n\r\nSource: `src/lib/types/media.ts`\r\n\r\nThis lesson quotes every source line from 1 through 226, the last nonblank line, in order. The numbers belong to the source file, not this lesson. Blank lines, comments, imports, and closing braces are included. If the source changes, the quotations and numbers must be checked again.\r\n\r\nA **media asset** describes a source in the media pool: a video, image, or sound. A **clip** is a placement on a timeline. Several clips can use the same asset without making several copies of its bytes. A **composition**, or **comp**, is a smaller timeline used as one window's content. A **layer** is one piece of that composition's picture.\r\n\r\nThis file contains **TypeScript types**: descriptions of allowed values. It does not load files, play sounds, draw text, or save projects. Those are **runtime** jobs, meaning work done while the application runs. Type declarations disappear when TypeScript is turned into JavaScript. A comment saying “default 1” does not put `1` into an object.\r\n\r\nKeep these clocks and rulers separate:\r\n\r\n- **Source seconds** count from the beginning of a media file.\r\n- **Timeline seconds** locate a moment in the edited sequence.\r\n- **Clip-local seconds** count from a clip's start.\r\n- **Sticky content seconds** count from the end of the note's entrance animation. We will check this carefully because one comment below calls them clip-local seconds.\r\n- **Pixels**, abbreviated **px**, measure picture dimensions. Comp pixels belong to the comp's coordinate system, not necessarily to individual dots on your physical monitor.\r\n- A **fraction** such as `0.25` means one quarter. A **multiplier** such as `2` means twice as much. Neither is automatically a number of pixels or seconds.\r\n\r\n## Lines 1–11 — names for the different kinds\r\n\r\n```ts\r\n// Types: media kinds, clip layers and effects, compositions, media assets.\r\nimport type { Clip } from './clip';\r\nimport type { StemPart } from './desktop';\r\nimport type { RecordingSource, SceneSource, SpeechSource } from './recordings';\r\nimport type { CompositeMode } from '../composite';\r\n\r\nexport type MediaKind = 'video' | 'image' | 'audio';\r\n/** A clip is backed by a media asset, a synthetic 'drag' item, a 'comp' (nested timeline), a 'sticky'\r\n *  note, or an 'adjust' (adjustment) layer. */\r\n\r\nexport type ClipKind = MediaKind | 'drag' | 'comp' | 'sticky' | 'record' | 'code' | 'adjust' | 'text' | 'call';\r\n```\r\n\r\n- **Line 1** is a file-label comment. `//` makes the rest of that line a comment rather than an instruction.\r\n- **Line 2** brings in the name `Clip` for type checking. `import type` does not run the other file to obtain a value. The braces name the imported type; `from './clip'` points to the sibling `clip.ts` file. This imported shape will describe a composition's inner clips.\r\n- **Line 3** imports `StemPart`. A **stem** is an isolated musical part, such as drums or vocals. `src/lib/types/desktop.ts` defines the choices as `'drums'`, `'bass'`, `'other'`, and `'vocals'`.\r\n- **Line 4** imports three shapes from `recordings.ts`. `RecordingSource` describes recording metadata and an event-log reference. `SceneSource` describes an authored scene and script. `SpeechSource` describes generated speech. These names describe information; importing them does not record or generate anything.\r\n- **Line 5** imports `CompositeMode`, the allowed text-layer blend modes.\r\n- **Line 6** is a blank separator.\r\n- **Line 7** declares a **type alias**, a name for a type expression. `export` lets other files import the name. `|` means “or.” Each quoted choice is a **string literal type**, meaning that exact text, not any string. `MediaKind` has exactly three choices. The semicolon ends the declaration.\r\n- **Lines 8–9** are a documentation comment, opened by `/**` and closed by `*/`. “Synthetic” means generated by the app rather than read from a source file. This comment gives examples, not the complete list of clip kinds.\r\n- **Line 10** separates the comment and alias.\r\n- **Line 11** contains the complete `ClipKind` list. `MediaKind` contributes video, image, and audio. `'drag'` is a simulated dragged item; `'comp'` is nested content; `'sticky'` is a note; `'record'` is the record-player widget; `'code'` is a code window; `'adjust'` changes the layers below it; `'text'` is a text layer; and `'call'` is a call window. In particular, `'record'` does not mean a video recording's file format. A recorded video asset still has `kind: 'video'`.\r\n\r\nThere are three media kinds but eleven clip kinds. A type alias does not construct a menu or a player. Other code decides what to do with those choices.\r\n\r\n## Lines 12–27 — the words and basic look of a text layer\r\n\r\n```ts\r\n\r\n/**\r\n * A TEXT layer's content and look (`kind: 'text'`) — a caption/title laid over the clips beneath it\r\n * inside a composition. Like an adjustment layer it carries no media; unlike one it draws rather than\r\n * grades, and it is a normal LAYER, so `compLayerRect` gives it the same position/scale/rotation\r\n * handling every other inner clip gets.\r\n */\r\nexport interface TextLayer {\r\n  text: string;\r\n  /** px in COMP space (so it scales with the comp like every other layer measurement). */\r\n  size?: number;\r\n  color?: string;\r\n  /** Raw CSS font-family string, same convention as `Project.titleFont`. Unset = the project's. */\r\n  font?: string;\r\n  weight?: number;\r\n  align?: 'left' | 'center' | 'right';\r\n```\r\n\r\n- **Line 12** is a blank separator.\r\n- **Line 13** opens a documentation comment.\r\n- **Line 14** describes this as a caption or title over other clips. The containing `Clip` has `kind: 'text'`; the `TextLayer` object itself has no `kind` property.\r\n- **Line 15** says no media file is needed. The words and their appearance are data stored on the clip.\r\n- **Line 16** contrasts drawing text with **grading**, meaning changing a picture's colour or blur. It names `compLayerRect`, a function that calculates a layer's position and size. **Scale** means a size multiplier; **rotation** means turning the layer.\r\n- **Line 17** finishes the explanation of shared placement handling. The current text branch of `renderCompositionToCanvas` uses `enterCompLayer`, which calls `compLayerRect`.\r\n- **Line 18** closes the comment.\r\n- **Line 19** starts an exported **interface**, an object shape with named **properties**, or fields. `{` opens the field list. This is not an object being created.\r\n- **Line 20** requires `text`. `string` means text such as `'A short title'`. The colon separates the property's name from its type. An empty string still satisfies the type, although `drawTextLayer` draws nothing for it.\r\n- **Line 21** specifies the unit of the next field: pixels in the composition's own picture space.\r\n- **Line 22** makes `size` an optional number. The `?` means it may be absent; it does not supply a value. `number` permits decimals and does not enforce a positive size.\r\n- **Line 23** makes the text colour optional. A colour is stored as text, for example `'#ffffff'`. TypeScript does not check whether that string is a usable colour.\r\n- **Line 24** documents a font-family string. **CSS** is the browser's style language; a font-family value such as `'Georgia, serif'` lists a preferred font and a fallback family. This is not the address of a font file.\r\n- **Line 25** declares that optional `font` string. Other code uses the project's title font when it is absent or empty.\r\n- **Line 26** allows optional numeric font `weight`: how light or bold the letters look. It is not a pixel size. For example, `700` normally requests bold text, subject to the chosen font.\r\n- **Line 27** allows three exact alignments. They place the text left, centred, or right within its layer. A value such as `'middle'` is not one of these choices.\r\n\r\n**Who owns the values?** `Clip.textLayer` holds this object; `src/lib/types/clip.ts` declares that link. `drawTextLayer` in `src/lib/canvasRenderer/composition.ts` reads it. That function currently uses size `64` with a minimum of `1`, weight `700`, alignment `'center'`, and white text when the corresponding setting is missing. These are drawing-time fallbacks, not assignments made by this interface, and a newly created layer may already contain explicit settings.\r\n\r\n## Lines 28–38 — spacing, shadow, and a background plate\r\n\r\n```ts\r\n  /** LINE SPACING as a multiple of `size`. Unset = 1.25. */\r\n  lineHeight?: number;\r\n  /** TRACKING — extra space between glyphs, px in comp space (0 = the font's own metrics). */\r\n  letterSpacing?: number;\r\n  /** Drop shadow behind the glyphs, so text stays legible over busy footage. Unset / `true` = the default (sized off the\r\n   *  text, `tokens.textShadow`); `false` = none; a `WindowShadow` = its own (px in comp space). */\r\n  shadow?: boolean | WindowShadow;\r\n  /** How the layer blends with the layers beneath it, DaVinci's Composite Mode (`lib/composite`). Unset = Normal. */\r\n  composite?: CompositeMode;\r\n  /** Optional plate behind the text (a CSS colour, e.g. `rgba(0,0,0,0.5)`); null/unset = none. */\r\n  background?: string | null;\r\n```\r\n\r\n- **Line 28** documents line spacing as a multiplier of the text size. At size `40`, a line-height multiplier of `1.25` produces a `50`-pixel line step.\r\n- **Line 29** declares the optional multiplier `lineHeight`. It is not itself a number of pixels. `drawTextLayer` actually applies the `1.25` fallback.\r\n- **Line 30** defines **tracking**, extra spacing between letters. A **glyph** is a drawn character shape. The font's **metrics** are its built-in measurements for spacing and size.\r\n- **Line 31** declares optional `letterSpacing` in comp pixels. The renderer uses `0` when it is absent. That means no extra tracking, not that letters have zero width.\r\n- **Line 32** describes a blurred shadow behind the letters, not behind the whole application window.\r\n- **Line 34** declares an optional boolean or `WindowShadow`. Missing and `true` use the default text shadow; `false` disables it; an object customises its blur, offset, opacity and optional colour.\r\n- **Line 37** introduces a **plate**, a filled shape behind the text. `rgba(0,0,0,0.5)` describes black with half opacity. **Opacity** is how solid something is: `0` is invisible and `1` is fully opaque.\r\n- **Line 38** combines two different permissions. `?` allows the property to be absent; `string | null` allows either a string or the explicit value `null` when provided. Here `null` means deliberately no plate. The renderer also skips an empty background string.\r\n\r\nReading an absent property gives JavaScript's `undefined`, meaning no value is supplied. `null` is a value deliberately written by someone. They are distinct, even when a drawing function treats both as “none.”\r\n\r\n## Lines 39–52 — how the plate is drawn\r\n\r\n```ts\r\n  /**\r\n   * Plate opacity, 0..1 (unset = 1). Kept SEPARATE from `background` so the colour picker can stay a\r\n   * plain `<input type=\"color\">` (which is hex-only and would silently drop an alpha channel) while\r\n   * the backdrop can still be a soft wash. Multiplies whatever alpha `background` itself carries.\r\n   */\r\n  bgOpacity?: number;\r\n  /** Plate corner radius, px in comp space. Unset = `min(padding, size * 0.35)`. */\r\n  bgRadius?: number;\r\n  /**\r\n   * PADDING around the text. Drives both the plate's inset AND the wrap width, and (for left/right\r\n   * alignment) how far the text sits off the layer edge. Px in comp space; unset = `size * 0.4`.\r\n   */\r\n  padding?: number;\r\n}\r\n```\r\n\r\n- **Line 39** opens the opacity explanation.\r\n- **Line 40** documents the intended range and fallback. Keeping opacity separate lets the colour and transparency be adjusted independently.\r\n- **Line 41** explains the motivation using an HTML colour input, a browser control. **Hex** colours such as `#336699` encode red, green, and blue amounts. The comment describes the project's plain picker assumption, not a promise about every browser's colour-input capabilities forever.\r\n- **Line 42** says that **alpha**, another word for an opacity component, is multiplied rather than replaced. A background with alpha `0.5` and `bgOpacity: 0.4` contributes alpha `0.2` before any containing layer opacity.\r\n- **Line 43** closes that comment.\r\n- **Line 44** declares optional `bgOpacity`. `drawTextLayer` supplies `1` when missing and **clamps**, or limits, it to `0..1`. The type itself does neither. An opacity of `0` does not erase the background colour setting.\r\n- **Line 45** documents corner radius, the amount of rounding. `min` means take the smaller value; `size * 0.35` means 35 percent of the font size.\r\n- **Line 46** declares optional `bgRadius` in comp pixels. The renderer also keeps the radius nonnegative and no larger than half the plate's smaller dimension. The comment's formula is the starting fallback, not the entire calculation.\r\n- **Line 47** opens the padding explanation.\r\n- **Line 48** describes **padding**, space around the words. **Wrapping** moves words to another line when they do not fit the available width. Padding affects both the plate's surrounding space and that available width.\r\n- **Line 49** adds that left/right alignment sits inward from the layer edge by this padding. The default is 40 percent of the text size, in comp pixels.\r\n- **Line 50** closes the comment.\r\n- **Line 51** declares optional `padding`. The renderer clamps it to at least zero. A supplied `0` stays zero rather than being replaced by the default.\r\n- **Line 52** closes `TextLayer`. Closing this brace does not draw the text or its plate.\r\n\r\nThese fallback and multiplication claims are checked against `drawTextLayer` in `src/lib/canvasRenderer/composition.ts`, including its separate saved drawing state for the plate. Plate opacity does not directly change the text colour's opacity.\r\n\r\n## Lines 53–69 — effects and their unchanged values\r\n\r\n```ts\r\n\r\n/**\r\n * Colour/blur grade. On a normal clip it affects only that clip; on an **adjustment layer**\r\n * (`kind: 'adjust'`) it affects everything BELOW it in the composition, Premiere-style.\r\n * All are \"no-op at the identity value\" so an empty object changes nothing.\r\n */\r\nexport interface ClipEffects {\r\n  brightness?: number;  // 1 = unchanged\r\n  contrast?: number;    // 1\r\n  saturate?: number;    // 1 (0 = greyscale)\r\n  hueRotate?: number;   // degrees, 0\r\n  blur?: number;        // px, 0\r\n  grayscale?: number;   // 0..1\r\n  tint?: string | null; // colour washed over the image (composited source-atop, so it never tints empty pixels)\r\n  tintAmount?: number;  // 0..1\r\n  /** How strongly the whole grade is mixed in (adjustment layers blend filtered over unfiltered). */\r\n  strength?: number;    // 0..1, default 1\r\n```\r\n\r\n- **Line 53** is a separator.\r\n- **Line 54** opens the effects documentation.\r\n- **Line 55** explains an ordinary clip's grade. It belongs to that clip, not the shared media asset, so two placements of the same source can have different effects.\r\n- **Line 56** explains an adjustment layer: it changes the picture already drawn beneath it. “Premiere-style” is a comparison with a video editor, not an imported dependency.\r\n- **Line 57** uses two technical terms. A **no-op** is an operation that changes nothing. An **identity value** is a setting that leaves the picture unchanged, such as brightness `1`. An empty object `{}` contains no effect settings.\r\n- **Line 58** closes the comment.\r\n- **Line 59** starts the exported effects shape. Every field in this interface is optional.\r\n- **Line 60** declares `brightness`, a multiplier. `1` is unchanged; `0` gives black for the affected picture. The inline `//` text is a comment, not a default assignment.\r\n- **Line 61** declares `contrast`, the separation between light and dark tones. Its unchanged multiplier is `1`.\r\n- **Line 62** declares `saturate`, colour intensity. `1` is unchanged, while `0` removes colour. This exact property name is `saturate`, not `saturation`.\r\n- **Line 63** declares `hueRotate`. **Hue** is the colour family, such as red or blue. Its rotation is in degrees, with `0` unchanged and a full turn being `360` degrees. It does not rotate the clip's rectangle.\r\n- **Line 64** declares `blur`, a blur length in pixels; `0` means none. Runtime callers scale the length for their drawing space, so it is not an unchanging number of physical monitor pixels.\r\n- **Line 65** declares `grayscale`, how much colour to remove: `0` means no removal, `1` means fully grey. This overlaps visually with saturation but is a separate setting.\r\n- **Line 66** declares optional `tint`, a colour string or explicit `null`. A tint is a colour wash. **Compositing** means combining pictures. **Source-atop** places the new colour only where the destination picture already has coverage; it does not create a coloured rectangle in completely transparent space.\r\n- **Line 67** declares optional `tintAmount`, the wash's opacity fraction. The rendering code uses `1` when a tint exists but its amount is absent. Without a tint colour, this number alone paints no wash.\r\n- **Line 68** describes mixing the changed picture with the original, specifically mentioning adjustment layers.\r\n- **Line 69** declares optional `strength`, intended as a `0..1` fraction, with a drawing-time fallback of `1`. Again, the declaration is not a range check.\r\n\r\n**Important runtime qualification:** `cssFilterFor` in `src/lib/canvasRenderer/composition.ts` builds the brightness/contrast/saturation/hue/blur/greyscale filter. Tint and strength are handled separately. The adjustment-layer branch blends a filtered copy over the original and scales tint by strength. The ordinary transformed inner-media branch instead scales the drawn picture's opacity when a grade exists; that is not the same as blending with an unfiltered copy. In `applyClipFx`, strength controls the filter mix, but tint has its own amount. Therefore, do not assume `strength: 0` universally disables every field in this shape. This lesson describes the current code, not an idealized promise from the comment.\r\n\r\n## Lines 70–80 — pixel blocks and a crop rectangle\r\n\r\n```ts\r\n  /**\r\n   * CENSOR PIXELATION — the block size in destination px (0/undefined = off). Deliberately NOT part of\r\n   * `cssFilterFor`: there is no CSS filter for this, so it's a resample (draw small, draw back up with\r\n   * smoothing off) applied by `canvasRenderer.applyClipFx`. Because it's measured in DESTINATION px,\r\n   * the blocks stay square and the same size on screen however the source is scaled or cropped.\r\n   */\r\n  pixelate?: number;\r\n}\r\n\r\n/** Premiere-style Crop: each side trimmed by a FRACTION of the layer (0 = untouched, 0.5 = half gone). */\r\nexport interface CropRect { left: number; right: number; top: number; bottom: number }\r\n```\r\n\r\n- **Line 70** opens the pixelation comment.\r\n- **Line 71** describes replacing detail with larger square blocks. The setting is a destination-space block size, not a percentage of the original video. Missing or zero means off.\r\n- **Line 72** explains **resampling**, making a new image from samples of another image. CSS's ordinary filter string does not provide this pixel-block effect.\r\n- **Line 73** describes drawing a smaller picture back at a larger size with **smoothing** disabled, so its sample edges remain blocky. It names the separate implementation.\r\n- **Line 74** explains the goal: source resizing and cropping should not stretch the blocks into source-shaped rectangles. This is not a claim that a camera zoom or higher-resolution export can never change their device-pixel size.\r\n- **Line 75** closes the comment.\r\n- **Line 76** declares optional numeric `pixelate`. In `applyClipFx`, positive values trigger pixelation before grading; the value is multiplied by the drawing scale, and the grid is anchored in desktop coordinates. That code does not turn it off merely because grade strength is zero.\r\n- **Line 77** closes `ClipEffects`.\r\n- **Line 78** separates the interfaces.\r\n- **Line 79** documents cropping as edge fractions. Removing half from the left is `left: 0.5`, not `left: 50`.\r\n- **Line 80** defines all four required `CropRect` fields on one line. `left` and `right` are fractions of layer width; `top` and `bottom` are fractions of layer height. The braces enclose the shape and the semicolons separate fields. None has `?`, so a typed crop object must supply all four numbers, even if three are zero.\r\n\r\n`Clip.cropRect` holds the crop settings. In the transformed-media branch of `renderCompositionToCanvas`, cropping masks edges without moving or resizing the layer. **Masking** means hiding pixels outside an allowed region. A 200-pixel-wide layer cropped by `0.25` on the left and `0.10` on the right has `200 × (1 − 0.25 − 0.10) = 130` pixels of width left visible. The type does not prevent opposing fractions from removing the entire picture.\r\n\r\n**Scope matters:** the current adjustment-layer and inner-media grade branches do not call `applyClipFx` for pixelation. Accepting `pixelate` in a `ClipEffects` object does not prove that every kind of layer renders it. The current implementation cited here is `src/lib/canvasRenderer/composition.ts`.\r\n\r\n## Lines 81–85 — a position in code text\r\n\r\n```ts\r\n\r\n/** A caret position in a code snippet: zero-based `line`, and `ch` = a COLUMN in the tab-EXPANDED\r\n *  text, so it counts the same visual columns the renderer draws (a tab is several). `ch` past the\r\n *  end of its line clamps to the line end, which is what makes \"select to the end\" easy to author. */\r\nexport interface CodePos { line: number; ch: number }\r\n```\r\n\r\n- **Line 81** is a separator.\r\n- **Line 82** introduces a **caret**, the thin insertion mark in text. **Zero-based** counting starts at `0`, so line `0` is the first line. `ch` is a column in text after tab expansion, not a horizontal pixel coordinate.\r\n- **Line 83** says a tab can occupy several columns. In `expandTabs`, a tab advances to the next tab stop. With stops every four columns, a tab after one ordinary letter adds three spaces, not four.\r\n- **Line 84** describes clamping beyond the line end. That work belongs to `clampCodePos`; merely declaring an interface does not clamp anything.\r\n- **Line 85** requires `line` and `ch`, both numbers. `line` selects a row of the snippet; `ch` selects a position along that row. Both use zero-based coordinates. The type does not require integers or prevent negative numbers.\r\n\r\n`src/lib/geometry/code.ts` expands tabs, rounds and clamps positions, and converts internal coordinates to one-based line/column labels for display. Its columns use JavaScript string lengths after expansion. Those lengths count internal text units, so a complex Unicode character is not guaranteed to occupy exactly one such unit. Do not generalize the comment into a universal rule for every writing system.\r\n\r\n## Lines 86–102 — a selection's drag interval is not its lifetime\r\n\r\n```ts\r\n\r\n/**\r\n * A stretch of a code window's text being SELECTED by the simulated cursor — compiled onto the clip\r\n * from a `SelectAction` (`actionRuntime`), never authored on the clip directly.\r\n *\r\n * Times are clip-local seconds. `[start, end]` IS THE DRAG: the highlight grows across it and the\r\n * cursor is held for exactly that long. After `end` the selection simply STAYS — it is not a span\r\n * that expires — until another selection on the same window replaces it, the way a real selection\r\n * sits there until you click somewhere else.\r\n */\r\nexport interface CodeSelection {\r\n  id: string;\r\n  from: CodePos;\r\n  to: CodePos;\r\n  start: number;\r\n  end: number;\r\n}\r\n```\r\n\r\n- **Line 86** is blank.\r\n- **Line 87** opens the comment.\r\n- **Line 88** describes the simulated selection, not selection in your real code editor. Here **compiled** means converted from editable actions into data the renderer can use; it is a different job from compiling TypeScript.\r\n- **Line 89** identifies the authoring owner: a `SelectAction`. `actionRuntime` derives a clip's `codeSelections` from actions. The interface cannot itself forbid someone from manually writing those fields.\r\n- **Line 90** is a blank line inside the comment.\r\n- **Line 91** defines the clock and interval: seconds since the code clip started, with the drag occurring from `start` to `end`.\r\n- **Line 92** distinguishes the drag finishing from the highlight disappearing. The type does not schedule the mouse; cursor behavior is implemented elsewhere.\r\n- **Line 93** says a later selection replaces the earlier selection on the same window.\r\n- **Line 94** gives the real-editor comparison. It does not listen for a real mouse click on this declaration.\r\n- **Line 95** closes the comment.\r\n- **Line 96** opens `CodeSelection`.\r\n- **Line 97** requires an identifier string. In the action compiler it comes from the originating select action's ID.\r\n- **Line 98** requires `from`, a nested `CodePos` object describing one endpoint. It is not a string ID pointing to a separately stored position.\r\n- **Line 99** requires `to`, the other endpoint. A reverse-direction drag is representable; the geometry code orders the endpoints when calculating the displayed range.\r\n- **Line 100** requires `start`, the beginning of the drag in clip-local seconds.\r\n- **Line 101** requires `end`, the drag's ending clip-local second. It is an endpoint, not a duration. Subtracting `start` gives the drag length for an ordinary valid interval.\r\n- **Line 102** closes the shape.\r\n\r\nChecked in `src/lib/actionRuntime/compile.ts` and `src/lib/geometry/code.ts`: `codeSelectionAt` chooses the most recently started selection, even after its `end`. With no later selection, it remains while that window is shown. A later selection with equal endpoints has zero width and acts like a caret rather than a highlighted span.\r\n\r\nFor a clip starting at timeline second `10`, a selection from local second `2` to `3` drags during timeline seconds `12` to `13`. It can still be highlighted at timeline second `14`. This example uses the code window's ordinary local clock, not a retimed media source clock.\r\n\r\n## Lines 103–113 — scrolling remembers the previous result\r\n\r\n```ts\r\n\r\n/**\r\n * THE MOUSE WHEELS A CODE WINDOW DOWN (or up) — compiled onto the clip from a `ScrollAction`\r\n * (`actionRuntime`), never authored on the clip directly. Times are clip-local seconds.\r\n *\r\n * `toLine` is the line the pane ENDS UP showing at the top, and scrolling is a FOLD: each one starts\r\n * from wherever the previous one left the pane, exactly like `MoveAction` walks a window's position.\r\n * That is what makes \"scroll down a bit, then a bit more\" two independent blocks you can drag around\r\n * rather than a single absolute track you have to keep re-deriving.\r\n */\r\nexport interface CodeScroll { id: string; start: number; end: number; toLine: number }\r\n```\r\n\r\n- **Line 103** separates declarations.\r\n- **Line 104** opens the scroll comment.\r\n- **Line 105** describes data derived from a mouse-wheel action. A **pane** here is the area displaying the code text.\r\n- **Line 106** places authoring in actions and specifies clip-local seconds again.\r\n- **Line 107** is a blank comment line.\r\n- **Line 108** names the destination and a **fold**: processing operations in order while carrying the previous result forward.\r\n- **Line 109** explains that each scroll starts at the previous scroll's result. It compares this with sequential window moves.\r\n- **Line 110** explains why scroll actions can be separate editable blocks.\r\n- **Line 111** finishes that explanation. `toLine` is still an absolute destination offset in the text, not a number of lines to add to the previous destination.\r\n- **Line 112** closes the comment.\r\n- **Line 113** requires four fields. `id` identifies the scroll action's compiled result. `start` begins the scroll and `end` finishes it, both in clip-local seconds. `toLine` is the target vertical offset in lines, with `0` at the beginning. It is not pixels or a duration; the number type also permits fractional line offsets.\r\n\r\n`codeScrollAt` in `src/lib/geometry/code.ts` sorts scrolls by start time, starts at offset zero, and moves toward each target. It clamps targets to the amount of text that can actually be scrolled. A short snippet that already fits does not scroll into an empty page. `src/lib/actionRuntime/compile.ts` only creates these text-scroll entries when a `ScrollAction` supplies `toLine`; an action can place the mouse without scrolling the code text.\r\n\r\n## Lines 114–124 — a sticky note's timed text\r\n\r\n```ts\r\n\r\n/** One timed line of text inside a sticky note. Times are clip-local seconds. Typed char-by-char over\r\n *  [start, …], held, then (unless the note is closing at `end`) highlighted + deleted near `end`. */\r\nexport interface StickySegment {\r\n  id: string; text: string; start: number; end: number;\r\n  /** The `clear` action that erases it (action model only) — the erase carries that action's approach. */\r\n  clearId?: string;\r\n  /** Per-line override of `clip.noteDeleteStyle` — highlight vs backspace erase for THIS line only. */\r\n  deleteStyle?: TextDeleteStyle;\r\n  /** Per-line erase-speed multiplier (default 1 = `clip.noteEraseSpeed`, itself default 1). 2 = twice as fast. */\r\n  eraseSpeed?: number;\r\n```\r\n\r\n- **Line 114** is a separator.\r\n- **Line 115** introduces one segment of note text. “Char-by-char” describes the typing effect. The implementation uses whole visible text units, called **graphemes**, rather than blindly cutting a complex character into internal pieces.\r\n- **Line 116** describes typing, holding, and erasing. The ellipsis here is literally in the source comment, not an omitted portion of this lesson. The bracketed notation is explanatory text, not an executable array.\r\n- **Line 117** opens `StickySegment`.\r\n- **Line 118** declares four required fields. `id` identifies the segment; compiled segments use their compose action's ID. `text` contains the words, not an address of a text file. `start` and `end` bound the segment's presence. See the clock correction below before interpreting those numbers.\r\n- **Line 119** documents a link to the action that clears this segment. **Approach** means the cursor's travel into that action, not part of the stored text.\r\n- **Line 120** allows a `clearId` string to be absent, because a segment need not have a clearing action. It points to an action ID, not another segment or a media asset.\r\n- **Line 121** explains a per-segment **override**, a local choice that takes precedence over a wider setting.\r\n- **Line 122** declares optional `deleteStyle` using `TextDeleteStyle`, an alias declared later in this file. Type names can be referenced before their declaration in this way.\r\n- **Line 123** describes erase speed. The wording about the default is shorthand; it must be checked against the actual fallback expression.\r\n- **Line 124** declares optional `eraseSpeed`, a multiplier rather than seconds. In `stickyPhases`, a supplied segment value replaces the clip setting; it is not multiplied by the clip setting. Missing uses `clip.noteEraseSpeed`, then `1`. The chosen value is clamped to `0.1..8`. A value of `2` requests twice the baseline erase rate where speed-based timing is used, subject to timing limits.\r\n\r\n**Clock correction:** line 115 says “clip-local seconds,” but `stickyTiming` and `stickyStateAt` in `src/lib/geometry/sticky.ts` actually interpret segment times as **content time**, after the entrance. `stickyStateAt` subtracts the entrance duration from clip-local time before comparing against `start` and `end`. `foldStickySegments` in `src/lib/actionRuntime/folds.ts` subtracts both the window's timeline start and its entrance when making these values. If a note starts at timeline `10`, enters for `0.5` seconds, and a segment starts at content `1`, that segment begins at timeline `11.5`, not `11`.\r\n\r\n**Speed correction:** the runtime fallback is segment speed, otherwise clip speed, otherwise `1`. Explicitly setting segment speed `1` does not mean “inherit whatever the clip says.” Explicit erase timing takes precedence when both compose endpoints and both erase endpoints are supplied and erasing is not skipped; erase endpoints alone do not activate that path.\r\n\r\n## Lines 125–142 — exact typing and erasing boundaries\r\n\r\n```ts\r\n  /**\r\n   * EXACT phase boundaries (content time), set ONLY by the action-model compiler\r\n   * (`actionRuntime.foldStickySegments`, from a `compose`/`clear` action pair) so a `compose`\r\n   * action's authored `duration` maps to the literal on-screen typing time and a `clear` action's\r\n   * authored `duration` maps to the literal erase time — with no travel folded into either. When\r\n   * present, `stickyPhases` uses these directly instead of budget-fitting typing/erase into\r\n   * `[start, end]` from a fixed chars-per-second rate (the legacy, directly-authored-segment\r\n   * behavior, still used when these are undefined). `composeStart`/`composeEnd` bound the typing;\r\n   * `eraseStart`/`eraseEnd` bound the erase (only set when a `clear` action targets this compose).\r\n   */\r\n  composeStart?: number;\r\n  composeEnd?: number;\r\n  eraseStart?: number;\r\n  eraseEnd?: number;\r\n}\r\n\r\n/** How typed text is erased: drag-select it all then delete in one go, or backspace it away char-by-char. */\r\nexport type TextDeleteStyle = 'highlight' | 'backspace';\r\n```\r\n\r\n- **Line 125** opens the timing comment.\r\n- **Line 126** introduces **phase boundaries**, the moments that separate stages such as typing and holding. It explicitly says content time, agreeing with the implementation rather than the earlier loose clock description.\r\n- **Line 127** identifies the producer, `foldStickySegments`, and the editable compose/clear actions from which it derives the data.\r\n- **Line 128** explains that an authored compose duration controls typing time.\r\n- **Line 129** explains the same relationship for erasing, without counting the cursor's travel as erasing time.\r\n- **Line 130** contrasts explicit boundaries with estimating how much time each stage can fit into a segment.\r\n- **Line 131** calls the estimated-rate path **legacy**, meaning behavior retained for older data.\r\n- **Line 132** says absent explicit values keep that older path usable. It also names the typing endpoints.\r\n- **Line 133** names the erase endpoints and says a targeting clear action supplies them.\r\n- **Line 134** closes the comment.\r\n- **Line 135** declares optional `composeStart`, the first typing content second.\r\n- **Line 136** declares optional `composeEnd`, the ending typing content second. The duration is their difference, not either endpoint alone.\r\n- **Line 137** declares optional `eraseStart`, the first erase content second.\r\n- **Line 138** declares optional `eraseEnd`, the ending erase content second.\r\n- **Line 139** closes `StickySegment`.\r\n- **Line 140** is a blank separator.\r\n- **Line 141** describes two erase styles. A drag-select highlights the range before removing it all at once; backspace removes text progressively.\r\n- **Line 142** exports the two exact strings as `TextDeleteStyle`. The alias does not run either animation.\r\n\r\n`Clip.textSegments` owns the segment array. `stickyPhases` checks for both compose endpoints before using explicit typing times, and needs both erase endpoints for the explicit erase path. The interface does not enforce these pairs or chronological ordering. The compiler also clamps boundaries and makes room for minimum intervals, including `0.05`-second minimums; “exact” does not mean invalid or overlapping input is reproduced without correction. The relevant sources are `src/lib/actionRuntime/folds.ts` and `src/lib/geometry/sticky.ts`.\r\n\r\n## Lines 143–151 — looping and the shared shadow shape\r\n\r\n```ts\r\n\r\n/** What a video/audio clip does when it outruns its source: freeze, restart, or bounce back and forth. */\r\nexport type LoopMode = 'off' | 'loop' | 'pingpong';\r\n/** What a media window shows where it has no clip (`canvasRenderer.compFillTime`): its backdrop, the last frame before the\r\n *  gap, or everything up to the gap looped / ping-ponged. */\r\nexport type GapFill = 'backdrop' | 'hold' | 'loop' | 'pingpong';\r\n\r\n/** Soft drop shadow: a window's, a desktop folder's icon, the dock's pill (THE one shape, edited by `action-properties/Shadow`). `blur`/`y` are px pre-scale; `opacity` is 0..1 of `color` (unset = black). */\r\nexport interface WindowShadow { blur: number; y: number; opacity: number; color?: string }\r\n```\r\n\r\n- **Line 143** is a separator.\r\n- **Line 144** describes running a clip longer than its available source. Picture and sound require different interpretations; see below.\r\n- **Line 145** declares three loop-mode strings. `'off'` means no repeat, not “hide the clip.” `'loop'` repeats the source span. `'pingpong'` makes the picture run forward and backward. `Clip.loopMode` stores the choice; this alias has no default assignment.\r\n- **Line 146** separates unrelated shapes.\r\n- **Line 150** documents a shared drop-shadow shape used by windows, folder icons, and the rounded dock background, called its pill. **Pre-scale** pixels are measurements before a caller multiplies them by the appropriate drawing scale. This comment names an editing component; it does not render that component.\r\n- **Line 151** requires three numeric fields. `blur` is shadow softness in pre-scale pixels. `y` is the vertical offset in those pixels, positive downward and negative upward. `opacity` is a unitless shadow-opacity fraction from `0` to `1`. There is no `x` offset; optional `color` supplies the shadow colour, with black used when it is missing. The name `WindowShadow` does not restrict its use to windows.\r\n\r\n**Loop nuance, verified:** `sourceTimeAt` in `src/lib/geometry/clipTime.ts` normally loops from the clip's in-point (`offset`) to the end of the media, not automatically to `MediaAsset.marks.out`. With mode missing, it uses `'off'` and holds the last picture sample just short of the source end. A separately authored time map takes priority over this ordinary mapping. `clipSources` in `src/lib/audioMix.ts` limits non-looping sound to the remaining source. Sound does not freeze as a continuously audible last sample. Both `'loop'` and `'pingpong'` repeat sound forward there; ping-pong's backward picture passes do not reverse the audio.\r\n\r\n**Shadow ownership, verified:** `src/lib/tokens.ts` contains `castShadow`, which multiplies `blur` and `y` by scale and applies the optional shadow colour (black by default) with clamped opacity. For windows, `windowShadow` selects the clip setting, otherwise the project setting, otherwise `DEFAULT_SHADOW` (`34`, `14`, `0.38`). An explicit `null` on the containing clip/project setting means no shadow. That optional/null permission is declared on the owner, not inside these three required fields.\r\n\r\n## Lines 152–171 — a composition owns inner clips\r\n\r\n```ts\r\n\r\n/**\r\n * A composition = a nested timeline rendered as a single window's content.\r\n * It's a \"project-shaped\" object (width/height/tracks/clips) so the same pure geometry\r\n * + renderer functions work on it. Chrome/look is inherited from the top-level project.\r\n * Windows-only: a comp has no cursor of its own.\r\n */\r\nexport interface Composition {\r\n  id: string;\r\n  name: string;\r\n  width: number;\r\n  height: number;\r\n  tracks: number;\r\n  /** How many of the BOTTOM tracks are AUDIO tracks (lib/compTracks): tracks `0 … audioTracks-1` hold audio clips only\r\n   *  (A1 = `audioTracks-1`, the one nearest the centre line), the rest hold pictures only (V1 = `audioTracks`). Unset on\r\n   *  a comp saved before the split: `state.ensureCompTracks` sorts its tracks on load. */\r\n  audioTracks?: number;\r\n  duration: number;\r\n  background: string | null;   // solid fill, or null = transparent\r\n  clips: Clip[];\r\n```\r\n\r\n- **Line 152** is a separator.\r\n- **Line 153** opens the comp comment.\r\n- **Line 154** defines a nested timeline: a timeline used inside another piece of the project.\r\n- **Line 155** describes shared fields that make it possible to reuse calculations. **Pure geometry** means calculations from inputs without changing project state. “Project-shaped” does not mean this interface contains every field of `Project`.\r\n- **Line 156** describes shared drawing helpers and **chrome**, the window frame, title bar, and similar decorations. `compProxy` in `src/lib/canvasRenderer/composition.ts` combines the top-level project's settings with the comp's dimensions, track count, and clips.\r\n- **Line 157** says there is no independent comp cursor. “Windows-only” here is not a requirement to run Microsoft Windows, and it does not mean modern comps cannot contain audio. The comp is content inside a window, not a whole extra desktop with its own mouse.\r\n- **Line 158** closes the comment.\r\n- **Line 159** begins `Composition`.\r\n- **Line 160** requires the comp's `id`, used as its identity in `project.compositions`. A containing clip refers to it through `compId`; it does not store this whole object in `compId`.\r\n- **Line 161** requires `name`, the human-readable label. Names need not be unique just because IDs should be.\r\n- **Line 162** requires `width`, the comp frame width in pixels.\r\n- **Line 163** requires `height`, the comp frame height in pixels. These are not necessarily the full project's dimensions or the displayed window size.\r\n- **Line 164** requires `tracks`, the total count of comp tracks, including both audio and picture tracks. A **track** is a timeline lane.\r\n- **Line 165** begins the rule for splitting that count: the lowest numbered tracks are audio tracks. The range starts at zero and stops just before `audioTracks`.\r\n- **Line 166** defines the display labels nearest the divider: A1 is the highest audio track, and V1 is the lowest picture track. The labels are not the raw zero-based track numbers.\r\n- **Line 167** explains loading old comps whose track split was not yet stored. Sorting those tracks is a runtime migration, not a side effect of reading this interface.\r\n- **Line 168** allows `audioTracks` to be missing for that compatibility. It counts audio lanes, not audio clips or sound channels.\r\n- **Line 169** requires `duration`, the composition's length in seconds. This is neither an absolute project end time nor a number of frames.\r\n- **Line 170** requires a `background` value, either a colour string or explicit `null` for transparency. Unlike `TextLayer.background`, this field has no `?`; a typed comp must supply it, even if the choice is `null`.\r\n- **Line 171** requires an array of `Clip` objects. `Clip[]` means zero or more complete clip-shaped values, so `[]` is allowed. This is an ownership relationship: the comp contains inner clip data. Each media-backed inner clip can separately point to a pool asset through its `mediaId`.\r\n\r\nFor `tracks: 4` and `audioTracks: 2`, the lanes are index `0` = A2, `1` = A1, `2` = V1, and `3` = V2. `src/lib/compTracks.ts` owns these calculations and classifies only `kind: 'audio'` clips as audio-side clips; a video with attached sound is still a picture-side clip. `ensureCompTracks` in `src/lib/state/compositions.svelte.ts` repairs overlaps and sorts old tracks through `ensureCompSides`.\r\n\r\n“Has no cursor of its own” also does not mean recorded takes lose their mouse information. The main project's single simulated cursor can use the recording actions associated with a take.\r\n\r\n## Lines 172–177 — gaps between a take's clips\r\n\r\n```ts\r\n  /** A TAKE's comp only: what its window shows BETWEEN take clips (plans/take-clip-timeline.md decision 1).\r\n   *  `background` (unset) = the window's background, the cursor travels on to the next clip; `hold` = the last frame\r\n   *  of the clip before holds, and so does the cursor; `ripple` = no gaps: edits pack each track's clips end to end\r\n   *  (`state.rippleTakeClips`). */\r\n  gapMode?: 'background' | 'hold' | 'ripple';\r\n}\r\n```\r\n\r\n- **Line 172** limits the setting's intended use to a take's composition. A **take** here is recorded or authored footage organized in a recording window. The comment cites a design decision; the type does not enforce that special ownership.\r\n- **Line 173** explains the default gap behavior and starts the hold behavior. `'background'` is a mode name, not a colour. It is distinct from the `background` property on line 170.\r\n- **Line 174** finishes hold: keep the previous clip's picture and associated cursor hold across a gap. **Ripple** means shifting clips to close gaps between them instead.\r\n- **Line 175** names the editing function that does the shifting and closes the comment.\r\n- **Line 176** allows one of three strings or absence. The type does not move clips or manufacture a previous frame. With nothing before a gap, there is no earlier take frame to hold.\r\n- **Line 177** closes `Composition`.\r\n\r\nThe setting is used by the take compiler and geometry, not by a second independent comp mouse. `src/lib/actionRuntime/compile.ts` derives `takeHold` for recording windows from this mode, and `src/lib/geometry/takes.ts` chooses the visible take view. The helper also holds the final take frame after the last clip; do not read “background between clips” as a guarantee that the tail after the final clip becomes blank.\r\n\r\n`setTakeGapMode` in `src/lib/state/takeEdit.ts` represents `'background'` by removing the explicit mode value. Its `rippleTakeClips` works per track: when closing gaps, track zero starts from zero, other tracks preserve their first clip's starting point, and the later clips pack together. During an unfinished edit it can just push overlaps apart rather than immediately close every gap. The type comment summarizes the result, not all those editing rules.\r\n\r\n## Lines 178–187 — a media asset's identity and source address\r\n\r\n```ts\r\n\r\nexport interface MediaAsset {\r\n  id: string;\r\n  kind: MediaKind;\r\n  name: string;\r\n  /** Durable identity for stored media bytes (`mob:` or a legacy `blob:` key). Resolve it with `db.resolveMediaUrl`. */\r\n  ref?: string;\r\n  /** Inline source URL for non-IDB media (e.g. data URLs), or a pre-adoption URL from an importer. */\r\n  url?: string;\r\n  duration: number;\r\n```\r\n\r\n- **Line 178** separates the shapes.\r\n- **Line 179** begins the media-pool asset interface. It is not a clip and has no timeline `start` field.\r\n- **Line 180** requires the asset's `id`. The live media collection uses it as a lookup key. A clip's `mediaId` points here. It is not necessarily the same string as the storage reference below.\r\n- **Line 181** requires `kind`, one of the three `MediaKind` choices. It says what category of media this is, not how the clip should enter a window.\r\n- **Line 182** requires a human-readable `name`, often initially a filename. Renaming a label is not the same as changing the underlying bytes.\r\n- **Line 183** documents a durable storage identity. **Durable** means intended to remain useful across page sessions. A **key** is a label used to find stored data. `mob:` is the app's stable-key prefix. An older stored record may instead use a `blob:`-shaped string as its key.\r\n- **Line 184** declares optional `ref`, the key for the media bytes, not the bytes themselves. A key's existence does not prove those bytes are present or loaded.\r\n- **Line 185** describes the other source-address path. A **URL** is an address the browser can use. **IDB** means IndexedDB, the browser's local database. A **data URL** embeds encoded data in the string; a newly imported file may initially have a temporary object URL before the app adopts it into its storage scheme.\r\n- **Line 186** declares optional `url`. Do not assume it always exists on an asset. A `blob:` object URL is a temporary browser handle, not a durable filename.\r\n- **Line 187** requires `duration` in source seconds for video/audio. For a still image, it is an app-provided duration value, not a measured movie length. `probeImage` in `src/lib/media.ts` currently sets `4`; normal audio/video probing measures duration, with an audio fallback if probing fails. None of those numbers is supplied by this interface.\r\n\r\n**The current address rule matters.** `stabilizeUrl` and `addMediaAsset` in `src/lib/state/media.ts` adopt a blob-backed source into the live media collection. When a stable reference is available, they set `ref` and remove `url`. In `src/lib/db.ts`, `resolveMediaUrl` uses the registered live URL for a nonempty `ref`, otherwise `asset.url`. If that reference is not registered, the result can be `undefined`; it does not then fall back to an also-present `url`. The resolver itself does not load bytes from the database.\r\n\r\nThus `id`, `ref`, and `url` do three different jobs: identify the pool item, identify stored bytes, and address a currently usable source. Several logical items can share source bytes. Since both `ref` and `url` are optional, the interface even permits an object with neither. Usable media requires runtime checks beyond the type.\r\n\r\n## Lines 188–197 — source marks and preview pictures\r\n\r\n```ts\r\n  /** SOURCE MARKS (video / audio): the in and out points set in the Source viewer (double-click a pool item),\r\n   *  in SOURCE seconds. Every new clip made from this asset — dropped on any timeline, into a group, or added\r\n   *  from a menu — plays just this range (`state.markedSpan`). Absent = the whole source. */\r\n  marks?: { in: number; out: number };\r\n  width: number;\r\n  height: number;\r\n  thumbUrl: string;\r\n  posterUrl?: string; // video only: a higher-res, uncropped still (vs. the small 192×108 pool thumbUrl) —\r\n  // used wherever a video attachment is shown large, e.g. chat message media bubbles\r\n  peaks?: number[];   // audio only: normalized 0..1 amplitude bins across the whole source\r\n```\r\n\r\n- **Line 188** introduces source **in/out marks**, the chosen beginning and ending positions inside the original video or sound.\r\n- **Line 189** explicitly says source seconds, not project timeline seconds. It describes marks as the starting choice for newly created clips.\r\n- **Line 190** names `markedSpan` and documents the whole-source fallback. This is not a promise that already-created clips continuously follow later mark edits.\r\n- **Line 191** declares optional `marks`. If supplied, the nested object requires both `in` and `out`. `in` is the source beginning; `out` is the source endpoint, not the desired clip length. The type cannot ensure `out` comes after `in` or stays inside the source.\r\n- **Line 192** requires `width`, the source picture width in pixels. An audio asset still supplies the field; `probeAudio` currently uses `0` because there is no picture.\r\n- **Line 193** requires `height`, the corresponding source picture height in pixels, also `0` for that audio importer. These dimensions do not describe the thumbnail or the placed window.\r\n- **Line 194** requires `thumbUrl`, the address of a small representative picture for the pool or timeline. Audio gets a drawn waveform thumbnail. A required string does not guarantee the image exists or decoded successfully.\r\n- **Line 195** allows a `posterUrl` for an uncropped video still. **Higher-res** means potentially more pixels than the thumbnail, not a guarantee that it is the entire original resolution. The current poster generator caps its longest edge at `720` pixels and never enlarges a smaller source.\r\n- **Line 196** continues the poster comment on its own line. It gives large chat attachments as one place where the better still is useful; it declares no new property.\r\n- **Line 197** allows an array of waveform `peaks`. A **bin** summarizes a slice of time. **Amplitude** measures a signal's size; **normalized** here means scaled relative to the maximum peak so the bins fit `0..1`. This is a compact picture of loudness variation, not playable audio and not a measurement in decibels. `number[]` is an array of numbers, with positions starting at zero.\r\n\r\n**Marks qualification:** `markedSpan` in `src/lib/state/audio.ts` applies marks only to video/audio with a span of at least `0.05` seconds. It clamps endpoints against source duration and returns an offset and duration; otherwise it returns the whole source. The comment's “every new clip” describes the shared creation rule. Marks neither cut bytes out of the source nor define a permanent out-limit for later looping or trimming.\r\n\r\n**Peaks correction:** despite line 197's “audio only” comment, `probeVideo` in `src/lib/media.ts` also requests peaks from a video's embedded audio. That attempt can return `undefined`. `computePeaks` normalizes to each source's maximum, so similarly tall waveform drawings do not prove two recordings have the same actual volume.\r\n\r\n`makeThumb` in that same file makes the `192×108` pool image, while `makePoster` preserves the video's aspect ratio. Neither thumbnail proves the source bytes are still available: a preview image can survive when the source reference is unavailable.\r\n\r\n## Lines 198–209 — folders, warnings, and filmstrips\r\n\r\n```ts\r\n  /** Media Pool folder this asset is filed under (`project.mediaFolders`); unset = top level. */\r\n  folderId?: string;\r\n  /** Set when the asset imported OK but its container is a known liability (see `media.isMatroska`).\r\n   *  The pool badges it — an asset that may stop decoding must never fail silently. */\r\n  warning?: string;\r\n  /** video only: a horizontal SPRITE SHEET of `filmstripCount` evenly-spaced frames across the whole\r\n   *  source, so a timeline clip can show frames ALONG its length instead of repeating frame 0. One\r\n   *  image (not N) keeps it to a single decode and a single string to persist. Cell `i` covers\r\n   *  source second `(i + 0.5) / count * duration`. Absent on older/ still-generating assets — call\r\n   *  sites must fall back to `thumbUrl`. */\r\n  filmstripUrl?: string;\r\n  filmstripCount?: number;\r\n```\r\n\r\n- **Line 198** defines ownership by a media-pool folder. This is an organizational folder in `project.mediaFolders`, not necessarily a folder on your computer.\r\n- **Line 199** declares optional `folderId`. It stores that folder's ID, not its name or a copy of the folder object. Missing means the top level. The type does not verify that the referenced folder exists.\r\n- **Line 200** explains the historical reason for a warning. A **container** is a file wrapper that holds video/audio streams, while a **codec** describes how a stream is encoded and decoded. The cited `media.isMatroska` is an outdated pointer in this comment.\r\n- **Line 201** describes a badge that makes the warning visible. It expresses a design goal, not an error handler implemented by this line.\r\n- **Line 202** allows an optional warning message string. It neither repairs the source nor guarantees playback will fail. Current `importVideo` in `src/lib/media.ts` can attach a conversion-failure warning when attempting to import the original file instead; probing that original can still fail.\r\n- **Line 203** introduces a **sprite sheet**, several small pictures arranged inside one larger picture. This sheet is horizontal and represents a video at different source times.\r\n- **Line 204** explains the timeline use: showing changing imagery along the clip instead of the same still repeated everywhere.\r\n- **Line 205** explains why one combined image is stored rather than many separate image strings. **Persist** means save so data can be restored later. This is one image resource; building it still requires seeking and sampling the video several times.\r\n- **Line 206** gives the intended sample time for zero-based cell `i`. Adding `0.5` samples the middle of each equal time interval. Here `count` means `filmstripCount`, and `duration` is the full source duration, not a trimmed clip's length.\r\n- **Line 207** requires callers to handle missing filmstrips with a thumbnail fallback. “Call sites” means the places where the data or helper is used.\r\n- **Line 208** declares optional `filmstripUrl`, the image address, not a video address.\r\n- **Line 209** declares optional `filmstripCount`, how many cells are in that image. The type does not require a positive integer or require this field and `filmstripUrl` to appear together.\r\n\r\nFor a 12-second source with four cells, intended samples are at `1.5`, `4.5`, `7.5`, and `10.5` seconds. This is a sample sheet, not every frame of the source.\r\n\r\nChecked in `src/lib/media.ts`: `makeFilmstrip` currently requests 16 cells, clamps seeks just short of the source end, and repeats the last successful frame into remaining cells if seeking stops early. Thus the formula describes intended sampling, not proof that every cell is a successfully decoded different frame. `stripCells` in `src/components/clipPanel/helpers.ts` returns no cells if the URL is missing or the count is less than two; the timeline can then use its thumbnail fallback. Neither the image nor its count is produced by this type declaration.\r\n\r\n## Lines 210–218 — how an audio take was made\r\n\r\n```ts\r\n  /** audio only: set when the app SYNTHESIZED this take from text (lib/speech.ts, the audio timeline's Speak button).\r\n   *  It is what lets Inspector ▸ Speech re-voice the line in place; imported audio never has it. */\r\n  tts?: SpeechSource;\r\n  /** audio only: a VOICE-OVER recorded on the audio timeline's mic (lib/voiceover.ts). Read it through\r\n   *  `voiceover.isVoiceOver`, which also recognises takes recorded before this flag existed. */\r\n  voiceover?: true;\r\n  /** audio only: one STEM split out of another audio asset (`of`, its id) by lib/stems.ts — drums, bass,\r\n   *  vocals or everything else. Colours the clip (`voiceover.audioTone`) and names it. */\r\n  stem?: { of: string; part: StemPart };\r\n```\r\n\r\n- **Line 210** documents generated speech. **Synthesized** means made by software; **TTS** abbreviates text-to-speech.\r\n- **Line 211** explains **re-voicing**, generating replacement speech for the same line. “Imported audio never has it” means ordinary file import does not infer this metadata from the sound. Generated speech can use an import path for its audio bytes and then carry `tts`; restored project data can preserve it too.\r\n- **Line 212** allows `tts`, a nested `SpeechSource` object imported on line 4. That shape holds the text, voice ID, and speaking-speed multiplier, plus optional word timings and a source span. It is the recipe/provenance, meaning information about where the take came from, not the sound bytes themselves. `src/lib/types/recordings.ts` defines those fields.\r\n- **Line 213** introduces voice-over recorded through the app's microphone feature. This is human microphone audio, distinct from generated TTS.\r\n- **Line 214** directs callers to `isVoiceOver` because older takes might not have the flag. It is a compatibility rule, not behavior caused by the interface.\r\n- **Line 215** permits only the literal value `true` when `voiceover` is supplied. This is narrower than `boolean`: `false` is not an allowed supplied value. Absence is allowed, but does not by itself prove a take is not a voice-over.\r\n- **Line 216** introduces an extracted stem and its parent asset link. The current job module is `src/lib/stems.svelte.ts`; the shorter `lib/stems.ts` text in the comment is an older pointer.\r\n- **Line 217** finishes the four-part description and names the colour helper. `'other'` means the remaining musical material, rather than drums, bass, or vocals.\r\n- **Line 218** declares optional `stem`. When supplied, `of` is required and stores the parent audio asset's ID, not its URL or bytes. `part` is also required and must be a `StemPart`. This nested object does not embed the parent asset, and the type cannot ensure that parent still exists.\r\n\r\n`isVoiceOver` in `src/lib/voiceover.ts` accepts the flag or, for audio, an older naming pattern beginning with `Voice over ` followed by digits. A matching name is a compatibility heuristic, not forensic proof of how bytes were recorded. The same file's `audioTone` checks TTS first, then stem, then voice-over when choosing a colour. These fields are not declared mutually exclusive.\r\n\r\n## Lines 219–226 — recordings and authored scenes keep their recipes\r\n\r\n```ts\r\n  /** video only: set when the video came out of a `.sor` RECORDING (lib/recording/). The raw mouse\r\n   *  log is kept alongside so the recording can be re-translated into actions at any time without a new\r\n   *  take — the recorders emit raw events and ScreenPlay does all the interpreting (plans/recorders.md §0). */\r\n  recording?: RecordingSource;\r\n  /** An AUTHORED take (lib/scenes): a scene the app rendered to this video, and the script it rendered from.\r\n   *  Double-clicking its window opens the stage to edit the script and re-render the take in place. */\r\n  scene?: SceneSource;\r\n}\r\n```\r\n\r\n- **Line 219** introduces a video extracted from a `.sor` recording package and its raw mouse log. A **log** is a sequence of recorded events such as pointer movement and clicks.\r\n- **Line 220** explains why that log is retained: the app can reinterpret the recorded events as actions without recording another take. That still requires the log's bytes to be available.\r\n- **Line 221** separates responsibilities. Recorders collect events; ScreenPlay interprets them. The comment's plan reference is background context, not an import or an instruction executed here.\r\n- **Line 222** allows a nested `RecordingSource`. In `src/lib/types/recordings.ts`, it contains a **manifest**, structured facts describing the recording, and `eventsUrl`, a reference to the raw event data. It can also list audio assets by `mediaId`, their system/mic source, and `startMs`, an offset in **milliseconds** relative to the first video frame. One second is 1,000 milliseconds. The log is not stored as inline event rows in this `MediaAsset` declaration.\r\n- **Line 223** introduces an authored take: a video produced from a scene recipe rather than just a captured mouse session.\r\n- **Line 224** describes the editing workflow that uses the retained recipe. This type does not attach a double-click listener or render anything by itself.\r\n- **Line 225** allows `scene`, a `SceneSource` object. That imported shape holds the template choice, script data, and an optional render-pipeline version used for safe reuse. The asset's media address points to the video result; `scene` holds information needed to reproduce or edit it.\r\n- **Line 226** closes `MediaAsset` and completes the file's nonblank source.\r\n\r\n**One final type limitation:** `MediaAsset` is a single interface, not separate video/audio/image interfaces selected by `kind`. Therefore, its comments saying “audio only” or “video only” describe intended use, not a TypeScript-enforced connection between fields. The type alone does not reject a video object that also supplies a TTS field. It also does not require either `recording` or `scene` to exist, or forbid them from coexisting. Creators, readers, and validation code must enforce the intended relationships.\r\n\r\nThe `CompositeMode` import supplies the allowed text-layer blend modes. `TextLayer.composite` selects how the text layer blends with layers beneath it; missing means Normal. `GapFill` names what a media window shows between clips: backdrop, hold, loop or ping-pong. These are separate from a clip's `LoopMode`, which governs playback beyond its source.\r\n\r\n## Try it — isolated objects, never project data\r\n\r\nUse the developer console on the localhost course page (`?learn`), not an editor tab. The console is a place to run small JavaScript expressions. Paste only the `js` exercise blocks below, not the TypeScript declarations above. These exercises create new practice objects, do arithmetic, and print results. They do not import application modules, request media, touch project state, access storage, or save files. Close the course tab to discard them.\r\n\r\nEach exercise starts with `(() => {` and ends with `})();`. These lines wrap the complete exercise in a small function that runs immediately and keeps its variable names inside itself. This wrapper also lets you repeat an exercise without a “name already declared” error. `const` declares a local name, `console.log` prints values, `===` compares values, and `.` reads a property. Console punctuation and colours can differ between browsers.\r\n\r\n### Exercise 1 — one source, two placements\r\n\r\nThis uses one complete minimal practice asset shape and two deliberately partial clip outlines. The outlines are not full `Clip` objects and must never be inserted into the app. Every ID is invented, and the empty thumbnail string is never loaded.\r\n\r\n```js\r\n(() => {\r\n  const asset = {\r\n    id: 'practice-media', kind: 'video', name: 'Practice only',\r\n    duration: 12, width: 1920, height: 1080, thumbUrl: '',\r\n    marks: { in: 2, out: 5 }\r\n  };\r\n  const first = { mediaId: asset.id, start: 10, offset: asset.marks.in };\r\n  const second = { mediaId: asset.id, start: 20, offset: asset.marks.in };\r\n  console.log(first.mediaId === second.mediaId);\r\n  console.log(asset.marks.out - asset.marks.in);\r\n  console.log(first.start + (3 - first.offset));\r\n  console.log(second.start + (3 - second.offset));\r\n  console.log(asset.ref, asset.url);\r\n})();\r\n```\r\n\r\n**Expected results, in order:** `true`; `3`; `11`; `21`; then `undefined undefined`.\r\n\r\nThe placements share a source ID. The marked span is three seconds. At normal forward speed with no loop, source second `3` appears one second after either placement starts. Neither a storage ref nor a URL appears by magic because an interface mentioned them. This practice asset describes numbers but is intentionally not playable.\r\n\r\n**Safe change:** change only the second placement's `start` from `20` to `30`. The fourth result becomes `31`; the other results stay the same. This simplified arithmetic is a learning example, not a replacement for the app's timing helpers.\r\n\r\n### Exercise 2 — missing, zero, and null mean different things\r\n\r\n`??` means “use the right-hand value only if the left-hand value is `null` or `undefined`.” It preserves a deliberately supplied zero. Multiplication uses `*`.\r\n\r\n```js\r\n(() => {\r\n  const label = {\r\n    text: 'Practice title', size: 40,\r\n    background: 'rgba(0,0,0,0.5)', bgOpacity: 0.4\r\n  };\r\n  console.log(label.padding);\r\n  console.log(label.padding ?? label.size * 0.4);\r\n  console.log(label.padding);\r\n  console.log(label.bgOpacity * 0.5);\r\n  console.log(label.shadow !== false);\r\n  const noPlate = { text: 'No plate', background: null, padding: 0 };\r\n  console.log(noPlate.padding ?? 16);\r\n  console.log(noPlate.background === null);\r\n})();\r\n```\r\n\r\n**Expected results:** `undefined`; `16`; `undefined`; `0.2`; `true`; `0`; `true`.\r\n\r\nReading a fallback expression does not write `padding: 16` into `label`, which is why the third result is still `undefined`. The opacity calculation is for the plate colour alone, assuming no additional containing-layer opacity. `!==` means “is not equal to”; absent shadow is not exactly `false`. Explicit zero padding survives, and explicit `null` is recognizable.\r\n\r\n**Safe change:** add `shadow: false` to this practice `label` object. The fifth result becomes `false`. No actual shadow is drawn by this exercise.\r\n\r\n### Exercise 3 — crop fractions and filmstrip centres\r\n\r\nThis example uses sensible positive dimensions and a positive cell count. It does not reproduce the app's crop clamping, seeking, or error handling. `Array.from` below builds one array entry for each cell; its callback receives the zero-based index `i`.\r\n\r\n```js\r\n(() => {\r\n  const crop = { left: 0.25, right: 0.1, top: 0, bottom: 0 };\r\n  const layer = { width: 200, height: 100 };\r\n  console.log(layer.width * (1 - crop.left - crop.right));\r\n  console.log(layer.height * (1 - crop.top - crop.bottom));\r\n  const sheet = { duration: 12, count: 4 };\r\n  const centres = Array.from(\r\n    { length: sheet.count },\r\n    (_, i) => (i + 0.5) / sheet.count * sheet.duration\r\n  );\r\n  console.log(centres);\r\n})();\r\n```\r\n\r\n**Expected results:** `130`; `100`; and the array `[1.5, 4.5, 7.5, 10.5]`. The callback's `_` name marks an unused argument. The crop removes part of the visible picture without changing the practice layer's stored dimensions. The centre times are source seconds, not frames or timeline placement times.\r\n\r\n**Safe change:** set only `sheet.count` to `2`. The centres become `[3, 9]`. This does not generate, download, or replace a filmstrip image.\r\n\r\n### Exercise 4 — the sticky clock and the selection clock\r\n\r\nThese are partial clock records for arithmetic, not complete application clips or segments. Nothing animates: the exercise prints the corresponding timeline times.\r\n\r\n```js\r\n(() => {\r\n  const note = { start: 10, entrance: 0.5 };\r\n  const segment = { start: 1, end: 3 };\r\n  const selection = { start: 2, end: 3 };\r\n  console.log(note.start + note.entrance + segment.start);\r\n  console.log(note.start + note.entrance + segment.end);\r\n  console.log(note.start + selection.start, note.start + selection.end);\r\n  console.log(selection.end - selection.start);\r\n})();\r\n```\r\n\r\n**Expected results:** `11.5`; `13.5`; then `12 13`; then `1`.\r\n\r\nThe sticky segment uses content time after the entrance. A code selection uses the code window's clip-local time directly. Its one-second drag ending at `13` does not by itself make its highlight disappear at `13`. That persistence is a geometry rule, not something this arithmetic block implements.\r\n\r\n### Troubleshooting\r\n\r\n- **“Unexpected identifier” near `interface`, `type`, or a property colon:** you likely pasted a TypeScript declaration into a JavaScript console. Use only an exercise's `js` content, without the backtick fence lines.\r\n- **Nothing changes in the app:** that is the intended safe result. These examples print values only; they are not connected to project state or storage.\r\n- **A final `undefined` appears after the logged results:** the wrapper returns no value. Consoles may show that return value separately; it is not an additional failed calculation.\r\n- **The first exercise has no playable video:** its IDs and empty thumbnail are placeholders used only as ordinary text. Do not fetch them or point them at real project storage to “fix” the exercise.\r\n- **Different spacing around an array or several values:** compare the values and their order, not console formatting.\r\n- **A repeated-name error:** paste the whole wrapper, including its first and last lines. Do not reload an editor with unsaved work just to reset a practice name.\r\n- **You want to try an invalid value:** you can change a practice number and observe arithmetic, but remember ordinary JavaScript does not run TypeScript's checks. A negative duration or a wrong kind can exist in a practice object without an error. That does not make it valid app data.\r\n\r\n## Check yourself\r\n\r\n1. Does `export interface MediaAsset` load a movie or create an asset?\r\n2. How are a clip's `mediaId`, an asset's `id`, its `ref`, and its `url` related?\r\n3. Can `TextLayer.background` be omitted? Can a typed `Composition.background` be omitted?\r\n4. Does `size?: number` fill missing sizes with `64` or prevent negative sizes?\r\n5. If `marks` exists, which of its fields are required, and which clock do they use?\r\n6. Is `CodePos.ch` a pixel coordinate? Is a tab always exactly four extra columns?\r\n7. Does a code selection vanish when its `end` passes?\r\n8. Which extra time must be added when converting a sticky segment's content time to the note's timeline time?\r\n9. If a clip's note erase speed is `3` and its segment explicitly sets `eraseSpeed: 1`, is the chosen speed `3` or `1` before clamping?\r\n10. Does ping-pong necessarily play the sound backward? Does an audio waveform's height prove absolute loudness?\r\n11. For `tracks: 4` and `audioTracks: 2`, what are A1 and V1's zero-based track indices?\r\n12. Does `strength: 0` necessarily disable pixelation and tint in every rendering path?\r\n13. Does “audio only” in a comment make TypeScript reject `tts` on a video `MediaAsset`? Is `voiceover: false` allowed by the declaration?\r\n14. Why can a valid-looking thumbnail coexist with unavailable source video?\r\n\r\n### Answers\r\n\r\n1. **No.** It only declares a shape for checking code. Runtime import/state functions create and store assets.\r\n2. **A clip's `mediaId` points to the asset's `id`.** The asset's `ref` identifies stored bytes; its optional `url` is an inline/importer source address. The current resolver obtains a live URL from a nonempty ref first and may return `undefined` if it is unregistered.\r\n3. **Text-layer background may be omitted; composition background may not.** Both permit explicit `null`, but only the first has `?`.\r\n4. **Neither.** The renderer supplies its own fallback and minimum. The number type has no unit, positivity check, or default assignment.\r\n5. **Both `in` and `out` are required inside supplied marks.** They are source-second endpoints. `out - in` gives their span, not a timeline start.\r\n6. **No to both.** It is a zero-based column in tab-expanded text. A tab advances to the next configured stop, so the number of inserted spaces depends on the current column.\r\n7. **No.** Its drag ends, but the most recently started selection remains until another replaces it, while the window is shown.\r\n8. **The entrance duration.** Timeline time is note start plus entrance duration plus content time in the simple example. The earlier “clip-local” comment is imprecise for these segment fields.\r\n9. **`1`.** A segment value overrides rather than multiplies the clip value. With explicit erase boundaries, those boundaries control erase timing instead of the speed-based estimate.\r\n10. **No to both.** `clipSources` repeats ping-pong sound forward. Peaks are normalized within a source, so tall bars do not establish the same volume across sources.\r\n11. **A1 is index `1`; V1 is index `2`.** The lower indices are audio tracks.\r\n12. **No.** Runtime paths differ. In `applyClipFx`, pixelation happens separately and tint uses its own amount. Never treat the comment as a universal off-switch contract.\r\n13. **No, then no.** `MediaAsset` does not link field permissions to its `kind`; the comment is not enforcement. But `voiceover?: true` specifically permits only `true` or absence, not a supplied `false`.\r\n14. **They are separate data.** A thumbnail string can remain available even when the source bytes or their current URL mapping are missing. Showing a thumbnail does not prove the movie can play.\r\n\r\n## What you learned\r\n\r\nYou have read every nonblank-ended source range in `media.ts`, including every field, comment, import, separator, and closing brace. You can distinguish source assets from timeline placements, nested objects from ID links, optional fields from required ones, and declarations from runtime defaults.\r\n\r\nMost importantly, you checked the comments against the functions that use the data. Sticky segments use content time; waveform peaks can belong to videos too; ping-pong audio is forward; and effect strength is not a universal switch. Safe practice can teach these ideas with ordinary temporary objects without touching a real project or its saved media.\r\n",ze="# clip.ts — the data behind a timeline clip\r\n\r\nSource: `src/lib/types/clip.ts`\r\n\r\nThis lesson quotes every source line from 1 through 505, the last nonblank line, in order. The line numbers name the original source, not this page. Comments, empty lines, imports, and closing braces are included. Some source comments are outdated; we keep their exact words and explain the corrections below them.\r\n\r\nA **clip** is one placement on a timeline. A **media asset** is the underlying video, image, or sound. Two clips can use the same asset but start at different times. Some clips represent generated pictures instead of an imported file.\r\n\r\nA **type** describes allowed data. A **declaration** gives that description a name. This file contains declarations, not instructions that play audio, move windows, set defaults, or save a project. **Runtime** means when the application is actually running. Other files read these descriptions and implement the behavior.\r\n\r\nThis is a long file. Read a few numbered sections at a time. By the end, you should be able to identify a field's type, its units, its clock, and the code responsible for interpreting it.\r\n\r\n## Before the lines — four clocks and several rulers\r\n\r\n- **Project timeline time:** seconds on the finished sequence's ruler. A top-level clip's `start` uses this clock.\r\n- **Clip-local time:** elapsed timeline seconds since that clip started. For an ordinary top-level clip, local time is timeline time minus `start`. A nested clip's `start` is on its containing composition's ruler, not automatically the project's ruler. A **composition** is a smaller timeline used inside another timeline.\r\n- **Source time:** seconds inside the original media. In simple forward playback, source time is `offset + localTime * speed`. Loops, time ramps, frozen pictures, and end-of-media limits complicate that rule.\r\n- **Sticky content time:** seconds after the note's effective entrance finishes: `contentTime = clipLocalTime - entranceDur(clip)`. Its `textSegments` use this clock, not source time or ordinary clip-local time.\r\n- **Desktop fractions:** `0.25` means one quarter of the desktop's width or height, not 25 pixels. A **pixel** is a tiny picture unit. For transformed inner layers, position fractions refer to the composition frame instead.\r\n- **Box fractions:** crop offsets refer to the window's content box. A cursor image's hotspot refers to that image. Neither is a desktop position.\r\n\r\nA **fallback** is the value other code chooses when a setting is missing. It is not necessarily copied into the saved object. **Inherited** below means “looked up from another setting,” not a TypeScript `extends` relationship. None of this file's interfaces extends another interface.\r\n\r\n## Lines 1–5 — bring in type names\r\n\r\n```ts\r\n// Types: a timeline CLIP — keyframes, moves, window style and kinds, call members, EQ — plus SFX, pool folders and desktop folders.\r\nimport type { ClipFilterRegion, RecKey } from './actions';\r\nimport type { ChannelKeys, EaseCurve } from './camera';\r\nimport type { ClipEffects, ClipKind, CodeScroll, CodeSelection, CropRect, GapFill, LoopMode, StickySegment, TextDeleteStyle, TextLayer, WindowShadow } from './media';\r\n\r\n```\r\n\r\n- **Line 1** is a comment. `//` makes the rest of the line explanatory text. **EQ** means equalization: changing the balance of sound frequencies. **SFX** means sound effects.\r\n- **Line 2** imports two descriptions from the neighboring `actions` module, a file that exports names. `ClipFilterRegion` describes a timed visual effect; `RecKey` describes a time-ramp point. `./` means “in this folder.” `import type` supplies names for TypeScript checking, not a runtime import that performs an action.\r\n- **Line 3** imports `ChannelKeys`, named lists of animation points, and `EaseCurve`, a description of how progress changes over time. **Easing** means speeding up or slowing down a change rather than moving at a constant rate.\r\n- **Line 4** imports every listed name: `ClipEffects` for visual adjustments; `ClipKind` for clip categories; `CodeScroll` for code-pane scrolling; `CodeSelection` for selected code text; `CropRect` for edge masking; `LoopMode` for repeat choices; `StickySegment` for timed note text; `TextDeleteStyle` for erasing choices; `TextLayer` for a text layer's content and appearance; and `WindowShadow` for shadow settings. Importing these names does not create those objects.\r\n- **Line 5** is blank. Empty lines separate ideas without changing behavior.\r\n\r\n## Lines 6–14 — transform points and stacking points\r\n\r\n```ts\r\n/** Transform keyframe. x/y are FRACTIONS of the desktop (0..1), so they rescale with it. */\r\nexport interface Keyframe {\r\n  t: number;\r\n  x: number;   // 0..1 of desktop width (window centre)\r\n  y: number;   // 0..1 of desktop height (window centre)\r\n  scale: number;\r\n}\r\n\r\nexport interface ZKeyframe { id: string; t: number; z: number } // step (no interpolation)\r\n```\r\n\r\n- **Line 6** is a documentation comment, written `/** ... */` so an editor can show it as help. A **transform** changes position, size, or rotation. A **keyframe** records a value at a particular time.\r\n- **Line 7** opens an `interface`, a description of an object's named properties. `export` lets another module import the name. `{` begins the property list.\r\n- **Line 8** requires numeric `t`, the time coordinate for this legacy transform point. “Legacy” means retained from an earlier design. This comment does not specify its clock, and current window motion does not read this array, as checked below. Do not infer an active clock conversion from the field name alone.\r\n- **Lines 9–10** require `x` and `y`: horizontal and vertical center fractions for the documented desktop-window use. `0.5` is halfway across that axis. A colon separates a property's name from its type; a semicolon separates declarations. `number` allows decimals and does not enforce the comment's `0..1` range.\r\n- **Line 11** requires `scale`, a size multiplier: `1` means unchanged, `2` means double. This is not a percentage written as `100`.\r\n- **Line 12** closes the interface. It creates no keyframe.\r\n- **Line 13** separates the interfaces.\r\n- **Line 14** puts a whole interface on one line. `id: string` identifies the point using text; `t` locates it in clip-local seconds; `z` is its stacking value, not a distance in pixels. **Interpolation** means calculating values between points. A step holds the old stacking value and then switches.\r\n\r\n**Current consumer check:** `src/lib/geometry/clipTime.ts`'s `effZAt` reads `baseZ` and then the applicable `zKeyframes`; its loop expects time order. In `src/lib/geometry/motion.ts`, `kfStateAt` now uses `movePosAt` and `clip.scale`, not `clip.keyframes`. Do not assume adding a legacy `Keyframe` will animate a modern window. Also, the inner-layer position rule later in this lesson uses composition fractions rather than desktop fractions.\r\n\r\n## Lines 15–22 — volume points and volume actions\r\n\r\n```ts\r\n\r\n/** A volume automation point (audio/video clips). `t` = clip-local seconds; `volume` = gain (1 = 0 dB, up to +12 dB ≈ 3.98).\r\n *  LINEAR interpolation between consecutive points (unlike z-keyframes, which step). */\r\nexport interface VolumeKeyframe { id: string; t: number; volume: number }\r\n/** One volume change on a clip: over [`at`, `at + dur`] (clip-local seconds) the level eases to `to` (gain), then holds.\r\n *  KEYED (`keys.gain`, seconds from `at`; a hollow first key = the level coming in): the level follows its F-curve and\r\n *  `to` / `ease` are ignored (`lib/volumeKeys`). */\r\nexport interface VolumeAct { id: string; at: number; dur: number; to: number; ease?: EaseCurve; keys?: ChannelKeys }\r\n```\r\n\r\n- **Line 15** is a separator.\r\n- **Line 16** introduces **automation**, stored instructions for a value to change over time. **Gain** multiplies a sound signal: `1` leaves it unchanged, `0` silences it, and values above `1` amplify it. **dB**, decibels, express a ratio on a logarithmic scale; `0 dB` means unchanged, not silent. The comment's approximately `3.98` is a gain multiplier, not a number of seconds.\r\n- **Line 17** says volume points connect with straight-line interpolation. Halfway between gain `0.2` and gain `0.8` is `0.5`, not a decibel midpoint.\r\n- **Line 18** declares a point's text `id`, clip-local time `t`, and numeric gain `volume`.\r\n- **Line 19** describes an action beginning at `at`, lasting `dur` seconds, and heading toward gain `to`. Its result can remain after its action span ends.\r\n- **Line 20** describes the keyed alternative. An **F-curve** is a graph of a value against time. A **channel** is one independently animated value, here `gain`. Key times here start at the action's `at`, not at the media's beginning. A hollow key takes its value from the surrounding animation rather than storing a fixed value.\r\n- **Line 21** ends the comment. Its module reference is outdated: volume-action keys now live in `src/lib/volumeActKeys.ts`; `src/lib/volumeKeys.ts` handles the separate on-clip volume points.\r\n- **Line 22** declares all six properties. `id` identifies the action; `at` and `dur` give its local start and length; `to` gives its target gain. `ease?` and `keys?` are optional. `?` means the property can be absent; it does not assign a default. `EaseCurve` and `ChannelKeys` are the imported descriptions.\r\n\r\n`src/lib/geometry/fades.ts`'s `levelAt` uses a nonempty `keys.gain` channel when present; merely having an empty `keys` object does not necessarily replace the classic `to`/`ease` calculation. No number range or curve is enforced by this interface itself.\r\n\r\n## Lines 23–29 — temporary views for the key editor\r\n\r\n```ts\r\n/** A VOLUME CHANGE AS THE KEYS MACHINERY SEES IT — never stored: a view onto one `Clip.volumeActs[]` entry whose `start`\r\n *  (timeline seconds) / `duration` / `keys` read and write the act (`volumeKeys.volumeKeysView`). */\r\n/** A MOUSE ACTION'S APPROACH AS THE KEYS MACHINERY SEES IT — never stored: a view onto its `approach` / `approachKeys`\r\n *  (`approachKeys.approachKeysView`). */\r\nexport interface ApproachKeys { kind: 'approach'; id: string; start: number; duration: number; keys?: ChannelKeys; actionId: string; disabled?: undefined }\r\nexport interface VolumeKeys { kind: 'volume'; id: string; start: number; duration: number; keys?: ChannelKeys; clipId: string; actId: string; disabled?: undefined }\r\n\r\n```\r\n\r\n- **Lines 23–24** describe the volume **view**, an object that presents existing data under names an editor understands. This comment belongs conceptually to `VolumeKeys` on line 28, despite appearing before the approach comment. The current function is `volumeKeysView` in `src/lib/volumeActKeys.ts`, not `volumeKeys.ts`.\r\n- **Lines 25–26** describe the approach view. An **approach** is the mouse's travel into an interaction. `src/lib/approachKeys.ts` supplies this view.\r\n- **Line 27** declares `ApproachKeys`. `kind` must be the exact string `'approach'`; this label lets code recognize the shape. `id` identifies the view. `start` is the departure in timeline seconds, and `duration` is travel time in seconds. `keys?` carries the optional channels. `actionId` identifies the actual mouse action. `disabled?: undefined` permits absence or `undefined`, not `true` or `false`; it makes this name available to shared typing without giving the view a boolean disable switch.\r\n- **Line 28** declares `VolumeKeys`. Its exact `kind` is `'volume'`; `id` identifies the view; `start` is the clip's timeline start plus the act's local `at`; `duration` represents `dur`; `keys?` represents the act's keys. `clipId` identifies the containing clip and `actId` identifies the action within it. `disabled?` has the same limited type as on line 27.\r\n- **Line 29** separates these shapes from moves.\r\n\r\nThese declarations do not make live links. The view-building functions use **getters and setters**, functions that run when a property is read or assigned. The volume view currently resolves top-level clips. The approach view's arrival stays fixed; changing its duration changes departure, and its `start` setter intentionally does nothing. “Read and write” in the comments is not a promise that every property has an ordinary independent assignment. A plain copied practice object would not have these links.\r\n\r\n## Lines 30–43 — moving a window\r\n\r\n```ts\r\n/** A window MOVE action: \"from wherever it currently is, move to (x,y), starting at `start`, taking\r\n *  `duration`\" (all clip-local seconds; x,y = 0..1 of the desktop, window centre). The mouse performs it. */\r\nexport interface MoveAction {\r\n  id: string; x: number; y: number; start: number; duration: number;\r\n  /** The move's own ease (`MoveWindowAction.ease`, carried through compile). Unset = the exact `easeInOutCubic`. */\r\n  ease?: EaseCurve;\r\n  /** `MoveWindowAction.instant`, carried through compile: a cut to the target at `start`, no mouse. */\r\n  instant?: boolean;\r\n  /** `ActionBase.xfadeEase`, carried through compile: the crossfade curve while this move overlaps the previous. */\r\n  xfadeEase?: EaseCurve;\r\n  /** `MoveWindowAction.keys`, carried through compile: a KEYED move's X / Y F-curves (times from `start`). */\r\n  keys?: ChannelKeys;\r\n}\r\n\r\n```\r\n\r\n- **Lines 30–31** explain a target-based move. The “all clip-local seconds” phrase applies to `start` and `duration`, not `x` and `y`: those are desktop fractions.\r\n- **Line 32** opens the interface.\r\n- **Line 33** requires the move's `id`, target center `x` and `y`, local `start`, and elapsed `duration`. It stores a destination, not a second copy of the starting position.\r\n- **Lines 34–35** document and declare the optional ease. **Compile** here means translating authored actions into the clip data used for playback; it is different from translating TypeScript into JavaScript. The named cubic ease changes slowly near the ends and faster in the middle.\r\n- **Lines 36–37** document and declare `instant`. A **boolean** is `true` or `false`. An instant move is intended as a cut rather than a mouse drag.\r\n- **Lines 38–39** document and declare `xfadeEase`, the blend curve when moves overlap. This is a blend of movement results, not an audio crossfade.\r\n- **Lines 40–41** document and declare per-axis keys. Their times begin at this move's start; their X/Y values remain position fractions.\r\n- **Line 42** closes the shape; **line 43** separates it from the next comment.\r\n\r\n`movePosAt`, `walkMoves`, and `walkKeys` in `src/lib/geometry/motion.ts` perform the calculations. They carry forward the position reached by earlier moves. The current walk uses a tiny effective duration for instant moves and returns the prior position when time is exactly at the start; the comment describes the intended cut, not an exact-boundary guarantee from this type.\r\n\r\n## Lines 44–81 — choices for arriving and leaving\r\n\r\n```ts\r\n/**\r\n * How a window arrives.\r\n *   'open'  — pops up in place (and the cursor shows a spinner while it does).\r\n *   'drag'  — the mouse drags it on from off-screen.\r\n *   'push'  — an IMPULSE: it arrives already travelling from `entrance.vec`'s direction and decelerates\r\n *             hard into place while fading up, like debris settling after a blast. No cursor involvement.\r\n *   'fade'  — simply dissolves in.\r\n *   'none'  — just exists.\r\n */\r\nexport type EntranceKind = 'open' | 'drag' | 'push' | 'fade' | 'none';\r\n/**\r\n * How a window leaves. 'close' = the mouse presses its ✕; 'fade' dissolves; 'drag' = dragged off; 'shatter' = the mouse\r\n * clicks the glass at `ShatterParams.x/y`, a crack spreads from the click and the window breaks into shards that fly out\r\n * and slow down as they fade (`geometry/shatter`); 'none' = it just ends.\r\n */\r\nexport type ExitKind = 'close' | 'fade' | 'drag' | 'shatter' | 'none';\r\n/** A SHATTER exit's settings (`CloseAction.shatter`); unset fields take `geometry.SHATTER_DEFAULTS`. */\r\nexport interface ShatterParams {\r\n  /** Where the mouse clicks the glass, as fractions of the window (0..1, from its top-left). */\r\n  x?: number;\r\n  y?: number;\r\n  /** About how many shards it breaks into. */\r\n  pieces?: number;\r\n  /** How far the shards fly, as a multiple of the window's diagonal. */\r\n  spread?: number;\r\n  /** Seconds the crack takes to spread before the glass breaks. */\r\n  crack?: number;\r\n  /** Seconds the cracked glass holds still before it breaks apart. */\r\n  hold?: number;\r\n  /** Seconds the pieces take to fade out, at the end of their flight. */\r\n  fade?: number;\r\n  /** The crack's spread from the click, as a bezier (unset = `geometry.SHATTER_CRACK_EASE`). */\r\n  crackEase?: EaseCurve;\r\n  /** The pieces' flight, as a bezier (unset = `geometry.SHATTER_FLY_EASE`). */\r\n  ease?: EaseCurve;\r\n}\r\nexport type EdgeDir = 'auto' | 'left' | 'right' | 'top' | 'bottom';\r\n\r\n```\r\n\r\n- **Lines 44–45** open a documentation comment and name its subject.\r\n- **Line 46** describes `open`, a pop-in animation. The spinner is conditional, not unconditional: `openSpinnerActiveAt` in `src/lib/geometry/cursor.ts` returns false when `project.cursor.openSpinner` is false. It changes the cursor's appearance; it does not itself move the cursor to the window.\r\n- **Line 47** describes an ordinary `drag` arrival from outside the picture. A short explicit vector can instead put its starting point inside the picture; the next section explains why.\r\n- **Lines 48–49** describe `push`: start in motion, slow down, and become visible without a mouse drag. An **impulse** here is the visual idea of a shove, not a physics engine declaration.\r\n- **Line 50** describes `fade`, increasing visibility without the drag.\r\n- **Line 51** describes `none`, no entrance animation. It does not mean “show this clip for all project time.” The clip still has a start and duration.\r\n- **Line 52** closes the comment.\r\n- **Line 53** declares a **type alias**, a name for a type expression. The `|` characters make a **union**, meaning “one of these choices.” Only these five exact entrance strings are allowed.\r\n- **Line 54** gives four exit choices: closing animation, fading away, dragging away, or no exit animation. Notice that `'push'` is not an exit choice.\r\n- **Line 55** gives four edges plus `'auto'`. In `src/lib/geometry/windowState.ts`, `edgePoint` chooses the nearest edge to the target center for `auto`.\r\n- **Line 56** is blank.\r\n\r\n## Lines 82–95 — directions at any angle\r\n\r\n```ts\r\n/**\r\n * A free-angle direction + distance, the alternative to `EdgeDir`'s four cardinals for anything that\r\n * travels: where a `drag` entrance comes FROM, where a `drag` exit goes TO, and the impulse direction of\r\n * a `push` entrance.\r\n *\r\n * `angle` is DEGREES, 0 = to the right of the target, increasing CLOCKWISE on screen — so 90 = below,\r\n * 180 = left, 270 = above. (Screen y grows downward, which is why clockwise is what reads as clockwise.)\r\n * `distance` is a fraction of the desktop's DIAGONAL, so one value travels proportionally on any canvas\r\n * size, the same reasoning as every other fractional measure here (the dev handbook §5).\r\n *\r\n * When set it OVERRIDES the accompanying `dir`; unset falls back to the edge behaviour, so existing\r\n * projects are untouched.\r\n */\r\nexport interface MotionVector { angle: number; distance: number }\r\n```\r\n\r\n- **Line 57** opens the comment.\r\n- **Lines 58–60** describe a **vector**, here an angle-and-distance description of an endpoint relative to the resting target. “Cardinals” means the four main directions. The endpoint is where an entrance comes from or an exit goes to, not always the direction the window is currently moving.\r\n- **Line 61** is an empty comment line.\r\n- **Lines 62–63** define angles in degrees. A full turn is 360 degrees. Screen Y increases downward, so a 90-degree endpoint is below the target. An entrance starting there moves upward toward its target.\r\n- **Lines 64–65** define distance using the desktop diagonal, the corner-to-opposite-corner length. A distance of `0.1` means one tenth of that length, not one tenth of the window or 10 pixels.\r\n- **Line 66** separates comment paragraphs.\r\n- **Lines 67–68** describe precedence: **override** means this setting wins over another. The edge fallback applies to drag endpoints. There is a push-specific qualification below.\r\n- **Line 69** closes the comment.\r\n- **Line 70** declares the two required numbers. It does not calculate any endpoint.\r\n\r\n**Consumer check:** `vecPoint` in `src/lib/geometry/windowState.ts` multiplies nonnegative distance by the desktop diagonal. It does not force the result off-screen. `offTargetPoint` prefers a provided vector to `dir`. However, the `push` branch uses `entrance.vec ?? DEFAULT_PUSH`; without a vector it starts from a short default vector at 90 degrees with distance `0.09`, not from the chosen edge. That is an important exception to the broad comment.\r\n\r\n## Lines 96–104 — theme versus window style\r\n\r\n```ts\r\nexport type WindowTheme = 'light' | 'dark' | 'custom';\r\n/**\r\n * bar = framed title bar; overlay = chrome floats inside the rounded clip; plain = just the media;\r\n * webcam = no frame at all, just the rounded media with a solid BOTTOM bar carrying a centred camera\r\n * icon (a webcam/video-call view). Like `plain` it has no ✕, so the mouse never closes it by clicking.\r\n */\r\n/** A built-in style, or `frame:<id>`: the project's window frame `<id>`, designed in Figma (geometry/frames). */\r\nexport type WindowStyle = 'bar' | 'overlay' | 'plain' | 'webcam' | `frame:${string}`;\r\n\r\n```\r\n\r\n- **Line 71** names three theme choices. A **theme** is a collection of appearance settings; custom uses the clip's custom color.\r\n- **Line 72** opens a comment about a different choice: the window's structure.\r\n- **Line 73** describes `bar`, `overlay`, and `plain`. **Chrome** means window decorations such as a title bar, icon, and buttons; it does not mean the Chrome web browser here. An overlay puts decorations inside the picture area.\r\n- **Lines 74–75** describe an old webcam design. **This part is stale:** the current webcam style has floating overlay title/buttons and a recording badge near the bottom-left. It does not have that solid bottom camera bar, and it does have a close button.\r\n- **Line 76** closes the comment.\r\n- **Line 77** declares the four exact style names. The stale explanation does not invalidate the string `'webcam'`.\r\n- **Line 78** separates the declarations.\r\n\r\nThe correction is checked against both `src/components/MacWindow.svelte` and `src/lib/canvasRenderer/window.ts`, which share the overlay/webcam decoration branch. `hasCloseButton` in `src/lib/geometry/windowState.ts` includes `'webcam'` and excludes `'plain'`. A webcam **style** is not the same setting as a call **kind**.\r\n\r\n## Lines 105–110 — temporarily hiding a window\r\n\r\n```ts\r\n/** A stretch (clip-local time) where the window is hidden — the mouse drags it off-screen and back. */\r\n/** `hideId`/`showId`: the `hideWindow`/`showWindow` actions it was compiled from (unset when authored on a\r\n *  clip), so the cursor's drag off and back can carry those actions' approaches. */\r\n/** `noHandOut` / `noHandIn`: the hide / show plays with no hand on it (`HideWindowAction.noHand`): the mouse is left alone. */\r\nexport interface ClipHideRegion { id: string; start: number; end: number; hideId?: string; showId?: string; noHandOut?: boolean; noHandIn?: boolean }\r\n\r\n```\r\n\r\n- **Line 79** describes a hidden region in clip-local seconds, including drag-out and drag-back behavior. It is not a command to delete the clip.\r\n- **Lines 80–81** explain links back to the authored hide/show actions, so their mouse approaches can be associated with the compiled movements.\r\n- **Line 82** names two flags for a hide or show that plays with **no hand**: the window goes and comes back, and ScreenPlay's mouse is left alone (a recorded minimise, where the recording's own cursor clicked).\r\n- **Line 83** declares the region's own `id`, its local `start` and `end`, optional `hideId` and `showId`, and the two optional `noHand…` flags. These last two identify actions; they are not timestamps or copies of those actions.\r\n- **Line 84** is blank.\r\n\r\nThis is different from hiding the cursor itself. The interface also does not check that `end` follows `start`.\r\n\r\n## Lines 111–125 — the desktop record-player widget\r\n\r\n```ts\r\n/** Pan/zoom of the media inside the window content box (a crop). */\r\n/** THE RECORD PLAYER — a DESKTOP WIDGET (one per project, like the dock): a \"now playing\" card that shows\r\n *  whichever audio clip marked as MUSIC (`Clip.music`) is playing, spinning while it plays. Lives in the\r\n *  Desktop tab; sits on the desktop under the windows, like the folders. */\r\nexport interface RecordPlayerWidget {\r\n  enabled: boolean;\r\n  /** Centre, fractions of the desktop. */\r\n  x: number; y: number;\r\n  /** Card width, desktop px (height follows the design's aspect). */\r\n  size: number;\r\n  color?: string; textColor?: string; accent?: string;\r\n  tonearm?: boolean; progress?: boolean;\r\n  /** Disc speed while playing (default 33⅓). */\r\n  rpm?: number;\r\n}\r\n```\r\n\r\n- **Line 85** is a misplaced comment about `MediaXform`, declared on line 115. **Pan** means slide a picture; **zoom** means change its size. The record-player interface below is not the crop transform.\r\n- **Lines 86–88** introduce the desktop **widget**, a small decorative display. It follows clips marked as music. It is distinct from a timeline clip with `kind: 'record'`.\r\n- **Line 89** opens the widget's shape.\r\n- **Line 90** requires `enabled`, whether the widget is requested on.\r\n- **Lines 91–92** describe and require center coordinates `x` and `y` as desktop fractions.\r\n- **Lines 93–94** describe and require `size`, the width in desktop pixels. **Aspect** means width-to-height proportion, so height can follow from width.\r\n- **Line 95** allows separate text-valued colors: `color` for the card background, `textColor` for lettering, and `accent` for highlighted details. A TypeScript string alone does not check whether a color is valid.\r\n- **Line 96** allows `tonearm` to control the record-player arm drawing and `progress` to control its progress display. These booleans do not start audio.\r\n- **Lines 97–98** describe and declare `rpm`, revolutions per minute. The comment's 33⅓ is a runtime fallback, not an assignment in this interface.\r\n- **Line 99** closes the shape.\r\n\r\n`recordPlayerAt` in `src/lib/geometry/record.ts` returns no view if the widget is not enabled. It selects unmuted music-marked audio clips, prefers the latest-started active one if they overlap, and shows the most recently ended one between songs with its disc stopped. Its width calculation also supplies a fallback and minimum. Types alone do none of that.\r\n\r\n## Lines 126–148 — song labels, callers, and framing points\r\n\r\n```ts\r\n/** An audio clip marked as MUSIC: what the record player shows while it plays. */\r\nexport interface MusicInfo { title?: string; artist?: string; artUrl?: string | null }\r\n/**\r\n * One CALLER of a voice call window (`WindowKind 'call'`): a tile with their picture (or initials on `color`), tied to\r\n * an AUDIO TRACK of the audio timeline — the ring around the picture follows whatever plays on that track\r\n * (`geometry.callStateAt`). `track` is the track INDEX (A1 = 0), like `Clip.track` on an audio clip.\r\n */\r\nexport interface CallMember {\r\n  id: string;\r\n  name: string;\r\n  track: number;\r\n  /** A picture (a blob URL from the pool); unset = initials on `color`. Persists like every other blob string. */\r\n  avatarUrl?: string | null;\r\n  /** The tile colour behind the initials; unset = `CALL_DESIGN.palette` by caller index. */\r\n  color?: string;\r\n}\r\n/** A framing: how far the picture is zoomed and slid inside its box (offsets: fraction of the box). `free`: the slide is the\r\n *  AUTHOR'S (Inspector ▸ Framing X / Y, the stage's drag) — it may leave a gap in the window (geometry `clampTakeCrop`). */\r\nexport interface MediaXform { scale: number; offsetX: number; offsetY: number; free?: true }\r\n/** One key of a follow-framing track (`Clip.cropTrack`): the offset the view has reached AT `t`, easing in\r\n *  from the previous key over `lead` seconds (clamped to the gap). */\r\nexport interface CropKey { t: number; offsetX: number; offsetY: number; lead: number }\r\n\r\n```\r\n\r\n- **Line 100** describes music display information.\r\n- **Line 101** declares optional `title` and `artist` text, and `artUrl`, an optional picture address that can also explicitly be `null`. **URL** means an address for a resource. `null` is an explicit “no value”; `undefined` usually means no value was supplied. An empty `MusicInfo` object is valid because all its fields are optional.\r\n- **Lines 102–106** introduce one call participant. An **index** is a position in a list; indexes commonly start at zero, so A1 is index `0`. The ring represents activity from an audio track, not a live network call.\r\n- **Line 107** opens `CallMember`.\r\n- **Line 108** requires the participant's `id`.\r\n- **Line 109** requires `name`, the participant's displayed name text.\r\n- **Line 110** requires `track`, the audio track index to watch.\r\n- **Lines 111–112** describe and declare the optional/nullable picture address. A **blob URL** is a temporary address for bytes held by the running page. The “persists” comment refers to the application's separate save/restore system; a blob URL string by itself is not durable storage. This declaration neither saves bytes nor restores an address.\r\n- **Lines 113–114** describe and declare a background `color` override. A **palette** is a list of colors. `callStateAt` in `src/lib/geometry/call.ts` selects a palette entry by participant order when no color is supplied, and derives initials when a picture is absent.\r\n- **Line 115** closes `CallMember`.\r\n- **Line 116** declares `MediaXform`: `scale` is a zoom multiplier; `offsetX` is horizontal movement as a fraction of content-box width; `offsetY` is vertical movement as a fraction of box height. Zero offset means no extra shift, not the left edge. Negative offsets are meaningful. In `mediaFitPoint` and `takeFootageRect` in `src/lib/geometry/content.ts`, zoom happens about the box center and the offsets then shift the picture in box units.\r\n- **Lines 117–118** describe arriving at a follow-framing point. `lead` is the time before arrival spent moving toward it, limited by the available gap.\r\n- **Line 119** declares `CropKey`: arrival `t`, target `offsetX`, target `offsetY`, and approach length `lead`. For `Clip.cropTrack`, `t` is **absolute timeline seconds**, not clip-local seconds; the offsets are box fractions and `lead` is a length in seconds. `cropAt` retains the base crop's scale and varies offsets; it uses straight interpolation for short leads and cubic easing for longer ones.\r\n- **Line 120** is blank.\r\n\r\n## Lines 149–157 — timeline label colors and equalization\r\n\r\n```ts\r\n/** A LABEL COLOUR a block can wear (right-click ▸ Label). A named key, not a colour: each editor theme maps it\r\n *  (`--ui-label-<key>`, styles/themes.css). Unset = the block's own kind colour. */\r\nexport type LabelKey = 'red' | 'orange' | 'yellow' | 'green' | 'cyan' | 'blue' | 'purple' | 'pink';\r\n\r\n/** ONE EQ BAND: a peaking filter at `f` Hz, `gain` dB (−`EQ_DB` … +`EQ_DB`), width `q` (Web Audio's peaking Q). */\r\nexport interface EqBand { id: string; f: number; gain: number; q: number }\r\n/** A clip's EQ: its bands, and `bypass` to hear it flat without losing them. */\r\nexport interface ClipEq { bands: EqBand[]; bypass?: boolean }\r\n\r\n```\r\n\r\n- **Lines 121–122** explain a named label key. The editor theme chooses the actual color. `--ui-label-<key>` describes a CSS variable naming pattern, not literal text substituted by TypeScript. **CSS** is the language used to style web-page elements.\r\n- **Line 123** allows exactly eight names: red, orange, yellow, green, cyan, blue, purple, and pink. `blockTint` in `src/lib/ui/blockLook.ts` resolves valid keys to theme variables. Its current no-label behavior also handles Faithful take coloring, so “own kind colour” is a simplified description.\r\n- **Line 124** separates visual labels from sound settings.\r\n- **Line 125** explains a **peaking filter**, which boosts or reduces frequencies around a chosen center. **Hz**, hertz, means cycles per second. Here `gain` is in dB, unlike the linear gain of `VolumeKeyframe`. **Q** controls the band's width; higher Q means a narrower affected region.\r\n- **Line 126** declares the band's `id`, center frequency `f`, dB change `gain`, and width control `q`. `EQ_DB` appears only in the comment; it is not an imported limit in this file.\r\n- **Line 127** explains bypass: temporarily skip equalization without deleting its settings. “Flat” means no EQ change, not silent sound.\r\n- **Line 128** requires `bands`, an array of `EqBand` objects. `[]` after a type means a list of that type, including an empty list. Optional `bypass` is a boolean.\r\n- **Line 129** is a separator.\r\n\r\n`src/lib/eq.ts` supplies the actual limits and filters: its gain range is currently −24 to +24 dB, and its node-building code clamps frequency, gain, and Q. Neither interface performs those checks or creates an audio filter.\r\n\r\n## Lines 158–172 — begin the main Clip shape\r\n\r\n```ts\r\nexport interface Clip {\r\n  id: string;\r\n  mediaId: string;\r\n  kind: ClipKind;\r\n  /** The block's label colour on its timeline (`Clip.label` is the window's caption, so this is `labelKey`). */\r\n  labelKey?: LabelKey;\r\n  track: number;\r\n  start: number;\r\n  duration: number;\r\n  offset: number;\r\n  title: string;\r\n  /** Show `title` in the window's title bar. false → the bar keeps its buttons but carries no label. */\r\n  showTitle?: boolean;\r\n  label?: string;       // optional caption shown at the bottom of the window (smaller than the title)\r\n  iconUrl: string | null;\r\n```\r\n\r\n- **Line 130** opens `Clip`. Its closing brace will not appear until line 423. The smaller fences in this lesson continue the same interface; they are not separate complete programs to paste into a console.\r\n- **Line 131** requires this placement's `id`.\r\n- **Line 132** requires `mediaId`, the text reference to its media asset where applicable. It is not the asset's bytes. Generated clips also use this broad shape, so a required string does not prove an actual asset exists.\r\n- **Line 133** requires a category from `ClipKind`. `src/lib/types/media.ts` allows video, image, audio, drag, comp, sticky, record, code, adjust, text, and call. This one broad interface does not enforce different required fields for each kind. For example, `textLayer` later remains optional even when kind is text.\r\n- **Lines 134–135** explain and declare the timeline label-color key. It is not the bottom caption `label`.\r\n- **Line 136** requires `track`, the lane/stack index in the containing timeline. A top-level audio track starts with A1 at `0`; nested video/audio track layout and audio-group member lanes have their own containing context. Do not interpret every `track: 0` in every object as the same global lane.\r\n- **Line 137** requires `start`: project timeline seconds for a top-level clip, or containing-composition seconds for an inner clip.\r\n- **Line 138** requires `duration`, the clip's length on that containing timeline. It is not necessarily the media file's full length.\r\n- **Line 139** requires `offset`, the in-point in source seconds for ordinary media playback. An **in-point** is where reading the media begins. It does not say where the clip appears on the timeline.\r\n- **Line 140** requires title text.\r\n- **Lines 141–144** describe and declare optional `showTitle`. Current renderers test whether it is explicitly false; missing does not mean false. Hiding the text does not remove the title bar's buttons.\r\n- **Line 145** allows a bottom-window caption as `label`. This text is separate from both the title and the timeline color.\r\n- **Line 146** requires `iconUrl` to exist, but lets its value be a string address or `null`. Required-but-nullable differs from optional: there is no `?` here.\r\n\r\n## Lines 173–187 — position, content size, rotation, and speed\r\n\r\n```ts\r\n  theme: WindowTheme;\r\n  customColor: string;\r\n  x: number;            // window centre X, fraction of desktop width (0..1)\r\n  y: number;            // window centre Y, fraction of desktop height (0..1)\r\n  w: number;            // content width (px)\r\n  h: number;            // content height (px)\r\n  scale: number;\r\n  /**\r\n   * Inner comp LAYERS only: rotation in degrees. Also the \"is this a transformable layer?\" flag —\r\n   * `undefined` marks a legacy inner clip (rendered full-frame cover-fit, pre-transform); any\r\n   * defined value (incl. 0) means x/y/w/h/scale are the layer transform (see `compLayerRect`).\r\n   * Ignored for top-level windows and drag/audio clips.\r\n   */\r\n  rotation?: number;\r\n  speed: number;        // retime: playback rate for video/audio media (1 = normal). source time = offset + localT*speed\r\n```\r\n\r\n- **Line 147** requires a window theme from the earlier union.\r\n- **Line 148** requires `customColor`, color text available when using a custom theme. Requiring it does not activate the custom theme.\r\n- **Lines 149–150** require the window's center fractions `x` and `y`. For an ordinary 1000-by-800 desktop, `x: 0.25, y: 0.5` starts from center coordinates 250-by-400 desktop pixels, before motion and other transforms.\r\n- **Lines 151–152** require content width `w` and height `h` in pixels. They exclude window decorations. Do not treat `w: 400` as `400%` or as the total outer window width.\r\n- **Line 153** requires `scale`, the content-size multiplier. `windowStateAt` also applies `project.mediaScale`; chrome has a separate scale described later. The temporary whole-window pop scale is another separate runtime value.\r\n- **Line 154** opens the rotation comment.\r\n- **Line 155** limits this setting to transformed inner layers and gives degrees as its unit.\r\n- **Lines 156–157** explain that absence and zero differ. A legacy inner media clip with no rotation property takes the old full-frame **cover-fit** path: enlarge the picture enough to fill the box, possibly hiding overflow. A defined rotation, even `0`, opts into layer transforms.\r\n- **Line 158** says not to use this field as a top-level-window or drag/audio rotation control.\r\n- **Line 159** closes the comment; **line 159** declares optional `rotation`.\r\n- **Line 161** requires `speed`, a source-seconds-per-local-second playback rate. **Retime** means change playback timing. `2` is twice normal speed. The inline equation is the simple case, not a complete replacement for playback helpers.\r\n\r\n**Coordinate check:** `compLayerRect` in `src/lib/geometry/motion.ts` multiplies inner-layer X/Y by composition width/height, W/H by layer scale, and converts rotation from degrees to radians for drawing. A **radian** is another angle unit; a full turn is `2 × pi` radians. `src/lib/canvasRenderer/composition.ts` explicitly checks `rotation === undefined` for its legacy media-layer path. A zero-degree layer is therefore not equivalent to a missing rotation field.\r\n\r\n## Lines 188–208 — looping, path bend, effects, and pinning\r\n\r\n```ts\r\n  /**\r\n   * What happens once a video/audio clip runs past the end of its source (i.e. you stretched the clip\r\n   * longer than the media). 'off'/undefined = hold the last frame (the old behaviour); 'loop' = start\r\n   * over from the in-point; 'pingpong' = play backwards, then forwards again. See `geometry.sourceTimeAt`.\r\n   */\r\n  loopMode?: LoopMode;\r\n  /** COMPILED ONLY: a media window's `SpawnAction.gapFill`, read by `canvasRenderer.compLocalTime`. */\r\n  gapFill?: GapFill;\r\n  dip: number;\r\n  baseZ: number;\r\n  /** `kind: 'text'` only — what this text layer says and how it looks. */\r\n  textLayer?: TextLayer;\r\n  /** Set by `actionRuntime.compileProject` from `FilterAction`s: clip-local spans during which this\r\n   *  window is graded/censored. Read through `geometry.clipEffectsAt`, never directly. */\r\n  filters?: ClipFilterRegion[];\r\n  /**\r\n   * Pin this window above every un-pinned one, whatever the \"last-interacted is on top\" sweep decides.\r\n   * A separate BAND in `geometry.activeClipsAt`, not a large z — the sweep's z only ever increases, so\r\n   * any fixed number would eventually be overtaken. Pinned windows keep their normal relative order.\r\n   */\r\n  alwaysOnTop?: boolean;\r\n```\r\n\r\n- **Lines 162–166** describe behavior past the source end. The repeated segment is the in-point through the source's end, not necessarily the entire file. “Hold the last frame” concerns the picture, not a forever-held audio sample.\r\n- **Line 167** allows a loop mode. `sourceTimeAt` in `src/lib/geometry/clipTime.ts` uses `'off'` for missing mode, wraps for `'loop'`, and reverses the picture's source-time direction for `'pingpong'`. It keeps sampling a small distance before the media's final boundary.\r\n- **Line 168** requires `dip`, the amount of sideways bow in applicable drag paths, in desktop pixels. `windowStateAt` and `dragStateAt` add it to pixel coordinates. It is not a fade duration, gain, or crop fraction.\r\n- **Line 169** requires `baseZ`, the initial stacking value used before later Z points. Larger Z normally draws later/in front within its band.\r\n- **Lines 170–171** describe and declare optional `textLayer`, the content and style of a composition text layer. It is distinct from a sticky text-box window.\r\n- **Lines 172–174** describe and declare `filters`, an optional array of compiled timed visual adjustments. **Grade** means adjust a picture's colors; censoring can obscure content. Their times are clip-local; the shared `clipEffectsAt` resolver determines the effective result.\r\n- **Line 175** opens the pinning comment.\r\n- **Lines 176–178** describe two stacking bands: unpinned then pinned. A band is an ordering group, not a visible stripe. Pinning does not assign an enormous permanent Z value.\r\n- **Line 179** closes the comment; **line 179** declares the optional pin switch.\r\n\r\n**Audio qualification:** `src/lib/audioMix.ts`'s `clipSources` constructs audio repetitions separately. Its ping-pong repetitions play forward audio, not backwards sound. Ordinary audio ends when its available samples end. Do not read the comment's picture behavior as a universal audio guarantee. `activeClipsAt` in `src/lib/geometry/scene.ts` implements the pinned-band comparison before comparing effective Z values.\r\n\r\n## Lines 209–225 — rounding, background, cropping, and stepped pictures\r\n\r\n```ts\r\n  style: WindowStyle;\r\n  /** Per-window corner rounding (px, pre-uiScale). Unset = the project default. */\r\n  windowRadius?: number;\r\n  contentRadius?: number;\r\n  /** Window CONTENT background — what shows behind/around the media; 'transparent' leaves it clear. */\r\n  bgColor?: string;\r\n  /** Colour grade for this clip alone; on an `adjust` clip it grades everything below it instead. */\r\n  effects?: ClipEffects;\r\n  /** Premiere-style crop — masks the layer's edges without moving or resizing it. */\r\n  cropRect?: CropRect;\r\n  /**\r\n   * POSTERIZE TIME — step this clip's footage at N fps and hold each frame in between (0/unset =\r\n   * off, play every frame). Applied to the clip's own elapsed time by `geometry.posterizeLocalT`, so\r\n   * it composes with `speed`, `offset` and `loopMode` rather than fighting them. Picture only: a\r\n   * clip's AUDIO is never posterized, because stuttered audio reads as a broken file, not a look.\r\n   */\r\n  posterizeFps?: number;\r\n```\r\n\r\n- **Line 181** requires a style from `WindowStyle`.\r\n- **Line 182** documents rounding in pixels before chrome scaling.\r\n- **Line 183** allows `windowRadius`, the outer corner radius. A **radius** controls how broadly a corner rounds.\r\n- **Line 184** independently allows `contentRadius`, the content corner radius. `windowChrome` in `src/lib/tokens.ts` falls back to the corresponding project settings for missing per-window values.\r\n- **Lines 185–186** describe and declare `bgColor`, the content background rather than the title-bar theme. The current window renderers use a near-black fallback when no usable color is supplied.\r\n- **Lines 187–188** describe and declare `effects`, the clip's visual adjustments. An **adjustment layer**, kind `'adjust'`, changes the composed picture beneath it rather than supplying an ordinary media picture itself.\r\n- **Lines 189–190** describe and declare an edge mask. `CropRect` contains `left`, `right`, `top`, and `bottom`, each a fraction of the layer. `left: 0.25` hides a quarter of its width from the left. These are not source-time trim amounts.\r\n- **Line 191** opens the posterize comment.\r\n- **Line 192** introduces **posterize time**, a stepped-picture effect. **fps** means frames per second. At 4 fps, a new time sample is selected every quarter-second.\r\n- **Line 193** says zero or absent disables this extra stepping, and names its local-time helper.\r\n- **Line 196** explains the order: step elapsed clip time before applying playback speed, source offset, and looping.\r\n- **Line 197** keeps the effect out of the clip's sound.\r\n- **Line 198** closes the comment; **line 198** declares optional `posterizeFps`.\r\n\r\n**Clipping versus cropping:** drawing **clipping** means restricting where pixels may be drawn. `cropRect` implements a visual crop using a clipping mask, without moving the layer or changing its stored W/H. `crop: MediaXform` instead pans/zooms footage inside a window. `cropPos` later chooses which cover-fit overflow stays visible. Timeline **trimming** changes a clip's time span, not its image edges. Audio **clipping**, a different use of the word, is distortion from an excessive signal level; none of these image masks describes it.\r\n\r\n`src/lib/canvasRenderer/composition.ts` applies `cropRect` after the media layer transform, in the layer's rotated space. Its modern media-layer branch does not also apply the legacy `crop` pan/zoom. `posterizeLocalT` in `src/lib/geometry/clipTime.ts` also rejects nonfinite or nonpositive fps at runtime; `number` alone would not enforce that.\r\n\r\n## Lines 226–241 — freeze one source frame or remap time\r\n\r\n```ts\r\n  /**\r\n   * FREEZE FRAME — the clip shows this one SOURCE frame (seconds into its media) for its whole length,\r\n   * instead of playing. Folded into `geometry.videoSourceTimeAt`, the one frame lookup every renderer\r\n   * uses, so preview and export hold the same frame. A held frame has no sound, so the clip's own\r\n   * ATTACHED audio is silent while it's frozen; detached audio (a separate clip) is unaffected. A frozen\r\n   * clip is a still, so it can be trimmed longer than its media. Unset = plays normally.\r\n   */\r\n  freezeAt?: number;\r\n  /**\r\n   * TIME RAMP (a take's recording clips — `geometry.takeRamp` / `recToLocal`): the piecewise-linear map from\r\n   * clip-local seconds (`at`) to SOURCE seconds (`rec`). Its first point is the implicit in-point anchor.\r\n   * When set it REPLACES `offset`/`speed` in `geometry.sourceTimeAt` — one function, so preview and export\r\n   * cannot disagree — and `speed` is only the slope used outside the keys.\r\n   */\r\n  timeMap?: RecKey[];\r\n\r\n```\r\n\r\n- **Line 200** opens the freeze comment.\r\n- **Line 201** places the held frame in source seconds, not frames and not project seconds. `freezeAt: 3` asks for the picture around media second 3.\r\n- **Lines 202–203** name the video lookup used to keep picture sampling consistent.\r\n- **Line 204** distinguishes attached sound, belonging to the video clip, from a detached independent audio clip.\r\n- **Line 205** explains that a still picture need not consume new source frames as its timeline length grows; missing freeze means ordinary playback.\r\n- **Line 206** closes the comment; **line 206** declares optional `freezeAt`.\r\n- **Line 208** opens the ramp comment.\r\n- **Lines 209–210** describe a **piecewise-linear map**: connect pairs of time coordinates with straight segments, each potentially having a different slope. A `RecKey` pairs local `at` with source `rec`. The first anchor represents the in-point rather than adding `offset` a second time.\r\n- **Lines 211–212** describe how a nonempty map replaces the ordinary lookup; beyond its anchors, `speed` gives the continuation slope. **Slope** here is source seconds advanced per local second.\r\n- **Line 213** closes the comment; **line 213** allows an array of ramp keys; **line 214** is blank.\r\n\r\n**Consumer check:** `sourceTimeAt` in `src/lib/geometry/clipTime.ts` checks `timeMap?.length`, so an empty array does not activate ramp playback. The ramp branch uses `rampRecAt` in `src/lib/geometry/takes.ts` and clamps its result into media bounds. `videoSourceTimeAt` gives a finite `freezeAt` precedence over ramp, loop, and posterize, then adds a tiny sampling offset to select the frame in front of a boundary. `freezeAt: 0` is a real freeze, not off.\r\n\r\nThe comment's “cannot disagree” describes a design goal, not a guarantee supplied by an interface. Audio scheduling has separate code in `src/lib/audioMix.ts`; do not infer that every audio path calls the video frame lookup. That file explicitly skips frozen video's attached audio. No application state or audio is changed by reading these declarations.\r\n\r\n## Lines 242–257 — chrome overrides, missing values, and disabling\r\n\r\n```ts\r\n  /**\r\n   * Per-window TITLE PADDING (px, pre-uiScale) above and below the title row. When set, this window's\r\n   * title bar hugs its contents — height = max(title, icon) + 2×pad — instead of using the desktop-wide\r\n   * `project.barH`, so one window can have a tighter bar than the rest. Unset = the project bar height.\r\n   */\r\n  titlePad?: number;\r\n  /** Per-window chrome scale multiplier — the same role as `project.uiScale` (bar height, title/icon\r\n   *  size, border, traffic lights, side padding, shadow) but for THIS window only. Unset = the\r\n   *  project's own `uiScale`. Never affects content/media size (that's `scale`/`project.mediaScale`). */\r\n  uiScale?: number;\r\n  /** Per-window drop shadow. Unset = `project.shadow`; `null` = this window casts none. */\r\n  shadow?: WindowShadow | null;\r\n  muted: boolean;       // exclude this clip's audio from preview + export\r\n  /** DISABLED (D): an inner comp clip that is neither drawn nor heard, in preview and export — still on its\r\n   *  timeline, dimmed, so it can be switched back on. (An audio clip's D is `muted`.) */\r\n  disabled?: boolean;\r\n```\r\n\r\n- **Line 216** opens the title-padding comment.\r\n- **Line 217** specifies padding above and below the row, in pre-scale pixels. **Padding** means empty space around content.\r\n- **Lines 218–219** describe the alternate height calculation: taller of title/icon, plus padding on both sides, instead of the project bar-height setting. Missing padding retains the project-height route.\r\n- **Line 220** closes the comment; **line 220** declares optional `titlePad`. A provided zero is still an override.\r\n- **Lines 222–224** describe `uiScale`: scale decorations, not media. Traffic lights are the colored window buttons. This value replaces the project chrome scale for this window; it is not multiplied by the project chrome scale as an extra factor.\r\n- **Line 225** declares the optional chrome multiplier.\r\n- **Lines 226–227** describe and declare a shadow with three cases: absent means inherit, a settings object means override, and `null` explicitly means no shadow.\r\n- **Line 228** requires `muted`, a sound-only exclusion flag. Muting does not by itself hide the picture.\r\n- **Lines 229–230** describe disabled inner clips: retain the edit but leave it out of playback, both picture and sound. The D keyboard behavior for an audio clip is mute, not a claim that `disabled` is the same property.\r\n- **Line 231** declares optional `disabled`.\r\n\r\n`windowChrome` in `src/lib/tokens.ts` uses `clip?.uiScale ?? project.uiScale`. **Nullish coalescing**, the `??` operator in that consumer, selects the right side only if the left is `null` or `undefined`; it preserves zero. `windowShadow` deliberately checks for `undefined` separately, preserving an explicit `null`, and ultimately has a default if the project shadow is also unspecified. This is runtime inheritance, not data copied into `Clip` by its interface. `activeClipsAt` and the audio mix traversal exclude disabled clips; the shared runtime checks are broader than just the inner-clip shortcut described in the comment.\r\n\r\n## Lines 258–286 — detached sound, volume, fades, and EQ\r\n\r\n```ts\r\n  /** Set on an `audio` inner clip that was split off a video clip by `state.detachAudio` (every video\r\n   *  dropped into a window) — the id of the picture clip it came from. The picture is muted (otherwise the\r\n   *  mixdown would take the same track twice). A provenance link: the two move independently, a speed change sets\r\n   *  both (`state.setInnerClipSpeed`, 2026-10-28), an In / Out or slip in the Trim dialog or the clip panel sets both\r\n   *  (`state.linkedTrimOf` → lib/inOut, 2026-10-31). Unlink / Link on the clip's menu break and re-make the pair\r\n   *  (`unlinked`). */\r\n  detachedFrom?: string;\r\n  /** An inner SOUND unlinked from its picture (right-click ▸ Unlink, 2026-10-31): it keeps `detachedFrom` (so a reload\r\n   *  never splits that picture's sound again, `state.ensureVideoAudioSplit`) but is no longer its partner — trim, speed,\r\n   *  press and split take it alone (`state.linkedClipOf`). Link clears it. */\r\n  unlinked?: boolean;\r\n  volume?: number;             // audio/video clips: base level 0..1 (default 1) — used where there are no keyframes, or outside their range\r\n  volumeKeyframes?: VolumeKeyframe[]; // audio/video clips: volume automation over the clip's duration\r\n  /** AUDIO ACTIONS: timed volume changes ON the clip (clip-local, so they move with it) — Inspector ▸ Volume's grip\r\n   *  drops one; each eases the level from where it is to `to` and it stays there (`geometry.levelAt`). */\r\n  volumeActs?: VolumeAct[];\r\n  /**\r\n   * FADE IN / OUT, in timeline seconds from each end of the clip (the audio clips' corner handles).\r\n   * Folded into `geometry.volumeAt` as a straight ramp, so the preview, the export mixdown and the drawn\r\n   * waveform all follow the same fade. If the two would overlap they're scaled down to meet\r\n   * (`geometry.fadeSpans`). Unset/0 = no fade.\r\n   */\r\n  fadeIn?: number;\r\n  fadeOut?: number;\r\n  /** EQ (audio/video clips): peaking bands, the Audacity Filter Curve way — points on a log-frequency graph\r\n   *  (Inspector ▸ EQ, `action-properties/ClipEq`). `lib/eq.ts` owns the math; `audioMix.scheduleSource` puts the\r\n   *  same BiquadFilterNode chain on the preview and the export, so what you hear while editing is what renders (§3).\r\n   *  Unset / no bands = flat. Copy / paste it between clips through the value clipboard (kind `eq`). */\r\n  eq?: ClipEq;\r\n```\r\n\r\n- **Lines 232–235** explain detached audio. **Provenance** means where something came from. The link records the picture clip's identity; it is not a command that continually synchronizes the two clips. One exception: changing either clip's speed changes both (`state.setInnerClipSpeed`). There is no reattachment.\r\n- **Line 236** declares optional `detachedFrom`, an ID string rather than the whole original clip.\r\n- **Line 237** declares optional base `volume`. **The comment is partly stale:** the supported gain model can exceed `1`, and with volume keyframes present the current helper holds the nearest endpoint value outside their range; it does not switch back to base volume there.\r\n- **Line 238** allows an array of `VolumeKeyframe` objects, each with a clip-local time and gain.\r\n- **Lines 239–240** describe volume actions placed on the clip, so moving the clip moves their timeline position without changing their stored local times.\r\n- **Line 241** allows an array of `VolumeAct` objects. It is not the same array as the individual volume points.\r\n- **Line 242** opens the fade comment.\r\n- **Line 243** defines fade lengths measured in elapsed timeline seconds from the clip's ends, not absolute timestamps and not source seconds. At twice speed, a one-second fade is still one second on that clip's timeline.\r\n- **Line 244** names the combined volume helper. A **waveform** is a drawing of sound amplitude over time.\r\n- **Lines 245–246** describe proportionally shortening fades if their requested lengths add up to more than the clip length. Missing or zero means no fade.\r\n- **Line 247** closes the comment.\r\n- **Line 248** allows `fadeIn`, the gain ramp at the beginning.\r\n- **Line 249** allows `fadeOut`, the gain ramp at the end.\r\n- **Line 250** begins the EQ explanation. A **log-frequency graph** spaces equal frequency ratios evenly, rather than equal differences in Hz.\r\n- **Lines 251–252** name the math owner and the audio scheduler. A `BiquadFilterNode` is a browser audio-processing unit; a chain connects several in order. The interface does not make one.\r\n- **Line 253** describes flat EQ and a clipboard workflow. It is explanatory text, not a request to copy anything during this lesson.\r\n- **Line 254** declares optional `eq`, using the earlier `ClipEq` shape.\r\n\r\n`baseLevelAt`, `levelAt`, `fadeSpans`, and `volumeAt` in `src/lib/geometry/fades.ts` implement these rules. Base volume defaults to `1` when there are no keys; endpoint keys hold otherwise. Actions then affect the level, and clip fades, group fades, and compiled crossfades multiply it. For example, requested fades of 4 and 2 seconds on a 3-second clip become 2 and 1 seconds. The required arithmetic is outside this file. `src/lib/volumeKeys.ts` allows key gains up to the shared +12 dB ceiling. The base-volume comment should not be used as a universal `0..1` limit.\r\n\r\n## Lines 287–302 — transitions and group fade data\r\n\r\n```ts\r\n  /** TRANSITION (authored on the LATER clip). Audio: a CROSSFADE. A composition's picture layer: a cross DISSOLVE\r\n   *  (`geometry.compileVideoXfades`). Either way `xfade` seconds long, centred on the cut with the\r\n   *  clip that ends exactly where this one starts on the same track. Like an NLE, it plays into both clips' HANDLES\r\n   *  (the media past the cut). `xfadeEase` = the blend curve (unset = the house ease-in-out). Compiled by\r\n   *  `geometry.compileAudioXfades` / `compileVideoXfades` into `xf`; ignored when no clip abuts. */\r\n  xfade?: number;\r\n  xfadeEase?: EaseCurve;\r\n  /** COMPILED ONLY (`geometry.compileAudioXfades`), never saved: the crossfade ramps this played copy carries, clip-local\r\n   *  from each end. `in` rises w(p), `out` falls 1 − w(p) on the same `ease`, so a pair sums to exactly 1. */\r\n  xf?: { inDur?: number; outDur?: number; inEase?: EaseCurve; outEase?: EaseCurve };\r\n  /** COMPILED ONLY (`geometry.audioJoinWindowFade`), never saved: the fades of the audio group this clip is in, over\r\n   *  the group's span. `at` = the span's start in THIS clip's local seconds (≤ 0 for a clip inside the span). */\r\n  outerFade?: { at: number; duration: number; fadeIn?: number; fadeOut?: number };\r\n  /** COMPILED ONLY (`audioMix.audioPlays`), never saved: its WINDOW's sound fade (`SpawnAction.soundFade`) over the\r\n   *  window's sound span, `at` as `outerFade`'s — a sound in a stack that fades carries both. */\r\n  soundFade?: { at: number; duration: number; fadeIn?: number; fadeOut?: number };\r\n```\r\n\r\n- **Line 255** describes an authored transition on the later clip. An audio **crossfade** fades one sound out as another fades in. A picture **dissolve** gradually blends images.\r\n- **Lines 256–257** place it around the cut, the meeting point of neighboring clips on the same track. **NLE** means nonlinear editor, a timeline-based video editor. **Handles** are source material available before/after the chosen cut.\r\n- **Lines 258–259** explain the curve and compiled result. **Abut** means touch end-to-start. No matching neighbor means no such transition.\r\n- **Line 260** declares optional requested transition length `xfade` in timeline seconds.\r\n- **Line 261** declares its optional blend curve `xfadeEase`.\r\n- **Lines 262–263** describe runtime ramp data carried by a played copy. `w(p)` means a blend weight at progress `p`; it is mathematical notation in a comment, not a function call here. Complementary audio weights add to one, but that is not a guarantee of unchanged perceived loudness for arbitrary sounds.\r\n- **Line 264** declares `xf` as an optional nested object. `inDur` and `outDur` are ramp lengths at the clip's beginning/end; `inEase` and `outEase` are their curves. All four nested properties are optional. The closing `}` ends only this little shape, not `Clip`.\r\n- **Lines 265–266** describe an audio group's fade as seen by a member. The group's start can be negative in that member's local clock because the group began earlier.\r\n- **Line 267** declares optional `outerFade`. Inside it, `at` and `duration` are required, while `fadeIn` and `fadeOut` are optional lengths. This describes surrounding group data; it does not extend an interface or copy the group's settings by itself.\r\n\r\n**Consumer check:** `compileXfades` in `src/lib/geometry/fades.ts` makes copies and limits the requested transition by available head handle and clip lengths. It does not know all media lengths, so an exhausted earlier source can hold its last video frame or supply no more audio. For video dissolves, the earlier image stays opaque underneath the later fading-in one; it is not given the same outgoing audio ramp. `audioJoinWindowFade` calculates `at` as group start minus member start. “Never saved” documents the intended lifetime of these compiled fields; TypeScript cannot prevent someone from serializing an arbitrary object.\r\n\r\n## Lines 303–321 — drag items, compositions, and sticky text\r\n\r\n```ts\r\n  dragTo?: { x: number; y: number }; // 'drag' clips: end position (fraction of desktop); start = x,y\r\n  /** 'drag' clips: the A → B travel's ease (`DragAction.ease`, carried through compile). Unset = the exact\r\n   *  `easeInOutCubic` it always used. */\r\n  dragEase?: EaseCurve;\r\n  /** 'drag' clips: `DragAction.keys` (X / Y of the item, its ends linked to A and B), carried through compile. */\r\n  dragKeys?: ChannelKeys;\r\n  compId?: string;      // 'comp' clips: which Composition (in project.compositions) this window shows\r\n  noteColor?: string;   // 'sticky' clips: note background colour\r\n  noteBarColor?: string;// 'sticky' clips: colour of the top border (header) shown while the note is focused\r\n  noteText?: string;    // 'sticky' clips: text colour (defaults to a readable dark)\r\n  noteHighlight?: string;// 'sticky' clips: selection highlight colour (used at 0.4 alpha; defaults to blue)\r\n  noteFont?: string;    // 'sticky' clips: font family (defaults to project.titleFont)\r\n  noteFontSize?: number;// 'sticky' clips: text size in content px (unset = follows the note's height, `geometry.stickyLook`)\r\n  noteDeleteStyle?: TextDeleteStyle; // 'sticky' clips: default erase style for lines with no per-line override (default 'highlight')\r\n  noteEraseSpeed?: number;   // 'sticky' clips: default erase-speed multiplier for lines with no per-line override (default 1)\r\n  textSegments?: StickySegment[]; // 'sticky' clips: the timed lines of text\r\n  /** 'sticky' clips: this is a TEXT BOX (`WindowKind 'text'`) — the same typing/erasing text, but on a framed panel\r\n   *  (bar chrome, theme colours) that has no note header of its own. See `geometry.stickyLook`. */\r\n  panel?: boolean;\r\n```\r\n\r\n- **Line 268** allows `dragTo`, an endpoint object with required `x` and `y` desktop fractions. A drag item starts at the clip's own `x`/`y`; those field names are reused but the nested pair means destination.\r\n- **Lines 269–271** describe and declare `dragEase`, the item's A-to-B movement curve. This is not a window move list.\r\n- **Lines 272–273** describe and declare `dragKeys`, channels whose ends connect to the authored endpoints.\r\n- **Line 274** allows `compId`, an ID used to find a composition in the project. It is not the composition's full object and is not necessarily the same as `mediaId`.\r\n- **Line 275** allows `noteColor`, a sticky note's background color.\r\n- **Line 276** allows `noteBarColor`, the header/border color used during typing and erasing interactions, with short fades. `stickyBarAlpha` in `src/lib/geometry/sticky.ts` follows those phases, not which window is focused or frontmost; text-box panels suppress this note header. The source comment's “focused” is imprecise. The missing space before the comment changes nothing: `;` ended the property and `//` starts the comment.\r\n- **Line 277** allows `noteText`, which is a **color**, despite sounding like it might contain the note's words.\r\n- **Line 278** allows `noteHighlight`, the selection color. **Alpha** is opacity: `0.4` is 40% opaque, not 40% of the note's size.\r\n- **Line 279** allows `noteFont`, a font-family string. The drawing code can use the project's title font when it is absent.\r\n- **Line 280** allows `noteFontSize`, the note's text size in content pixels. When it is absent the size follows the note's height (`geometry.stickyLook`).\r\n- **Line 281** allows a default `noteDeleteStyle` for lines without their own override: highlight-and-clear versus backspace-style erasing, as defined by `TextDeleteStyle`.\r\n- **Line 282** allows `noteEraseSpeed`, the default erase multiplier, not seconds. A line's explicit speed takes precedence.\r\n- **Line 283** allows `textSegments`, the array that actually contains the timed text descriptions. Segment endpoints use sticky content time, starting after the effective entrance. For a note beginning at timeline 10 with a 0.5-second entrance, content second 1 is timeline second 11.5. `stickyStateAt` subtracts entrance duration before comparing these endpoints.\r\n- **Lines 284–285** explain a framed text-box variant of sticky behavior: same text animation, different surrounding panel.\r\n- **Line 286** declares optional `panel`, the switch for that variant. A window action's `WindowKind 'text'` becomes this sticky panel; it is not the same as a composition clip with `kind: 'text'` and `textLayer`.\r\n\r\n`stickyPhases` in `src/lib/geometry/sticky.ts` selects erase style in this order: segment override, clip default, then `'highlight'`. It similarly selects speed from segment, clip, then `1`, and clamps that speed. The speed choices are alternatives, not multipliers multiplied together. `stickyLook` resolves the panel/note appearance, while `src/lib/canvasRenderer/sticky.ts` chooses the font. These fallbacks are consumer behavior, not values silently inserted by the optional fields.\r\n\r\n## Lines 322–333 — a code pane's content and colors\r\n\r\n```ts\r\n  // ---- 'code' clips: a VS-Code-style snippet pane. Look values live in elements/code/design.ts.\r\n  codeText?: string;         // 'code' clips: the snippet itself, newline-separated; tabs are real tabs\r\n  codeLang?: string;         // 'code' clips: language label shown on the tab strip (purely a caption)\r\n  codeFont?: string;         // 'code' clips: monospace family (defaults to CODE_FONT_STACK)\r\n  codeTabSize?: number;      // 'code' clips: columns one tab advances to (default CODE_DESIGN.body.tabSize)\r\n  codeLineNumbers?: boolean; // 'code' clips: show the gutter (default true)\r\n  codeFooter?: boolean;      // 'code' clips: show the VS-Code-style status bar (default true)\r\n  codeTheme?: string;        // 'code' clips: CodeTheme id; unset = picked from codeLang (themes.ts)\r\n  codeSyntax?: Record<string, string>; // 'code' clips: per-TokenKind colour overrides on top of the theme\r\n  codeBg?: string;           // 'code' clips: editor background OVERRIDE (unset = the theme's)\r\n  codeColor?: string;        // 'code' clips: body text colour OVERRIDE (unset = the theme's)\r\n  codeSelColor?: string;     // 'code' clips: selection wash OVERRIDE (unset = the theme's)\r\n```\r\n\r\n- **Line 287** is a visual divider comment. A **snippet** is a short piece of code; this pane depicts an editor rather than running that code.\r\n- **Line 288** allows `codeText`, the displayed source text. A newline starts another line; a tab is a tab character in the string.\r\n- **Line 289** allows `codeLang`, the language label. “Purely a caption” should not be read as “never used elsewhere”: the renderer also passes it to `themeForCode` when choosing appearance. It does not execute or type-check the snippet.\r\n- **Line 290** allows a `codeFont` override. **Monospace** means characters occupy equal-width columns, helping code align.\r\n- **Line 291** allows `codeTabSize`, the tab-stop width in columns, not pixels. `codeTabSizeOf` in `src/lib/geometry/code.ts` rounds and keeps it at least one; its fallback comes from the design settings.\r\n- **Line 292** allows `codeLineNumbers`, visibility of the **gutter**, the strip beside the text for numbers and marks. Current layout code treats only explicit false as off.\r\n- **Line 293** similarly allows `codeFooter`, visibility of the bottom status strip.\r\n- **Line 294** allows `codeTheme`, a theme ID string. The type does not prove the ID is registered.\r\n- **Line 295** allows `codeSyntax`, a dictionary of string keys to string colors. TypeScript's built-in `Record<KeyType, ValueType>` describes such a dictionary; it is unrelated to a vinyl record or a recording. A **token kind** is a category of code text, such as a keyword or comment. The broad `string` key type does not validate category names.\r\n- **Line 296** allows `codeBg`, the editor background override.\r\n- **Line 297** allows `codeColor`, the body-text color override.\r\n- **Line 298** allows `codeSelColor`, the translucent selection background, called a wash.\r\n\r\n`src/lib/canvasRenderer/code.ts` resolves the theme and syntax overrides, and `src/lib/geometry/code.ts` resolves font and layout choices. Missing overrides leave those choices to consumers rather than creating color strings here.\r\n\r\n## Lines 334–356 — fake errors, scrolling, and raise clicks\r\n\r\n```ts\r\n  /**\r\n   * ERROR LINES — ZERO-BASED line numbers the snippet is \"failing\" on, marked in red. Purely a LOOK:\r\n   * nothing is parsed or checked, because the point is a shot of code that is visibly broken, not a\r\n   * linter. Out-of-range entries are IGNORED rather than clamped, so trimming the snippet can't\r\n   * silently slide a mark onto a line that was never meant to carry one.\r\n   */\r\n  codeErrors?: number[];\r\n  /** Which of the three error marks to draw — all ON when unset. See `CodeDesign.errors`. */\r\n  codeErrorWash?: boolean;\r\n  codeErrorGutter?: boolean;\r\n  codeErrorSquiggle?: boolean;\r\n  codeScrolls?: CodeScroll[];      // code clips: the timed wheel-scrolls of the pane\r\n  codeSelections?: CodeSelection[]; // 'code' clips: the timed selections the cursor drags out\r\n  /**\r\n   * WHERE THE MOUSE RESTS WHILE IT WHEELS, for every window kind (compiled from `scroll` actions;\r\n   * clip-local seconds, content fractions). Separate from `codeScrolls` because the two do different\r\n   * jobs: this places the CURSOR on any window, while `codeScrolls` moves a code pane's TEXT. On a\r\n   * recording the scroll is already in the pixels, so only this half applies.\r\n   */\r\n  scrollRests?: { id: string; start: number; end: number; x: number; y: number }[];\r\n  /** RAISE CLICKS (window-local seconds), compiled from `RaiseAction`s that move the mouse: the cursor clicks\r\n   *  the window's grab point (title bar) at `at`. A raise without a click is only a z keyframe and is not here. */\r\n  raiseClicks?: { id: string; at: number }[];\r\n```\r\n\r\n- **Line 299** opens the error-mark comment.\r\n- **Line 300** says error line numbers are zero-based: `0` marks the first displayed line. These are staged visual errors.\r\n- **Line 301** says the error markings are not results of parsing/checking the snippet. **Parsing** means interpreting text's structure.\r\n- **Lines 302–303** distinguish ignoring invalid positions from clamping them onto a different line. A **linter** is a tool that checks code for problems; this setting is not one. **Clamping** means limiting a value to a range's nearest boundary.\r\n- **Line 304** closes the comment; **line 304** allows a list of numeric error positions.\r\n- **Line 306** documents three independently controllable error marks.\r\n- **Line 307** allows `codeErrorWash`, the error-line background tint.\r\n- **Line 308** allows `codeErrorGutter`, the marker beside the line.\r\n- **Line 309** allows `codeErrorSquiggle`, the wavy underline.\r\n- **Line 310** allows timed code text scrolling as `CodeScroll[]`.\r\n- **Line 311** allows timed cursor selections as `CodeSelection[]`. Those structures hold more than a line number: selection endpoints and timing are described in the imported type.\r\n- **Line 312** opens the mouse-rest comment.\r\n- **Lines 313–314** specify compiled scroll rests in clip-local seconds and content fractions.\r\n- **Lines 315–316** distinguish moving the pointer to the scroll location from moving the code's text. Recorded video already contains the visual scrolling; scrolling that picture again would be a different effect.\r\n- **Line 317** closes the comment.\r\n- **Line 318** allows an array of inline object shapes. Each has an `id`, local `start` and `end`, and `x`/`y` cursor-rest fractions. These are content coordinates, not the clip's desktop center; recorded media coordinates may additionally go through `mediaAspect` and framing.\r\n- **Lines 319–320** describe **raise**, bringing a window forward in stacking order. Only raises with mouse clicks need a cursor event here; a raise without one can be represented by a Z point.\r\n- **Line 321** allows an array whose entries have a text `id` and numeric local click moment `at`. “Window-local” here means seconds since this window clip began, not source time.\r\n\r\nThe layout in `src/elements/code/codeLayout.ts` filters error numbers; declaring `number[]` would still allow invalid numeric positions without that consumer logic.\r\n\r\n## Lines 357–380 — picture coordinates and per-recording edits\r\n\r\n```ts\r\n  /** Width / height of the media the window shows, when the cursor has to aim INTO the picture rather\r\n   *  than at the window (`geometry.contentPoint`): a recording's clicks are fractions of the video frame,\r\n   *  and cover-fit crops the frame whenever the window's aspect differs. Unset = the content IS the box. */\r\n  mediaAspect?: number;\r\n  /** CROP POSITION: which part of the media stays in view when the window's shape crops it (cover-fit),\r\n   *  0..1 per axis — 0 keeps the left/top edge, 1 the right/bottom, unset = centre. CSS `object-position`\r\n   *  exactly; `geometry.coverRect` is the one formula (export `drawCover`, clicks `mediaFitPoint`). */\r\n  cropPos?: { x: number; y: number };\r\n  /** Recording windows: key bursts, clip-local, each firing one `type` SFX (key identities never exist). */\r\n  recTyping?: { at: number; until: number }[];\r\n  /** A take's recording clip: ids of baked actions the user DELETED from it. A re-bake reproduces the same ids,\r\n   *  so without this list a Clean/Faithful switch or a shift change would bring every deleted action back.\r\n   *  On the clip (not the take) so a blade copy carries it to both halves. */\r\n  recDeleted?: string[];\r\n  /** A take clip's CURSOR MODE (Inspector ▸ Recording): Clean or Faithful for THIS clip, so two slices of one recording\r\n   *  can differ. Unset = the recording's own mode (`SpawnAction.recBakes[mediaId].mode`). `geometry.takeClipMode`. */\r\n  recMode?: 'clean' | 'faithful';\r\n  /** A take's recording clip: its OUT POINT in recording seconds (the in-point is `offset`). Unset = the end of\r\n   *  the recording. The clip's `duration` is derived from it through the ramp (`state.fitTakeClips`), so a retime\r\n   *  that stretches the footage grows the clip and a trimmed tail stays trimmed. */\r\n  recOut?: number;\r\n  /** A take's recording clip: KEEP THE ACTION IN VIEW — with a framing (`crop`) that crops the take, the view\r\n   *  slides before each recorded interaction so it happens inside the window. Unset = ON. */\r\n  recFollow?: boolean;\r\n```\r\n\r\n- **Lines 322–324** describe picture-aware cursor mapping. “Width / height” means division: the **aspect ratio**, not two dimensions stored together. A click fraction can identify a point in the whole recorded frame even when only part of that frame is visible.\r\n- **Line 325** allows numeric `mediaAspect`. For a 1920-by-1080 recording it is `1920 / 1080`. `mediaFitPoint` in `src/lib/geometry/content.ts` uses this ratio to map through the cover fit and crop; without a valid positive ratio it treats content fractions as box fractions.\r\n- **Lines 326–328** explain cover-fit position. `x: 0` keeps the left overflow edge; `x: 1` keeps the right; likewise top/bottom for Y. This is a choice of which part stays visible, not moving the window.\r\n- **Line 329** declares `cropPos`, an optional object with required numeric `x` and `y`. Missing position defaults to `0.5` on each axis in `coverRect`. Unlike crop offsets, `cropPos` is a normalized alignment across the overflow, not a shift measured in box widths.\r\n- **Line 330** describes typing-sound bursts, not the identities of typed keys. The statement is about this burst data, not a blanket claim that no other data in the repository can contain text.\r\n- **Line 331** allows burst objects with clip-local `at` and `until` seconds: when the sound can begin and when the burst ends.\r\n- **Lines 332–334** explain remembered deletions. **Baking** means turning a recording's events into generated editable actions; **re-baking** repeats that conversion. A **blade** edit splits a clip into pieces. Keeping deleted IDs on a clip lets each copy remember what not to regenerate.\r\n- **Line 335** allows `recDeleted`, a list of those text IDs.\r\n- **Lines 336–337** describe a clip-specific cursor-mode override rather than changing the shared recording for every use.\r\n- **Line 338** allows exactly `'clean'` or `'faithful'`. These are the project's processed and recording-following cursor modes; the union itself does not implement either algorithm. `takeClipMode` in `src/lib/geometry/takes.ts` resolves clip override, then the recording's bake mode, then `'clean'` if both are absent.\r\n- **Lines 339–341** describe an **out-point**, the stopping source second. The saved source boundary can remain stable while a time ramp changes how many timeline seconds are needed to reach it.\r\n- **Line 342** allows `recOut`. `fitTakeClips` in `src/lib/state/recordings.ts` uses it, or the recording end, when deriving the local duration; available track room and ripple mode also affect that calculation. It is not simply `duration` with another name.\r\n- **Lines 343–344** describe following interactions by changing framing offsets ahead of them, not by changing the recorded click's original source coordinate.\r\n- **Line 345** allows `recFollow`. The compiler checks `recFollow !== false`, so absent means enabled. This does not promise that a follow track is needed or generated when the whole picture already fits.\r\n\r\n## Lines 381–404 — decorative record windows and recording timers\r\n\r\n```ts\r\n  /**\r\n   * 'record' clips: the NOW-PLAYING widget's settings. It is pure decoration — nothing here is wired\r\n   * to `audioMix` or to any actual playback, and deliberately so (the user asked for a prop, not a\r\n   * player). The disc spins as a pure function of clip-local time, so preview and export agree with\r\n   * no playback state to keep in sync.\r\n   */\r\n  recordArtUrl?: string;     // album art (blob URL) shown on the disc's centre label; unset = a plain paper label\r\n  recordTrack?: string;      // track name printed under the disc (falls back to clip.title)\r\n  recordArtist?: string;     // artist line under the track name\r\n  recordRpm?: number;        // disc speed, revolutions per minute (default 33⅓ — a real LP; 0 stops it)\r\n  /**\r\n   * `webcam`-style windows: THE REC BADGE'S TIMER. It counts from the moment the window opens; `recTimeOffset`\r\n   * (seconds) is what it reads at that moment (a take that \"started\" earlier), and `recJumps` — compiled by\r\n   * `actionRuntime.compileProject` from the window's `recJump` actions, clip-local, in start order — each push it\r\n   * FORWARD by `by` seconds: at `start` (a cut) or spread over `[start, start + duration]` (the timer running\r\n   * ahead). `geometry.recClockAt` is the one reading, for both renderers.\r\n   */\r\n  recTimeOffset?: number;\r\n  recJumps?: { id: string; start: number; duration: number; by: number }[];\r\n  recordColor?: string;      // the widget card's background\r\n  recordTextColor?: string;  // track/artist text colour\r\n  recordAccent?: string;     // progress bar fill + the disc's paper label when there's no art\r\n  recordTonearm?: boolean;   // draw the tonearm resting on the disc (default true)\r\n  recordProgress?: boolean;  // draw the decorative progress bar (default true)\r\n```\r\n\r\n- **Line 346** opens a record-window comment.\r\n- **Lines 347–348** distinguish a decorative record prop from a sound player. Setting its text does not load or play a song. The separate desktop widget can derive these look settings from a music clip, but these properties themselves are not audio controls.\r\n- **Lines 349–350** describe a **pure function**, a calculation whose result comes from its inputs rather than changing stored state. The record angle is calculated from time, not accumulated one drawing frame at a time.\r\n- **Line 351** closes the comment.\r\n- **Line 352** allows `recordArtUrl`, an album-art address; without art the design draws a paper label.\r\n- **Line 353** allows `recordTrack`, the printed song name, with the clip title as fallback.\r\n- **Line 354** allows `recordArtist`, the second text line.\r\n- **Line 355** allows `recordRpm`, a decorative spin rate. `recordStateAt` in `src/lib/geometry/record.ts` uses `100 / 3` when it is absent and stops for zero or negative rates. This is not audio playback `speed`.\r\n- **Line 356** opens a different feature's comment: the webcam REC timer.\r\n- **Lines 357–358** define its initial readout using `recTimeOffset` in seconds. This does not change a video's source `offset`.\r\n- **Line 359** describes compiled timer jumps ordered by their clip-local start.\r\n- **Lines 360–361** describe adding `by` seconds either at once or gradually during a jump span. The timer is a displayed counter, not a request to skip video frames.\r\n- **Line 362** closes the comment; **line 362** allows `recTimeOffset`.\r\n- **Line 364** allows an array of jump objects. Each requires `id`, local `start`, elapsed `duration`, and added seconds `by`. The numeric types alone cannot force a positive duration or forward-only jump.\r\n- **Line 365** allows `recordColor`, the card's background color.\r\n- **Line 366** allows `recordTextColor`, song/artist lettering color.\r\n- **Line 367** allows `recordAccent`, progress fill and paper-label color where applicable.\r\n- **Line 368** allows `recordTonearm`, whether to draw the arm; **line 368** allows `recordProgress`, whether to draw the decorative progress indicator. `src/elements/record/recordLayout.ts` treats only explicit false as off for these switches.\r\n\r\n`recClockAt` in `src/lib/geometry/motion.ts` adds local elapsed time, initial offset, and applicable jump contributions, then keeps the displayed total at least zero. It does not modify the media. A timer can therefore say 65 seconds while the clip is only 5 seconds into a shot.\r\n\r\n## Lines 405–417 — voice-call appearance and stacking keys\r\n\r\n```ts\r\n  /**\r\n   * 'call' clips: a VOICE CALL (Discord-style). Each caller's ring follows their audio TRACK's level at the\r\n   * timeline second on screen (`geometry.callStateAt`), so what lights up is what is heard. Look values live in\r\n   * elements/call/design.ts; all of these cross over from the spawn action unchanged.\r\n   */\r\n  callMembers?: CallMember[];\r\n  callTitle?: string;        // the channel name in the header (falls back to clip.title)\r\n  callBg?: string;           // the stage colour behind the tiles (unset = the design's black)\r\n  callAccent?: string;       // the speaking ring's colour (unset = the design's green)\r\n  callSensitivity?: number;  // gain on each track's level before the ring, 1 = as the waveform (default 1)\r\n  callShowHeader?: boolean;  // the channel header strip (default true)\r\n  callShowBar?: boolean;     // the control bar along the bottom (default true)\r\n  zKeyframes: ZKeyframe[];\r\n```\r\n\r\n- **Line 370** opens the call comment.\r\n- **Lines 371–372** tie a participant's visual ring to an audio track at project timeline time, not just elapsed time within the call window.\r\n- **Line 373** locates design settings and describes carrying authored data across compilation. A **spawn action** is the instruction that creates a window in the scene. Carrying fields over is compiler code, not interface inheritance.\r\n- **Line 374** closes the comment.\r\n- **Line 375** allows `callMembers`, a list of the participant objects defined earlier.\r\n- **Line 376** allows `callTitle`, the channel/header name. The runtime can fall back to the clip title.\r\n- **Line 377** allows `callBg`, the background behind the caller tiles.\r\n- **Line 378** allows `callAccent`, the active-speaker ring color.\r\n- **Line 379** allows `callSensitivity`, a multiplier for visual ring response, with runtime fallback `1`. It does not turn up the audio track itself.\r\n- **Line 380** allows `callShowHeader`, the top strip switch.\r\n- **Line 381** allows `callShowBar`, the bottom controls strip switch. `src/elements/call/callLayout.ts` treats missing header/bar switches as on. Drawing call controls is not starting a real call.\r\n- **Line 382** requires `zKeyframes`, the array of stacking changes described on line 14. Empty is allowed; absent is not part of this declared shape.\r\n\r\n`callStateAt` in `src/lib/geometry/call.ts` converts local time back to timeline time with `clip.start + localT`. `trackLevelAt` estimates activity from stored waveform peaks, clip volume/fades, and track gain/mute/solo, then bounds the result. Missing peaks give no activity. The comment's “what is heard” is a useful design aim, but the ring is a derived visual estimate, not a live measurement of the final processed audio signal.\r\n\r\n## Lines 418–445 — fullscreen, resizing, moves, and base crop\r\n\r\n```ts\r\n  /** Set by `actionRuntime.compileProject` from `FullscreenAction`s: clip-local spans during which the\r\n   *  window fills the desktop, growing and shrinking over `transition` at each end. Shaped like\r\n   *  `hidden` — bounded regions, so a window can go fullscreen more than once. */\r\n  fullscreens?: { id: string; start: number; end: number; transition: number; hideBar?: boolean;\r\n    /** Separate ramp lengths (a `resize` to / from fullscreen): the grow and the shrink. Unset = `transition` for both. */\r\n    tin?: number; tout?: number;\r\n    /** No maximize click at the start / no restore click at the end (the window spawned fullscreen, or stays so). */\r\n    noClickIn?: boolean; noClickOut?: boolean;\r\n    /** Fill this rect (desktop fractions) instead of the desktop, square-cornered and shadowless (`SpawnAction.fullRect`). */\r\n    rect?: { x: number; y: number; w: number; h: number } }[];\r\n  /** Set by `actionRuntime.compileProject` from the window's `resize` actions (non-fullscreen): clip-local, in start\r\n   *  order. Each takes the window's content size from where it is to `w` × `h` (and the media scale to `scale`)\r\n   *  over its span, the mouse dragging the bottom-right corner (`geometry.sizeAt`). */\r\n  resizes?: { id: string; start: number; duration: number; w: number; h: number; scale: number; ease?: EaseCurve; xfadeEase?: EaseCurve; /** `ResizeAction.keys` */ keys?: ChannelKeys; /** `ResizeAction.noHand` */ noHand?: boolean }[];\r\n  /** COMPILED ONLY: a RECORDED window's size changes keep its TOP-LEFT (its rect track was recorded that way); every other\r\n   *  window grows and shrinks about its CENTRE (2026-11-07, the owner's). `geometry.windowStateAt`. */\r\n  resizeTopLeft?: boolean;\r\n  /** COMPILED ONLY: a TITLE SCREEN's window (scenes/responsive `screenWindow`): it covers the whole screen but is clear, so\r\n   *  a point on it is not ON it (`geometry.windowsAtPoint`) — the stage picks the windows under it; its text box is its\r\n   *  own hit area (MacWindow). */\r\n  passThrough?: boolean;\r\n  /** COMPILED ONLY: a window of the VIDEO TYPE (`SpawnAction.videoOverlay`) — also `passThrough`, so it sits on the camera's\r\n   *  frame like a title screen, but it is drawn ABOVE the cursor and after the lens (canvasRenderer/scene's overlay pass),\r\n   *  and it is drawn in matte passes (solid). */\r\n  videoOverlay?: boolean;\r\n  moves?: MoveAction[];   // window move actions (replaces position keyframes): sequential mouse-driven moves\r\n  hidden: ClipHideRegion[];\r\n  crop: MediaXform;\r\n```\r\n\r\n- **Lines 383–385** describe compiled fullscreen intervals in clip-local seconds. A bounded region has a beginning and end, so fullscreen can happen repeatedly.\r\n- **Line 386** begins an optional array's element shape. Each entry requires its `id`, local `start` and `end`, and `transition` length in seconds. Optional `hideBar` requests title-bar hiding during fullscreen.\r\n- **Lines 387–388** describe and declare `tin` and `tout`: separate transition-in and transition-out lengths. Missing ones use the resolved `fullscreenTransDur` value, not the raw `transition` field. A positive transition is capped at half the span; zero requests automatic timing, capped at 0.45 seconds and further limited by the span. For a five-second span with `transition: 0` and no overrides, each ramp is 0.45 seconds. An explicitly supplied `tin: 0` is different: it remains zero.\r\n- **Lines 389–390** describe and declare `noClickIn` and `noClickOut`, switches to suppress maximize and restore clicks respectively. `}[]` closes the little object shape and makes the property an array of those objects.\r\n- **Lines 391–393** describe normal resize actions: ordered local spans changing content dimensions and scale by dragging the lower-right corner.\r\n- **Line 394** declares all resize-entry fields. `id` identifies it; `start` and `duration` locate its local span; `w` and `h` give target content pixels; `scale` gives target media scale; `ease?` controls progress; `xfadeEase?` controls blending of overlapping resizes; and `keys?`, documented by the inline comment, carries keyed size/scale channels. No one should mistake this long single source line for a single unexplained field.\r\n- **Line 395** allows a list of `MoveAction` objects. These are the modern window position changes, rather than the legacy transform keyframes.\r\n- **Line 396** requires a list of `ClipHideRegion` objects. Use an empty list to represent none in a complete typed clip; this line does not create that list.\r\n- **Line 397** requires `crop`, the `MediaXform` pan/zoom object, not the `CropRect` mask. The field has no automatic `{ scale: 1, offsetX: 0, offsetY: 0 }` assignment here.\r\n\r\n`sizeAt` in `src/lib/geometry/motion.ts` walks resize targets and curves. `windowStateAt` in `src/lib/geometry/windowState.ts` keeps the resize's top-left anchored by shifting the center as size changes. Its fullscreen target accounts for decorations, so the whole window can fill the desktop rather than adding a title bar beyond it. None of these calculations is performed by the declarations above.\r\n\r\n## Lines 446–469 — music marking and recording views\r\n\r\n```ts\r\n  /** AUDIO clips: marked as music → the desktop record player shows it while it plays (`RecordPlayerWidget`). */\r\n  music?: MusicInfo;\r\n  /** FOLLOW FRAMING (recordings): the crop's offset over time, ABSOLUTE timeline seconds — eased to each\r\n   *  key over its `lead` seconds, held between. Built at compile by `geometry.takeFollowTrack` so every\r\n   *  recorded interaction lands inside the window even when the framing crops it out. Read through\r\n   *  `geometry.cropAt` by both renderers and the click mapping. Unset = `crop` is static. */\r\n  cropTrack?: CropKey[];\r\n  /** COMPILED ONLY — a comp window's TIME TRAVEL at the breaks it plays through (`geometry/breaks` `footageShifts`):\r\n   *  from `at` on, its footage runs `d` seconds behind the timeline. Read by `canvasRenderer.compLocalTime`. */\r\n  breakShift?: { at: number; d: number; ramp?: true }[];\r\n  /** COMPILED ONLY — a comp window's visual track as a break names it (`'V1'`…): its sound is on it too. */\r\n  breakTrack?: string;\r\n  /** COMPILED ONLY — a recording window's TAKE CLIPS (its comp's recording clips; `start` = seconds after the\r\n   *  window's start, `track` = stacking). Each fills the window with its own framing. Which one shows when is\r\n   *  `geometry.takeSpans` / `takeViewAt`, read by both renderers, the decoders, the mixdown and the clicks. */\r\n  takeClips?: Clip[];\r\n  /** COMPILED ONLY — a recording window's AUDIO TRACK: its comp's audio clips (its recordings' streams, anything dropped\r\n   *  on its A tracks; `start` = seconds after the window's start). Heard through A0 (`audioMix.audioPlays`). */\r\n  takeAudio?: Clip[];\r\n  /** COMPILED ONLY: a recording window whose comp HOLDS through gaps (`Composition.gapMode === 'hold'`). A gap\r\n   *  between take clips shows the clip before it frozen on its last frame (`geometry.takeSpans`). */\r\n  takeHold?: boolean;\r\n  /** Compile-time only: this recording window wants its follow track (its take clip's `recFollow`). */\r\n  cropFollow?: boolean;\r\n```\r\n\r\n- **Lines 398–399** describe and declare `music`, optional `MusicInfo`. Its presence marks an audio clip for the desktop record-player display; it does not make a decorative record window play audio.\r\n- **Line 400** gives the easily missed clock distinction: follow crop keys are in **absolute timeline seconds**, unlike most action lists on a clip.\r\n- **Line 401** describes arriving over `lead` and holding the reached offset between movements.\r\n- **Lines 402–403** name the shared framing/click resolver and its static fallback. The claim about keeping every interaction visible describes the aim of follow generation, not a constraint enforced by `CropKey[]`.\r\n- **Line 404** allows the crop-key array. `cropAt` also treats an empty array as static and preserves the base crop's zoom scale.\r\n- **Lines 405–407** describe the compiled recording pieces shown within a window. Their `start` values are seconds after that window starts. `track` participates in stacking. A **decoder** turns compressed video into pictures or audio samples; it also needs to know which piece is active.\r\n- **Line 408** allows `takeClips`, an array of `Clip` objects inside a `Clip`. This is a **recursive type**, a description referring to itself. It permits nested data; it does not automatically construct infinitely many clips.\r\n- **Lines 409–410** describe the compiled recording window's audio: its composition's audio clips (its recordings' streams and anything dropped on its audio tracks), timed from the window's start and heard through the window's own bus, A0.\r\n- **Line 411** allows `takeAudio`, another `Clip[]` filled in when the project is compiled, never stored by hand.\r\n- **Lines 412–413** describe holding a prior picture through internal gaps instead of showing the window background.\r\n- **Line 414** allows `takeHold`, the compiled hold-gap choice.\r\n- **Line 415** documents a temporary request for follow generation; **line 415** allows the `cropFollow` flag. Do not confuse this compiled flag with the authored `recFollow` choice on a take clip.\r\n\r\n**Inherited-data check:** `takeSpans` in `src/lib/geometry/takes.ts` starts a played view from the outer window's properties, then explicitly replaces its ID, media ID, start, duration, offset, speed, time map, media aspect, crop position, crop, and crop track from the chosen take clip. It combines mute as outer mute OR inner mute. It does **not** blindly let every inner property override the window. Its view's start becomes outer start plus inner start. A shallow object copy retains references to nested objects unless code explicitly replaces or copies them.\r\n\r\nThe highest active take track wins. An internal gap holds the prior clip only when `takeHold` permits it and a prior clip exists. After the final take clip, the current helper holds a frozen last frame even without `takeHold`. A gap before the first clip has no prior picture to hold. These are runtime rules, not automatic consequences of an optional boolean.\r\n\r\n## Lines 470–477 — entrance, exit, and the final Clip brace\r\n\r\n```ts\r\n  /** `vec` (when set) overrides `dir`: a free-angle direction the window drags in from, or the impulse\r\n   *  direction of a `push`. See `MotionVector`. */\r\n  entrance: { kind: EntranceKind; dir: EdgeDir; duration: number; vec?: MotionVector; /** `SpawnAction.keys` (a keyed drag). */ keys?: ChannelKeys };\r\n  /** `vec` (when set) overrides `dir` — the free-angle direction a `drag` exit heads TO. */\r\n  /** `id`: the `close` action it was compiled from (unset when authored on a clip). */\r\n  exit: { kind: ExitKind; dir: EdgeDir; duration: number; vec?: MotionVector; id?: string; /** `CloseAction.keys` (a drag exit) */ keys?: ChannelKeys; /** `CloseAction.shatter` (a shatter exit) */ shatter?: ShatterParams };\r\n  keyframes: Keyframe[];\r\n}\r\n```\r\n\r\n- **Lines 417–418** explain the entrance vector. Remember the earlier distinction: its angle indicates the starting endpoint, and an unconfigured push has its own default vector.\r\n- **Line 419** requires `entrance`, an inline object. Inside it, `kind` chooses an `EntranceKind`, `dir` chooses an `EdgeDir`, and `duration` requests seconds of entrance animation. Optional `vec` supplies angle/distance. Optional `keys` supplies channels for a keyed drag entrance, as the inline comment says. Even for `'none'`, the declared object still requires `dir` and `duration`; the consumer can ignore irrelevant settings.\r\n- **Line 420** explains the exit endpoint's vector precedence.\r\n- **Line 421** explains the optional source-action link for an exit.\r\n- **Line 422** requires `exit`. Its required `kind`, `dir`, and `duration` select exit behavior, edge, and requested length. Optional `vec` supplies the endpoint, `id` identifies the compiled close action, and `keys` supplies drag-exit channels. Its duration is a length near the clip's end, not an absolute exit timestamp.\r\n- **Line 423** requires a `keyframes` array using the earlier legacy transform-point shape. It can be empty. Its presence in the data model does not mean the current window-motion helper reads it.\r\n- **Line 424** finally closes the `Clip` interface opened on line 129.\r\n\r\n`entranceDur` and `exitDur` in `src/lib/geometry/clipTime.ts` cap effective animation lengths relative to clip duration and return zero for `'none'`. Requested and effective duration therefore need not match. The type requires numbers; the consumers choose what those numbers do.\r\n\r\n## Lines 478–492 — wallpaper names, sound effects, and a hotspot\r\n\r\n```ts\r\n\r\nexport type WallpaperPreset = 'aurora' | 'sunrise' | 'graphite';\r\n\r\n/** Interaction sounds triggered by window/cursor events. */\r\nexport type SfxEventType = 'open' | 'close' | 'click' | 'drag' | 'type';\r\n/** One user-supplied sound effect slot. `url` is an in-memory blob URL (like media). */\r\n/** A sound effect's sample. `in` / `out`: the part of it that plays, seconds into the sample (2026-11-07, the owner's: marked in\r\n *  Project settings ▸ Sound effects); unset = its start / its end. */\r\nexport interface SfxSlot { url: string | null; name: string; volume: number; enabled: boolean; in?: number; out?: number }\r\nexport type SfxConfig = Record<SfxEventType, SfxSlot>;\r\n/** A moment where a sound effect fires, in timeline seconds. `until` (only set for `type`) is when the\r\n *  composing it soundtracks stops — the sound should not keep playing past that, even if the sample is longer. */\r\nexport interface SfxTrigger { t: number; type: SfxEventType; id: string; until?: number }\r\n\r\nexport interface Hotspot { x: number; y: number }\r\n```\r\n\r\n- **Line 425** separates `Clip` from other types.\r\n- **Line 426** names exactly three wallpaper preset keys. The names do not themselves draw gradients or choose image files.\r\n- **Line 427** is blank.\r\n- **Line 428** introduces interaction sounds.\r\n- **Line 429** allows five sound event names: opening, closing, clicking, dragging, and typing. Here `'type'` is ordinary string data, not the TypeScript keyword outside quotes.\r\n- **Line 430** describes one sound slot and its temporary in-memory address.\r\n- **Line 431** declares four required fields: `url`, an address or `null`; `name`, displayed text; `volume`, the sound's gain multiplier; and `enabled`, a boolean. Enabled with no usable sound address is not enough to produce sound.\r\n- **Line 432** describes a dictionary with a `SfxSlot` for each of the five `SfxEventType` keys. This `Record` has a finite key union, unlike the arbitrary string-keyed `codeSyntax` dictionary. It is a type description, not five initialized slots.\r\n- **Lines 433–434** describe a trigger's timeline clock and an optional stopping boundary for a typing sound. “Composing” means the text entry the sound accompanies, not a nested `Composition` object here.\r\n- **Line 435** declares `t`, the project timeline firing time; `type`, the selected sound category; `id`, the event identity; and `until?`, an optional timeline cutoff. The comment says `until` is for typing, but this broad interface does not enforce that relationship between properties.\r\n- **Line 436** separates declarations.\r\n- **Line 437** declares `Hotspot` with required numeric X/Y. A **hotspot** is the point within a cursor image that should sit on the actual pointing location. Here its consumer treats X/Y as fractions of the cursor image's width/height, not desktop pixels. `src/lib/canvasRenderer/cursor.ts` positions the drawing using `-width * hotspot.x` and `-height * hotspot.y`. The tiny type itself does not name those units.\r\n\r\n## Lines 493–519 — media bins versus desktop folders\r\n\r\n```ts\r\n\r\n/**\r\n * A desktop-persistent icon (e.g. a folder) — sits on the desktop for the WHOLE project timeline, not\r\n * a timeline clip (no start/duration). Auto-arranged in a grid when added (`x`/`y` both null); dragging\r\n * it in the preview (or setting a position in the Inspector) sets `x`/`y` as fractions of the desktop\r\n * (0..1, icon centre), which overrides the grid slot from then on.\r\n */\r\n/** A BIN: a named label things are filed under by id (lib/bins — the media pool's items, the library's projects). It holds\r\n *  nothing, so deleting one never deletes what was in it: that moves back to the top level. */\r\nexport interface Bin { id: string; name: string }\r\n/** A folder (bin) in the MEDIA POOL — pure organisation for the library panel. Assets point at one by\r\n *  id; deleting a folder never deletes media, it just moves its contents back to the top level. */\r\nexport type MediaPoolFolder = Bin;\r\n\r\nexport interface DesktopFolder {\r\n  id: string;\r\n  name: string;\r\n  iconUrl: string | null;   // custom icon (incl. SVG); null = a default folder glyph\r\n  x: number | null;         // 0..1 fraction of desktop width; null = auto grid position\r\n  y: number | null;         // 0..1 fraction of desktop height; null = auto grid position\r\n  /** SPRITE FRAMES (Inspector ▸ Desktop icons ▸ a row's Frames): more pictures for this icon, frame 1, 2, … (frame 0 is\r\n   *  `iconUrl`). An `iconFrame` action switches between them on the timeline: a trash can empty then full, a folder closed\r\n   *  then open. Unset = one picture. The user brings the pictures. */\r\n  frames?: string[];\r\n  /** The frame it shows before any `iconFrame` action (0 = `iconUrl`). Unset = 0. */\r\n  frame?: number;\r\n}\r\n```\r\n\r\n- **Line 438** is a separator.\r\n- **Line 439** opens a comment about `DesktopFolder`, not the media-bin declaration placed between the comment and that interface.\r\n- **Lines 440–441** explain a desktop icon with no clip start/duration. “Persistent” here means it belongs to the desktop across the sequence, not that this comment saves anything to disk. Both coordinates null is the normal automatic-placement setup.\r\n- **Lines 442–443** describe authored position overriding the grid. The comment's “icon centre” is imprecise for the current layout: the fractions now refer to the overall **tile** center, including icon and label, not the graphic's center alone.\r\n- **Line 444** closes the desktop comment.\r\n- **Lines 445–446** introduce a different folder: a media-pool **bin**, an organizational grouping of assets rather than an on-screen desktop object.\r\n- The general shape comes first: `Bin`, with required `id` and `name`, both strings, is a named label that things are filed under by id (`src/lib/bins.ts`). The media pool files assets with it, and the Projects window files library projects with it.\r\n- **Line 447** declares `MediaPoolFolder` as that same `Bin` shape under the media pool's name. There is no `children` list or position here; assets carry references to the bin ID. `removeMediaFolder` in `src/lib/state/media.ts` clears those asset references and removes the bin entry, rather than deleting the assets.\r\n- **Line 448** is blank.\r\n- **Line 449** opens `DesktopFolder`.\r\n- **Line 450** requires its own `id`.\r\n- **Line 451** requires its displayed `name`.\r\n- **Line 452** requires `iconUrl`, an address or `null` for a built-in symbol. **SVG** is a vector-image format, describing shapes rather than a fixed pixel grid. **Glyph** means a drawn symbol.\r\n- **Line 453** requires X to be a desktop-width fraction or `null` for automatic placement.\r\n- **Line 454** requires Y to be a desktop-height fraction or `null`. These fields are nullable, not optional.\r\n- **Lines 455–457** document `frames`, the icon's **sprite frames**: extra pictures numbered from 1, with `iconUrl` as frame 0. An `iconFrame` action on the timeline picks which one shows.\r\n- **Line 458** declares `frames` as an optional list of picture addresses. Missing means the icon has one picture.\r\n- **Line 459** documents `frame`, the picture shown before any `iconFrame` action.\r\n- **Line 460** declares it optional; missing means 0, the icon's own picture.\r\n- **Line 461** closes the interface and is the file's final nonblank line. The remaining empty end-of-file spacing introduces no declaration.\r\n\r\n`geometry.folderIconAt` turns those two fields and the `iconFrame` actions into the one picture both renderers draw at a given time.\r\n\r\n`folderBasePos` and `folderRects` in `src/lib/geometry/folders.ts` use the authored pair only if **both** coordinates are non-null. If either is missing/null, the whole position follows the grid; it is not a mixed “manual X, automatic Y” placement. The returned tile center and drawn icon center are separate values. Folder move actions can animate that base position on the project clock even though `DesktopFolder` itself is not a timeline clip. A desktop folder and a media bin can have similar names without being the same object or sharing an ID.\r\n\r\nThe framing object's optional `free` mark preserves a slide authored in the Inspector or on stage, including a slide that reveals the window background. The compiled-only `gapFill` field carries a media window's gap behaviour to the renderer; it is not a separate audio-loop setting.\r\n\r\n## Try it — isolated practice, never project edits\r\n\r\nUse a JavaScript console on a separate blank browser tab, or an isolated JavaScript scratch environment you already have. A **console** lets you evaluate code and read its printed results. These exercises only create temporary practice objects and print numbers or text. They do not import the app, touch project state, read/write browser storage, load media, or save files. Nothing needs undoing; each example keeps its variables inside a function that runs once. You can paste the same example again without redeclaring names globally.\r\n\r\nPaste only a complete `js` exercise, without the triple-backtick markers. The `ts` source excerpts above are types, not JavaScript console commands. The small practice objects are intentionally **not full `Clip` objects**; they contain just enough data to explore one idea.\r\n\r\n### Exercise 1 — change a clock without changing the recording\r\n\r\n```js\r\n(() => {\r\n  const practice = { start: 10, duration: 6, offset: 3, speed: 2 };\r\n  const timelineTime = 12;\r\n  const localTime = timelineTime - practice.start;\r\n  const sourceTime = practice.offset + localTime * practice.speed;\r\n  console.log(localTime, sourceTime);\r\n\r\n  const moved = { ...practice, start: 20 };\r\n  const samePictureAt = moved.start + (sourceTime - moved.offset) / moved.speed;\r\n  console.log(samePictureAt, practice.start, moved.start);\r\n})();\r\n```\r\n\r\n**Expected results:** first `2 7`, then `22 10 20`. At project second 12, the original clip is two local seconds in and shows source second 7. Moving the practice placement by ten seconds shifts that same picture to project second 22. `...practice` copies the listed object's top-level fields; it does not change the original.\r\n\r\n**Try a safe change:** change `speed: 2` to `speed: 1`. Expect `2 5`, then `22 10 20`. You chose a different source picture at the same local moment. This simplified calculation assumes positive forward playback, enough source media, and no loop, ramp, freeze, or posterize. It is not the app's full lookup.\r\n\r\n### Exercise 2 — fractions need the correct ruler\r\n\r\n```js\r\n(() => {\r\n  const desktop = { width: 1000, height: 800 };\r\n  const frame = { width: 400, height: 200 };\r\n  const position = { x: 0.25, y: 0.5 };\r\n  console.log(position.x * desktop.width, position.y * desktop.height);\r\n  console.log(position.x * frame.width, position.y * frame.height);\r\n\r\n  const box = { width: 400, height: 200 };\r\n  const crop = { scale: 1, offsetX: 0.1, offsetY: -0.2 };\r\n  console.log(crop.offsetX * box.width, crop.offsetY * box.height);\r\n\r\n  const layer = { width: 400, left: 0.25, right: 0.1 };\r\n  const visibleWidth = layer.width * (1 - layer.left - layer.right);\r\n  console.log(visibleWidth, layer.width);\r\n})();\r\n```\r\n\r\n**Expected results:** `250 400`, `100 100`, `40 -40`, then `260 400`.\r\n\r\nThe same X/Y fractions become different pixel positions on a desktop and a smaller composition. A positive X crop offset shifts footage right; a negative Y offset shifts it up. The edge-mask arithmetic leaves 260 visible pixels across but keeps the stored layer width at 400. This mask example assumes valid nonoverlapping fractions and is not the renderer's full rotated/clamped calculation.\r\n\r\n**Try a safe change:** change only `desktop.width` to `2000`. The first X result becomes `500`; the frame position, box shift, and layer width stay unchanged. Each measurement belongs to its own ruler.\r\n\r\n### Exercise 3 — inherited, zero, null, and false are different\r\n\r\n```js\r\n(() => {\r\n  const defaults = { uiScale: 2, shadow: { blur: 12 } };\r\n  const inherited = {};\r\n  const explicit = { uiScale: 0, shadow: null, recFollow: false, rotation: 0 };\r\n\r\n  console.log(inherited.uiScale ?? defaults.uiScale);\r\n  console.log(explicit.uiScale ?? defaults.uiScale);\r\n  console.log(inherited.shadow === undefined ? defaults.shadow.blur : 'override');\r\n  console.log(explicit.shadow === undefined ? defaults.shadow : explicit.shadow);\r\n  console.log(inherited.recFollow !== false, explicit.recFollow !== false);\r\n  console.log(inherited.rotation === undefined, explicit.rotation === undefined);\r\n})();\r\n```\r\n\r\n**Expected results, in order:** `2`, `0`, `12`, `null`, `true false`, and `true false`.\r\n\r\nThe `??` fallback preserves zero. The explicit shadow check preserves null as “none.” Missing follow is not explicit false. Zero rotation is defined, so it differs from a missing rotation property. This demonstrates JavaScript selection rules; it is not advice to use zero chrome scale in an actual project.\r\n\r\n**Try a safe change:** change `shadow: null` to `shadow: { blur: 4 }`. The fourth output becomes an object containing `blur: 4`. It no longer inherits and is no longer explicitly off.\r\n\r\n### Exercise 4 — shallow copies can share nested data\r\n\r\n```js\r\n(() => {\r\n  const original = { id: 'practice-a', crop: { scale: 1, offsetX: 0, offsetY: 0 } };\r\n  const shallow = { ...original, id: 'practice-b' };\r\n  console.log(original.crop === shallow.crop);\r\n\r\n  const independent = { ...original, crop: { ...original.crop } };\r\n  independent.crop.offsetX = 0.25;\r\n  console.log(original.crop.offsetX, shallow.crop.offsetX, independent.crop.offsetX);\r\n\r\n  const bands = [{ id: 'practice-eq', f: 1000, gain: 3, q: 1.4 }];\r\n  const bypassed = { bands, bypass: true };\r\n  console.log(bypassed.bypass, bypassed.bands.length, bypassed.bands[0].gain);\r\n})();\r\n```\r\n\r\n**Expected results:** `true`, then `0 0 0.25`, then `true 1 3`.\r\n\r\nA **shallow copy** copies top-level properties, not all nested objects. The second spread explicitly copies the crop object too, so changing the independent crop does not change either earlier crop. The bypassed EQ example still holds its band and its gain of 3 dB; bypass is not deletion. This code does not process sound and all mutations are confined to freshly created practice objects.\r\n\r\n### Troubleshooting\r\n\r\n- `Unexpected identifier`, `interface`, or a similar syntax error usually means a TypeScript declaration or Markdown fence was pasted instead of the JavaScript exercise. Paste the entire `js` block from `(() => {` through `})();`.\r\n- A console may display `undefined` after the printed results. That is the function's return value; these exercises intentionally do not return anything.\r\n- If you see different numbers, check which ruler you edited and whether `speed` is still the intended number. Use decimals such as `0.25`, not `25`, for a quarter fraction.\r\n- A console may present an object as an expandable row rather than plain text. Expand it to inspect its fields; no app state is involved.\r\n- If pasting is blocked by a browser safety warning, do not disable a security setting for this lesson. Type the small example yourself or work through it on paper.\r\n- Do not substitute real project objects for the practice objects. Do not import state, persistence, or database modules. No editor reload, save, deletion, or project migration is needed.\r\n\r\n## Check yourself\r\n\r\n1. Does `export interface Clip` create a clip, fill its missing fields, or save it?\r\n2. A top-level clip starts at timeline second 8, has source offset 5 and speed 2, and the playhead is at second 11. What are its local and source times in the simple forward case?\r\n3. Does an inner clip's `start: 4` always mean project second 4?\r\n4. What are the units of `Clip.x`, inner-layer `x`, `MediaXform.offsetX`, `MotionVector.distance`, and a cursor `Hotspot.x`?\r\n5. Are `crop`, `cropRect`, `cropPos`, and `offset` four names for the same thing?\r\n6. Does missing `shadow` mean the same thing as `shadow: null`? Does missing rotation mean the same thing as rotation zero?\r\n7. What is inaccurate about the webcam-style comment? Is a push with no vector guaranteed to come from its selected edge?\r\n8. With volume points present, does playback revert to base `volume` before the first and after the last point? Is `EqBand.gain: 3` the same quantity as `VolumeKeyframe.volume: 3`?\r\n9. On which clock is `CropKey.t` when used in `Clip.cropTrack`? On which clock are a volume act's `at` and a freeze's `freezeAt`?\r\n10. Does `freezeAt` advance the recording badge's timer? Does `recTimeOffset` change which source frame is played?\r\n11. Are all inner take properties automatically inherited into a recording window's played view? Does a shallow copy copy every nested object?\r\n12. Which folder organizes media without appearing as a timeline clip: `MediaPoolFolder` or `DesktopFolder`? What happens to desktop placement if only one coordinate is null?\r\n13. Does `kind: 'text'` force `textLayer` to exist in this interface? Does the `SfxTrigger` type prevent `until` being written on a click event?\r\n14. Do the exercises require app imports, storage writes, or changing a saved project?\r\n\r\n### Answers\r\n\r\n1. No to all three. It declares a shape for type checking. Runtime constructors, resolvers, and saving code have separate jobs.\r\n2. Local time is `11 - 8 = 3`; source time is `5 + 3 * 2 = 11` seconds. This assumes no end clamp, ramp, freeze, loop, or posterize.\r\n3. No. It is on the containing timeline. Current `compLocalTime` maps through the parent's start and offset, time paused while hidden, and hold/loop/ping-pong behavior. It does not apply the parent's `speed`; distinguish that composition clock from an inner video's own source playback speed.\r\n4. Desktop-width fraction; composition-width fraction; content-box-width shift fraction; desktop-diagonal fraction; cursor-image-width fraction. Identical numeric types do not imply identical units.\r\n5. No. `crop` pans/zooms footage; `cropRect` masks layer edges; `cropPos` aligns cover-fit overflow; `offset` is a source-time in-point.\r\n6. Missing shadow inherits; null explicitly disables it. Missing rotation selects the legacy inner-media path, while zero is a defined layer transform.\r\n7. The comment describes an old bottom bar and says there is no close button. Current webcam windows use overlay decorations and a REC badge and can be clicked closed. A push without a vector uses its own default vector, not the drag edge fallback.\r\n8. No. Endpoint volume points hold outside their range. EQ gain `3` means +3 dB at its band; volume `3` is a linear multiplier of three.\r\n9. Crop-track arrival is absolute project timeline time. The act's `at` is clip-local time; `freezeAt` is source time. Lead/duration numbers are lengths, not absolute timestamps.\r\n10. No and no. The displayed REC clock and the video's source lookup are different mechanisms.\r\n11. No. `takeSpans` starts from the outer clip and explicitly replaces selected fields, combining mute. A shallow copy shares nested references unless they are separately copied.\r\n12. `MediaPoolFolder` organizes assets; `DesktopFolder` is a scene object. If either desktop coordinate is null/missing, the current placement helper uses the automatic grid for the pair.\r\n13. No and no. This broad interface describes fields without expressing those conditional relationships; other code must follow the intended rules.\r\n14. No. They use only disposable, locally created JavaScript objects. Never substitute the live app's objects.\r\n\r\n## What you learned\r\n\r\nYou have read every line of `src/lib/types/clip.ts`, not just the main `Clip` fields. You can read interfaces, unions, optional and nullable properties, arrays, dictionaries, and nested shapes. You can separate project, clip-local, source, and sticky content time; identify the ruler behind a fraction; distinguish cropping from trimming; and recognize a runtime fallback rather than assuming a declaration assigns a default.\r\n\r\nMost importantly, you checked comments against consumers. A type can preserve old fields or old wording while modern playback uses a different path. Read the declaration to learn the data shape, then read the consumer to learn what actually happens. This lesson changes documentation only; no application files or saved project data need changing.\r\n",V=b=>b.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;");function We(b){return b.replace(/\*\*([^*]+)\*\*/g,"<strong>$1</strong>").replace(/\*([^*]+)\*/g,"<em>$1</em>").replace(/\[([^\]]+)\]\(([^)\s]+)\)/g,(r,o,h)=>/^https?:\/\//.test(h)?`<a href="${h}" target="_blank" rel="noopener noreferrer">${o}</a>`:h.endsWith(".md")?`<a href="#${h}">${o}</a>`:o)}function D(b){return V(b).split(/`([^`]+)`/g).map((o,h)=>h%2===1?`<code>${o}</code>`:We(o)).join("")}function qe(b){var k;const r=b.replace(/\r\n?/g,`
`).split(`
`),o=[],h=e=>e.startsWith("```"),R=e=>/^\s*---+\s*$/.test(e),q=e=>/^#{1,4}\s/.test(e),I=e=>/^>\s?/.test(e),p=e=>/^[-*]\s+/.test(e),S=e=>/^\d+\.\s+/.test(e),y=e=>e.trimStart().startsWith("|"),P=e=>/^\s*\|?[\s:|-]*-+[\s:|-]*(\|[\s:|-]*-+[\s:|-]*)*\|?\s*$/.test(e),v=e=>{const a=r[e];return h(a)||R(a)||q(a)||I(a)||p(a)||S(a)||y(a)&&e+1<r.length&&P(r[e+1])},C=e=>e.trim().replace(/^\||\|$/g,"").split("|").map(a=>D(a.trim())),M=e=>{for(;t<r.length&&r[t].trim()&&!v(t);)e.push(r[t++].trim())};let t=0;for(;t<r.length;){const e=r[t];if(!e.trim()){t++;continue}if(h(e)){const c=((k=/^```(\w*)/.exec(e))==null?void 0:k[1])??"",g=[];for(t++;t<r.length&&!h(r[t]);)g.push(r[t++]);t++,o.push(`<pre><code${c?` class="lang-${c}"`:""}>${V(g.join(`
`))}</code></pre>`);continue}const a=/^(#{1,4})\s+(.*)$/.exec(e);if(a){o.push(`<h${a[1].length}>${D(a[2].trim())}</h${a[1].length}>`),t++;continue}if(R(e)){o.push("<hr>"),t++;continue}if(y(e)&&t+1<r.length&&P(r[t+1])){const c=C(e);t+=2;const g=[];for(;t<r.length&&r[t].trim()&&y(r[t]);)g.push(C(r[t++]));o.push(`<table><thead><tr>${c.map(w=>`<th>${w}</th>`).join("")}</tr></thead><tbody>${g.map(w=>`<tr>${w.map(N=>`<td>${N}</td>`).join("")}</tr>`).join("")}</tbody></table>`);continue}if(I(e)){const c=[];for(;t<r.length&&I(r[t]);)c.push(r[t++].replace(/^>\s?/,""));o.push(`<blockquote><p>${D(c.join(" "))}</p></blockquote>`);continue}if(p(e)||S(e)){const c=S(e),g=[];for(;t<r.length&&(c?S(r[t]):p(r[t]));){const w=[r[t++].replace(c?/^\d+\.\s+/:/^[-*]\s+/,"").trim()];M(w),g.push(`<li>${D(w.join(" "))}</li>`)}o.push(`<${c?"ol":"ul"}>${g.join("")}</${c?"ol":"ul"}>`);continue}const z=[e.trim()];t++,M(z),o.push(`<p>${D(z.join(" "))}</p>`)}return o.join(`
`)}var Ne=E('<button><span class="num svelte-gb2qo3"> </span> <span class="t"> </span></button>'),Fe=E('<div class="group svelte-gb2qo3"><div class="group-label svelte-gb2qo3"> </div> <!></div>'),Ue=E('<button class="page-card svelte-gb2qo3"><span class="dir svelte-gb2qo3">&larr; Previous</span> <span class="ttl svelte-gb2qo3"> </span></button>'),Be=E("<span></span>"),He=E('<button class="page-card next svelte-gb2qo3"><span class="dir svelte-gb2qo3">Next &rarr;</span> <span class="ttl svelte-gb2qo3"> </span></button>'),_e=E(`<div class="learn svelte-gb2qo3"><aside class="svelte-gb2qo3"><div class="brand"><div class="brand-label svelte-gb2qo3">ScreenPlay — The Course</div> <div class="brand-word svelte-gb2qo3">Learn<span class="dot svelte-gb2qo3">.</span></div> <p class="sub svelte-gb2qo3">How this app is built — every concept, then every file, in plain words.</p></div> <nav aria-label="Course chapters" class="svelte-gb2qo3"></nav> <p class="note svelte-gb2qo3">Local only: this page exists in dev mode (<code class="svelte-gb2qo3">?learn</code>) and never ships.
      The course files live in <code class="svelte-gb2qo3">docs/learn/</code>.</p></aside> <main class="svelte-gb2qo3"><div class="col svelte-gb2qo3"><article class="md"></article> <footer class="pager svelte-gb2qo3"><!> <!></footer></div></main></div>`);function Ve(b,r){re(r,!0);const o=Object.assign({"../../docs/learn/01-what-is-screenplay.md":fe,"../../docs/learn/02-setting-up.md":ge,"../../docs/learn/03-your-first-change.md":be,"../../docs/learn/04-reading-code.md":ye,"../../docs/learn/05-the-one-big-idea.md":we,"../../docs/learn/06-a-tour-of-the-map.md":ve,"../../docs/learn/07-the-project-object.md":ke,"../../docs/learn/08-runes.md":Le,"../../docs/learn/09-pure-functions.md":xe,"../../docs/learn/README.md":Te,"../../docs/learn/files/foundations/01-types-barrel.md":Ae,"../../docs/learn/files/foundations/02-copy.md":Se,"../../docs/learn/files/foundations/03-easing.md":Ie,"../../docs/learn/files/foundations/04-format.md":Ce,"../../docs/learn/files/foundations/05-in-out.md":je,"../../docs/learn/files/foundations/06-retime.md":Ee,"../../docs/learn/files/types/01-subtitles.md":Re,"../../docs/learn/files/types/02-recordings.md":Oe,"../../docs/learn/files/types/03-desktop.md":De,"../../docs/learn/files/types/04-more-actions.md":Pe,"../../docs/learn/files/types/05-media.md":Me,"../../docs/learn/files/types/06-clip.md":ze}),h=["files/foundations","files/types","files/state","files/geometry"],R=(n,i)=>n.file.localeCompare(i.file,void 0,{numeric:!0});function q(n){const i=n.filter(l=>!l.file.includes("/"));i.sort((l,u)=>l.file==="README.md"?-1:u.file==="README.md"?1:R(l,u));const m=new Map;for(const l of n){if(!l.file.includes("/"))continue;const u=l.file.slice(0,l.file.lastIndexOf("/")),f=m.get(u)??[];f.push(l),m.set(u,f)}const L=[...m.keys()].sort((l,u)=>{const f=h.indexOf(l),T=h.indexOf(u);return(f===-1?99:f)-(T===-1?99:T)||l.localeCompare(u)}),x=[{label:"The course",items:i}];for(const l of L)x.push({label:`Every file — ${l.split("/").pop()}`,items:m.get(l).sort(R)});return x}const I=q(Object.entries(o).map(([n,i])=>({file:n.replace(/^.*docs\/learn\//,""),src:i}))),p=I.flatMap(n=>n.items);let S=ie(se(location.hash.slice(1)||"README.md"));const y=F(()=>p.find(n=>n.file===s(S))??p[0]),P=F(()=>qe(s(y).src)),v=F(()=>p.indexOf(s(y)));function C(n){var i;return n.file==="README.md"?"Course home":((i=/^#\s+(.+)$/m.exec(n.src))==null?void 0:i[1])??n.file}function M(n){var i;return((i=/^\d+/.exec(n.file.split("/").pop()??""))==null?void 0:i[0])??"·"}function t(n){location.hash=n}oe(()=>{const n=()=>{pe(S,location.hash.slice(1)||"README.md",!0)};return window.addEventListener("hashchange",n),()=>window.removeEventListener("hashchange",n)});let k;ae(()=>{s(y).file,k==null||k.scrollTo(0,0)});var e=_e(),a=d(e),z=A(d(a),2);K(z,21,()=>I,n=>n.label,(n,i)=>{var m=Fe(),L=d(m),x=d(L),l=A(L,2);K(l,17,()=>s(i).items,u=>u.file,(u,f)=>{var T=Ne();let H;var _=d(T),Z=d(_),Q=A(_,2),ee=d(Q);W((ne,te)=>{H=ue(T,1,"item svelte-gb2qo3",null,H,{active:s(f).file===s(y).file}),me(T,"aria-current",s(f).file===s(y).file?"page":void 0),O(Z,ne),O(ee,te)},[()=>M(s(f)),()=>C(s(f))]),U("click",T,()=>t(s(f).file)),j(u,T)}),W(()=>O(x,s(i).label)),j(n,m)});var c=A(a,2),g=d(c),w=d(g);le(w,()=>s(P),!0);var N=A(w,2),B=d(N);{var G=n=>{var i=Ue(),m=A(d(i),2),L=d(m);W(x=>O(L,x),[()=>C(p[s(v)-1])]),U("click",i,()=>t(p[s(v)-1].file)),j(n,i)},$=n=>{var i=Be();j(n,i)};Y(B,n=>{s(v)>0?n(G):n($,-1)})}var J=A(B,2);{var X=n=>{var i=He(),m=A(d(i),2),L=d(m);W(x=>O(L,x),[()=>C(p[s(v)+1])]),U("click",i,()=>t(p[s(v)+1].file)),j(n,i)};Y(J,n=>{s(v)<p.length-1&&n(X)})}ce(c,n=>k=n,()=>k),j(b,e),de()}he(["click"]);export{Ve as default};
