"use strict";
const $ = (id) => document.getElementById(id),
  all = (q) => [...document.querySelectorAll(q)],
  val = (id) => $(id).value,
  num = (id) => Number(val(id)),
  on = (id, f) => $(id).addEventListener("click", f),
  put = (id, v) => ($(id).textContent = v);
const clock = (s) =>
  Math.floor(s / 60) + ":" + String(Math.floor(s % 60)).padStart(2, "0");
function download(name, data, type = "text/plain;charset=utf-8") {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([data], { type }));
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
}
async function copy(s) {
  try {
    await navigator.clipboard.writeText(s);
    notice("Copied");
  } catch {
    prompt("Copy this text", s);
  }
}
function notice(s) {
  let t = document.createElement("div");
  t.setAttribute("role", "status");
  t.style =
    "position:fixed;bottom:20px;left:5%;max-width:90%;background:#17242b;color:white;padding:12px 18px;border-radius:8px;z-index:10";
  t.textContent = s;
  document.body.append(t);
  setTimeout(() => t.remove(), 3200);
}
function tabs(cb = () => {}) {
  all("[data-tab]").forEach(
    (b) =>
      (b.onclick = () => {
        all("[data-tab]").forEach((x) =>
          x.setAttribute("aria-pressed", x === b),
        );
        all("[data-panel]").forEach(
          (x) =>
            (x.hidden = !x.dataset.panel.split(" ").includes(b.dataset.tab)),
        );
        cb(b.dataset.tab);
      }),
  );
  all("[data-tab]")[0].click();
}
function read(id, fn) {
  $(id).onchange = async () => {
    let f = $(id).files[0];
    if (!f) return;
    $(id).value = "";
    if (f.size > 500000)
      return notice("Choose a text file smaller than 500 KB.");
    try {
      fn(await f.text());
    } catch {
      notice("Could not read the file.");
    }
  };
}
const types = [
  [["Address", "url", "https://miscift.com/"]],
  [["Message", "area"]],
  [["Full name"], ["Number", "tel"], ["Email", "email"], ["Organisation"]],
  [["Network name"], ["Password", "password"], ["Security", "WPA|WEP|nopass"]],
  [["Recipient", "email"], ["Subject"], ["Message", "area"]],
  [
    ["Event title"],
    ["Start", "datetime-local"],
    ["End", "datetime-local"],
    ["Location"],
  ],
  [["Number", "tel"]],
  [
    ["Number", "tel"],
    ["Message", "area"],
  ],
  [
    ["Latitude", "number"],
    ["Longitude", "number"],
  ],
];
let logo = "",
  svg = "",
  serial = 0,
  zip,
  style = document.createElement("style");
document.head.append(style);
function setup() {
  const box = $("inputs");
  box.replaceChildren();
  for (const [name, t = "text", v = ""] of types[$("kind").selectedIndex]) {
    const l = document.createElement("label"),
      f = document.createElement(
        t === "area" ? "textarea" : t.includes("|") ? "select" : "input",
      );
    l.textContent = name;
    if (t.includes("|")) for (let x of t.split("|")) f.add(new Option(x, x));
    else {
      if (t !== "area") f.type = t;
      f.value = v;
    }
    l.append(f);
    box.append(l);
  }
  render();
}
function payload() {
  const [a, b = "", c = "", d = ""] = all(
    "#inputs input,#inputs textarea,#inputs select",
  ).map((f) => f.value);
  const esc = (s) => s.replace(/[\\;,]/g, "\\$&"),
    wifi = (s) => s.replace(/[\\;,":]/g, "\\$&"),
    enc = encodeURIComponent,
    dt = (s) => s.replace(/[-:]/g, "") + "00";
  if (!a.trim()) throw Error("Fill in the first field to create a code.");
  switch ($("kind").selectedIndex) {
    case 0:
      if (!/^https?:\/\//i.test(a) || !URL.canParse(a))
        throw Error(
          "Enter a full website address starting with https:// or http://.",
        );
      return a.trim();
    case 2:
      return [
        "BEGIN:VCARD",
        "VERSION:3.0",
        "FN:" + esc(a),
        "N:" + esc(a) + ";;;;",
        "TEL:" + esc(b),
        "EMAIL:" + esc(c),
        "ORG:" + esc(d),
        "END:VCARD",
      ].join("\r\n");
    case 3:
      if (c !== "nopass" && !b)
        throw Error("Enter a password or choose nopass.");
      return (
        "WIFI:T:" +
        c +
        ";S:" +
        wifi(a) +
        ";P:" +
        wifi(c === "nopass" ? "" : b) +
        ";;"
      );
    case 4:
      if (!/^[^\s@?]+@[^\s@?]+$/.test(a))
        throw Error("Check the email address.");
      return "mailto:" + a + "?subject=" + enc(b) + "&body=" + enc(c);
    case 5:
      if (!b || c <= b) throw Error("Choose a start and a later end.");
      return [
        "BEGIN:VCALENDAR",
        "VERSION:2.0",
        "PRODID:-//Miscift//QR//EN",
        "BEGIN:VEVENT",
        "UID:" + crypto.randomUUID() + "@miscift.com",
        "DTSTAMP:" +
          new Date().toISOString().replace(/[-:]/g, "").split(".")[0] +
          "Z",
        "SUMMARY:" + esc(a),
        "DTSTART:" + dt(b),
        "DTEND:" + dt(c),
        "LOCATION:" + esc(d),
        "END:VEVENT",
        "END:VCALENDAR",
      ].join("\r\n");
    case 6:
      return "tel:" + a;
    case 7:
      return "SMSTO:" + a + ":" + b;
    case 8:
      if (!b || Math.abs(+a) > 90 || Math.abs(+b) > 180)
        throw Error("Check both coordinates.");
      return "geo:" + a + "," + b;
    default:
      return a;
  }
}
function make(s, bulk = false) {
  if (new TextEncoder().encode(s).length > (bulk ? 350 : 2200))
    throw Error("Shorten the content before encoding.");
  const qr = qrcode(0, bulk ? "M" : logo ? "H" : val("ecc"));
  qr.addData(s);
  qr.make();
  const n = qr.getModuleCount(),
    w = n + 8,
    r = !bulk && $("round").checked;
  let path = "",
    dots = "";
  for (let i = 0; i < n; i++)
    for (let j = 0; j < n; j++)
      if (qr.isDark(i, j)) {
        let x = j + 4,
          y = i + 4;
        if (
          r &&
          !((i < 8 && j < 8) || (i >= n - 8 && j < 8) || (i < 8 && j >= n - 8))
        )
          dots +=
            '<circle cx="' + (x + 0.5) + '" cy="' + (y + 0.5) + '" r=".49"/>';
        else path += "M" + x + " " + y + "h1v1h-1z";
      }
  const pos = w * 0.42,
    len = w * 0.16;
  return [
    '<svg xmlns="http://www.w3.org/2000/svg" width="' +
      (bulk ? 512 : num("size")) +
      '" height="' +
      (bulk ? 512 : num("size")) +
      '" viewBox="0 0 ' +
      w +
      " " +
      w +
      '"><rect width="100%" height="100%" fill="' +
      (bulk ? "#fff" : val("paper")) +
      '"/><g fill="' +
      (bulk ? "#000" : val("ink")) +
      '"><path shape-rendering="crispEdges" d="' +
      path +
      '"/>' +
      dots +
      "</g>" +
      (!bulk && logo
        ? '<rect x="' +
          pos +
          '" y="' +
          pos +
          '" width="' +
          len +
          '" height="' +
          len +
          '" fill="white"/><image href="' +
          logo +
          '" x="' +
          pos +
          '" y="' +
          pos +
          '" width="' +
          len +
          '" height="' +
          len +
          '"/>'
        : "") +
      "</svg>",
    n,
  ];
}
async function decode(canvas) {
  const c = canvas.getContext("2d", { willReadFrequently: true }),
    { width: w, height: h } = canvas;
  return jsQR(c.getImageData(0, 0, w, h).data, w, h)?.data;
}
function raster(img, n) {
  const c = document.createElement("canvas");
  c.width = n;
  c.height = n;
  const f = Math.min(n / img.width, n / img.height);
  let w = img.width * f,
    h = img.height * f;
  const g = c.getContext("2d");
  g.fillStyle = "white";
  g.fillRect(0, 0, n, n);
  g.drawImage(img, (n - w) / 2, (n - h) / 2, w, h);
  return c;
}
async function load(file) {
  if (
    !file ||
    !/^image\/(png|jpeg|webp)$/.test(file.type) ||
    file.size > 12000000
  )
    throw Error("Choose a PNG, JPG or WebP below 12 MB.");
  return createImageBitmap(file);
}
async function render() {
  const id = ++serial;
  for (const f of ["png", "svg", "print"]) $(f).disabled = true;
  $("code").hidden = true;
  try {
    const s = payload(),
      [data, n] = make(s),
      im = new Image();
    im.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(data);
    await im.decode();
    if (serial !== id) return;
    const c = $("code");
    c.width = c.height = num("size");
    c.getContext("2d", { willReadFrequently: true }).drawImage(im, 0, 0);
    c.hidden = false;
    if ((await decode(c)) !== s)
      throw Error(
        "Scan check failed. Use darker ink on white, shorten the text or remove the logo.",
      );
    svg = data;
    put(
      "check",
      "Scan verified · " +
        n +
        " × " +
        n +
        " modules" +
        (n > 57 ? " · Dense code. Print larger." : ""),
    );
    for (const f of ["png", "svg", "print"]) $(f).disabled = false;
  } catch (e) {
    put(
      "check",
      e.message || "Too much content for this setting. Try a shorter entry.",
    );
  }
}
$("kind").onchange = setup;
let delay;
document.querySelector(".pad").oninput = (e) => {
  if (["kind", "badge"].includes(e.target.id)) return;
  for (const f of ["png", "svg", "print"]) $(f).disabled = true;
  serial++;
  clearTimeout(delay);
  delay = setTimeout(render, 220);
};
$("badge").onchange = async () => {
  try {
    logo = raster(await load($("badge").files[0]), 180).toDataURL();
    $("ecc").value = "H";
    $("ecc").disabled = true;
    render();
  } catch (e) {
    notice(e.message);
  }
};
on("remove", () => {
  logo = "";
  $("badge").value = "";
  $("ecc").disabled = false;
  render();
});
on("png", () =>
  $("code").toBlob((blob) => download("code.png", blob, "image/png")),
);
on("svg", () => download("code.svg", svg, "image/svg+xml"));
on("print", () => window.print());
$("photo").onchange = async () => {
  try {
    $("decoded").value =
      (await decode(raster(await load($("photo").files[0]), 1200))) ||
      "No readable QR code found.";
  } catch (e) {
    notice(e.message);
  }
};
on("copy", () => copy(val("decoded")));
let batch = 0;
function invalidate() {
  batch++;
  put("labels", "");
  put("status", "");
  $("printSheet").disabled = $("zip").disabled = true;
}
document.querySelector(".pad[data-panel=bulk]").oninput = invalidate;
read("csv", (s) => {
  invalidate();
  $("rows").value = s;
});
on("sheet", async () => {
  invalidate();
  const ticket = batch;
  try {
    let r = Papa.parse(val("rows"), {
        delimiter: ",",
        skipEmptyLines: "greedy",
      }),
      n = num("copies"),
      m = num("margin");
    if (
      r.errors.length ||
      !r.data.length ||
      n * r.data.length > 1000 ||
      !Number.isInteger(n) ||
      n < 1 ||
      n > 20 ||
      m < 5 ||
      m > 30
    )
      throw Error("Use 1–1,000 labels, 1–20 copies and 5–30 mm margins.");
    let frag = document.createDocumentFragment();
    zip = new JSZip();
    const printReady = n * r.data.length <= 100;
    for (const [i, row] of r.data.entries()) {
      if (i % 10 === 0) {
        put("status", "Preparing row " + (i + 1) + " of " + r.data.length);
        await new Promise((res) => setTimeout(res, 0));
        if (ticket !== batch) return;
      }
      if (row.length !== 2 || !row[1].trim() || row[0].length > 30)
        throw Error(
          "Check row " +
            (i + 1) +
            ". Use two columns and captions up to 30 characters.",
        );
      const [data] = make(row[1], true);
      zip.file("label-" + (i + 1) + ".svg", data);
      if (printReady)
        for (let j = 0; j < n; j++) {
          let el = document.createElement("div");
          el.innerHTML = data;
          el.append(row[0]);
          frag.append(el);
        }
    }
    $("labels").append(frag);
    $("labels").style.setProperty("--cols", num("cols"));
    $("labels").style.setProperty(
      "--dim",
      ((val("page") === "A4" ? 210 : 215.9) - m * 2) / num("cols") + "mm",
    );
    style.textContent = "@page{size:" + val("page") + ";margin:" + m + "mm}";
    put(
      "status",
      printReady
        ? n * r.data.length + " labels prepared. Test a printed sample."
        : r.data.length +
            " SVGs ready. Print in batches of 100 labels or fewer.",
    );
    $("printSheet").disabled = !printReady;
    $("zip").disabled = false;
  } catch (e) {
    put("status", e.message || "Try shorter content.");
  }
});
on("printSheet", () => window.print());
on("zip", async () =>
  download(
    "labels.zip",
    await zip.generateAsync({ type: "blob" }),
    "application/zip",
  ),
);
tabs((t) => {
  style.disabled = t !== "bulk";
});
setup();
