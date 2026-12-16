module.exports = {
  content: ["index.html", "assets/maugallery.js", "assets/scripts.js"],
  css: ["assets/bootstrap/bootstrap.min.css"],
  safelist: {
    standard: ["show", "fade", "active", "collapsing"],
    greedy: [/^carousel/, /^modal/, /^col-/, /^nav/],
  },
};
