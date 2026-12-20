/* Study of Network Topologies – interactive diagrams, comparison and quiz */

const NS = "http://www.w3.org/2000/svg";

/* ---------- helper to place nodes on an ellipse ---------- */
function ring(n, cx, cy, rx, ry, start = -90) {
  return Array.from({ length: n }, (_, i) => {
    const a = ((start + (360 / n) * i) * Math.PI) / 180;
    return [Math.round(cx + rx * Math.cos(a)), Math.round(cy + ry * Math.sin(a))];
  });
}

/* ---------- topology data ---------- */
function buildTopologies() {
  const T = {};

  // BUS
  {
    const xs = [110, 200, 290, 380, 470];
    const nodes = [{ id: "t1", x: 50, y: 180, type: "term" }];
    xs.forEach((x, i) => nodes.push({ id: "j" + i, x, y: 180, type: "junc" }));
    nodes.push({ id: "t2", x: 550, y: 180, type: "term" });
    xs.forEach((x, i) =>
      nodes.push({ id: "p" + i, x, y: i % 2 ? 275 : 85, type: "pc", label: "PC" + (i + 1) })
    );
    const edges = [["t1", "j0"], ["j0", "j1"], ["j1", "j2"], ["j2", "j3"], ["j3", "j4"], ["j4", "t2"]];
    xs.forEach((_, i) => edges.push(["p" + i, "j" + i]));
    T.Bus = {
      nodes, edges,
      route: ["p0", "j0", "j1", "j2", "j3", "p3"],
      note: "Red ends = terminators",
      definition: "All computers are connected to one main cable called the backbone (bus). Data travels along this single cable and every computer can see it.",
      pros: ["Cheap and easy to set up", "Needs the least cable", "Good for small networks"],
      cons: ["If the main cable breaks, the whole network stops", "Speed drops when many computers send data", "Hard to find faults"],
      use: "Early Ethernet (10BASE2) networks and small labs."
    };
  }

  // STAR
  {
    const pts = ring(6, 300, 180, 210, 125);
    const nodes = [{ id: "h", x: 300, y: 180, type: "hub", label: "Switch" }];
    pts.forEach((p, i) => nodes.push({ id: "p" + i, x: p[0], y: p[1], type: "pc", label: "PC" + (i + 1) }));
    const edges = pts.map((_, i) => ["p" + i, "h"]);
    T.Star = {
      nodes, edges,
      route: ["p0", "h", "p3"],
      definition: "Every computer is connected to one central device, a hub or switch. All data passes through this central device.",
      pros: ["Easy to add or remove computers", "One broken cable affects only one computer", "Easy to find and fix problems"],
      cons: ["If the central switch fails, the whole network fails", "Needs more cable than a bus", "Switch adds extra cost"],
      use: "Most home, school and office networks (LANs)."
    };
  }

  // RING
  {
    const pts = ring(6, 300, 180, 195, 115);
    const nodes = pts.map((p, i) => ({ id: "p" + i, x: p[0], y: p[1], type: "pc", label: "PC" + (i + 1) }));
    const edges = pts.map((_, i) => ["p" + i, "p" + ((i + 1) % pts.length)]);
    T.Ring = {
      nodes, edges,
      route: ["p0", "p1", "p2", "p3"],
      definition: "Each computer is connected to exactly two others, forming a closed circle. Data moves in one direction, passing through each computer until it reaches the destination.",
      pros: ["Equal chance for every computer to send data", "No collisions because data moves in one direction", "Works well under heavy load"],
      cons: ["One broken cable or computer can stop the whole ring", "Adding a computer disturbs the network", "Data may pass through many computers"],
      use: "Token Ring networks and some fibre backbones (FDDI)."
    };
  }

  // MESH
  {
    const pts = ring(5, 300, 185, 195, 120);
    const nodes = pts.map((p, i) => ({ id: "p" + i, x: p[0], y: p[1], type: "pc", label: "PC" + (i + 1) }));
    const edges = [];
    for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) edges.push(["p" + i, "p" + j]);
    T.Mesh = {
      nodes, edges,
      route: ["p0", "p2"],
      definition: "Every computer is connected to every other computer. In a full mesh with n computers there are n(n−1)/2 links.",
      pros: ["Very reliable, data has many paths", "Fast, a direct link between every pair", "A broken link does not stop the network"],
      cons: ["Very expensive, lots of cables", "Difficult to set up and manage", "Needs many ports on each device"],
      use: "Internet backbone, military and banking networks."
    };
  }

  // TREE
  {
    const nodes = [
      { id: "r", x: 300, y: 55, type: "hub", label: "Root" },
      { id: "m0", x: 160, y: 150, type: "hub", label: "Sw 1" },
      { id: "m1", x: 440, y: 150, type: "hub", label: "Sw 2" }
    ];
    [80, 240, 360, 520].forEach((x, i) => nodes.push({ id: "p" + i, x, y: 280, type: "pc", label: "PC" + (i + 1) }));
    const edges = [["r", "m0"], ["r", "m1"], ["p0", "m0"], ["p1", "m0"], ["p2", "m1"], ["p3", "m1"]];
    T.Tree = {
      nodes, edges,
      route: ["p0", "m0", "r", "m1", "p3"],
      definition: "Computers are arranged in levels like a tree. A root device is at the top and other devices branch out below it. It is a mix of Star and Bus ideas.",
      pros: ["Easy to expand by adding new branches", "Easy to manage in groups", "Fault in one branch does not stop other branches"],
      cons: ["If the root fails, the branches get disconnected", "Needs a lot of cable", "Hard to configure when it grows very big"],
      use: "Large organisations, colleges and universities."
    };
  }

  // HYBRID
  {
    const nodes = [
      { id: "h1", x: 160, y: 180, type: "hub", label: "Hub 1" },
      { id: "h2", x: 440, y: 180, type: "hub", label: "Hub 2" }
    ];
    const left = [[60, 70], [60, 290], [260, 70], [260, 290]];
    const right = [[340, 70], [340, 290], [540, 70], [540, 290]];
    const edges = [["h1", "h2"]];
    left.forEach((p, i) => { nodes.push({ id: "a" + i, x: p[0], y: p[1], type: "pc", label: "PC" + (i + 1) }); edges.push(["a" + i, "h1"]); });
    right.forEach((p, i) => { nodes.push({ id: "b" + i, x: p[0], y: p[1], type: "pc", label: "PC" + (i + 5) }); edges.push(["b" + i, "h2"]); });
    T.Hybrid = {
      nodes, edges,
      route: ["a0", "h1", "h2", "b3"],
      definition: "A mix of two or more different topologies. This example joins two Star networks through a linked backbone (Star-Bus hybrid).",
      pros: ["Flexible, can be designed for any need", "Easy to expand", "Fault in one part does not affect the others"],
      cons: ["Design and installation are complex", "Costly because it uses many devices", "Needs skilled administrators"],
      use: "Big companies, campuses and the Internet itself."
    };
  }
  return T;
}

const TOPOLOGIES = buildTopologies();

/* ---------- drawing ---------- */
const svg = document.getElementById("diagram");
const statusEl = document.getElementById("status");
const sendBtn = document.getElementById("sendBtn");
let current = "Bus";
let animId = null;

function el(name, attrs = {}, parent) {
  const e = document.createElementNS(NS, name);
  Object.entries(attrs).forEach(([k, v]) => e.setAttribute(k, v));
  if (parent) parent.appendChild(e);
  return e;
}

function draw(name) {
  stopAnim();
  const t = TOPOLOGIES[name];
  svg.innerHTML = "";
  const byId = Object.fromEntries(t.nodes.map(n => [n.id, n]));

  const gEdges = el("g", {}, svg);
  t.edges.forEach(([a, b]) => {
    const A = byId[a], B = byId[b];
    const line = el("line", { x1: A.x, y1: A.y, x2: B.x, y2: B.y, class: "edge" }, gEdges);
    line.dataset.a = a; line.dataset.b = b;
  });

  t.nodes.forEach(n => {
    if (n.type === "pc") {
      const g = el("g", { class: "pc", id: "n-" + n.id }, svg);
      el("rect", { x: n.x - 28, y: n.y - 17, width: 56, height: 34, rx: 8 }, g);
      el("text", { x: n.x, y: n.y }, g).textContent = n.label;
    } else if (n.type === "hub") {
      const g = el("g", { class: "hub" }, svg);
      el("circle", { cx: n.x, cy: n.y, r: 25 }, g);
      el("text", { x: n.x, y: n.y }, g).textContent = n.label;
    } else if (n.type === "junc") {
      el("circle", { cx: n.x, cy: n.y, r: 5, class: "junc" }, svg);
    } else if (n.type === "term") {
      el("rect", { x: n.x - 6, y: n.y - 14, width: 12, height: 28, rx: 3, class: "term" }, svg);
    }
  });

  if (name === "Bus") {
    el("text", { x: 300, y: 212, class: "small-label" }, svg).textContent = "Main cable (backbone)";
    el("text", { x: 300, y: 345, class: "small-label" }, svg).textContent = "Red ends = terminators";
  }
  if (name === "Ring") {
    el("text", { x: 300, y: 185, class: "small-label" }, svg).textContent = "Data flows in one direction";
  }
  if (name === "Mesh") {
    el("text", { x: 300, y: 348, class: "small-label" }, svg).textContent = "5 computers = 10 links";
  }

  statusEl.textContent = "Press “Send Data” to start.";
  showInfo(name);
}

function showInfo(name) {
  const t = TOPOLOGIES[name];
  document.getElementById("info").innerHTML = `
    <h3>${name} Topology</h3>
    <p class="def">${t.definition}</p>
    <h4>Advantages</h4><ul class="pros">${t.pros.map(x => `<li>${x}</li>`).join("")}</ul>
    <h4>Disadvantages</h4><ul class="cons">${t.cons.map(x => `<li>${x}</li>`).join("")}</ul>
    <p class="use"><b>Example use:</b> ${t.use}</p>`;
}

/* ---------- packet animation ---------- */
function stopAnim() {
  if (animId) cancelAnimationFrame(animId);
  animId = null;
  sendBtn.disabled = false;
  svg.querySelectorAll(".packet").forEach(p => p.remove());
}

function sendData() {
  draw(current);
  const t = TOPOLOGIES[current];
  const byId = Object.fromEntries(t.nodes.map(n => [n.id, n]));
  const path = t.route.map(id => byId[id]);
  const src = path[0], dst = path[path.length - 1];

  document.getElementById("n-" + src.id).classList.add("src");
  document.getElementById("n-" + dst.id).classList.add("dst");
  statusEl.textContent = `${src.label} is sending data to ${dst.label}…`;
  sendBtn.disabled = true;

  // highlight the route
  svg.querySelectorAll(".edge").forEach(l => {
    for (let i = 0; i < t.route.length - 1; i++) {
      const a = t.route[i], b = t.route[i + 1];
      if ((l.dataset.a === a && l.dataset.b === b) || (l.dataset.a === b && l.dataset.b === a)) l.classList.add("hot");
    }
  });

  const packet = el("circle", { r: 9, class: "packet", cx: src.x, cy: src.y }, svg);
  const segs = [];
  let total = 0;
  for (let i = 0; i < path.length - 1; i++) {
    const len = Math.hypot(path[i + 1].x - path[i].x, path[i + 1].y - path[i].y);
    segs.push({ a: path[i], b: path[i + 1], len, start: total });
    total += len;
  }
  const speed = 230; // px per second
  const t0 = performance.now();

  function step(now) {
    const d = ((now - t0) / 1000) * speed;
    if (d >= total) {
      packet.remove();
      statusEl.textContent = `✔ Data delivered: ${src.label} → ${dst.label}`;
      sendBtn.disabled = false;
      animId = null;
      return;
    }
    const s = segs.find(g => d >= g.start && d < g.start + g.len) || segs[segs.length - 1];
    const f = Math.min(1, (d - s.start) / s.len);
    packet.setAttribute("cx", s.a.x + (s.b.x - s.a.x) * f);
    packet.setAttribute("cy", s.a.y + (s.b.y - s.a.y) * f);
    animId = requestAnimationFrame(step);
  }
  animId = requestAnimationFrame(step);
}

/* ---------- tabs ---------- */
const tabs = document.getElementById("tabs");
Object.keys(TOPOLOGIES).forEach(name => {
  const b = document.createElement("button");
  b.className = "tab" + (name === current ? " on" : "");
  b.textContent = name;
  b.addEventListener("click", () => {
    current = name;
    tabs.querySelectorAll(".tab").forEach(x => x.classList.toggle("on", x === b));
    draw(name);
  });
  tabs.appendChild(b);
});
sendBtn.addEventListener("click", sendData);
draw(current);

/* ---------- quiz ---------- */
const QUESTIONS = [
  { q: "Which topology uses one central device to connect all computers?", o: ["Bus", "Star", "Ring", "Mesh"], a: 1, e: "In a Star topology all computers connect to a central hub or switch." },
  { q: "Which topology is the most reliable but also the most expensive?", o: ["Mesh", "Bus", "Tree", "Ring"], a: 0, e: "Mesh has many paths between devices, so it is reliable, but it needs the most cables." },
  { q: "What happens in a Bus topology if the main cable breaks?", o: ["Only one PC stops", "Nothing happens", "The whole network stops", "Speed increases"], a: 2, e: "All computers share one backbone cable, so a break stops the network." },
  { q: "In a Ring topology, data travels…", o: ["In both directions randomly", "Directly to every PC", "Through a central hub only", "In one direction around the circle"], a: 3, e: "Data passes from one computer to the next in a single direction." },
  { q: "A network that combines two or more topologies is called…", o: ["Hybrid", "Linear", "Simple", "Logical"], a: 0, e: "Hybrid topology is a mix of different topologies, such as Star + Bus." }
];

const quizBox = document.getElementById("quizBox");
let qi = 0, score = 0;

function renderQ() {
  const Q = QUESTIONS[qi];
  quizBox.innerHTML = `
    <div class="q-count">Question ${qi + 1} of ${QUESTIONS.length}</div>
    <div class="q-text">${Q.q}</div>
    <div id="opts">${Q.o.map((o, i) => `<button class="opt" data-i="${i}">${o}</button>`).join("")}</div>
    <div id="after"></div>`;
  quizBox.querySelectorAll(".opt").forEach(b => b.addEventListener("click", () => answer(+b.dataset.i)));
}

function answer(i) {
  const Q = QUESTIONS[qi];
  quizBox.querySelectorAll(".opt").forEach((b, idx) => {
    b.disabled = true;
    if (idx === Q.a) b.classList.add("right");
    else if (idx === i) b.classList.add("wrong");
  });
  if (i === Q.a) score++;
  const last = qi === QUESTIONS.length - 1;
  document.getElementById("after").innerHTML =
    `<div class="expl">${i === Q.a ? "✅ Correct! " : "❌ Not quite. "}${Q.e}</div>
     <button class="btn small" id="nextBtn">${last ? "See Result" : "Next Question →"}</button>`;
  document.getElementById("nextBtn").addEventListener("click", () => {
    qi++;
    last ? renderResult() : renderQ();
  });
}

function renderResult() {
  const msg = score === 5 ? "Excellent work!" : score >= 3 ? "Good job, keep practising." : "Revise the topologies and try again.";
  quizBox.innerHTML = `
    <div class="q-count">Quiz finished</div>
    <div class="score">${score} / ${QUESTIONS.length}</div>
    <p>${msg}</p><br>
    <button class="btn small" id="again">Try Again</button>`;
  document.getElementById("again").addEventListener("click", () => { qi = 0; score = 0; renderQ(); });
}
renderQ();
