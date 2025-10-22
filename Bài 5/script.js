const STORAGE_KEY = 'bai5-courses'; //Bổ sung thêm localstorage
const DEFAULT_IMAGE = 'https://images.pexels.com/photos/1181244/pexels-photo-1181244.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1';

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

const baseCourses = extractCoursesFromDOM();
let userCourses = [];
let currentKeyword = '';

const baseIdSet = new Set(baseCourses.map(course => course.id));
const baseNameSet = new Set(baseCourses.map(course => course.name.toLowerCase()));

function generateId() {
    return `course-${Date.now()}-${Math.random().toString(16).slice(2, 8)}`;
}

function extractCoursesFromDOM() {
    if (!courseList) return [];
    const items = Array.from(courseList.querySelectorAll('.course-item'));
    return items.map((item, index) => {
        const orderAttr = parseInt(item.getAttribute('data-order'), 10);
        const order = Number.isNaN(orderAttr) ? index + 1 : orderAttr;
        const title = item.querySelector('.course-name')?.textContent?.trim();
        const paragraphs = Array.from(item.querySelectorAll('p'));
        const descParagraph = paragraphs.find(p => !p.querySelector('strong'));
        const priceParagraph = paragraphs.find(p => p.querySelector('strong'));
        const desc = (descParagraph?.textContent || '').trim() || 'Khóa học đang cập nhật mô tả.';
        const priceText = (priceParagraph?.textContent || '').trim();
        const price = priceText ? Number(priceText.replace(/[^\d]/g, '')) : 0;
        const imgSrc = item.querySelector('img')?.getAttribute('src') || DEFAULT_IMAGE;
        const id = item.getAttribute('data-id') || `course-base-${order}`;

        return {
            id,
            name: title || `Khóa học ${index + 1}`,
            price,
            desc,
            image: imgSrc,
            order
        };
    });
}

function normalizeUserCourses(raw) {
    if (!Array.isArray(raw)) return [];
    const baseMaxOrder = baseCourses.reduce((max, course) => Math.max(max, Number(course.order) || 0), 0);

    return raw
        .filter(item => item && typeof item === 'object')
        .filter(item => {
            const id = (item.id || '').toString();
            const name = (item.name || '').toString().trim().toLowerCase();
            const order = Number(item.order);

            if (id && baseIdSet.has(id)) return false;
            if (name && baseNameSet.has(name) && (!Number.isFinite(order) || order <= baseMaxOrder)) {
                return false;
            }
            return true;
        })
        .map((item, index) => {
            const price = Number(item.price) || 0;
            const order = Number(item.order);
            return {
                id: item.id || generateId(),
                name: (item.name || '').trim() || `Khóa học mới ${index + 1}`,
                price,
                desc: (item.desc || '').trim() || 'Khóa học đang cập nhật mô tả.',
                image: (item.image || '').trim() || DEFAULT_IMAGE,
                order: Number.isFinite(order) && order > 0 ? order : baseMaxOrder + index + 1
            };
        })
        .sort((a, b) => (Number(a.order) || 0) - (Number(b.order) || 0));
}

function saveCourses() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(userCourses));
    } catch (error) {
        console.warn('Không thể lưu dữ liệu vào LocalStorage:', error);
    }
}

function getAllCourses() {
    return [...baseCourses, ...userCourses];
}

function getNextOrder() {
    const all = getAllCourses();
    if (!all.length) return 1;
    return all.reduce((max, course) => Math.max(max, Number(course.order) || 0), 0) + 1;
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

function renderCourses(list = getAllCourses()) {
    if (!courseList) return;

    courseList.innerHTML = '';

    const sorted = [...list].sort((a, b) => {
        const orderA = Number(a.order) || 0;
        const orderB = Number(b.order) || 0;
        return orderA - orderB;
    });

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
        article.setAttribute('data-order', course.order);
        article.setAttribute('data-id', course.id);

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

        courseList.appendChild(article);
    });
}

function getFilteredCourses() {
    const keyword = currentKeyword.toLowerCase();
    if (!keyword) return getAllCourses();
    return getAllCourses().filter(course => {
        const name = course.name?.toLowerCase() || '';
        const desc = course.desc?.toLowerCase() || '';
        return name.includes(keyword) || desc.includes(keyword);
    });
}

function filterProducts(shouldScroll = false) {
    currentKeyword = (searchInput?.value || '').trim();
    renderCourses(getFilteredCourses());
    if (shouldScroll) {
        scrollToElement(coursesSection);
    }
}

function loadUserCourses() {
    let stored = null;
    try {
        stored = localStorage.getItem(STORAGE_KEY);
    } catch (error) {
        console.warn('Không đọc được LocalStorage, sẽ bỏ qua dữ liệu cũ.', error);
    }

    if (!stored) {
        userCourses = [];
        return;
    }

    try {
        userCourses = normalizeUserCourses(JSON.parse(stored));
    } catch (error) {
        console.warn('Dữ liệu LocalStorage không hợp lệ, sẽ bỏ qua.', error);
        userCourses = [];
    }
}

if (searchBtn) {
    searchBtn.addEventListener('click', () => filterProducts(true));
}

if (searchInput) {
    searchInput.addEventListener('input', () => filterProducts(false));
    searchInput.addEventListener('keyup', (event) => {
        if (event.key === 'Enter') {
            filterProducts(true);
        }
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

        // Lưu lại vào localStorage để giữ dữ liệu khi tải lại
        const newCourse = {
            id: generateId(),
            name,
            price: priceNumber,
            desc: desc || 'Khóa học đang cập nhật mô tả.',
            image: DEFAULT_IMAGE,
            order: getNextOrder()
        };

        userCourses.push(newCourse);
        saveCourses();
        addProductForm.reset();
        closeAddForm();
        // Render lại danh sách để thấy khóa học vừa thêm
        renderCourses(getFilteredCourses());
        scrollToElement(coursesSection);
    });
} else if (!courseList) {
    console.warn('Không tìm thấy vùng hiển thị khóa học.');
}

loadUserCourses();
renderCourses();
