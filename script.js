document.addEventListener("DOMContentLoaded", () => {
  // Form elements
  const bookmarkForm = document.querySelector("#bookmarkForm");
  const titleInput = document.querySelector("#title");
  const urlInput = document.querySelector("#url");

  // Search and List elements
  const searchInput = document.querySelector("#search");
  const bookmarkList = document.querySelector("#bookmarkList");
  const emptyState = document.querySelector("#emptyState");

  // Edit Modal elements
  const editModal = document.querySelector("#editModal");
  const editForm = document.querySelector("#editForm");
  const editIdInput = document.querySelector("#editId");
  const editTitleInput = document.querySelector("#editTitle");
  const editUrlInput = document.querySelector("#editUrl");
  const cancelEditBtn = document.querySelector("#cancelEdit");

  // Global state
  let bookmarks = JSON.parse(localStorage.getItem("bookmarks")) || [];

  // --- Helper Functions ---

  /**
   * Saves the current bookmarks array to localStorage.
   */
  function saveBookmarks() {
    localStorage.setItem("bookmarks", JSON.stringify(bookmarks));
  }

  /**
   * Creates a DOM element for a single bookmark.
   * @param {object} bookmark - The bookmark object {id, name, url}.
   * @returns {HTMLLIElement} The LI element for the bookmark card.
   */
  function createBookmarkElement(bookmark) {
    const li = document.createElement("li");
    li.className =
      "bg-white rounded-lg shadow-md flex flex-col overflow-hidden";

    // Get domain for favicon
    let domain;
    try {
      domain = new URL(bookmark.url).hostname;
    } catch (error) {
      domain = ""; // Handle invalid URLs
    }

    li.innerHTML = `
      <a
        href="${bookmark.url}"
        target="_blank"
        rel="noopener noreferrer"
        class="block p-4 hover:bg-gray-50 flex-grow"
      >
        <div class="flex items-center gap-4">
          <div class="flex-shrink-0 w-10 h-10 flex items-center justify-center bg-gray-100 rounded-full">
            <img
              src="https://www.google.com/s2/favicons?domain=${domain}&sz=64"
              alt="Favicon"
              class="w-6 h-6 object-contain"
              onerror="this.parentElement.innerHTML = '<i class=\'ri-global-line text-2xl text-gray-500\'></i>'"
            />
          </div>
          <div class="flex-grow min-w-0">
            <p class="text-lg font-semibold text-gray-800 truncate">
              ${bookmark.name}
            </p>
            <p class="text-sm text-gray-500 truncate">${bookmark.url}</p>
          </div>
        </div>
      </a>
      <div class="flex justify-end gap-2 p-3 bg-gray-50 border-t border-gray-100">
        <button
          class="edit-btn text-gray-500 hover:text-blue-600 p-2 rounded-full"
          data-id="${bookmark.id}"
          title="Edit"
        >
          <i class="ri-pencil-line text-lg"></i>
        </button>
        <button
          class="delete-btn text-gray-500 hover:text-red-600 p-2 rounded-full"
          data-id="${bookmark.id}"
          title="Delete"
        >
          <i class="ri-delete-bin-line text-lg"></i>
        </button>
      </div>
    `;
    return li;
  }

  /**
   * Renders the bookmarks list based on the current state and search query.
   */
  function renderBookmarks() {
    const filter = searchInput.value.toLowerCase();
    bookmarkList.innerHTML = ""; // Clear the list

    const filteredBookmarks = bookmarks.filter((bm) =>
      bm.name.toLowerCase().includes(filter)
    );

    if (filteredBookmarks.length === 0) {
      // Show empty state
      emptyState.classList.remove("hidden");
      bookmarkList.classList.add("hidden");
    } else {
      // Show list
      emptyState.classList.add("hidden");
      bookmarkList.classList.remove("hidden");
      filteredBookmarks.forEach((bookmark) => {
        const bookmarkElement = createBookmarkElement(bookmark);
        bookmarkList.appendChild(bookmarkElement);
      });
    }
  }

  // --- Core CRUD Functions ---

  /**
   * Handles the submission of the "Add Bookmark" form.
   */
  function addBookmark(e) {
    e.preventDefault();

    let title = titleInput.value.trim();
    let url = urlInput.value.trim();

    if (!title || !url) {
      alert("Please fill both fields.");
      return;
    }

    // Auto-prepend https:// if missing
    if (!url.startsWith("http://") && !url.startsWith("https://")) {
      url = `https://${url}`;
    }

    const newBookmark = {
      id: Date.now(),
      name: title,
      url: url,
    };

    bookmarks.push(newBookmark);
    saveBookmarks();
    renderBookmarks();

    // Clear form
    bookmarkForm.reset();
  }

  /**
   * Deletes a bookmark by its ID.
   * @param {number} id - The ID of the bookmark to delete.
   */
  function deleteBookmark(id) {
    if (confirm("Are you sure you want to delete this bookmark?")) {
      bookmarks = bookmarks.filter((bm) => bm.id !== id);
      saveBookmarks();
      renderBookmarks();
    }
  }

  /**
   * Opens the edit modal and populates it with bookmark data.
   * @param {number} id - The ID of the bookmark to edit.
   */
  function openEditModal(id) {
    const bookmarkToEdit = bookmarks.find((bm) => bm.id === id);
    if (!bookmarkToEdit) return;

    editIdInput.value = bookmarkToEdit.id;
    editTitleInput.value = bookmarkToEdit.name;
    editUrlInput.value = bookmarkToEdit.url;

    editModal.classList.remove("hidden");
  }

  /**
   * Closes the edit modal.
   */
  function closeEditModal() {
    editModal.classList.add("hidden");
  }

  /**
   * Handles the submission of the "Edit Bookmark" form.
   */
  function saveEditedBookmark(e) {
    e.preventDefault();

    const id = Number(editIdInput.value);
    const newTitle = editTitleInput.value.trim();
    let newUrl = editUrlInput.value.trim();

    if (!newTitle || !newUrl) {
      alert("Please fill all fields.");
      return;
    }

    // Auto-prepend https:// if missing
    if (!newUrl.startsWith("http://") && !newUrl.startsWith("https://")) {
      newUrl = `https://${newUrl}`;
    }

    // Find and update the bookmark
    const bookmarkIndex = bookmarks.findIndex((bm) => bm.id === id);
    if (bookmarkIndex > -1) {
      bookmarks[bookmarkIndex] = { id: id, name: newTitle, url: newUrl };
      saveBookmarks();
      renderBookmarks();
      closeEditModal();
    }
  }

  /**
   * Handles clicks on the bookmark list for edit/delete buttons (Event Delegation).
   */
  function handleListClick(e) {
    const editBtn = e.target.closest(".edit-btn");
    const deleteBtn = e.target.closest(".delete-btn");

    if (editBtn) {
      const id = Number(editBtn.dataset.id);
      openEditModal(id);
      return;
    }

    if (deleteBtn) {
      const id = Number(deleteBtn.dataset.id);
      deleteBookmark(id);
      return;
    }
  }

  // --- Event Listeners ---

  // Add bookmark
  bookmarkForm.addEventListener("submit", addBookmark);

  // Search bookmarks
  searchInput.addEventListener("input", renderBookmarks);

  // Handle Edit and Delete clicks
  bookmarkList.addEventListener("click", handleListClick);

  // Edit Modal controls
  editForm.addEventListener("submit", saveEditedBookmark);
  cancelEditBtn.addEventListener("click", closeEditModal);

  // Close modal by clicking overlay
  editModal.addEventListener("click", (e) => {
    if (e.target === editModal) {
      closeEditModal();
    }
  });

  // --- Initial Render ---
  renderBookmarks();
});