// Nobody Counts Us
// Plain JavaScript, no libraries. Everything on the page is built from three
// data files in the data/ folder. Nothing the visitor chooses is stored or sent.

"use strict";

// Change this number whenever the data files change.
var DATA_VERSION = 5;

// ---------- small helpers ----------

// Make a new HTML element with optional class and text.
function el(tag, className, text) {
  var node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined && text !== null) node.textContent = text;
  return node;
}

// Write a number with thousands separators, e.g. 13000 -> "13,000".
function num(n) {
  return n.toLocaleString("en-GB");
}

// True when a value is missing or marked as unknown in the data.
function isUnknown(value) {
  return value === undefined || value === null || value === "" || value === "unknown";
}

// Add a list of source links to a parent element.
function addSources(parent, sources, label) {
  if (!sources || !sources.length) return;
  var p = el("p", "srcs", (label || "Sources") + ": ");
  sources.forEach(function (s, i) {
    if (i > 0) p.appendChild(document.createTextNode(" · "));
    if (s.url) {
      var a = el("a", null, s.title);
      a.href = s.url;
      a.rel = "noopener";
      p.appendChild(a);
    } else {
      p.appendChild(document.createTextNode(s.title));
    }
  });
  parent.appendChild(p);
}

// ---------- part 1: after the headlines ----------

function renderHeadlines(data) {
  var box = document.getElementById("headline-list");
  data.items.forEach(function (item) {
    var card = el("article", "headline");
    card.appendChild(el("div", "when", item.date + " · " + item.place));
    card.appendChild(el("div", "title", item.headline));
    var after = el("p", "after");
    after.appendChild(el("b", null, "After the headlines"));
    after.appendChild(document.createTextNode(item.after));
    card.appendChild(after);
    addSources(card, item.sources);
    box.appendChild(card);
  });
}

// ---------- part 2: the count ----------

// Words and colours for how strong the evidence behind a number is.
var EVIDENCE = {
  good: "ok",
  fair: "warn",
  weak: "bad"
};

// Fill a <ul> with plain text items.
function fillList(id, items) {
  var ul = document.getElementById(id);
  items.forEach(function (text) { ul.appendChild(el("li", null, text)); });
}

function renderCount(data) {
  var h = data.headline;
  document.getElementById("count-population").textContent = data.population;

  // Four headline tiles.
  var tiles = document.getElementById("count-tiles");
  [
    [String(h.countries_that_count_them), "countries that count people born through surrogacy"],
    ["about " + num(h.world_central), "people born through surrogacy worldwide, at every age (range " + num(h.world_low) + " to " + num(h.world_high) + ")"],
    ["about " + num(h.per_year_now) + " a year", "born through surrogacy now, up from about " + num(h.per_year_2000) + " a year in 2000"],
    ["about " + num(h.resting_on_records), "of the total rests on records. The rest rests on estimates"]
  ].forEach(function (t) {
    var tile = el("div", "tile");
    tile.appendChild(el("div", "big", t[0]));
    tile.appendChild(el("div", "lab", t[1]));
    tiles.appendChild(tile);
  });

  // Age chart: three bars, sized against the largest group.
  var ageBox = document.getElementById("age-chart");
  var ageMax = 0;
  data.by_age.forEach(function (a) { if (a.worldwide > ageMax) ageMax = a.worldwide; });
  data.by_age.forEach(function (a) {
    var row = el("div", "row");
    var head = el("div", "rowhead");
    head.appendChild(el("span", "place", a.age + " (born " + a.born.toLowerCase() + ")"));
    head.appendChild(el("span", "val", "about " + num(a.worldwide)));
    row.appendChild(head);
    var track = el("div", "track");
    var bar = el("div", "bar");
    bar.style.left = "0";
    bar.style.width = (a.worldwide / ageMax * 100) + "%";
    track.appendChild(bar);
    row.appendChild(track);
    row.appendChild(el("div", "note", "of whom about " + num(a.english_speaking) + " are in families in English-speaking countries"));
    ageBox.appendChild(row);
  });

  // World chart: one row per place of birth, low to high, with a mark at the central estimate.
  var max = 0;
  data.world_by_birthplace.forEach(function (r) { if (r.high > max) max = r.high; });
  // Places with 8,000 people or more are shown straight away. The rest open on request.
  var SHOW_FROM = 8000;
  var hidden = data.world_by_birthplace.filter(function (r) { return r.central < SHOW_FROM; }).length;
  var chart = document.getElementById("count-chart");
  var chartMore = document.getElementById("count-chart-more");
  document.getElementById("count-more-summary").textContent =
    "Show the other " + hidden + " places";
  data.world_by_birthplace.forEach(function (r) {
    var row = el("div", "row");
    row.setAttribute("role", "row");
    var head = el("div", "rowhead");
    head.appendChild(el("span", "place", r.place));
    head.appendChild(el("span", "val", "about " + num(r.central)));
    row.appendChild(head);
    var track = el("div", "track");
    var bar = el("div", "bar");
    bar.style.left = (r.low / max * 100) + "%";
    bar.style.width = ((r.high - r.low) / max * 100) + "%";
    track.appendChild(bar);
    var mark = el("div", "mark");
    mark.style.left = (r.central / max * 100) + "%";
    track.appendChild(mark);
    row.appendChild(track);
    var note = el("div", "note", "Range " + num(r.low) + " to " + num(r.high) + ". Evidence: ");
    note.appendChild(el("span", "badge " + (EVIDENCE[r.evidence_level] || "bad"), r.evidence));
    row.appendChild(note);
    (r.central >= SHOW_FROM ? chart : chartMore).appendChild(row);
  });
  document.getElementById("count-legend").textContent =
    "Each bar runs from the low estimate to the high estimate, and the dark line marks the central estimate. World total: about " + num(data.world_total.central) + " (range " + num(data.world_total.low) + " to " +
    num(data.world_total.high) + "). People are counted where they were born.";

  // Table: families in English-speaking countries, by age.
  var table = document.getElementById("family-table");
  var headRow = el("tr");
  ["Where the family lives", "All ages", "Over 25", "12 to 25", "Under 12"].forEach(function (t) {
    headRow.appendChild(el("th", null, t));
  });
  table.appendChild(headRow);
  data.english_speaking_families.forEach(function (f) {
    var tr = el("tr");
    tr.appendChild(el("td", null, f.place));
    [num(f.all), f.over25, f.age12to25, f.under12].forEach(function (v) {
      tr.appendChild(el("td", "num", String(v)));
    });
    table.appendChild(tr);
  });
  document.getElementById("family-note").textContent =
    "Here people are counted where their family lives, so a British child born in California counts as British. The simulation interval for the total is " +
    num(h.english_speaking_low) + " to " + num(h.english_speaking_high) + ".";

  // Key points, method, rejected figures, limitations and sources.
  fillList("count-points", data.key_points);
  fillList("count-method", data.method);
  fillList("count-rejected", data.rejected_figures);
  fillList("count-caveats", data.limitations);
  document.getElementById("count-paper").textContent = "Source: " + data.source_paper + " " + data.purpose;
  var src = document.getElementById("count-sources");
  data.sources.forEach(function (s) {
    var li = el("li");
    if (s.url) {
      var a = el("a", null, s.title);
      a.href = s.url;
      a.rel = "noopener";
      li.appendChild(a);
    } else {
      li.textContent = s.title;
    }
    src.appendChild(li);
  });
}

// ---------- part 3: the records finder ----------

var REVIEW = {
  "reviewed": { label: "Reviewed by a lawyer", cls: "ok" },
  "reviewed-partly": { label: "Reviewed, parts being checked", cls: "warn" },
  "short-entry": { label: "Short entry only", cls: "warn" },
  "not-reviewed": { label: "Not reviewed yet", cls: "bad" }
};

// How to show the "age you can ask" value from the data.
function ageText(value) {
  if (typeof value === "number") return "From " + value;
  if (value === "none-set") return "No minimum age is set";
  return "unknown";
}

var OTHER = "__other__";

// Fill both dropdowns from the data.
function fillSelects(data) {
  ["born", "lives"].forEach(function (id) {
    var select = document.getElementById(id);
    var first = el("option", null, "Choose a place");
    first.value = "";
    select.appendChild(first);
    // Group the places by country so the long list is easy to scan.
    var groups = {};
    data.jurisdictions.forEach(function (j) {
      if (!groups[j.country]) {
        groups[j.country] = el("optgroup");
        groups[j.country].label = j.country;
        select.appendChild(groups[j.country]);
      }
      var opt = el("option", null, j.jurisdiction);
      opt.value = j.jurisdiction;
      groups[j.country].appendChild(opt);
    });
    var other = el("option", null, "Somewhere else");
    other.value = OTHER;
    select.appendChild(other);
  });
}

// Show a value, or a clear "Not known yet" marker.
function valueNode(value) {
  if (isUnknown(value)) return el("span", "unknown", "Not known yet");
  return document.createTextNode(String(value));
}

// One line of a record: a label and its value.
function addLine(dl, label, value, extraClass) {
  dl.appendChild(el("dt", null, label));
  var dd = el("dd", extraClass || null);
  dd.appendChild(valueNode(value));
  dl.appendChild(dd);
}

// Build the card for one place.
function placeCard(j, roleText, showElsewhereNote) {
  var card = el("article", "place-card");
  card.appendChild(el("p", "role", roleText));
  card.appendChild(el("h3", null, j.jurisdiction + ", " + j.country));

  var rv = REVIEW[j.review_status] || REVIEW["not-reviewed"];
  var review = el("p", "review");
  review.appendChild(el("span", "badge " + rv.cls, rv.label));
  review.appendChild(document.createTextNode(" " + j.review_note + " Last checked: " + j.last_checked + "."));
  card.appendChild(review);

  if (j.legal_position) {
    card.appendChild(el("h4", null, "Where the law stands"));
    card.appendChild(el("p", null, j.legal_position));
  }

  card.appendChild(el("h4", null, "Who decided who your legal parents are"));
  card.appendChild(el("p", null, j.who_decides_parenthood));

  card.appendChild(el("h4", null, "Records that may exist about your birth"));
  if (j.records.length) {
    card.appendChild(el("p", "hint", "Open a record to see who holds it and how to ask."));
  }
  if (!j.records.length) {
    card.appendChild(el("p", "empty", "No records are listed for this place yet."));
  }
  j.records.forEach(function (r) {
    // Each record is a row you can open. The row shows the name and the age.
    var rec = el("details", "record");
    var summary = el("summary");
    summary.appendChild(el("span", "rname", r.name));
    var known = !isUnknown(r.age_you_can_ask);
    summary.appendChild(el("span", "chip " + (known ? "known" : "unknownchip"), known ? ageText(r.age_you_can_ask) : "Age not known yet"));
    rec.appendChild(summary);
    var dl = el("dl");
    addLine(dl, "What it shows", r.what_it_shows);
    addLine(dl, "Who holds it", r.held_by);
    addLine(dl, "Age you can ask", ageText(r.age_you_can_ask), "age");
    addLine(dl, "How to ask", r.how_to_ask);
    if (r.conditions) addLine(dl, "Conditions", r.conditions);
    rec.appendChild(dl);
    if (r.caveat) rec.appendChild(el("div", "caveat", "Note: " + r.caveat));
    card.appendChild(rec);
  });

  if (showElsewhereNote && j.born_elsewhere_note) {
    card.appendChild(el("h4", null, "If you were born in a different country"));
    card.appendChild(el("p", null, j.born_elsewhere_note));
  }
  if (j.what_might_change) {
    card.appendChild(el("h4", null, "What might change"));
    card.appendChild(el("p", null, j.what_might_change));
  }
  var basis = el("p", "srcs", "Based on: " + j.basis);
  card.appendChild(basis);
  addSources(card, j.further_reading, "Further reading");
  return card;
}

// The card shown for a place that is not covered.
function notCoveredCard(roleText, data) {
  var card = el("article", "place-card");
  card.appendChild(el("p", "role", roleText));
  card.appendChild(el("h3", null, "Somewhere else"));
  var p = el("p");
  p.appendChild(el("span", "badge bad", "Not covered yet"));
  p.appendChild(document.createTextNode(" This place is not in the data. Missing so far: " + data.not_covered));
  card.appendChild(p);
  return card;
}

function showResults(data) {
  var born = document.getElementById("born").value;
  var lives = document.getElementById("lives").value;
  var out = document.getElementById("results");
  out.innerHTML = "";
  if (!born || !lives) {
    out.appendChild(el("p", "empty", "Choose both places, then press the button."));
    return;
  }
  function find(name) {
    return data.jurisdictions.filter(function (j) { return j.jurisdiction === name; })[0];
  }
  var same = born === lives;
  if (same) {
    out.appendChild(born === OTHER ? notCoveredCard("Where you were born and where your family lives", data)
      : placeCard(find(born), "Where you were born and where your family lives", false));
  } else {
    out.appendChild(el("p", "notice", "You were born in one place and your family lives in another, so you may have two sets of papers. Both are shown below."));
    out.appendChild(born === OTHER ? notCoveredCard("Where you were born", data)
      : placeCard(find(born), "Where you were born", false));
    out.appendChild(lives === OTHER ? notCoveredCard("Where your family lives", data)
      : placeCard(find(lives), "Where your family lives", true));
  }
}

// ---------- part 4: what we don't know yet ----------

function renderGaps(data) {
  // Count the gaps for one place.
  function count(j) {
    return {
      records: j.records.length,
      age: j.records.filter(function (r) { return isUnknown(r.age_you_can_ask); }).length,
      how: j.records.filter(function (r) { return isUnknown(r.how_to_ask); }).length,
      open: j.unknowns.length
    };
  }

  // Add the numbers up by country.
  var byCountry = {};
  var order = [];
  var total = { places: 0, reviewed: 0, records: 0, age: 0, how: 0 };
  data.jurisdictions.forEach(function (j) {
    if (!byCountry[j.country]) {
      byCountry[j.country] = { places: 0, reviewed: 0, records: 0, age: 0, how: 0, open: 0 };
      order.push(j.country);
    }
    var c = count(j);
    var g = byCountry[j.country];
    g.places += 1; g.records += c.records; g.age += c.age; g.how += c.how; g.open += c.open;
    total.places += 1; total.records += c.records; total.age += c.age; total.how += c.how;
    if (j.review_status === "reviewed") { g.reviewed += 1; total.reviewed += 1; }
  });

  // Summary table: one row per country.
  var table = document.getElementById("gaps-table");
  var headRow = el("tr");
  ["Country", "Places", "Fully reviewed by a lawyer", "Records listed", "Age to ask not known", "How to ask not known", "Open questions"].forEach(function (h) {
    headRow.appendChild(el("th", null, h));
  });
  table.appendChild(headRow);
  order.forEach(function (name) {
    var g = byCountry[name];
    var tr = el("tr");
    tr.appendChild(el("td", null, name));
    [g.places, g.reviewed + " of " + g.places, g.records, g.age, g.how, g.open].forEach(function (v) {
      tr.appendChild(el("td", "num", String(v)));
    });
    table.appendChild(tr);
  });

  // Detail: every place, with its review badge and open questions.
  var list = document.getElementById("gaps-list");
  data.jurisdictions.forEach(function (j) {
    var c = count(j);
    var rv = REVIEW[j.review_status] || REVIEW["not-reviewed"];
    var h = el("h4", null, j.jurisdiction + " (" + j.country + ") ");
    h.appendChild(el("span", "badge " + rv.cls, rv.label));
    list.appendChild(h);
    list.appendChild(el("p", "srcs", c.records + " records listed; age not known for " + c.age + "; how to ask not known for " + c.how + "."));
    var ul = el("ul");
    j.unknowns.forEach(function (u) { ul.appendChild(el("li", null, u)); });
    list.appendChild(ul);
  });

  document.getElementById("gaps-summary").textContent =
    total.places + " places covered. " + total.reviewed + " of them are fully reviewed by a lawyer; the rest are checked against public sources or still being checked. " +
    total.records + " records listed. For " + total.age + " of them the age you can ask is not known, and for " +
    total.how + " the way to ask is not known. Not covered at all: " + data.not_covered;
}

// ---------- start ----------

// Load one JSON file. A copy of the data can also be placed on the page
// itself (window.NCU_INLINE), which is used for offline previews.
function load(name) {
  if (window.NCU_INLINE && window.NCU_INLINE[name]) {
    return Promise.resolve(window.NCU_INLINE[name]);
  }
  // The version number makes browsers fetch the newest data, not an old saved copy.
  return fetch("data/" + name + ".json?v=" + DATA_VERSION).then(function (res) {
    if (!res.ok) throw new Error("Could not load " + name);
    return res.json();
  });
}

function showError(message) {
  var main = document.getElementById("main");
  var p = el("p", "notice", "Sorry, the data could not be loaded (" + message + "). Please reload the page.");
  main.insertBefore(p, main.firstChild);
}

// Three key numbers at the top of the page, taken from the data files.
function renderHero(counts, records) {
  var reviewed = records.jurisdictions.filter(function (j) { return j.review_status === "reviewed"; }).length;
  var box = document.getElementById("hero-stats");
  [
    [String(counts.headline.countries_that_count_them), "countries count people born through surrogacy"],
    ["~" + num(counts.headline.world_central), "people born through surrogacy, by my estimate"],
    [String(records.jurisdictions.length), "places mapped here, " + reviewed + " fully reviewed by a lawyer"]
  ].forEach(function (t) {
    var item = el("div", "stat");
    item.appendChild(el("div", "statnum", t[0]));
    item.appendChild(el("div", "statlab", t[1]));
    box.appendChild(item);
  });
}

Promise.all([load("headlines"), load("counts"), load("records")]).then(function (all) {
  renderHero(all[1], all[2]);
  renderHeadlines(all[0]);
  renderCount(all[1]);
  fillSelects(all[2]);
  renderGaps(all[2]);
  document.getElementById("finder").addEventListener("submit", function (event) {
    event.preventDefault(); // stay on the page; nothing is sent anywhere
    showResults(all[2]);
  });
}).catch(function (err) {
  showError(err.message);
});

// Mark the section being read in the bar of links at the top.
function watchSections() {
  if (!("IntersectionObserver" in window)) { return; }
  var links = {};
  document.querySelectorAll(".topnav a").forEach(function (a) {
    links[a.getAttribute("href").slice(1)] = a;
  });
  var bar = document.querySelector(".topnav .wrap");
  function clearMarks() {
    Object.keys(links).forEach(function (id) { links[id].removeAttribute("aria-current"); });
  }
  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) { return; }
      clearMarks();
      var link = links[entry.target.id];
      if (!link) { bar.scrollLeft = 0; return; } // back at the top of the page
      link.setAttribute("aria-current", "true");
      // On a phone the bar scrolls sideways, so bring the marked link to the middle.
      bar.scrollLeft = link.offsetLeft - bar.offsetLeft - (bar.clientWidth - link.offsetWidth) / 2;
    });
  }, { rootMargin: "-15% 0px -75% 0px" });
  observer.observe(document.querySelector("header.hero"));
  Object.keys(links).forEach(function (id) {
    var section = document.getElementById(id);
    if (section) { observer.observe(section); }
  });
}
watchSections();
