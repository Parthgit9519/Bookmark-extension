let form = document.querySelector("#bookmarkForm");
let websiteInput = document.querySelector("#title");
let urlInput = document.querySelector("#url");

let list = document.querySelector("#bookmarkList");

// Load old bookmarks on page load
let bookmarks = JSON.parse(localStorage.getItem("bookmarks")) || [];
bookmarks.forEach(showBookmark);

form.addEventListener("submit", (e) => {
  e.preventDefault();

  if (websiteInput.value.trim() === "" || urlInput.value.trim() === "") {
    alert("Please fill both fields");
    return;
  }

  let bookmark = {
    name: websiteInput.value,
    url: urlInput.value,
  };

  // Save to array + localStorage
  bookmarks.push(bookmark);
  localStorage.setItem("bookmarks", JSON.stringify(bookmarks));

  // Show on screen
  showBookmark(bookmark);

  // Clear inputs
  websiteInput.value = "";
  urlInput.value = "";
});

function showBookmark(bm) {
  let li = document.createElement("li");

  let siteName = document.createElement("span");
  siteName.textContent = bm.name + " - ";

  let siteLink = document.createElement("a");
  siteLink.href = bm.url;
  siteLink.textContent = bm.name;
  siteLink.target = "_blank";
  siteLink.style.textDecoration = "none"; // underline hatao agar chaho
  siteLink.style.color = "blue"; // clickable link ka color

  //   del buttton=>
  let delBtn = document.createElement("i");
  delBtn.className = "ri-delete-bin-7-line";
  delBtn.style.cursor = "pointer";
  delBtn.style.marginLeft = "10px";
  delBtn.style.color = "red";

  delBtn.addEventListener("click", function () {
    bookmarks = bookmarks.filter(
      (b) => !(b.name === bm.name && b.url === bm.url)
    );
    localStorage.setItem("bookmarks", JSON.stringify(bookmarks));
    li.remove();
  });

  li.appendChild(delBtn);
//   li.appendChild(siteName);
  li.appendChild(siteLink);
  list.appendChild(li);
}

let searchInput = document.querySelector("#search");

// Render all bookmarks based on a given filter
function renderBookmarks(filter = "") {
  list.innerHTML = ""; // Clear old list

  bookmarks
    .filter((bm) => bm.name.toLowerCase().includes(filter.toLowerCase()))
    .forEach(showBookmark);
}

// Search input event
searchInput.addEventListener("input", () => {
  let query = searchInput.value;
  renderBookmarks(query);
});
