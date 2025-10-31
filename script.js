// ==========================
// 🧩 LẤY PHẦN TỬ CẦN THIẾT
//  - Chuẩn bị các reference tới node DOM để thao tác
//  - Những biến này dùng xuyên suốt: mở/đóng modal, overlay, form, emptyState
// ==========================
const openModalBtn = document.getElementById("open-modal");
const closeModalBtn = document.getElementById("close-modal");
const cancelBtn = document.getElementById("btn-cancel");
const overlay = document.getElementById("overlay");
const modal = document.getElementById("modal-add-contact");
const form = document.getElementById("form-add-contact");
const emptyState = document.querySelector(".empty-state");

// ==========================
// 💾 BIẾN DỮ LIỆU
//  - Tải danh bạ từ localStorage nếu có, nếu không khởi tạo mảng rỗng
//  - editIndex dùng để biết form đang ở chế độ Thêm hay Sửa (null = Thêm)
// ==========================
let contacts = JSON.parse(localStorage.getItem("contacts")) || [];
let editIndex = null;

// ==========================
// ⚙️ HÀM HIỂN THỊ / ẨN MODAL (THÊM / SỬA DANH BẠ)
//  - showModal(index):
//      + Hiển thị overlay + modal thêm/sửa
//      + Reset form + xóa lỗi cũ
//      + Nếu có index => đang Sửa: nạp dữ liệu contact[index] vào form, set editIndex
//      + Nếu không => đang Thêm: set editIndex = null
//  - hideModal():
//      + Ẩn modal + overlay kèm animation
//      + Reset form & xóa lỗi để lần mở sau luôn sạch
// ==========================
function showModal(index = null) {
  modal.style.display = "block";
  overlay.style.display = "block";
  setTimeout(() => {
    modal.classList.add("show");
    overlay.classList.add("show");
  }, 10);

  form.reset();
  clearErrors();

  // Nếu bấm “Sửa” → điền sẵn thông tin
  if (index !== null) {
    editIndex = index;
    const c = contacts[index];
    document.getElementById("name").value = c.name;
    document.getElementById("phone").value = c.phone;
    document.getElementById("email").value = c.email;
    document.getElementById("address").value = c.address;
  } else {
    editIndex = null;
  }
}

function hideModal() {
  modal.classList.remove("show");
  overlay.classList.remove("show");
  setTimeout(() => {
    modal.style.display = "none";
    overlay.style.display = "none";
    form.reset();
    clearErrors();
  }, 200);
}

// ==========================
// 🧠 VALIDATION FORM
//  - showError(input, message):
//      + Gắn class lỗi + thêm/ghi đè <small.error-message> ngay dưới input
//  - clearError(input):
//      + Xóa class lỗi và bỏ <small.error-message> của input đó
//  - clearErrors():
//      + Xóa toàn bộ dấu hiệu lỗi trong form (dùng khi mở/đóng modal hoặc trước validate)
//  - validateForm():
//      + Kiểm tra lần lượt: name (>=3), phone (bắt đầu + và chỉ số), email (regex), address (>=5 nếu có nhập)
//      + Nếu có lỗi => đặt cờ isValid=false, hiển thị thông báo; cuối cùng trả về true/false
// ==========================
function showError(input, message) {
  input.classList.add("input-error");

  let error = input.parentElement.querySelector(".error-message");
  if (!error) {
    error = document.createElement("small");
    error.className = "error-message";
    input.parentElement.appendChild(error);
  }
  error.textContent = message;
}

function clearError(input) {
  input.classList.remove("input-error");
  const error = input.parentElement.querySelector(".error-message");
  if (error) error.remove();
}

function clearErrors() {
  document.querySelectorAll(".input-error").forEach(el => el.classList.remove("input-error"));
  document.querySelectorAll(".error-message").forEach(el => el.remove());
}

function validateForm() {
  clearErrors();
  let isValid = true;

  const name = document.getElementById("name");
  const phone = document.getElementById("phone");
  const email = document.getElementById("email");
  const address = document.getElementById("address");

  if (name.value.trim().length < 3) {
    showError(name, "Họ tên phải có ít nhất 3 ký tự");
    isValid = false;
  }

  const phoneRegex = /^\+[0-9]+$/;
  if (!phoneRegex.test(phone.value.trim())) {
    showError(phone, "Số điện thoại phải bắt đầu bằng dấu '+' và chỉ chứa số");
    isValid = false;
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email.value.trim())) {
    showError(email, "Email không hợp lệ");
    isValid = false;
  }

  if (address.value.trim().length > 0 && address.value.trim().length < 5) {
    showError(address, "Địa chỉ phải có ít nhất 5 ký tự nếu được nhập");
    isValid = false;
  }

  return isValid;
}

// ==========================
// 📦 LƯU & RENDER LOCALSTORAGE
//  - saveToLocalStorage():
//      + Ghi mảng contacts hiện tại xuống localStorage (persist dữ liệu)
//  - renderContacts():
//      + Vẽ lại toàn bộ danh sách card theo mảng contacts
//      + Nếu mảng rỗng => hiện emptyState, ngược lại ẩn emptyState
//      + Mỗi card có các nút Sửa/Xóa gắn với index tương ứng
// ==========================
function saveToLocalStorage() {
  localStorage.setItem("contacts", JSON.stringify(contacts));
}

// ✅ ĐÃ CHÈN TÍNH NĂNG TÌM KIẾM NGAY TRONG renderContacts()
function renderContacts(searchTerm = "") {
  const container = document.getElementById("contact-list");
  container.innerHTML = "";

  if (contacts.length === 0) {
    emptyState.style.display = "flex";
    emptyState.innerHTML = "Chưa có danh bạ nào. Hãy thêm danh bạ mới!";
    return;
  }

  // Ẩn trạng thái trống khi có dữ liệu
  emptyState.style.display = "none";

  // Lọc theo từ khóa tìm kiếm
  const filteredContacts = contacts.filter(c =>
    c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.phone.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (c.address && c.address.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  // Nếu không tìm thấy kết quả
  if (filteredContacts.length === 0) {
    emptyState.style.display = "flex";
    emptyState.innerHTML = "Không tìm thấy danh bạ phù hợp";
    return;
  }

  // Render các danh bạ phù hợp
  filteredContacts.forEach((c, i) => {
    const cardHTML = `
      <div class="bg-card text-card-foreground rounded-xl border py-6 px-6 shadow-sm flex flex-col gap-2 transition-shadow hover:shadow-md">
        <div class="font-semibold text-lg">${c.name}</div>

        <!-- 📞 PHONE -->
        <div class="text-muted-foreground">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24"
            fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
            <path d="M22 16.92v3a2 2 0 0 1-2.18 2A19.79 19.79 0 0 1 11.19 19a19.5 19.5 0 0 1-6-6A19.79 19.79 0 0 1 2 4.18 2 2 0 0 1 4 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path>
          </svg>
          <span>${c.phone}</span>
        </div>

        <!-- ✉️ EMAIL -->
        <div class="text-muted-foreground">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24"
            fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
            <rect width="20" height="16" x="2" y="4" rx="2"></rect>
            <path d="m22 7-10 6L2 7"></path>
          </svg>
          <span>${c.email}</span>
        </div>

        <!-- 📍 ADDRESS -->
        <div class="text-muted-foreground">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24"
            fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
            <path d="M12 21s-6-5.686-6-11a6 6 0 1 1 12 0c0 5.314-6 11-6 11z"></path>
            <circle cx="12" cy="10" r="3"></circle>
          </svg>
          <span>${c.address || "(Chưa có địa chỉ)"}</span>
        </div>

        <!-- ✏️ NÚT SỬA -->
        <button class="btn-edit flex items-center gap-2" onclick="showEditModal(${i})">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24"
            fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M12 20h9"></path>
            <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4z"></path>
          </svg>
          Sửa
        </button>

        <!-- 🗑️ NÚT XÓA -->
        <button class="btn-delete flex items-center gap-2" onclick="deleteContact(${i})">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24"
            fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="3 6 5 6 21 6"></polyline>
            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"></path>
            <line x1="10" y1="11" x2="10" y2="17"></line>
            <line x1="14" y1="11" x2="14" y2="17"></line>
          </svg>
          Xóa
        </button>
      </div>
    `;
    container.insertAdjacentHTML("beforeend", cardHTML);
  });
}

// ==========================
// 🧱 XỬ LÝ THÊM / SỬA DANH BẠ (SUBMIT FORM)
// ==========================
form.addEventListener("submit", (e) => {
  e.preventDefault();
  if (!validateForm()) return;

  const name = document.getElementById("name").value.trim();
  const phone = document.getElementById("phone").value.trim();
  const email = document.getElementById("email").value.trim();
  const address = document.getElementById("address").value.trim();

  if (editIndex !== null) {
    contacts[editIndex] = { name, phone, email, address };
  } else {
    contacts.push({ id: Date.now(), name, phone, email, address });
  }

  saveToLocalStorage();
  renderContacts();
  hideModal();
});

// ==========================
// ✏️ HÀM SỬA & 🗑️ HÀM XÓA (BẢN CƠ BẢN)
// ==========================
function editContact(index) {
  showModal(index);
}

function deleteContact(index) {
  if (confirm("Bạn có chắc muốn xóa danh bạ này?")) {
    contacts.splice(index, 1);
    saveToLocalStorage();
    renderContacts();
  }
}

// ==========================
// 📩 GẮN SỰ KIỆN CƠ BẢN CHO MODAL THÊM
// ==========================
openModalBtn.addEventListener("click", () => showModal());
closeModalBtn.addEventListener("click", hideModal);
cancelBtn.addEventListener("click", hideModal);
overlay.addEventListener("click", hideModal);

["input", "blur"].forEach(evt => {
  form.addEventListener(evt, (e) => {
    if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") {
      clearError(e.target);
    }
  });
});

renderContacts();

// ✅ THÊM CHỨC NĂNG TÌM KIẾM DANH BẠ
const searchInput = document.getElementById("search-input");
searchInput.addEventListener("input", (e) => {
  const keyword = e.target.value.trim();
  renderContacts(keyword);
});

// ==========================
// ✏️ POPUP CHỈNH SỬA DANH BẠ (MODAL RIÊNG)
// ==========================
const modalEdit = document.getElementById("modal-edit-contact");
const closeEditModal = document.getElementById("close-edit-modal");
const cancelEditBtn = document.getElementById("btn-edit-cancel");
const formEdit = document.getElementById("form-edit-contact");
let editIndexGlobal = null;

function showEditModal(index) {
  const contact = contacts[index];
  if (!contact) return;

  modalEdit.style.display = "block";
  overlay.style.display = "block";
  setTimeout(() => {
    modalEdit.classList.add("show");
    overlay.classList.add("show");
  }, 10);

  document.getElementById("edit-name").value = contact.name;
  document.getElementById("edit-phone").value = contact.phone;
  document.getElementById("edit-email").value = contact.email;
  document.getElementById("edit-address").value = contact.address;
  editIndexGlobal = index;
}

function hideEditModal() {
  modalEdit.classList.remove("show");
  overlay.classList.remove("show");
  setTimeout(() => {
    modalEdit.style.display = "none";
    overlay.style.display = "none";
  }, 200);
}

closeEditModal.addEventListener("click", hideEditModal);
cancelEditBtn.addEventListener("click", hideEditModal);
overlay.addEventListener("click", hideEditModal);

formEdit.addEventListener("submit", (e) => {
  e.preventDefault();

  const updatedContact = {
    name: document.getElementById("edit-name").value.trim(),
    phone: document.getElementById("edit-phone").value.trim(),
    email: document.getElementById("edit-email").value.trim(),
    address: document.getElementById("edit-address").value.trim(),
  };

  contacts[editIndexGlobal] = updatedContact;
  saveToLocalStorage();
  renderContacts();
  hideEditModal();
});

// ==========================
// 🗑️ POPUP XÓA TÙY CHỈNH (KHÔNG DÙNG confirm())
// ==========================
let deleteIndex = null;
const deletePopup = document.getElementById("delete-popup");
const cancelDeleteBtn = document.getElementById("cancel-delete");
const confirmDeleteBtn = document.getElementById("confirm-delete");

function deleteContact(index) {
  deleteIndex = index;
  deletePopup.classList.add("show");
}

cancelDeleteBtn.addEventListener("click", () => {
  deletePopup.classList.remove("show");
  deleteIndex = null;
});

confirmDeleteBtn.addEventListener("click", () => {
  if (deleteIndex !== null) {
    contacts.splice(deleteIndex, 1);
    saveToLocalStorage();
    renderContacts();
    deletePopup.classList.remove("show");
    deleteIndex = null;
  }
});
