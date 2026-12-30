document.addEventListener("DOMContentLoaded", function () {
  var form = document.getElementById("contactinfo");
  var output = document.getElementById("result");
  var issuesEl = document.getElementById("issues");
  var copyButton = document.getElementById("copy-button");
  var themeToggle = document.getElementById("theme-toggle");

  function updateConditionalFields() {
    var exit = form.querySelector('input[name="relay-type"][value="exit"]').checked;
    form.querySelectorAll(".exit-relay-only").forEach(function (el) {
      el.hidden = !exit;
    });

    var trafficType = form.querySelector('input[name="trafficaccttype"]:checked').value;
    document.getElementById("trafficacct-group").hidden = trafficType !== "metered";

    var offlineKey = form.querySelector('input[name="offlinemasterkey"]:checked').value;
    document.getElementById("signingkeylifetime-group").hidden = offlineKey !== "y";
  }

  function buildContactInfo() {
    var values = [];
    var elements = form.querySelectorAll("input, select");

    elements.forEach(function (el) {
      if (el.classList.contains("dont-generate") || el.closest("[hidden]")) {
        return;
      }

      var name = el.id;

      if (el.type === "radio") {
        if (el.checked) {
          values.push(el.name + ":" + el.value);
        }
        return;
      }

      if (el.tagName === "SELECT") {
        if (el.classList.contains("dnslocation-select")) {
          return;
        }
        if (el.value !== "" && el.value !== "dontknow") {
          values.push(name + ":" + el.value);
        }
        return;
      }

      var value = el.value;
      if (name === "email" || name === "xmpp" || name === "abuse") {
        value = value.replace("@", "[]");
      }
      value = value.trim().replace(/\s+/g, "_");

      if (name === "cost" && value !== "") {
        value += document.getElementById("currency").value;
      }

      if (value !== "") {
        values.push(name + ":" + value);
      }
    });

    var dnslocations = [];
    form.querySelectorAll(".dnslocation-select").forEach(function (el) {
      if (!el.closest("[hidden]") && el.value !== "" && el.value !== "dontknow") {
        dnslocations.push(el.value);
      }
    });
    if (dnslocations.length > 0) {
      values.push("dnslocation:" + dnslocations.join(","));
    }

    var trafficType = form.querySelector('input[name="trafficaccttype"]:checked').value;
    if (trafficType === "metered") {
      var metered = document.getElementById("trafficacct").value.trim();
      if (metered !== "") {
        values.push("trafficacct:" + metered);
      }
    } else if (trafficType === "unmetered") {
      values.push("trafficacct:unmetered");
    }

    return "ContactInfo" + (values.length ? " " + values.join(" ") : "");
  }

  function validate() {
    var issues = [];
    var email = document.getElementById("email").value.trim();
    if (email !== "" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      issues.push("Email does not look like a valid address.");
    }

    var pgp = document.getElementById("pgp").value.trim();
    if (pgp !== "" && !/^[a-fA-F0-9]{40}$/.test(pgp)) {
      issues.push("PGP fingerprint should be exactly 40 hexadecimal characters.");
    }

    var otr3 = document.getElementById("otr3").value.trim();
    if (otr3 !== "" && !/^[a-fA-F0-9]{40}$/.test(otr3)) {
      issues.push("OTR v3 fingerprint should be exactly 40 hexadecimal characters.");
    }

    var cost = document.getElementById("cost").value.trim();
    if (cost !== "" && !/^\d+\.\d{2}$/.test(cost)) {
      issues.push("Monthly cost should have two decimal places (e.g. 10.70).");
    }

    var url = document.getElementById("url").value.trim();
    var proof = form.querySelector('input[name="proof"]:checked');
    if (url !== "" && (!proof || proof.value === "dontknow")) {
      issues.push("URL is set but no proof method is selected.");
    }

    var trafficType = form.querySelector('input[name="trafficaccttype"]:checked').value;
    if (trafficType === "metered" && document.getElementById("trafficacct").value.trim() === "") {
      issues.push("Metered traffic accounting needs a monthly traffic value in GiB.");
    }

    return issues;
  }

  function updateCounts() {
    document.querySelectorAll("details.panel").forEach(function (panel) {
      var keys = {};
      var filled = {};

      panel.querySelectorAll("input, select").forEach(function (el) {
        if (el.type === "hidden" || el.closest("[hidden]")) {
          return;
        }

        if (el.type === "radio") {
          var radioKey = "radio:" + el.name;
          keys[radioKey] = true;
          if (el.checked && el.value !== "dontknow") {
            filled[radioKey] = true;
          }
          return;
        }

        if (el.classList.contains("dont-generate")) {
          return;
        }

        if (el.classList.contains("dnslocation-select")) {
          keys.dnslocation = true;
          if (el.value !== "" && el.value !== "dontknow") {
            filled.dnslocation = true;
          }
          return;
        }

        if (!el.id) {
          return;
        }

        keys["field:" + el.id] = true;
        var value = el.value.trim();
        if (value !== "" && value !== "dontknow") {
          filled["field:" + el.id] = true;
        }
      });

      var total = Object.keys(keys).length;
      var count = Object.keys(filled).length;
      var countEl = panel.querySelector("[data-count]");
      if (countEl) {
        countEl.textContent = total ? count + "/" + total : "";
      }
    });
  }

  function renderIssues(issues) {
    issuesEl.innerHTML = "";
    issues.forEach(function (issue) {
      var li = document.createElement("li");
      li.textContent = issue;
      issuesEl.appendChild(li);
    });
    issuesEl.hidden = issues.length === 0;
  }

  function update() {
    updateConditionalFields();
    output.value = buildContactInfo();
    renderIssues(validate());
    updateCounts();
  }

  form.addEventListener("input", update);
  form.addEventListener("change", update);
  form.addEventListener("submit", function (event) {
    event.preventDefault();
    update();
  });

  copyButton.addEventListener("click", function () {
    function done() {
      copyButton.textContent = "Copied!";
      setTimeout(function () {
        copyButton.textContent = "Copy";
      }, 1200);
    }

    function legacyCopy() {
      output.select();
      document.execCommand("copy");
      if (window.getSelection) {
        window.getSelection().removeAllRanges();
      }
      done();
    }

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(output.value).then(done).catch(legacyCopy);
    } else {
      legacyCopy();
    }
  });

  function updateThemeButton() {
    var isDark = document.documentElement.getAttribute("data-theme") === "dark";
    themeToggle.textContent = isDark ? "Light mode" : "Dark mode";
    themeToggle.setAttribute("aria-pressed", String(isDark));
  }

  themeToggle.addEventListener("click", function () {
    var theme = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", theme);
    try {
      localStorage.setItem("theme", theme);
    } catch (e) {}
    updateThemeButton();
  });

  window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", function (event) {
    var stored;
    try {
      stored = localStorage.getItem("theme");
    } catch (e) {}
    if (!stored) {
      document.documentElement.setAttribute("data-theme", event.matches ? "dark" : "light");
      updateThemeButton();
    }
  });

  updateThemeButton();
  update();
});
