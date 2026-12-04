// My TV/Movie Journal
// Tuesday: search + faves. Wednesday: log a rewatch. Thursday: Tailwind cards + Up next queue + wish list + Watched (with dates).

// ===== Search + my lists =====

const searchBox = document.getElementById("search-box");
const searchButton = document.getElementById("search-btn");
const statusText = document.getElementById("status");
const results = document.getElementById("results");
const favoritesList = document.getElementById("favorites");
const clearButton = document.getElementById("clear-btn");
const queueList = document.getElementById("queue");
const wishList = document.getElementById("wishlist");
const watchedList = document.getElementById("watched");

let favorites = [];
let queue = [];
let wishlist = [];
let watched = [];

// Makes one small button for a search result. Used 3 times per show.
function makeButton(label, onClick) {
  const button = document.createElement("button");
  button.className = "text-xs border rounded-full px-2 py-1 hover:bg-amber-100";
  button.textContent = label;
  button.addEventListener("click", onClick);
  return button;
}

async function searchShows() {
  const url = `https://api.tvmaze.com/search/shows?q=${searchBox.value}`;

  try {
    results.textContent = "";
    statusText.textContent = "Searching...";

    const response = await fetch(url);
    if (!response.ok) {
      statusText.textContent = `Something went wrong (status ${response.status}).`;
      return;
    }

    const data = await response.json();

    if (data.length === 0) {
      statusText.textContent = `No shows match "${searchBox.value}".`;
      return;
    }

    statusText.textContent = `Found ${data.length} shows for "${searchBox.value}"`;

    data.forEach(function (item) {
      const show = item.show;

      const row = document.createElement("li");
      row.className = "flex items-center justify-between gap-2 py-2";

      const name = document.createElement("span");
      name.textContent = show.name;

      // Step 3: three buttons per show: fave, up next, wish list
      const buttons = document.createElement("div");
      buttons.className = "flex gap-1 shrink-0";
      buttons.appendChild(makeButton("★ Fave", function () {
        addFavorite(show.name);
      }));
      buttons.appendChild(makeButton("⏭ Up next", function () {
        queue.push(show.name);
        localStorage.setItem("queue", JSON.stringify(queue));
        drawQueue();
      }));
      buttons.appendChild(makeButton("🎁 Wish", function () {
        wishlist.push(show.name);
        localStorage.setItem("wishlist", JSON.stringify(wishlist));
        drawList(wishlist, wishList);
      }));

      row.appendChild(name);
      row.appendChild(buttons);
      results.appendChild(row);
    });
  } catch (error) {
    statusText.textContent = "Can't reach the server. Check your internet.";
  }
}

searchButton.addEventListener("click", searchShows);

function addFavorite(name) {
  favorites.push(name);
  drawList(favorites, favoritesList);
  localStorage.setItem("favorites", JSON.stringify(favorites));
}

// Step 3: ONE function draws ANY list of names into ANY box
function drawList(names, box) {
  box.textContent = "";
  names.forEach(function (name) {
    const row = document.createElement("li");
    row.textContent = name;
    box.appendChild(row);
  });
}

// Step 5: Up next is a queue. ✓ Watched takes a show off it (filter, Week 6)
// and puts it on Watched, with today's date.
function drawQueue() {
  queueList.textContent = "";
  queue.forEach(function (name) {
    const row = document.createElement("li");
    row.className = "flex justify-between gap-2";
    row.textContent = name;

    const watchedButton = document.createElement("button");
    watchedButton.className = "text-xs underline text-slate-500";
    watchedButton.textContent = "✓ Watched";
    watchedButton.addEventListener("click", function () {
      queue = queue.filter(function (item) {
        return item !== name;
      });
      watched.unshift({ name: name, date: new Date().toLocaleDateString() });
      localStorage.setItem("queue", JSON.stringify(queue));
      localStorage.setItem("watched", JSON.stringify(watched));
      drawQueue();
      drawWatched();
    });

    row.appendChild(watchedButton);
    queueList.appendChild(row);
  });
}

// Step 6: Watched shows each show with the date I finished it
function drawWatched() {
  watchedList.textContent = "";
  watched.forEach(function (show) {
    const row = document.createElement("li");
    row.textContent = `${show.name} (${show.date})`;
    watchedList.appendChild(row);
  });
}

// Step 4: load all four lists when the page opens
const savedFavorites = localStorage.getItem("favorites");
if (savedFavorites) {
  favorites = JSON.parse(savedFavorites);
}
const savedQueue = localStorage.getItem("queue");
if (savedQueue) {
  queue = JSON.parse(savedQueue);
}
const savedWishlist = localStorage.getItem("wishlist");
if (savedWishlist) {
  wishlist = JSON.parse(savedWishlist);
}
const savedWatched = localStorage.getItem("watched");
if (savedWatched) {
  watched = JSON.parse(savedWatched);
}
drawList(favorites, favoritesList);
drawQueue();
drawList(wishlist, wishList);
drawWatched();

clearButton.addEventListener("click", function () {
  favorites = [];
  localStorage.removeItem("favorites");
  drawList(favorites, favoritesList);
});


// ===== Log a rewatch =====

const showSelect = document.getElementById("show");
const seasonBox = document.getElementById("season");
const episodeBox = document.getElementById("episode");
const findButton = document.getElementById("find-btn");
const episodeStatus = document.getElementById("episode-status");
const starsSelect = document.getElementById("stars");
const crySelect = document.getElementById("cry");
const shockSelect = document.getElementById("shock");
const laughSelect = document.getElementById("laugh");
const reviewBox = document.getElementById("review");
const dateBox = document.getElementById("watched-on");
const saveButton = document.getElementById("save-btn");
const rewatchesList = document.getElementById("rewatches");

let rewatches = [];
let foundEpisode = null;

async function findEpisode() {
  const url = `https://api.tvmaze.com/shows/${showSelect.value}/episodebynumber?season=${seasonBox.value}&number=${episodeBox.value}`;
  foundEpisode = null;

  try {
    episodeStatus.textContent = "Looking for that episode...";

    const response = await fetch(url);
    if (!response.ok) {
      episodeStatus.textContent = "No such episode. Try another season or episode number.";
      return;
    }

    const episode = await response.json();
    foundEpisode = episode;
    episodeStatus.textContent = `Found: ${episode._links.show.name} S${episode.season}E${episode.number} "${episode.name}" (aired ${episode.airdate})`;
  } catch (error) {
    episodeStatus.textContent = "Can't reach the server. Check your internet.";
  }
}

findButton.addEventListener("click", findEpisode);

function saveRewatch() {
  if (foundEpisode === null) {
    episodeStatus.textContent = "Find an episode first.";
    return;
  }

  // The date I watched it. Empty box = today.
  // T00:00 means midnight here, so the date doesn't slip back a day.
  let date = new Date().toLocaleDateString();
  if (dateBox.value !== "") {
    date = new Date(`${dateBox.value}T00:00`).toLocaleDateString();
  }

  const rewatch = {
    show: foundEpisode._links.show.name,
    episode: `S${foundEpisode.season}E${foundEpisode.number} "${foundEpisode.name}"`,
    picture: foundEpisode.image ? foundEpisode.image.medium : "",
    stars: Number(starsSelect.value),
    cry: Number(crySelect.value),
    shock: Number(shockSelect.value),
    laugh: Number(laughSelect.value),
    review: reviewBox.value,
    date: date
  };

  rewatches.unshift(rewatch);
  localStorage.setItem("rewatches", JSON.stringify(rewatches));
  showRewatches();

  // I logged it, so I watched it: add it to ✓ Watched too
  watched.unshift({ name: rewatch.show, date: rewatch.date });
  localStorage.setItem("watched", JSON.stringify(watched));
  drawWatched();

  reviewBox.value = "";
  dateBox.value = "";
  episodeStatus.textContent = "Saved!";
}

saveButton.addEventListener("click", saveRewatch);

// Step 1: each rewatch is a Tailwind card
function makeRewatchCard(rewatch) {
  const card = document.createElement("div");
  card.className = "bg-white rounded-xl shadow p-4";

  // Step 2: a visible state. 5 stars = gold ring + badge
  if (rewatch.stars === 5) {
    card.classList.add("ring-2", "ring-amber-400");
    const badge = document.createElement("span");
    badge.textContent = "All-time fave";
    badge.className = "inline-block bg-amber-400 text-xs font-bold px-2 py-1 rounded-full mb-2";
    card.appendChild(badge);
  }

  if (rewatch.picture) {
    const picture = document.createElement("img");
    picture.src = rewatch.picture;
    picture.alt = rewatch.episode;
    picture.className = "w-full h-40 object-cover rounded-lg mb-3";
    card.appendChild(picture);
  }

  const title = document.createElement("h3");
  title.className = "font-semibold";
  title.textContent = `${rewatch.show}: ${rewatch.episode}`;

  const stars = document.createElement("p");
  stars.className = "text-amber-500 text-lg";
  stars.textContent = "★".repeat(rewatch.stars);

  const levels = document.createElement("p");
  levels.textContent = `${"😢".repeat(rewatch.cry)}${"😱".repeat(rewatch.shock)}${"😂".repeat(rewatch.laugh)}`;

  const review = document.createElement("p");
  review.className = "text-sm text-slate-500 mt-2";
  review.textContent = `${rewatch.date}: ${rewatch.review}`;

  card.appendChild(title);
  card.appendChild(stars);
  card.appendChild(levels);
  card.appendChild(review);
  return card;
}

function showRewatches() {
  rewatchesList.textContent = "";
  rewatches.forEach(function (rewatch) {
    rewatchesList.appendChild(makeRewatchCard(rewatch));
  });
}

const savedRewatches = localStorage.getItem("rewatches");
if (savedRewatches) {
  rewatches = JSON.parse(savedRewatches);
}
showRewatches();
