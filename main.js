$(document).ready( function() {
  $(".currency-dropdown a").click( function(event) {
    event.preventDefault();
    var value = $(this).attr("value");
    $(".curreny-button").text(value);
  });

  $("input[name=relay-type]").click( function(event) {
    var nodeType = $(this).val()
    var isExitNode = (nodeType == "exit");

    $(".exit-relay-only").each(function(i, v) {
      if (isExitNode) {
          $(v).removeClass("hide");
      } else {
          $(v).addClass("hide");
      }
    });
  });

  $("input[name=trafficaccttype]").click( function(event) {
    var value = $(this).val();
    if (value == "metered") {
      $("#trafficacct").removeClass("hide");
    } else {
      $("#trafficacct").addClass("hide");
    }
  });

  $("input[name=offlinemasterkey]").click( function(event) {
    var value = $(this).val();
    if (value == "y") {
      $(".offlinemasterkey-y").removeClass("hide");
    } else {
      $(".offlinemasterkey-y").addClass("hide");
    }
  });

  $(".turn-it-on").click( function(event) {
    var element = $(this);
    var turnOnKey = "." + element.attr("name") + "-" + element.attr("value");

    var turnOnElements = $(turnOnKey);
    var turnOnElementsLength = turnOnElements.length;

    for (var i = 0; i < turnOnElementsLength; i++) {
      $(turnOnElements[i]).removeClass("hide");
    }
  });

  $("#generate-button").click(function(event) {
    var result = new Array();
    result.push("ContactInfo");
    event.preventDefault();

    var inputs = $("input");
    var inputsLength = inputs.length;
    for (var i = 0; i < inputsLength; i++) {
      var element = $(inputs[i]);
      if (element.hasClass("dont-generate")) {
        continue;
      }
      var name = element.attr("id");
      var type = element.attr("type");

      if (type == "checkbox") {
        if (element.prop("checked")) {
          result.push(name + ":y");
        } else {
          //value = "n";
        }
      }  else if (type == "radio") {
        name = element.attr("name");
        var value = element.val();
        if (element.is(":checked")) {
          result.push(name + ":" + value);
        }
      } else {
        var value = element.val();
        if (name == "email" || name == "xmpp" || name == "abuse") {
          value = value.replace("@", "[]");
        }

        value = value.trim().replace(/\s+/g, "_");

        if (name == "cost") {
          if (value != "") {
            value = value + $(".curreny-button").text();
          }
        }

        if (value != "") {
          result.push(name + ":" + value);
        }
      }
    }

    var selects = $("select");
    var selectsLength = selects.length;
    for (var i = 0; i < selectsLength; i++) {
      var element = $(selects[i]);
      if (element.hasClass("dnslocation-select")) {
        continue;
      }
      var name = element.attr("id");
      var value = element.val();
      if (value != "dontknow" && value != "") {
        result.push(name + ":" + value);
      }
    }

    var dnslocations = new Array();
    $(".dnslocation-select").each(function(i, element) {
      var value = $(element).val();
      if (value != "" && value != "dontknow") {
        dnslocations.push(value);
      }
    });
    if (dnslocations.length > 0) {
      result.push("dnslocation:" + dnslocations.join(","));
    }

    var trafficacct = $("input[name='trafficaccttype']:checked").val();
    if (trafficacct == "metered") {
      var meteredValue = $("#trafficacct").val();
      if (meteredValue != "") {
        result.push("trafficacct:" + meteredValue);
      }
    } else if (trafficacct == "unmetered") {
      result.push("trafficacct:unmetered");
    }

    $("#result").val(result.join(" "));
  })

  $(".exit-relay-only").each(function(i, v) {
    $(v).addClass("hide");
  });

  $($("input[name=relay-type]")[1]).click();

  var themeToggle = $("#theme-toggle");

  function updateThemeButton() {
    var isDark = document.documentElement.getAttribute("data-theme") == "dark";
    themeToggle.text(isDark ? "Light mode" : "Dark mode").attr("aria-pressed", isDark);
  }

  themeToggle.click(function() {
    var theme = document.documentElement.getAttribute("data-theme") == "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", theme);
    try { localStorage.setItem("theme", theme); } catch (e) {}
    updateThemeButton();
  });

  updateThemeButton();

  window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", function(event) {
    var stored;
    try { stored = localStorage.getItem("theme"); } catch (e) {}
    if (!stored) {
      document.documentElement.setAttribute("data-theme", event.matches ? "dark" : "light");
      updateThemeButton();
    }
  });
});
