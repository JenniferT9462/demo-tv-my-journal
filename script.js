// My TV/Movie Journal, Tuesday: search TVMaze, click a show to save it.

const searchBox = document.getElementById("search-box");
const searchButton = document.getElementById("search-btn");
const statusText = document.getElementById("status");
const results = document.getElementById("results");
const favoritesList = document.getElementById("favorites");
const clearButton = document.getElementById("clear-btn");

let favorites = [];


// Step 1: search and show the names
async function searchShows() {
  const url = `https://api.tvmaze.com/search/shows?q=${searchBox.value}`;
  const response = await fetch(url);
  const data = await response.json();

  results.textContent = "";
  data.forEach(function (item) {
    const row = document.createElement("li");
    row.className = "list-group-item list-group-item-action";
    row.textContent = item.show.name;
    row.addEventListener("click", function () {
      addFavorite(item.show.name);
    });
    results.appendChild(row);
  });
}
searchButton.addEventListener("click", searchShows);


// Step 2: click a name to add it to favorites, and save it
function addFavorite(name) {
  favorites.push(name);
  localStorage.setItem("favorites", JSON.stringify(favorites));
  showFavorites();
}


// Step 3: show the favorites list
function showFavorites() {
  favoritesList.textContent = "";
  favorites.forEach(function (name) {
    const row = document.createElement("li");
    row.className = "list-group-item";
    row.textContent = name;
    favoritesList.appendChild(row);
  });
}


// Step 4: load saved favorites when the page opens
const saved = localStorage.getItem("favorites");
if (saved) {
  favorites = JSON.parse(saved);
}
showFavorites();
