// Lấy sẵn phần tử để tái sử dụng nhiều lần
const searchInput = document.getElementById('searchInput');
const searchBtn = document.getElementById('searchBtn');
const addProductBtn = document.getElementById('addProductBtn');
const addProductForm = document.getElementById('addProductForm');
const cancelBtn = document.getElementById('cancelBtn');
const errorMsg = document.getElementById('errorMsg');
const courseList = document.getElementById('course-list');
const coursesSection = document.getElementById('courses-section');
const addCourseSection = document.getElementById('add-course-section');
const nameInput = document.getElementById('newName');
const priceInput = document.getElementById('newPrice');
const descInput = document.getElementById('newDesc');

// Lọc danh sách theo từ khóa người dùng nhập
function filterProducts() {
    const keyword = (searchInput?.value || '').trim().toLowerCase();
    if (!courseList) return;

    const items = Array.from(courseList.querySelectorAll('.course-item'));
    const matched = [];
    const unmatched = [];

    items.forEach(item => {
        const nameEl = item.querySelector('.course-name');
        const name = (nameEl?.textContent || '').toLowerCase();
        if (!keyword || name.includes(keyword)) {
            matched.push(item);
        } else {
            unmatched.push(item);
        }
    });

    // Giữ thứ tự gốc dựa trên data-order
    matched.sort((a, b) => {
        const orderA = parseInt(a.getAttribute('data-order'), 10) || 999;
        const orderB = parseInt(b.getAttribute('data-order'), 10) || 999;
        return orderA - orderB;
    });

    matched.forEach(el => { el.style.display = ''; });
    unmatched.forEach(el => { el.style.display = 'none'; });
    [...matched, ...unmatched].forEach(el => courseList.appendChild(el));
}

// Cuộn mượt tới vùng cần xem
function scrollToElement(element) {
    if (!element) return;
    element.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function toggleError(message = '') {
    if (!errorMsg) return;
    if (message) {
        errorMsg.textContent = message;
        errorMsg.classList.remove('hidden');
    } else {
        errorMsg.textContent = '';
        errorMsg.classList.add('hidden');
    }
}

function openAddForm() {
    if (!addCourseSection) return;
    addCourseSection.classList.remove('hidden');
    toggleError('');
    requestAnimationFrame(() => {
        scrollToElement(addCourseSection);
        nameInput?.focus();
    });
}

function closeAddForm({ resetForm = false } = {}) {
    if (!addCourseSection) return;
    if (resetForm) {
        addProductForm?.reset();
    }
    toggleError('');
    addCourseSection.classList.add('hidden');
}

function getNextOrder() {
    const items = courseList ? courseList.querySelectorAll('.course-item') : [];
    let max = 0;
    items.forEach(item => {
        const value = parseInt(item.getAttribute('data-order'), 10);
        if (!Number.isNaN(value) && value > max) {
            max = value;
        }
    });
    return max + 1;
}

if (searchBtn) {
    searchBtn.addEventListener('click', () => {
        filterProducts();
        scrollToElement(coursesSection);
    });
}

if (searchInput) {
    searchInput.addEventListener('keyup', (e) => {
        filterProducts();
        if (e.key === 'Enter') {
            scrollToElement(coursesSection);
        }
    });
}

if (addProductBtn && addProductForm && addCourseSection) {
    addProductBtn.addEventListener('click', () => {
        const isHidden = addCourseSection.classList.contains('hidden');
        if (isHidden) {
            openAddForm();
        } else {
            closeAddForm({ resetForm: true });
        }
    });
}

if (cancelBtn) {
    cancelBtn.addEventListener('click', () => {
        closeAddForm({ resetForm: true });
    });
}
// chèn dữ liệu mới khi người dùng submit form
if (addProductForm && courseList) {
    addProductForm.addEventListener('submit', (event) => {
        event.preventDefault();

        // Thu thập dữ liệu người dùng nhập và chuẩn hóa khoảng trắng
        const name = (nameInput?.value || '').trim();
        const price = (priceInput?.value || '').trim();
        const desc = (descInput?.value || '').trim();
        const priceNumber = Number(price); // dùng Number để kiểm tra hợp lệ

        if (!name) {
            toggleError('Tên khóa học không được để trống.');
            nameInput?.focus();
            return;
        }

        if (!price || Number.isNaN(priceNumber) || priceNumber <= 0) {
            toggleError('Học phí phải là số lớn hơn 0.');
            priceInput?.focus();
            return;
        }

        if (desc && desc.length < 10) {
            toggleError('Mô tả cần ít nhất 10 ký tự (hoặc bỏ trống).');
            descInput?.focus();
            return;
        }

        toggleError('');

        const article = document.createElement('article');
        article.className = 'course-item';
        article.setAttribute('data-order', getNextOrder());

        const img = document.createElement('img');
        img.src = 'https://images.pexels.com/photos/1181244/pexels-photo-1181244.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1';
        img.alt = name;
        article.appendChild(img);

        const title = document.createElement('h3');
        title.className = 'course-name';
        title.textContent = name;
        article.appendChild(title);

        const descParagraph = document.createElement('p');
        descParagraph.textContent = desc || 'Khóa học đang cập nhật mô tả.';
        article.appendChild(descParagraph);

        const priceParagraph = document.createElement('p');
        const formattedPrice = Number(priceNumber).toLocaleString('vi-VN');
        priceParagraph.innerHTML = `<strong>Học phí:</strong> ${formattedPrice}₫`;
        article.appendChild(priceParagraph);

        courseList.appendChild(article);

        addProductForm.reset();
        closeAddForm();
        filterProducts();
    });
} else if (!courseList) {
    console.warn('Không tìm thấy danh sách khóa học để thêm phần tử mới.');
}
