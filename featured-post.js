// Loads your newest Blogger post into the Featured section.
// - Post has an image: shows it.
// - No image: shows a designed text plate (colour + big letter + label).
// - If the feed can't load, the static post already in the HTML stays as it is.
(function () {
  // ====== CHANGE THESE ======
  var BLOG_URL = "https://blog.praeviastudio.com";
  var EXCERPT_LENGTH = 180;
  // ==========================

  var media = document.getElementById("featuredMedia");
  if (!media) return;

  var els = {
    date: document.getElementById("featuredDate"),
    tag: document.getElementById("featuredTag"),
    title: document.getElementById("featuredTitle"),
    excerpt: document.getElementById("featuredExcerpt"),
    cta: document.getElementById("featuredCta"),
  };

  // Colours for the text plates (same family as your Works cards)
  var PLATES = [
    { bg: "#1e3af0", ink: "#f4f1e8" },
    { bg: "#14151a", ink: "#f4f1e8" },
    { bg: "#f2c230", ink: "#14151a" },
    { bg: "#6b695f", ink: "#f4f1e8" },
  ];

  var base = BLOG_URL.replace(/\/$/, "");
  var feedUrl = base + "/feeds/posts/default?max-results=1";

  function formatDate(iso) {
    return new Date(iso).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  }

  function getLink(entry) {
    var links = entry.link || [];
    for (var i = 0; i < links.length; i++) {
      if (links[i].rel === "alternate") return links[i].href;
    }
    return base;
  }

  // Find a usable image: Blogger thumbnail first, then the first big image in the post
  function pickImage(entry, doc) {
    var thumb = entry["media$thumbnail"];
    if (thumb && thumb.url) {
      return thumb.url.replace(/\/s\d{2,4}(-c)?\//, "/s800/");
    }
    var imgs = doc.querySelectorAll("img");
    for (var i = 0; i < imgs.length; i++) {
      var src = imgs[i].getAttribute("src");
      var w = parseInt(imgs[i].getAttribute("width") || "0", 10);
      if (src && (w === 0 || w >= 100)) {
        return src.replace(/\/s\d{2,4}(-c)?\//, "/s800/");
      }
    }
    return "";
  }

  function hash(str) {
    var h = 0;
    for (var i = 0; i < str.length; i++) {
      h = (h * 31 + str.charCodeAt(i)) >>> 0;
    }
    return h;
  }

  function showImage(url) {
    media.classList.remove("is-text");
    media.textContent = "";
    media.style.setProperty("--plate-image", "url('" + url + "')");
  }

  function showTextPlate(title, tag) {
    var plate = PLATES[hash(title) % PLATES.length];
    var letterMatch = title.match(/[A-Za-z0-9]/);
    var letter = letterMatch ? letterMatch[0].toUpperCase() : "J";

    media.style.removeProperty("--plate-image");
    media.style.setProperty("--plate", plate.bg);
    media.style.setProperty("--plate-ink", plate.ink);
    media.classList.add("is-text");
    media.textContent = "";

    var label = document.createElement("span");
    label.className = "fm-label";
    label.setAttribute("aria-hidden", "true");
    label.textContent = "Latest" + (tag ? " \u00B7 " + tag : "");

    var big = document.createElement("span");
    big.className = "fm-letter";
    big.setAttribute("aria-hidden", "true");
    big.textContent = letter;

    media.appendChild(label);
    media.appendChild(big);
  }

  function apply(entry) {
    var link = getLink(entry);
    var title = entry.title.$t || "Untitled";
    var html = entry.content ? entry.content.$t : entry.summary ? entry.summary.$t : "";
    var doc = new DOMParser().parseFromString(html, "text/html");
    var text = (doc.body.textContent || "").replace(/\s+/g, " ").trim();
    if (text.length > EXCERPT_LENGTH) text = text.slice(0, EXCERPT_LENGTH).trim() + "...";
    var tag = entry.category && entry.category.length ? entry.category[0].term : "";

    if (els.date) els.date.textContent = formatDate(entry.published.$t);
    if (els.tag) {
      els.tag.textContent = tag;
      els.tag.style.display = tag ? "" : "none";
    }
    if (els.title) {
      els.title.textContent = title;
      els.title.href = link;
    }
    if (els.excerpt) els.excerpt.textContent = text;
    if (els.cta) els.cta.href = link;
    media.href = link;
    media.setAttribute("aria-label", "Read: " + title);

    var imgUrl = pickImage(entry, doc);
    if (imgUrl) {
      // Only use the image if it really loads
      var test = new Image();
      test.onload = function () { showImage(imgUrl); };
      test.onerror = function () { showTextPlate(title, tag); };
      test.src = imgUrl;
    } else {
      showTextPlate(title, tag);
    }
  }

  function done(data) {
    var entries = data && data.feed && data.feed.entry;
    if (entries && entries.length) apply(entries[0]);
  }

  // Backup method in case the normal request is blocked
  function loadWithScriptTag() {
    var cb = "featuredFeedCallback";
    window[cb] = done;
    var s = document.createElement("script");
    s.src = feedUrl + "&alt=json-in-script&callback=" + cb;
    document.body.appendChild(s);
  }

  fetch(feedUrl + "&alt=json")
    .then(function (res) {
      if (!res.ok) throw new Error("Feed error");
      return res.json();
    })
    .then(done)
    .catch(loadWithScriptTag);
})();
