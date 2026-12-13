var nameInput = document.getElementById("fullName")
var phoneInput = document.getElementById("phoneNumber")
var emailInput = document.getElementById("emailAddress")
var addressInput = document.getElementById("address")
var groupInput = document.getElementById("group")
var notesInput = document.getElementById("notes")
var favoriteInput = document.getElementById("isFavorite")
var emergencyInput = document.getElementById("isEmergency")
var searchInput = document.getElementById("searchInput")

var colors = ["#6366f1", "#3b82f6", "#ef4444", "#10b981", "#f59e0b", "#8b5cf6", "#ec4899", "#14b8a6"]
var groupNames = { family: "Family", friends: "Friends", work: "Work", school: "School", other: "Other" }

var contactsArray = []
var updateIndex = 0
var isEditing = false

var savedData = localStorage.getItem("contactsData")
if (savedData != null) {
  contactsArray = JSON.parse(savedData)
}

displayContacts()

function safeText(text) {
  return String(text).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;")
}

function cleanPhone(phone) {
  phone = phone.replace(/[\s\-().]/g, "")
  if (phone.startsWith("+20")) {
    phone = "0" + phone.slice(3)
  } else if (phone.startsWith("0020")) {
    phone = "0" + phone.slice(4)
  }
  return phone
}

function getInitials(name) {
  var words = name.trim().split(" ")
  var letters = words[0][0]
  if (words.length > 1) {
    letters += words[words.length - 1][0]
  }
  return letters.toUpperCase()
}

function showError(message, input) {
  input.classList.add("is-invalid")
  input.focus()
  Swal.fire({ icon: "error", title: "Oops...", text: message })
}

function clearErrors() {
  var inputs = [nameInput, phoneInput, emailInput, addressInput, notesInput]
  for (var i = 0; i < inputs.length; i++) {
    inputs[i].classList.remove("is-invalid")
  }
}

function validateForm(ignoreIndex) {
  clearErrors()

  var name = nameInput.value.trim()
  var phone = cleanPhone(phoneInput.value.trim())
  var email = emailInput.value.trim()

  if (name == "") {
    showError("Name is required", nameInput)
    return false
  }
  if (/^[A-Za-z؀-ۿ][A-Za-z؀-ۿ\s.'-]{1,49}$/.test(name) == false) {
    showError("Name must be 2 to 50 letters only", nameInput)
    return false
  }
  if (phone == "") {
    showError("Phone number is required", phoneInput)
    return false
  }
  if (/^01[0125][0-9]{8}$/.test(phone) == false) {
    showError("Enter a valid Egyptian mobile number like 01012345678", phoneInput)
    return false
  }
  for (var i = 0; i < contactsArray.length; i++) {
    if (contactsArray[i].phone == phone && i != ignoreIndex) {
      showError("This phone number already exists", phoneInput)
      return false
    }
  }
  if (email != "" && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) == false) {
    showError("Enter a valid email address", emailInput)
    return false
  }
  if (addressInput.value.trim().length > 100) {
    showError("Address must be 100 characters or less", addressInput)
    return false
  }
  if (notesInput.value.trim().length > 200) {
    showError("Notes must be 200 characters or less", notesInput)
    return false
  }
  return true
}

function getFormData(color) {
  return {
    name: nameInput.value.trim(),
    phone: cleanPhone(phoneInput.value.trim()),
    email: emailInput.value.trim(),
    address: addressInput.value.trim(),
    group: groupInput.value == "" ? "other" : groupInput.value,
    notes: notesInput.value.trim(),
    isFavorite: favoriteInput.checked,
    isEmergency: emergencyInput.checked,
    color: color,
  }
}

function saveToStorage() {
  localStorage.setItem("contactsData", JSON.stringify(contactsArray))
}

function addContact() {
  if (validateForm(-1) == false) {
    return
  }

  var contactObject = getFormData(colors[contactsArray.length % colors.length])
  contactsArray.push(contactObject)

  saveToStorage()
  searchInput.value = ""
  displayContacts()
  closeModal()

  Swal.fire({ toast: true, position: "top-end", icon: "success", title: "Contact added", showConfirmButton: false, timer: 1500 })
}

function displayContacts() {
  var box = ""
  var favoritesBox = ""
  var emergencyBox = ""
  var favoritesCount = 0
  var emergencyCount = 0
  var shownCount = 0
  var text = searchInput.value.trim().toLowerCase()
  var digits = cleanPhone(text)

  for (var i = 0; i < contactsArray.length; i++) {
    var c = contactsArray[i]

    if (c.isFavorite == true) {
      favoritesCount++
      favoritesBox += `<div class="sidebar-contact-card">
        <div class="sidebar-contact-avatar" style="background: ${c.color}">${safeText(getInitials(c.name))}</div>
        <div class="sidebar-contact-info">
          <h5>${safeText(c.name)}</h5>
          <p>${safeText(c.phone)}</p>
        </div>
        <a class="sidebar-call-btn favorites-call" href="tel:${safeText(c.phone)}"><i class="fas fa-phone"></i></a>
      </div>`
    }

    if (c.isEmergency == true) {
      emergencyCount++
      emergencyBox += `<div class="sidebar-contact-card">
        <div class="sidebar-contact-avatar" style="background: ${c.color}">${safeText(getInitials(c.name))}</div>
        <div class="sidebar-contact-info">
          <h5>${safeText(c.name)}</h5>
          <p>${safeText(c.phone)}</p>
        </div>
        <a class="sidebar-call-btn emergency-call" href="tel:${safeText(c.phone)}"><i class="fas fa-phone"></i></a>
      </div>`
    }

    var found = c.name.toLowerCase().includes(text) || c.email.toLowerCase().includes(text) || c.phone.includes(text) || (digits != "" && c.phone.includes(digits))

    if (found == false) {
      continue
    }

    shownCount++

    var emailDetail = ""
    var emailButton = `<button class="contact-action email" title="No email" disabled><i class="fas fa-envelope"></i></button>`
    if (c.email != "") {
      emailDetail = `<div class="contact-detail email"><i class="fas fa-envelope"></i><span>${safeText(c.email)}</span></div>`
      emailButton = `<a class="contact-action email" title="Email" href="mailto:${safeText(c.email)}"><i class="fas fa-envelope"></i></a>`
    }

    var addressDetail = ""
    if (c.address != "") {
      addressDetail = `<div class="contact-detail address"><i class="fas fa-map-marker-alt"></i><span>${safeText(c.address)}</span></div>`
    }

    var emergencyTag = ""
    if (c.isEmergency == true) {
      emergencyTag = `<span class="tag emergency"><i class="fas fa-heartbeat"></i> Emergency</span>`
    }

    var starIcon = c.isFavorite ? "fas" : "far"
    var starActive = c.isFavorite ? "active" : ""
    var heartIcon = c.isEmergency ? "fas" : "far"
    var heartActive = c.isEmergency ? "active" : ""

    box += `<div class="col-md-6">
      <div class="contact-card">
        <div class="contact-header">
          <div class="contact-avatar" style="background: ${c.color}">${safeText(getInitials(c.name))}</div>
          <div class="contact-info"><h4>${safeText(c.name)}</h4></div>
        </div>
        <div class="contact-details">
          <div class="contact-detail phone"><i class="fas fa-phone"></i><span>${safeText(c.phone)}</span></div>
          ${emailDetail}
          ${addressDetail}
        </div>
        <div class="contact-tags">
          <span class="tag ${c.group}">${groupNames[c.group]}</span>
          ${emergencyTag}
        </div>
        <div class="contact-actions">
          <a class="contact-action call" title="Call" href="tel:${safeText(c.phone)}"><i class="fas fa-phone"></i></a>
          ${emailButton}
          <button onclick="toggleFavorite(${i})" class="contact-action favorite ${starActive}" title="Favorite"><i class="${starIcon} fa-star"></i></button>
          <button onclick="toggleEmergency(${i})" class="contact-action emergency ${heartActive}" title="Emergency"><i class="${heartIcon} fa-heart"></i></button>
          <button onclick="readyToUpdate(${i})" class="contact-action" title="Edit"><i class="fas fa-edit"></i></button>
          <button onclick="deleteContact(${i})" class="contact-action delete" title="Delete"><i class="fas fa-trash"></i></button>
        </div>
      </div>
    </div>`
  }

  if (contactsArray.length == 0) {
    box = `<p class="alert alert-info text-center">No contacts yet. Click "Add Contact" to get started.</p>`
  } else if (shownCount == 0) {
    box = `<p class="alert alert-danger text-center">No contacts found</p>`
  }

  document.getElementById("rowData").innerHTML = box
  document.getElementById("favoritesList").innerHTML = favoritesBox
  document.getElementById("emergencyList").innerHTML = emergencyBox
  document.getElementById("totalContacts").innerHTML = contactsArray.length
  document.getElementById("favoritesCount").innerHTML = favoritesCount
  document.getElementById("emergencyCount").innerHTML = emergencyCount
  document.getElementById("contactsCount").innerHTML = shownCount
}

function toggleFavorite(index) {
  contactsArray[index].isFavorite = !contactsArray[index].isFavorite
  saveToStorage()
  displayContacts()
}

function toggleEmergency(index) {
  contactsArray[index].isEmergency = !contactsArray[index].isEmergency
  saveToStorage()
  displayContacts()
}

function deleteContact(index) {
  Swal.fire({
    title: "Delete contact?",
    text: contactsArray[index].name + " will be removed permanently.",
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#ef4444",
    confirmButtonText: "Yes, delete",
  }).then(function (result) {
    if (result.isConfirmed) {
      contactsArray.splice(index, 1)
      saveToStorage()
      displayContacts()
    }
  })
}

function readyToUpdate(index) {
  updateIndex = index
  isEditing = true

  nameInput.value = contactsArray[index].name
  phoneInput.value = contactsArray[index].phone
  emailInput.value = contactsArray[index].email
  addressInput.value = contactsArray[index].address
  groupInput.value = contactsArray[index].group
  notesInput.value = contactsArray[index].notes
  favoriteInput.checked = contactsArray[index].isFavorite
  emergencyInput.checked = contactsArray[index].isEmergency

  document.getElementById("addContactModalLabel").innerHTML = "Edit Contact"
  document.getElementById("saveContactBtn").classList.add("d-none")
  document.getElementById("updateContactBtn").classList.remove("d-none")

  bootstrap.Modal.getOrCreateInstance(document.getElementById("addContactModal")).show()
}

function updateContact() {
  if (validateForm(updateIndex) == false) {
    return
  }

  var contactObject = getFormData(contactsArray[updateIndex].color)
  contactsArray.splice(updateIndex, 1, contactObject)

  saveToStorage()
  displayContacts()
  closeModal()

  Swal.fire({ toast: true, position: "top-end", icon: "success", title: "Contact updated", showConfirmButton: false, timer: 1500 })
}

function closeModal() {
  bootstrap.Modal.getOrCreateInstance(document.getElementById("addContactModal")).hide()
}

function clearForm() {
  nameInput.value = ""
  phoneInput.value = ""
  emailInput.value = ""
  addressInput.value = ""
  groupInput.value = ""
  notesInput.value = ""
  favoriteInput.checked = false
  emergencyInput.checked = false
  clearErrors()

  isEditing = false
  document.getElementById("addContactModalLabel").innerHTML = "Add New Contact"
  document.getElementById("saveContactBtn").classList.remove("d-none")
  document.getElementById("updateContactBtn").classList.add("d-none")
}

document.getElementById("addContactModal").addEventListener("hidden.bs.modal", clearForm)
document.getElementById("addContactModal").addEventListener("shown.bs.modal", function () {
  nameInput.focus()
})

