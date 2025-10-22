// Lấy sẵn phần tử để dùng lại nhiều lần mà không query lại DOM
const searchInput = document.getElementById('searchInput');
const searchBtn = document.getElementById('searchBtn');
const addProductBtn = document.getElementById('addProductBtn');
const addProductForm = document.getElementById('addProductForm');
const courseList = document.getElementById('course-list');
const coursesSection = document.getElementById('courses-section');
const addCourseSection = document.getElementById('add-course-section');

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

    // Giữ thứ tự bằng data-order
    matched.sort((a, b) => {
        const orderA = parseInt(a.getAttribute('data-order'), 10) || 999;
        const orderB = parseInt(b.getAttribute('data-order'), 10) || 999;
        return orderA - orderB;
    });

    matched.forEach(el => { el.style.display = ''; });
    unmatched.forEach(el => { el.style.display = 'none'; });
    [...matched, ...unmatched].forEach(el => courseList.appendChild(el));
}

// Tạo hiệu ứng cuộn mượt tới vùng cần xem
function scrollToElement(element) {
    if (!element) return;
    element.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

if (searchBtn) {
    searchBtn.addEventListener('click', () => {
        filterProducts();
        scrollToElement(coursesSection);
    });
}

if (searchInput) {
    searchInput.addEventListener('keyup', (e) => {
        if (e.key === 'Enter') {
            filterProducts();
            scrollToElement(coursesSection);
        } else {
            filterProducts();
        }
    });
}

if (addProductBtn && addProductForm && addCourseSection) {
    addProductBtn.addEventListener('click', () => {
        const isHidden = addCourseSection.classList.contains('hidden');

        if (isHidden) {
            addCourseSection.classList.remove('hidden');
            // Chờ DOM render xong rồi mới cuộn + focus để tránh giật
            requestAnimationFrame(() => {
                scrollToElement(addCourseSection);
                const nameField = addProductForm.querySelector('#pname');
                if (nameField) {
                    nameField.focus();
                }
            });
        } else {
            addCourseSection.classList.add('hidden');
        }
    });
} else {
    console.warn('Không tìm thấy phần tử cần thiết để hiển thị form thêm khóa học.');
}

if (addProductForm && addCourseSection) {
    // mở form thêm khóa học
    addProductForm.addEventListener('submit', (e) => {
        e.preventDefault();
        alert('Thông tin khóa học đã được ghi nhận.'); // chỉ thông báo
        addProductForm.reset();
        addCourseSection.classList.add('hidden');
    });
}
