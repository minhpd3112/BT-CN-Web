// Lưu toàn bộ khóa trong localstorage
const STORAGE_KEY = 'bai6-courses';
const DEFAULT_IMAGE = 'https://images.pexels.com/photos/1181244/pexels-photo-1181244.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1';
// Danh sách khóa học mẫu dùng khi LocalStorage trống/hỏng
const DEFAULT_COURSES = [
    {
        id: 'course-1',
        name: 'Lập trình web cơ bản',
        price: 1200000,
        desc: 'Làm chủ HTML, CSS, JavaScript và xây dựng ba trang web hoàn chỉnh.',
        image: 'https://images.pexels.com/photos/1181244/pexels-photo-1181244.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1',
        order: 1
    },
    {
        id: 'course-2',
        name: 'Thiết kế giao diện UX/UI',
        price: 1500000,
        desc: 'Học cách nghiên cứu người dùng, phác thảo giao diện và chuyển sang Figma.',
        image: 'https://images.pexels.com/photos/326503/pexels-photo-326503.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1',
        order: 2
    },
    {
        id: 'course-3',
        name: 'Digital marketing nền tảng',
        price: 980000,
        desc: 'Làm quen quảng cáo Facebook, Google và cách đo lường hiệu quả chiến dịch.',
        image: 'https://images.pexels.com/photos/590022/pexels-photo-590022.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1',
        order: 3
    },
    {
        id: 'course-4',
        name: 'Lập trình Python căn bản',
        price: 1100000,
        desc: 'Làm quen với cú pháp Python, cấu trúc dữ liệu và bài tập thực hành.',
        image: 'https://images.pexels.com/photos/3184325/pexels-photo-3184325.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1',
        order: 4
    },
    {
        id: 'course-5',
        name: 'ReactJS từ zero đến deploy',
        price: 1800000,
        desc: 'Xây dựng SPA với React, hooks, router và triển khai sản phẩm.',
        image: 'https://images.pexels.com/photos/3862632/pexels-photo-3862632.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1',
        order: 5
    },
    {
        id: 'course-6',
        name: 'SQL và phân tích dữ liệu',
        price: 1350000,
        desc: 'Viết truy vấn SQL, tổng hợp dữ liệu và trực quan hóa báo cáo.',
        image: 'https://images.pexels.com/photos/3183150/pexels-photo-3183150.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1',
        order: 6
    }
];

const searchInput = document.getElementById('searchInput');
const searchBtn = document.getElementById('searchBtn');
const priceFilter = document.getElementById('priceFilter');
const sortSelect = document.getElementById('sortSelect');
const resetFiltersBtn = document.getElementById('resetFilters');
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

let courses = [];
// Bộ lọc hiện tại: từ khóa, khoảng giá, kiểu sắp xếp
const filters = {
    keyword: '',
    price: 'all',
    sort: 'default'
};

function cloneDefaultCourses() {
    return DEFAULT_COURSES.map(course => ({ ...course }));
}

function generateId() {
    return `course-${Date.now()}-${Math.random().toString(16).slice(2, 8)}`;
}

// Chuẩn hóa dữ liệu đọc được từ LocalStorage (hoặc fallback)
function normalizeCourses(raw) {
    if (!Array.isArray(raw)) return cloneDefaultCourses();

    const cleaned = raw
        .filter(item => item && typeof item === 'object')
        .map((item, index) => {
            const price = Number(item.price) || 0;
            const order = Number(item.order);
            return {
                id: (item.id || '').toString().trim() || generateId(),
                name: (item.name || '').toString().trim() || `Khóa học ${index + 1}`,
                price,
                desc: (item.desc || '').toString().trim() || 'Khóa học đang cập nhật mô tả.',
                image: (item.image || '').toString().trim() || DEFAULT_IMAGE,
                order: Number.isFinite(order) && order > 0 ? order : index + 1
            };
        });

    if (!cleaned.length) {
        return cloneDefaultCourses();
    }
    return cleaned;
}

// Nạp dữ liệu: ưu tiên LocalStorage, rơi về DEFAULT nếu trống
function loadCourses() {
    let stored = null;
    try {
        stored = localStorage.getItem(STORAGE_KEY);
    } catch (error) {
        console.warn('Không đọc được LocalStorage, dùng dữ liệu mặc định.', error);
    }

    if (stored) {
        try {
            courses = normalizeCourses(JSON.parse(stored));
            return;
        } catch (error) {
            console.warn('Dữ liệu trong LocalStorage không hợp lệ, dùng dữ liệu mặc định.', error);
        }
    }
    courses = cloneDefaultCourses();
    saveCourses();
}

function saveCourses() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(courses));
    } catch (error) {
        console.warn('Không thể lưu khóa học vào LocalStorage:', error);
    }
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

function scrollToElement(element) {
    if (!element) return;
    element.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function openAddForm() {
    if (!addCourseSection) return;
    addCourseSection.classList.remove('hidden');
    toggleError('');
    requestAnimationFrame(() => {
        addCourseSection.classList.add('is-open');
        addProductForm.style.maxHeight = `${addProductForm.scrollHeight}px`;
        nameInput?.focus();
    });
}

function closeAddForm({ resetForm = false } = {}) {
    if (!addCourseSection) return;
    if (resetForm) {
        addProductForm?.reset();
    }
    toggleError('');
    addCourseSection.classList.remove('is-open');
    addProductForm.style.maxHeight = '0';
    setTimeout(() => addCourseSection.classList.add('hidden'), 350);
}

function getNextOrder() {
    if (!courses.length) return 1;
    return courses.reduce((max, course) => Math.max(max, Number(course.order) || 0), 0) + 1;
}

// Áp dụng bộ lọc khoảng giá
function applyPriceFilter(course) {
    switch (filters.price) {
        case 'lt1':
            return course.price < 1_000_000;
        case '1to15':
            return course.price >= 1_000_000 && course.price <= 1_500_000;
        case 'gt15':
            return course.price > 1_500_000;
        default:
            return true;
    }
}

// Sắp xếp danh sách theo lựa chọn hiện tại
function sortCourses(list) {
    const sorted = [...list];
    switch (filters.sort) {
        case 'price-asc':
            return sorted.sort((a, b) => a.price - b.price);
        case 'price-desc':
            return sorted.sort((a, b) => b.price - a.price);
        case 'name-asc':
            return sorted.sort((a, b) => a.name.localeCompare(b.name, 'vi'));
        case 'name-desc':
            return sorted.sort((a, b) => b.name.localeCompare(a.name, 'vi'));
        default:
            return sorted.sort((a, b) => (Number(a.order) || 0) - (Number(b.order) || 0));
    }
}

// Lấy danh sách áp dụng keyword + bộ lọc giá
function getFilteredCourses() {
    const keyword = filters.keyword.toLowerCase();
    return courses.filter(course => {
        const matchesKeyword = !keyword
            || course.name.toLowerCase().includes(keyword)
            || course.desc.toLowerCase().includes(keyword);
        return matchesKeyword && applyPriceFilter(course);
    });
}

// Render danh sách khóa học kèm nút xóa
function renderCourses(list = getFilteredCourses()) {
    if (!courseList) return;
    courseList.innerHTML = '';

    const sorted = sortCourses(list);

    if (!sorted.length) {
        const empty = document.createElement('p');
        empty.className = 'empty-state';
        empty.textContent = 'Không tìm thấy khóa học phù hợp.';
        courseList.appendChild(empty);
        return;
    }

    sorted.forEach(course => {
        const article = document.createElement('article');
        article.className = 'course-item';
        article.setAttribute('data-id', course.id);
        article.setAttribute('data-order', course.order);

        const img = document.createElement('img');
        img.src = course.image || DEFAULT_IMAGE;
        img.alt = course.name;
        article.appendChild(img);

        const title = document.createElement('h3');
        title.className = 'course-name';
        title.textContent = course.name;
        article.appendChild(title);

        const desc = document.createElement('p');
        desc.textContent = course.desc;
        article.appendChild(desc);

        const price = document.createElement('p');
        price.innerHTML = `<strong>Học phí:</strong> ${Number(course.price).toLocaleString('vi-VN')}₫`;
        article.appendChild(price);

        const actions = document.createElement('div');
        actions.className = 'course-actions';
        const deleteBtn = document.createElement('button');
        deleteBtn.className = 'delete-btn';
        deleteBtn.type = 'button';
        deleteBtn.textContent = 'Xóa khóa học';
        deleteBtn.dataset.id = course.id;
        actions.appendChild(deleteBtn);

        article.appendChild(actions);
        courseList.appendChild(article);
    });
}

function deleteCourse(id) {
    const index = courses.findIndex(course => course.id === id);
    if (index === -1) return;
    courses.splice(index, 1);
    saveCourses();
    renderCourses();
}

function updateFiltersAndRender({ keyword, price, sort } = {}) {
    if (typeof keyword === 'string') {
        filters.keyword = keyword;
    }
    if (typeof price === 'string') {
        filters.price = price;
    }
    if (typeof sort === 'string') {
        filters.sort = sort;
    }
    renderCourses();
}

if (searchBtn) {
    searchBtn.addEventListener('click', () => {
        updateFiltersAndRender({ keyword: (searchInput?.value || '').trim() });
        scrollToElement(coursesSection);
    });
}

if (searchInput) {
    searchInput.addEventListener('input', () => {
        updateFiltersAndRender({ keyword: searchInput.value.trim() });
    });
    searchInput.addEventListener('keyup', (event) => {
        if (event.key === 'Enter') {
            updateFiltersAndRender({ keyword: searchInput.value.trim() });
            scrollToElement(coursesSection);
        }
    });
}

if (priceFilter) {
    priceFilter.addEventListener('change', () => {
        updateFiltersAndRender({ price: priceFilter.value });
    });
}

if (sortSelect) {
    sortSelect.addEventListener('change', () => {
        updateFiltersAndRender({ sort: sortSelect.value });
    });
}

if (resetFiltersBtn) {
    resetFiltersBtn.addEventListener('click', () => {
        searchInput.value = '';
        priceFilter.value = 'all';
        sortSelect.value = 'default';
        updateFiltersAndRender({ keyword: '', price: 'all', sort: 'default' });
    });
}

if (addProductBtn && addProductForm && addCourseSection) {
    addProductBtn.addEventListener('click', () => {
        if (addCourseSection.classList.contains('hidden')) {
            openAddForm();
        } else {
            closeAddForm({ resetForm: true });
        }
    });
}

if (cancelBtn) {
    cancelBtn.addEventListener('click', () => closeAddForm({ resetForm: true }));
}

// Ủy quyền sự kiện xóa trên toàn bộ danh sách
if (courseList) {
    courseList.addEventListener('click', (event) => {
        const target = event.target;
        if (target instanceof HTMLButtonElement && target.classList.contains('delete-btn')) {
            deleteCourse(target.dataset.id);
        }
    });
}

if (addProductForm && courseList) {
    addProductForm.addEventListener('submit', (event) => {
        event.preventDefault();

        const name = (nameInput?.value || '').trim();
        const price = (priceInput?.value || '').trim();
        const desc = (descInput?.value || '').trim();
        const priceNumber = Number(price);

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

        const newCourse = {
            id: generateId(),
            name,
            price: priceNumber,
            desc: desc || 'Khóa học đang cập nhật mô tả.',
            image: DEFAULT_IMAGE,
            order: getNextOrder()
        };

        courses.push(newCourse);
        saveCourses();
        addProductForm.reset();
        closeAddForm();
        renderCourses();
        scrollToElement(coursesSection);
    });
} else if (!courseList) {
    console.warn('Không tìm thấy vùng hiển thị khóa học.');
}

if (addProductForm) {
    addProductForm.style.maxHeight = '0';
}

loadCourses();
renderCourses();
