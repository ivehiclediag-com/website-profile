// Hero demo. Each system: button name, position on the drawing, code, standard, title, explanation, first check.
const VEHICLES = {
  truck: {
    bus: 300, label: "Side view of a truck and trailer with its electronic systems marked",
    systems: [
      ["Engine", 250, 244, "SPN 110 FMI 0", "SAE J1939", "Engine coolant is too hot", "The temperature has passed the severe limit. Stop safely and let the engine cool.", "Coolant level, visible leaks and the cooling fan."],
      ["Front brakes", 160, 338, "SPN 117 FMI 1", "SAE J1939", "Brake air pressure is too low", "The primary air circuit is below its severe limit. The truck should not be driven.", "Listen for air leaks, then check the compressor and air dryer."],
      ["AdBlue", 368, 320, "SPN 1761 FMI 1", "SAE J1939", "AdBlue tank is almost empty", "The exhaust treatment needs AdBlue. Many trucks reduce engine power if it runs out.", "Refill the tank. If it is full, check the level sensor."],
      ["Vehicle network", 494, 300, "SPN 639 FMI 9", "SAE J1939", "Messages are missing on the network", "A control unit is not sending data as often as expected, so other systems may report faults too.", "Connectors, termination resistors and power to the silent unit."],
      ["Battery", 272, 320, "SPN 168 FMI 1", "SAE J1939", "Battery voltage is too low", "Voltage has dropped below the severe limit. The truck may not start again.", "Battery terminals, charge level and alternator output."]
    ]
  },
  car: {
    bus: 318, label: "Side view of a car with its electronic systems marked",
    systems: [
      ["Engine", 318, 224, "P0301", "OBD-II", "Cylinder 1 is misfiring", "The fuel in cylinder 1 is not burning correctly. A flashing engine light means reduce load at once.", "Spark plug and ignition coil on cylinder 1."],
      ["Wheel speed", 328, 320, "C0035", "OBD-II", "Front wheel speed signal is faulty", "ABS and stability control may be switched off. Normal braking still works, but drive with care.", "Sensor cable and connector at the left front wheel."],
      ["Charging", 430, 262, "P0562", "OBD-II", "System voltage is low", "The battery is not being charged properly, or a connection is losing voltage.", "Battery terminals, then alternator output with the engine running."],
      ["Exhaust", 700, 318, "P0420", "OBD-II", "Catalytic converter is underperforming", "Exhaust gas is not being cleaned as well as expected. A sensor or leak can cause the same code.", "Exhaust leaks and oxygen sensor readings before replacing the converter."],
      ["Vehicle network", 560, 285, "U0121", "OBD-II", "No contact with the ABS unit", "Other control units cannot reach the ABS unit over the network.", "ABS fuse, its power supply and the network wiring."]
    ]
  }
};

const $ = id => document.getElementById(id), NS = "http://www.w3.org/2000/svg";
const phone = matchMedia("(max-width: 820px)");
let kind = "truck", pick = 0;

function node(tag, attrs) { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); return e; }

function draw() {
  const v = VEHICLES[kind], s = v.systems[pick], small = phone.matches;
  // On phones, frame the part of the vehicle being discussed.
  $("stage").setAttribute("viewBox", !small ? "0 0 1200 420" : kind === "truck" ? "30 0 640 420" : "150 60 900 350");
  $("stage").setAttribute("aria-label", v.label);
  $("vehicle").setAttribute("href", "#" + kind);
  $("livery").style.display = kind === "truck" ? "" : "none";
  $("livery").setAttribute("x", small ? 502 : 748);
  $("livery").style.fontSize = small ? "44px" : "";
  document.querySelectorAll(".switch button").forEach(b => b.setAttribute("aria-pressed", b.dataset.v === kind));

  const xs = v.systems.map(a => a[1]);
  $("harness").setAttribute("d", `M${Math.min(...xs)} ${v.bus}H${Math.max(...xs)}` + v.systems.map(a => `M${a[1]} ${v.bus}V${a[2]}`).join(""));
  const hub = v.systems.find(a => a[0] === "Vehicle network");
  $("live").setAttribute("d", s === hub ? `M${Math.min(...xs)} ${v.bus}H${Math.max(...xs)}` : `M${s[1]} ${s[2]}V${v.bus}H${hub[1]}V${hub[2]}`);

  $("nodes").replaceChildren(...v.systems.map((a, i) => {
    const g = node("g", { transform: `translate(${a[1]} ${a[2]})`, class: i === pick ? "on" : "" });
    g.append(node("circle", { r: 26, class: "hit" }), node("circle", { r: i === pick ? 15 : 11, class: "dot" }));
    g.addEventListener("click", () => { pick = i; draw(); });
    return g;
  }));
  const row = $("systems");
  if (row.dataset.kind !== kind) {
    row.dataset.kind = kind;
    row.replaceChildren(...v.systems.map((a, i) => {
      const b = document.createElement("button");
      b.type = "button"; b.textContent = a[0];
      b.addEventListener("click", () => { pick = i; draw(); });
      return b;
    }));
  }
  [...row.children].forEach((b, i) => b.setAttribute("aria-pressed", i === pick));
  ["r-code", "r-std", "r-title", "r-text", "r-check"].forEach((id, i) => { $(id).textContent = s[i + 3]; });
}
document.querySelectorAll(".switch button").forEach(b => b.addEventListener("click", () => { kind = b.dataset.v; pick = 0; draw(); }));
phone.addEventListener("change", draw);
draw();
