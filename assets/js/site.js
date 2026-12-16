(function () {
  var toggle = document.querySelector("[data-nav-toggle]");
  var panel = document.querySelector("[data-nav-panel]");

  if (toggle && panel) {
    toggle.addEventListener("click", function () {
      var open = panel.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });

    panel.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        panel.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
      });
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") {
        panel.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
      }
    });
  }

  var list = document.querySelector("[data-blog-list]");
  if (!list) return;

  var status = document.querySelector("[data-blog-status]");
  var feed = "https://api.rss2json.com/v1/api.json?rss_url=" + encodeURIComponent("https://roottusk.medium.com/feed");

  fetch(feed)
    .then(function (response) {
      if (!response.ok) throw new Error("feed");
      return response.json();
    })
    .then(function (data) {
      var items = data && Array.isArray(data.items) ? data.items : [];
      if (!items.length) throw new Error("empty");
      if (status) status.hidden = true;
      items.forEach(function (item) {
        list.appendChild(renderPost(item));
      });
    })
    .catch(function () {
      if (!status) return;
      status.hidden = false;
      status.textContent = "The Medium feed did not load. The posts are still on Medium.";
    });

  function renderPost(item) {
    var article = document.createElement("article");
    article.className = "post";

    var when = document.createElement("p");
    when.className = "meta";
    when.textContent = formatDate(item.pubDate);

    var title = document.createElement("h2");
    var link = document.createElement("a");
    link.href = safeUrl(item.link);
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = item.title || "Untitled";
    title.appendChild(link);

    article.append(when, title);
    return article;
  }

  function safeUrl(value) {
    try {
      var url = new URL(value);
      if (url.protocol === "https:" || url.protocol === "http:") return url.href;
    } catch (error) {
      return "https://roottusk.medium.com/";
    }
    return "https://roottusk.medium.com/";
  }

  function formatDate(value) {
    var match = String(value || "").match(/(\d{4})-(\d{2})-(\d{2})/);
    if (!match) return "";
    var months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    var month = months[Number(match[2]) - 1] || match[2];
    return month + " " + Number(match[3]) + ", " + match[1];
  }
})();
