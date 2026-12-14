// ===================== Inputs =====================
var fullNameInput = document.getElementById("fullName");
var phoneNumberInput = document.getElementById("phoneNumber");
var emailAddressInput = document.getElementById("emailAddress");
var addressInput = document.getElementById("address");
var groupInput = document.getElementById("group");
var notesInput = document.getElementById("notes");
var isFavoriteInput = document.getElementById("isFavorite");
var isEmergencyInput = document.getElementById("isEmergency");
var photoInput = document.getElementById("photoInput");
var photoPreview = document.querySelector(".contact-photo-preview");

var searchInput = document.getElementById("searchInput");

var saveBtn = document.getElementById("saveContactBtn");
var updateBtn = document.getElementById("updateContactBtn");
var modalTitle = document.getElementById("addContactModalLabel");
var addContactModalElement = document.getElementById("addContactModal");

var contactList = [];
var currentPhoto = ""; 
var updatedIndex = 0;

var avatarColors = [
  "bg-primary",
  "bg-danger",
  "bg-success",
  "bg-warning",
  "bg-info",
  "bg-secondary",
  "bg-dark",
];

// check data inside localStorage if we have data
// get data ---> put it inside array
if (localStorage.getItem("contactList") !== null) {
  contactList = JSON.parse(localStorage.getItem("contactList"));
}

displayAll();

var allRegex = {
  regexName: /^[A-Za-z\u0600-\u06FF][A-Za-z\u0600-\u06FF\s]{2,49}$/,
  regexPhone: /^(\+20|0020|0)?1[0125][0-9]{8}$/,
  regexEmail: /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/,
  regexAddress: /^.{3,100}$/,
};

// ===================== Photo =====================
photoInput.addEventListener("change", function () {
  if (photoInput.files.length > 0) {
    var reader = new FileReader();

    reader.onload = function (e) {
      currentPhoto = e.target.result;
      photoPreview.innerHTML = `<img src="${currentPhoto}" alt="Contact photo" />`;
    };

    reader.readAsDataURL(photoInput.files[0]);
  }
});

// ===================== Add =====================
function addContact() {
  if (!isFormValid()) {
    Swal.fire({
      icon: "error",
      title: "Oops...",
      text: "Please enter valid data before saving!",
    });
    return;
  }

  if (isPhoneExist(phoneNumberInput.value, -1)) {
    Swal.fire({
      icon: "error",
      title: "Duplicate Phone",
      text: "A contact with this phone number already exists!",
    });
    return;
  }

  var contact = {
    name: fullNameInput.value.trim(),
    phone: phoneNumberInput.value.trim(),
    email: emailAddressInput.value.trim(),
    address: addressInput.value.trim(),
    group: groupInput.value,
    notes: notesInput.value.trim(),
    isFavorite: isFavoriteInput.checked,
    isEmergency: isEmergencyInput.checked,
    photo: currentPhoto,
    color: avatarColors[Math.floor(Math.random() * avatarColors.length)],
  };

  // add contact inside array
  contactList.push(contact);

  // save data to localStorage
  saveToLocalStorage();

  // loop over all contacts inside array and display data in html
  displayAll();

  closeModal();

  Swal.fire({
    title: "Added!",
    text: "Contact has been added successfully.",
    icon: "success",
    timer: 1500,
    timerProgressBar: true,
    showConfirmButton: false,
  });
}

// ===================== Display =====================
function displayAll() {
  displayData(contactList);
  displaySidebar();
  updateCounters();
}

function displayData(contacts) {
  if (contacts.length === 0) {
    document.getElementById("rowData").innerHTML = `
      <div class="col-12 text-center py-5">
        <div class="mb-3">
          <i class="fa-regular fa-address-book text-muted" style="font-size: 3rem;"></i>
        </div>
        <h5 class="text-muted">No contacts found</h5>
        <p class="text-secondary">Click "Add Contact" to get started</p>
      </div>
    `;

    return; // Early Return Pattern
  }

  var cartona = "";

  for (var i = 0; i < contacts.length; i++) {
    // real index inside contactList (important when we display filtered data)
    var index = contactList.indexOf(contacts[i]);
    var c = contacts[i];
    var group = c.group === "" ? "other" : c.group;

    cartona += `
      <div class="col-md-6">
        <div class="contact-card">
          <div class="contact-header">
            <div class="contact-avatar ${c.color} ${c.isFavorite ? "favorite" : ""} ${c.isEmergency ? "emergency" : ""}">
              ${getAvatarContent(c)}
            </div>
            <div class="contact-info">
              <h4>${escapeHtml(c.name)}</h4>
            </div>
          </div>

          <div class="contact-details">
            <div class="contact-detail phone">
              <i class="fas fa-phone"></i>
              <span>${escapeHtml(c.phone)}</span>
            </div>
            ${
              c.email !== ""
                ? `<div class="contact-detail email">
                    <i class="fas fa-envelope"></i>
                    <span>${escapeHtml(c.email)}</span>
                  </div>`
                : ""
            }
            ${
              c.address !== ""
                ? `<div class="contact-detail address">
                    <i class="fas fa-map-marker-alt"></i>
                    <span>${escapeHtml(c.address)}</span>
                  </div>`
                : ""
            }
          </div>

          <div class="contact-tags">
            <span class="tag ${group}">${capitalize(group)}</span>
            ${
              c.isEmergency
                ? `<span class="tag emergency"><i class="fas fa-heartbeat"></i> Emergency</span>`
                : ""
            }
          </div>

          <div class="contact-actions">
            <button onclick="callContact(${index})" class="contact-action call" title="Call">
              <i class="fas fa-phone"></i>
            </button>
            <button onclick="emailContact(${index})" class="contact-action email" title="Email">
              <i class="fas fa-envelope"></i>
            </button>
            <button onclick="toggleFavorite(${index})" class="contact-action favorite ${c.isFavorite ? "active" : ""}" title="Favorite">
              <i class="${c.isFavorite ? "fas" : "far"} fa-star"></i>
            </button>
            <button onclick="toggleEmergency(${index})" class="contact-action emergency ${c.isEmergency ? "active" : ""}" title="Emergency">
              <i class="${c.isEmergency ? "fas" : "far"} fa-heart"></i>
            </button>
            <button onclick="setDataToInputs(${index})" class="contact-action" title="Edit">
              <i class="fas fa-edit"></i>
            </button>
            <button onclick="deleteContact(${index})" class="contact-action delete" title="Delete">
              <i class="fas fa-trash"></i>
            </button>
          </div>
        </div>
      </div>
    `;
  }

  document.getElementById("rowData").innerHTML = cartona;
}

function displaySidebar() {
  var favorites = "";
  var emergencies = "";

  for (var i = 0; i < contactList.length; i++) {
    var c = contactList[i];

    var card = function (btnClass) {
      return `
        <div class="sidebar-contact-card">
          <div class="sidebar-contact-avatar ${c.color}">
            ${getAvatarContent(c)}
          </div>
          <div class="sidebar-contact-info">
            <h5>${escapeHtml(c.name)}</h5>
            <p>${escapeHtml(c.phone)}</p>
          </div>
          <button onclick="callContact(${i})" class="sidebar-call-btn ${btnClass}">
            <i class="fas fa-phone"></i>
          </button>
        </div>
      `;
    };

    if (c.isFavorite) {
      favorites += card("favorites-call");
    }

    if (c.isEmergency) {
      emergencies += card("emergency-call");
    }
  }

  document.getElementById("favoritesList").innerHTML =
    favorites === "" ? `<p class="empty-state">No favorites yet</p>` : favorites;

  document.getElementById("emergencyList").innerHTML =
    emergencies === ""
      ? `<p class="empty-state">No emergency contacts</p>`
      : emergencies;
}

function updateCounters() {
  var favoritesCount = 0;
  var emergencyCount = 0;

  for (var i = 0; i < contactList.length; i++) {
    if (contactList[i].isFavorite) favoritesCount++;
    if (contactList[i].isEmergency) emergencyCount++;
  }

  document.getElementById("totalContacts").innerHTML = contactList.length;
  document.getElementById("contactsCount").innerHTML = contactList.length;
  document.getElementById("favoritesCount").innerHTML = favoritesCount;
  document.getElementById("emergencyCount").innerHTML = emergencyCount;
}

// ===================== Delete =====================
function deleteContact(index) {
  Swal.fire({
    title: "Delete Contact?",
    text: "Are you sure you want to delete this contact? This action cannot be undone.",
    icon: "warning",

    showCancelButton: true,
    confirmButtonColor: "#C62222",
    cancelButtonColor: "#6B7280",
    confirmButtonText: "Yes, delete it!",
  }).then((result) => {
    if (result.isConfirmed) {
      contactList.splice(index, 1);

      // save data to localStorage after delete
      saveToLocalStorage();

      // display data after delete (keep search value if exists)
      search();
      displaySidebar();
      updateCounters();

      Swal.fire({
        title: "Deleted!",
        text: "Contact has been deleted.",
        icon: "success",
        timer: 1500,
        timerProgressBar: true,
        showConfirmButton: false,
      });
    }
  });
}

// ===================== Search =====================
function search() {
  var searchValue = searchInput.value.toLowerCase();

  var filteredContacts = [];

  for (var i = 0; i < contactList.length; i++) {
    if (
      contactList[i].name.toLowerCase().includes(searchValue) ||
      contactList[i].phone.includes(searchValue) ||
      contactList[i].email.toLowerCase().includes(searchValue)
    ) {
      filteredContacts.push(contactList[i]);
    }
  }

  displayData(filteredContacts);
}

// ===================== Update =====================
function setDataToInputs(index) {
  updatedIndex = index;

  var c = contactList[index];

  fullNameInput.value = c.name;
  phoneNumberInput.value = c.phone;
  emailAddressInput.value = c.email;
  addressInput.value = c.address;
  groupInput.value = c.group;
  notesInput.value = c.notes;
  isFavoriteInput.checked = c.isFavorite;
  isEmergencyInput.checked = c.isEmergency;

  currentPhoto = c.photo;
  if (c.photo !== "") {
    photoPreview.innerHTML = `<img src="${c.photo}" alt="Contact photo" />`;
  }

  modalTitle.innerHTML = "Edit Contact";

  // hide save button and show update button
  saveBtn.classList.add("d-none");
  updateBtn.classList.remove("d-none");

  bootstrap.Modal.getOrCreateInstance(addContactModalElement).show();
}

function updateContact() {
  if (!isFormValid()) {
    Swal.fire({
      icon: "error",
      title: "Oops...",
      text: "Please enter valid data before saving!",
    });
    return;
  }

  if (isPhoneExist(phoneNumberInput.value, updatedIndex)) {
    Swal.fire({
      icon: "error",
      title: "Duplicate Phone",
      text: "A contact with this phone number already exists!",
    });
    return;
  }

  contactList[updatedIndex].name = fullNameInput.value.trim();
  contactList[updatedIndex].phone = phoneNumberInput.value.trim();
  contactList[updatedIndex].email = emailAddressInput.value.trim();
  contactList[updatedIndex].address = addressInput.value.trim();
  contactList[updatedIndex].group = groupInput.value;
  contactList[updatedIndex].notes = notesInput.value.trim();
  contactList[updatedIndex].isFavorite = isFavoriteInput.checked;
  contactList[updatedIndex].isEmergency = isEmergencyInput.checked;
  contactList[updatedIndex].photo = currentPhoto;

  // save data to localStorage after update
  saveToLocalStorage();

  // display data after update
  search();
  displaySidebar();
  updateCounters();

  closeModal();

  Swal.fire({
    title: "Updated!",
    text: "Contact has been updated successfully.",
    icon: "success",
    timer: 1500,
    timerProgressBar: true,
    showConfirmButton: false,
  });
}

// ===================== Actions =====================
function toggleFavorite(index) {
  contactList[index].isFavorite = !contactList[index].isFavorite;
  saveToLocalStorage();
  search();
  displaySidebar();
  updateCounters();
}

function toggleEmergency(index) {
  contactList[index].isEmergency = !contactList[index].isEmergency;
  saveToLocalStorage();
  search();
  displaySidebar();
  updateCounters();
}

function callContact(index) {
  window.location.href = "tel:" + contactList[index].phone;
}

function emailContact(index) {
  if (contactList[index].email === "") {
    Swal.fire({
      icon: "info",
      title: "No Email",
      text: "This contact has no email address.",
    });
    return;
  }

  window.location.href = "mailto:" + contactList[index].email;
}

// ===================== Validation =====================
function isContactInputValid(regex, input) {
  // optional input that is still empty ---> no validation state
  if (input.value.trim() === "" && !input.required && regex !== undefined) {
    input.classList.remove("is-valid", "is-invalid");
    return true;
  }

  if (regex.test(input.value.trim())) {
    input.classList.remove("is-invalid");
    input.classList.add("is-valid");
    return true;
  } else {
    input.classList.add("is-invalid");
    input.classList.remove("is-valid");
    return false;
  }
}

function isFormValid() {

  return (
    isContactInputValid(allRegex.regexName, fullNameInput) &
    isContactInputValid(allRegex.regexPhone, phoneNumberInput) &
    isContactInputValid(allRegex.regexEmail, emailAddressInput) &
    isContactInputValid(allRegex.regexAddress, addressInput)
  );
}

// Validate each field while the user is typing
[
  [fullNameInput, allRegex.regexName],
  [phoneNumberInput, allRegex.regexPhone],
  [emailAddressInput, allRegex.regexEmail],
  [addressInput, allRegex.regexAddress],
].forEach(function (field) {
  var input = field[0];
  var regex = field[1];

  input.addEventListener("input", function () {
    isContactInputValid(regex, input);
  });
});

function isPhoneExist(phone, ignoredIndex) {
  for (var i = 0; i < contactList.length; i++) {
    if (i !== ignoredIndex && contactList[i].phone === phone.trim()) {
      return true;
    }
  }
  return false;
}

// ===================== Helpers =====================
function saveToLocalStorage() {
  localStorage.setItem("contactList", JSON.stringify(contactList));
}

function getAvatarContent(contact) {
  if (contact.photo !== "") {
    return `<img src="${contact.photo}" alt="${escapeHtml(contact.name)}" class="rounded-3" />`;
  }

  var words = contact.name.trim().split(/\s+/);
  var initials = words[0][0];
  if (words.length > 1) {
    initials += words[1][0];
  }
  return escapeHtml(initials.toUpperCase());
}

function capitalize(text) {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function escapeHtml(text) {
  var div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

function closeModal() {
  bootstrap.Modal.getOrCreateInstance(addContactModalElement).hide();
}

function resetForm() {
  fullNameInput.value = "";
  phoneNumberInput.value = "";
  emailAddressInput.value = "";
  addressInput.value = "";
  groupInput.value = "";
  notesInput.value = "";
  isFavoriteInput.checked = false;
  isEmergencyInput.checked = false;
  photoInput.value = "";
  currentPhoto = "";

  photoPreview.innerHTML = `<i class="fas fa-user"></i>`;

  fullNameInput.classList.remove("is-valid", "is-invalid");
  phoneNumberInput.classList.remove("is-valid", "is-invalid");
  emailAddressInput.classList.remove("is-valid", "is-invalid");
  addressInput.classList.remove("is-valid", "is-invalid");

  // back to "Add" mode
  modalTitle.innerHTML = "Add New Contact";
  updateBtn.classList.add("d-none");
  saveBtn.classList.remove("d-none");
}

// every time the modal closes ---> reset the form
addContactModalElement.addEventListener("hidden.bs.modal", resetForm);
