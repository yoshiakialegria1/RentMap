/*
 * Small reader for OpenStreetMap "opening_hours" values.
 *
 * It understands the common forms ("24/7", "08:00-22:00",
 * "Mo-Fr 09:00-18:00; Sa 09:00-12:00; Su off") and returns null for anything
 * else, so the page can say "hours unclear" instead of guessing.
 *
 *   RentMapHours.isOpen(value, day, minutes) -> true | false | null
 *     day      0 = Sunday … 6 = Saturday
 *     minutes  minutes since midnight
 */
(function (root) {
  "use strict";

  var DAYS = { su: 0, mo: 1, tu: 2, we: 3, th: 4, fr: 5, sa: 6 };
  var DAY = "(?:Mo|Tu|We|Th|Fr|Sa|Su)";
  var DAYSPEC = new RegExp("^(" + DAY + "(?:\\s*[-,]\\s*" + DAY + ")*)\\s*:?\\s*(.*)$", "i");
  var RANGE = /^(\d{1,2})[:.](\d{2})\s*[-–]\s*(\d{1,2})[:.](\d{2})$/;

  function daySet(spec) {
    var set = {};
    spec.split(",").forEach(function (part) {
      var ends = part.trim().toLowerCase().split(/\s*-\s*/);
      var a = DAYS[ends[0]], b = ends.length > 1 ? DAYS[ends[1]] : a;
      for (var d = a; ; d = (d + 1) % 7) { set[d] = true; if (d === b) break; }
    });
    return set;
  }

  // -> [{ days: {0..6: true} | null (every day), ranges: [[from, to], …] }] or null
  function parse(value) {
    var text = String(value || "").trim();
    if (!text) return null;
    if (/^24\s*\/\s*7$/.test(text)) return [{ days: null, ranges: [[0, 1440]] }];

    var rules = [];
    var parts = text.split(";");
    for (var i = 0; i < parts.length; i++) {
      var part = parts[i].trim();
      if (!part) continue;
      var days = null, rest = part;
      var m = DAYSPEC.exec(part);
      if (m) { days = daySet(m[1]); rest = m[2].trim(); }

      var ranges = [];
      if (/^(off|closed)$/i.test(rest)) {
        // closed on these days
      } else if (/^24\s*\/\s*7$/.test(rest) || (m && rest === "")) {
        ranges.push([0, 1440]);
      } else {
        var bits = rest.split(",");
        for (var j = 0; j < bits.length; j++) {
          var r = RANGE.exec(bits[j].trim());
          if (!r) return null;
          var from = +r[1] * 60 + +r[2], to = +r[3] * 60 + +r[4];
          if (from > 1440 || to > 1440 || +r[2] > 59 || +r[4] > 59) return null;
          ranges.push([from, to]);
        }
      }
      rules.push({ days: days, ranges: ranges });
    }
    return rules.length ? rules : null;
  }

  // Later rules replace earlier ones for the days they name.
  function rangesFor(rules, day) {
    var found = [];
    rules.forEach(function (rule) {
      if (!rule.days || rule.days[day]) found = rule.ranges;
    });
    return found;
  }

  function isOpen(value, day, minutes) {
    var rules = parse(value);
    if (!rules) return null;
    var today = rangesFor(rules, day);
    for (var i = 0; i < today.length; i++) {
      var from = today[i][0], to = today[i][1];
      if (to > from ? (minutes >= from && minutes < to) : minutes >= from) return true;
    }
    // A range that runs past midnight started yesterday.
    var yesterday = rangesFor(rules, (day + 6) % 7);
    for (var k = 0; k < yesterday.length; k++) {
      if (yesterday[k][1] <= yesterday[k][0] && minutes < yesterday[k][1]) return true;
    }
    return false;
  }

  root.RentMapHours = { parse: parse, isOpen: isOpen };
})(typeof window !== "undefined" ? window : globalThis);
