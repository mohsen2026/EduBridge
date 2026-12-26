
"use strict";

/* ========================================
   APPLICATION STATE
======================================== */

const $ = id => document.getElementById(id);

const STORAGE_KEY = "edubridge_data_v1";

function defaultState() {
    return {
        language: "ar",
        theme: "light",
        name: "",
        goal: "",
        saved: [],
        applications: {},
        courses: {}
    };
}

let state = defaultState();

try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY));

    if (stored && typeof stored === "object") {
        state = { ...state, ...stored };
    }

} catch (error) {
    console.warn("Unable to read local data.", error);
}

state.language = state.language === "en" ? "en" : "ar";
state.theme = state.theme === "dark" ? "dark" : "light";

if (!Array.isArray(state.saved)) state.saved = [];
if (!state.applications || typeof state.applications !== "object") {
    state.applications = {};
}

if (!state.courses || typeof state.courses !== "object") {
    state.courses = {};
}

let page = "home";
let routeParts = [];
let toastTimer;

const filters = {
    query: "",
    level: "",
    funding: "",
    country: "",
    sort: "earliest"
};

const courseFilters = {
    query: "",
    topic: ""
};

const pageNames = {
    home: B("الرئيسية", "Home"),
    scholarships: B("المنح الدراسية", "Scholarships"),
    courses: B("الدورات التعليمية", "Courses"),
    resources: B("المكتبة", "Resources"),
    dashboard: B("لوحة الطالب", "Dashboard"),
    saved: B("المفضلة", "Saved"),
    tracker: B("متابعة الطلبات", "Applications"),
    settings: B("الإعدادات", "Settings"),
    about: B("حول المنصة", "About"),
    search: B("نتائج البحث", "Search results"),
    lesson: B("مساحة التعلم", "Learning space")
};

function tr(ar, en) {
    return state.language === "ar" ? ar : en;
}

function translate(value) {
    return typeof value === "string"
        ? value
        : value?.[state.language] || "";
}

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

function t(value) {
    return escapeHTML(translate(value));
}

function saveState() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
        showToast(tr(
            "التخزين المحلي غير متاح",
            "Local storage unavailable"
        ));
    }

    updateHeader();
}

/* ========================================
   LANGUAGE AND THEME
======================================== */

function updateHeader() {

    document.documentElement.lang = state.language;

    document.documentElement.dir =
        state.language === "ar" ? "rtl" : "ltr";

    document.documentElement.dataset.theme = state.theme;

    document.querySelectorAll("[data-ar][data-en]").forEach(element => {
        element.textContent = element.dataset[state.language];
    });

    $("languageButton").textContent = tr("EN", "عربي");

    $("themeButton").textContent =
        state.theme === "dark" ? "☀" : "☾";

    $("searchInput").placeholder = tr(
        "ابحث عن منحة أو دورة",
        "Search scholarships or courses"
    );

    $("savedCount").textContent = state.saved.length;

    $("avatar").textContent =
        String(state.name || "S").trim().charAt(0).toUpperCase() || "S";

    $("pageTitle").textContent = translate(pageNames[page]);

    document.title = translate(pageNames[page]) + " | EduBridge";

    $("year").textContent = new Date().getFullYear();

    document.querySelectorAll("[data-page]").forEach(link => {
        link.classList.toggle(
            "active",
            link.dataset.page === (page === "lesson" ? "courses" : page)
        );
    });
}

$("languageButton").addEventListener("click", () => {
    state.language = state.language === "ar" ? "en" : "ar";
    saveState();
    closeModal();
    render();
});

$("themeButton").addEventListener("click", () => {
    state.theme = state.theme === "light" ? "dark" : "light";
    saveState();
});

/* ========================================
   NAVIGATION
======================================== */

function go(path) {
    if (location.hash === "#" + path) {
        render();
    } else {
        location.hash = path;
    }
}

function route() {
    const parts = (location.hash.slice(1) || "home").split("/");

    page = Object.hasOwn(pageNames, parts[0])
        ? parts[0]
        : "home";

    routeParts = parts.slice(1);

    closeModal();
    closeMenu();
    render();
    window.scrollTo(0, 0);
}

window.addEventListener("hashchange", route);

function render() {
    updateHeader();

    const pages = {
        home: renderHome,
        scholarships: renderScholarships,
        courses: renderCourses,
        resources: renderResources,
        dashboard: renderDashboard,
        saved: renderSaved,
        tracker: renderTracker,
        settings: renderSettings,
        about: renderAbout,
        search: renderSearch,
        lesson: renderLesson
    };

    $("mainContent").innerHTML = pages[page]();

    if (page === "scholarships") updateScholarships();
    if (page === "courses") updateCourses();
}

/* ========================================
   HELPER COMPONENTS
======================================== */

function heading(title, description) {
    return `
        <div class="page-heading">
            <h1>${title}</h1>
            <p>${description}</p>
        </div>
    `;
}

function section(title, path = "", linkTitle = "") {
    return `
        <div class="section-heading">
            <h2>${title}</h2>
            ${path ? `<a href="#${path}">${linkTitle} ${tr("←", "→")}</a>` : ""}
        </div>
    `;
}

function button(action, id, text, style = "") {
    return `
        <button class="btn ${style}"
            data-action="${action}"
            data-id="${escapeHTML(id)}">
            ${text}
        </button>
    `;
}

function emptyState(title, description, path, label) {
    return `
        <div class="empty">
            <h2>${title}</h2>
            <p>${description}</p>
            ${path ? `<a href="#${path}" class="btn">${label}</a>` : ""}
        </div>
    `;
}

function demoNotice() {
    return `
        <div class="notice">
            ${tr(
                "تنبيه: جميع المنح المعروضة بيانات تجريبية وليست فرصاً مؤكدة للتقديم.",
                "Notice: All scholarship listings are illustrative and are not verified application opportunities."
            )}
        </div>
    `;
}

function progressBar(value) {
    const percent = Math.max(0, Math.min(100, Number(value) || 0));

    return `
        <div class="progress"
            role="progressbar"
            aria-valuemin="0"
            aria-valuemax="100"
            aria-valuenow="${percent}">
            <div class="progress-bar"
                style="width:${percent}%">
            </div>
        </div>
    `;
}

function formatDate(value) {
    return new Intl.DateTimeFormat(state.language, {
        dateStyle: "medium"
    }).format(new Date(value + "T12:00:00"));
}

function statCards(items) {
    return `
        <div class="stats-grid">
            ${items.map(item => `
                <div class="stat-card">
                    <div class="stat-icon">${item[0]}</div>
                    <div>
                        <h2>${item[1]}</h2>
                        <p>${item[2]}</p>
                    </div>
                </div>
            `).join("")}
        </div>
    `;
}

function matches(query, values) {
    const text = values.map(value =>
        typeof value === "object" && value
            ? Object.values(value).join(" ")
            : String(value)
    ).join(" ").toLowerCase();

    return query.toLowerCase().trim().split(/\s+/)
        .every(word => text.includes(word));
}

function getCompleted(course) {
    const completed = state.courses[course.id];

    return Array.isArray(completed)
        ? [...new Set(completed.filter(index =>
            Number.isInteger(index) &&
            index >= 0 &&
            index < course.lessons.length
        ))]
        : [];
}

function courseProgress(course) {
    return Math.round(
        getCompleted(course).length / course.lessons.length * 100
    );
}

/* ========================================
   SCHOLARSHIP CARDS
======================================== */

function scholarshipCard(scholarship) {
    const saved = state.saved.includes(scholarship.id);

    return `
        <article class="card">
            <div class="card-body">

                <div class="card-top">
                    <div class="card-icon ${scholarship.color}">
                        ${scholarship.code}
                    </div>

                    <button class="bookmark ${saved ? "active" : ""}"
                        data-action="save-scholarship"
                        data-id="${scholarship.id}"
                        aria-label="${tr("حفظ المنحة", "Save scholarship")}"
                        aria-pressed="${saved}">
                        ${saved ? "★" : "☆"}
                    </button>
                </div>

                <div class="card-meta">
                    ${scholarship.flag} ${t(scholarship.country)}
                </div>

                <h3>${t(scholarship.title)}</h3>

                <p>${t(scholarship.description)}</p>

                <div class="badges">
                    <span class="badge">${t(LEVELS[scholarship.level])}</span>
                    <span class="badge">${t(FUNDING[scholarship.funding])}</span>
                </div>

                <div class="card-footer">
                    <div>
                        <small>${tr("موعد افتراضي", "Sample deadline")}</small>
                        ${formatDate(scholarship.deadline)}
                    </div>

                    ${button(
                        "scholarship-details",
                        scholarship.id,
                        tr("التفاصيل", "Details"),
                        "btn-outline btn-small"
                    )}
                </div>

            </div>
        </article>
    `;
}

/* ========================================
   COURSE CARDS
======================================== */

function courseCard(course) {
    const percentage = courseProgress(course);

    return `
        <article class="card">

            <div class="course-cover ${course.color}">
                <strong>${escapeHTML(course.symbol)}</strong>

                <span class="badge">
                    ${t(TOPICS[course.topic])}
                </span>
            </div>

            <div class="card-body">

                <h3>${t(course.title)}</h3>

                <p>${t(course.description)}</p>

                <p class="card-meta">
                    ${course.lessons.length}
                    ${tr("دروس تعليمية", "Lessons")}
                </p>

                <p>${tr("التقدم", "Progress")}: ${percentage}%</p>

                ${progressBar(percentage)}

                <div class="card-footer">

                    <span class="badge">${tr("مجاني", "Free")}</span>

                    ${button(
                        "start-course",
                        course.id,
                        percentage === 100
                            ? tr("مراجعة", "Review")
                            : Object.hasOwn(state.courses, course.id)
                                ? tr("متابعة", "Continue")
                                : tr("ابدأ التعلم", "Start learning"),
                        "btn-small"
                    )}

                </div>

            </div>
        </article>
    `;
}

/* ========================================
   HOME PAGE
======================================== */

function renderHome() {
    const studentName = escapeHTML(state.name || tr("بك", "there"));

    return `

        ${heading(
            tr("مرحباً " + studentName + " 👋", "Hello, " + studentName + " 👋"),
            tr(
                "اكتشف الفرص التعليمية وطوّر مهاراتك ومستقبلك.",
                "Explore educational opportunities and build your future."
            )
        )}

        <section class="hero">

            <div>
                <div class="hero-label">
                    ${tr("التعليم بلا حدود", "EDUCATION WITHOUT BORDERS")}
                </div>

                <h1>
                    ${tr(
                        "مستقبلك يبدأ <span>بفرصة واحدة.</span>",
                        "Your future begins <span>with an opportunity.</span>"
                    )}
                </h1>

                <p>
                    ${tr(
                        "استكشف المنح الدراسية وتعلم مهارات جديدة ونظم رحلتك الأكاديمية من مكان واحد.",
                        "Discover scholarships, develop new skills and organize your academic journey."
                    )}
                </p>

                <div class="actions">
                    <a class="btn btn-light" href="#scholarships">
                        ${tr("استكشف المنح", "Explore scholarships")}
                    </a>

                    <a class="btn btn-outline" href="#courses">
                        ${tr("تصفح الدورات", "Browse courses")}
                    </a>
                </div>

            </div>

            <div class="hero-art" aria-hidden="true">
                <div class="orbit"></div>
                <div class="hero-logo">E✦</div>
                <div class="floating-card float-one">
                    ◇ ${tr("فرص عالمية", "Global opportunities")}
                </div>
                <div class="floating-card float-two">
                    ▤ ${tr("تعلم بلا حدود", "Unlimited learning")}
                </div>
            </div>

        </section>

        ${statCards([
            ["◇", SCHOLARSHIPS.length, tr("منح تجريبية", "Demo scholarships")],
            ["◎", 12, tr("دولة", "Countries")],
            ["▤", COURSES.length, tr("دورات", "Courses")],
            ["✓", Object.keys(state.applications).length, tr("طلباتك", "Your applications")]
        ])}

        ${section(
            tr("استكشف الفرص التعليمية", "Explore opportunities"),
            "scholarships",
            tr("عرض الكل", "View all")
        )}

        <div class="card-grid">
            ${SCHOLARSHIPS.slice(0, 3).map(scholarshipCard).join("")}
        </div>

        ${section(
            tr("طور مهاراتك", "Build your skills"),
            "courses",
            tr("جميع الدورات", "All courses")
        )}

        <div class="card-grid">
            ${COURSES.slice(0, 3).map(courseCard).join("")}
        </div>
    `;
}

/* ========================================
   SCHOLARSHIPS AND FILTERS
======================================== */

function selectOptions(data, selected) {
    return `
        <option value="">${tr("الكل", "All")}</option>

        ${Object.entries(data).map(([key, value]) => `
            <option value="${key}" ${key === selected ? "selected" : ""}>
                ${t(value)}
            </option>
        `).join("")}
    `;
}

function renderScholarships() {

    const countries = Object.fromEntries(
        SCHOLARSHIPS.map(item => [item.code, item.country])
    );

    return `
        ${heading(
            tr("اكتشف المنح الدراسية", "Discover scholarships"),
            tr("ابحث واختر الفرص المناسبة لك.", "Search and filter opportunities.")
        )}

        ${demoNotice()}

        <div class="filters">

            <div class="field">
                <label for="schQuery">${tr("البحث", "Search")}</label>
                <input class="input" id="schQuery"
                    value="${escapeHTML(filters.query)}">
            </div>

            <div class="field">
                <label for="schLevel">${tr("المرحلة", "Degree")}</label>
                <select class="input" id="schLevel">
                    ${selectOptions(LEVELS, filters.level)}
                </select>
            </div>

            <div class="field">
                <label for="schFunding">${tr("التمويل", "Funding")}</label>
                <select class="input" id="schFunding">
                    ${selectOptions(FUNDING, filters.funding)}
                </select>
            </div>

            <div class="field">
                <label for="schCountry">${tr("الدولة", "Country")}</label>
                <select class="input" id="schCountry">
                    ${selectOptions(countries, filters.country)}
                </select>
            </div>

            <div class="field">
                <label for="schSort">${tr("الترتيب", "Sort")}</label>

                <select class="input" id="schSort">
                    <option value="earliest" ${filters.sort === "earliest" ? "selected" : ""}>
                        ${tr("الموعد الأقرب", "Earliest deadline")}
                    </option>

                    <option value="latest" ${filters.sort === "latest" ? "selected" : ""}>
                        ${tr("الموعد الأبعد", "Latest deadline")}
                    </option>

                    <option value="name" ${filters.sort === "name" ? "selected" : ""}>
                        ${tr("الاسم", "Name")}
                    </option>
                </select>
            </div>

            <div class="field">
                <label>${tr("الفلاتر", "Filters")}</label>
                ${button("reset-filters", "", tr("إعادة تعيين", "Reset"), "btn-outline")}
            </div>

        </div>

        <div id="scholarshipResults"></div>
    `;
}

function updateScholarships() {
    const results = SCHOLARSHIPS.filter(item => {

        const searchMatch = matches(filters.query, [
            item.title,
            item.country,
            item.description,
            LEVELS[item.level],
            FUNDING[item.funding]
        ]);

        return searchMatch &&
            (!filters.level || item.level === filters.level) &&
            (!filters.funding || item.funding === filters.funding) &&
            (!filters.country || item.code === filters.country);
    });

    results.sort((a, b) => {
        if (filters.sort === "name") {
            return translate(a.title).localeCompare(translate(b.title));
        }

        return filters.sort === "latest"
            ? b.deadline.localeCompare(a.deadline)
            : a.deadline.localeCompare(b.deadline);
    });

    $("scholarshipResults").innerHTML = `
        <p class="results-count">
            ${results.length} ${tr("نتيجة", "results")}
        </p>

        ${results.length
            ? `<div class="card-grid">${results.map(scholarshipCard).join("")}</div>`
            : emptyState(
                tr("لا توجد نتائج", "No results"),
                tr("جرّب تغيير الفلاتر.", "Try different filters.")
            )
        }
    `;
}

/* ========================================
   SCHOLARSHIP DETAILS
======================================== */

function openScholarship(id) {
    const scholarship = SCHOLARSHIPS.find(item => item.id === id);

    if (!scholarship) return;

    openModal(
        t(scholarship.title),
        `
        ${demoNotice()}

        <p>${scholarship.flag} ${t(scholarship.country)}</p>

        <div class="badges">
            <span class="badge">${t(LEVELS[scholarship.level])}</span>
            <span class="badge">${t(FUNDING[scholarship.funding])}</span>
        </div>

        <p style="margin-top:15px;">
            ${t(scholarship.description)}
        </p>

        <h3 style="margin-top:15px;">
            ${tr("المستندات المقترحة", "Suggested requirements")}
        </h3>

        <ul class="modal-list">
            ${CHECKLIST.map(item => `<li>${t(item)}</li>`).join("")}
        </ul>

        <p>
            ${tr("الموعد الافتراضي", "Sample deadline")}:
            ${formatDate(scholarship.deadline)}
        </p>

        <div class="actions">

            ${Object.hasOwn(state.applications, id)
                ? `<a href="#tracker" class="btn">${tr("متابعة الطلب", "View application")}</a>`
                : button("track-scholarship", id, tr("إضافة للمتابعة", "Add to tracker"))
            }

            ${button("save-scholarship", id,
                state.saved.includes(id)
                    ? tr("إزالة من المفضلة", "Remove saved")
                    : tr("حفظ الفرصة", "Save opportunity"),
                "btn-outline"
            )}

        </div>
        `
    );
}

/* ========================================
   COURSES PAGE
======================================== */

function renderCourses() {
    return `
        ${heading(
            tr("الدورات التعليمية", "Learning courses"),
            tr("تعلم مهارات جديدة واختبر معلوماتك.", "Learn new skills and test your knowledge.")
        )}

        <div class="filters">

            <div class="field">
                <label for="courseQuery">${tr("البحث", "Search")}</label>
                <input id="courseQuery" class="input"
                    value="${escapeHTML(courseFilters.query)}">
            </div>

            <div class="field">
                <label for="courseTopic">${tr("المجال", "Topic")}</label>
                <select id="courseTopic" class="input">
                    ${selectOptions(TOPICS, courseFilters.topic)}
                </select>
            </div>

        </div>

        <div id="courseResults"></div>
    `;
}

function updateCourses() {
    const courses = COURSES.filter(course =>
        matches(courseFilters.query, [
            course.title,
            course.description,
            TOPICS[course.topic]
        ]) &&
        (!courseFilters.topic || course.topic === courseFilters.topic)
    );

    $("courseResults").innerHTML = courses.length
        ? `<div class="card-grid">${courses.map(courseCard).join("")}</div>`
        : emptyState(
            tr("لا توجد دورات", "No courses found"),
            tr("جرّب البحث بكلمات أخرى.", "Try different keywords.")
        );
}

/* ========================================
   LESSONS AND QUIZZES
======================================== */

function renderLesson() {
    const course = COURSES.find(item => item.id === routeParts[0]);

    if (!course) {
        return emptyState(
            tr("الدورة غير موجودة", "Course not found"),
            "",
            "courses",
            tr("العودة للدورات", "Back to courses")
        );
    }

    const index = Math.max(
        0,
        Math.min(course.lessons.length - 1, Number(routeParts[1]) || 0)
    );

    const current = course.lessons[index];
    const completed = getCompleted(course);

    return `

        ${heading(t(course.title), tr("مساحة التعلم", "Learning space"))}

        <div class="lesson-layout">

            <aside class="panel">
                <h2>${tr("محتوى الدورة", "Course content")}</h2>

                <p>${courseProgress(course)}%</p>

                ${progressBar(courseProgress(course))}

                <div class="lesson-navigation">
                    ${course.lessons.map((item, i) => `
                        <button data-action="open-lesson"
                            data-id="${course.id}/${i}"
                            class="${i === index ? "active" : ""}">
                            ${completed.includes(i) ? "✓" : "○"}
                            ${i + 1}. ${t(item.title)}
                        </button>
                    `).join("")}
                </div>
            </aside>

            <article class="panel">

                <h2>${t(current.title)}</h2>

                <p class="lesson-body">${t(current.body)}</p>

                <form id="quizForm"
                    data-course="${course.id}"
                    data-index="${index}">

                    <h3>${tr("اختبر معلوماتك", "Test your knowledge")}</h3>

                    <p style="margin:12px 0;">${t(current.question)}</p>

                    ${current.options.map((option, i) => `
                        <label class="quiz-option">
                            <input type="radio"
                                name="answer"
                                value="${i}"
                                required>
                            ${t(option)}
                        </label>
                    `).join("")}

                    <p class="feedback" id="quizFeedback">
                        ${completed.includes(index)
                            ? tr("✓ تم إكمال هذا الدرس", "✓ Lesson completed")
                            : ""}
                    </p>

                    <button type="submit" class="btn">
                        ${tr("تحقق من الإجابة", "Check answer")}
                    </button>

                </form>

                <div class="actions">

                    ${index > 0
                        ? `<a class="btn btn-outline" href="#lesson/${course.id}/${index - 1}">
                            ${tr("السابق", "Previous")}
                           </a>`
                        : ""}

                    ${index < course.lessons.length - 1
                        ? `<a class="btn btn-outline" href="#lesson/${course.id}/${index + 1}">
                            ${tr("التالي", "Next")}
                           </a>`
                        : `<a class="btn btn-outline" href="#dashboard">
                            ${tr("لوحة الطالب", "Dashboard")}
                           </a>`}

                </div>

            </article>

        </div>

    `;
}

/* ========================================
   SAVED SCHOLARSHIPS
======================================== */

function renderSaved() {
    const saved = SCHOLARSHIPS.filter(item => state.saved.includes(item.id));

    return `
        ${heading(
            tr("المنح المحفوظة", "Saved scholarships"),
            tr("الفرص التي أضفتها إلى المفضلة.", "Your bookmarked opportunities.")
        )}

        ${demoNotice()}

        ${saved.length
            ? `<div class="card-grid">${saved.map(scholarshipCard).join("")}</div>`
            : emptyState(
                tr("لا توجد منح محفوظة", "No saved scholarships"),
                tr("اضغط على النجمة لحفظ الفرص.", "Select the star to save an opportunity."),
                "scholarships",
                tr("استكشف المنح", "Explore scholarships")
            )
        }
    `;
}

/* ========================================
   STUDENT DASHBOARD
======================================== */

function renderDashboard() {
    const enrolled = COURSES.filter(course =>
        Object.hasOwn(state.courses, course.id)
    );

    const completedCourses = enrolled.filter(course =>
        courseProgress(course) === 100
    ).length;

    const completedLessons = enrolled.reduce(
        (sum, course) => sum + getCompleted(course).length,
        0
    );

    const applications = SCHOLARSHIPS.filter(item =>
        Object.hasOwn(state.applications, item.id)
    );

    return `

        ${heading(
            tr("لوحة الطالب", "Student dashboard"),
            tr("تابع تقدمك وإنجازاتك.", "Monitor your progress and achievements.")
        )}

        ${statCards([
            ["☆", state.saved.length, tr("منح محفوظة", "Saved scholarships")],
            ["✓", applications.length, tr("طلبات", "Applications")],
            ["▤", completedLessons, tr("دروس مكتملة", "Lessons completed")],
            ["✦", completedCourses, tr("دورات مكتملة", "Courses completed")]
        ])}

        <div class="two-columns">

            <section class="panel">
                <h2>${tr("تقدمك التعليمي", "Learning progress")}</h2>

                ${enrolled.length ? enrolled.map(course => `
                    <div class="list-row">
                        <div>
                            <strong>${t(course.title)}</strong>
                            <p>${courseProgress(course)}%</p>
                            ${progressBar(courseProgress(course))}
                        </div>

                        ${button("start-course", course.id, tr("متابعة", "Continue"), "btn-small")}
                    </div>
                `).join("") : `<p>${tr("لم تبدأ دورة بعد.", "You have not started a course yet.")}</p>`}
            </section>

            <section class="panel">
                <h2>${tr("طلبات المنح", "Scholarship applications")}</h2>

                ${applications.length ? applications.map(item => `
                    <div class="list-row">
                        <div>
                            <strong>${t(item.title)}</strong>
                            <p>${formatDate(item.deadline)}</p>
                        </div>

                        <span class="badge">
                            ${t(STATUSES[state.applications[item.id]?.status] || STATUSES.planning)}
                        </span>
                    </div>
                `).join("") : `<p>${tr("لا توجد طلبات.", "No applications yet.")}</p>`}
            </section>

            <section class="panel">
                <h2>${tr("هدفي الدراسي", "My learning goal")}</h2>

                <p>${escapeHTML(state.goal || tr("حدد هدفك في الإعدادات.", "Set your goal in settings."))}</p>

                <div class="actions">
                    <a class="btn btn-outline" href="#settings">
                        ${tr("تعديل الهدف", "Edit goal")}
                    </a>
                </div>
            </section>

        </div>
    `;
}

/* ========================================
   APPLICATION TRACKER
======================================== */

function renderTracker() {
    const applications = SCHOLARSHIPS.filter(item =>
        Object.hasOwn(state.applications, item.id)
    );

    return `
        ${heading(
            tr("متابعة طلبات المنح", "Application tracker"),
            tr("نظم مستنداتك ومراحل التقديم.", "Organize documents and application stages.")
        )}

        ${demoNotice()}

        ${applications.length ? applications.map(item => {

            const application = state.applications[item.id];

            const checked = Array.isArray(application.checked)
                ? application.checked
                : [];

            const percentage = Math.round(
                checked.length / CHECKLIST.length * 100
            );

            return `
                <article class="panel tracker-card">

                    <div class="section-heading" style="margin:0 0 15px;">
                        <h2>${t(item.title)}</h2>

                        ${button("remove-application", item.id,
                            tr("حذف", "Remove"), "btn-danger btn-small")}
                    </div>

                    <p>
                        ${tr("نسبة تجهيز المستندات", "Document preparation")}:
                        ${percentage}%
                    </p>

                    ${progressBar(percentage)}

                    <div class="two-columns" style="margin-top:15px;">

                        <div class="checklist">

                            ${CHECKLIST.map((task, index) => `
                                <label>
                                    <input type="checkbox"
                                        data-check="${index}"
                                        data-id="${item.id}"
                                        ${checked.includes(index) ? "checked" : ""}>
                                    ${t(task)}
                                </label>
                            `).join("")}

                        </div>

                        <div class="form-stack">

                            <div class="field">
                                <label>${tr("حالة الطلب", "Application status")}</label>

                                <select class="input" data-status="${item.id}">
                                    ${Object.entries(STATUSES).map(([key, value]) => `
                                        <option value="${key}" ${application.status === key ? "selected" : ""}>
                                            ${t(value)}
                                        </option>
                                    `).join("")}
                                </select>
                            </div>

                            <div class="field">
                                <label>
                                    ${tr("ملاحظات شخصية بدون بيانات حساسة", "Personal notes without sensitive data")}
                                </label>

                                <textarea class="input" id="note-${item.id}" maxlength="500">${escapeHTML(application.note || "")}</textarea>
                            </div>

                            ${button("save-note", item.id,
                                tr("حفظ الملاحظات", "Save notes"),
                                "btn-outline")}
                        </div>

                    </div>
                </article>
            `;
        }).join("") : emptyState(
            tr("لا توجد طلبات", "No applications yet"),
            tr("أضف فرصة من صفحة المنح.", "Add an opportunity from the scholarship catalog."),
            "scholarships",
            tr("تصفح المنح", "Browse scholarships")
        )}
    `;
}

/* ========================================
   RESOURCES
======================================== */

function renderResources() {
    return `

        ${heading(
            tr("المكتبة التعليمية", "Resource library"),
            tr("أدلة تساعدك على تطوير مستقبلك الأكاديمي.", "Guides for your academic future.")
        )}

        <div class="card-grid">

            ${RESOURCES.map(resource => `
                <article class="card">

                    <div class="card-body">
                        <div class="card-icon mint">${resource.icon}</div>

                        <h3>${t(resource.title)}</h3>

                        <p>${t(resource.description)}</p>

                        <div class="card-footer">
                            ${button("open-resource", resource.id,
                                tr("قراءة الدليل", "Read guide"), "btn-outline")}
                        </div>
                    </div>

                </article>
            `).join("")}

        </div>
    `;
}

/* ========================================
   SETTINGS
======================================== */

function renderSettings() {
    return `

        ${heading(
            tr("الإعدادات", "Settings"),
            tr("إدارة ملفك المحلي وتخصيص المنصة.", "Manage your local profile and preferences.")
        )}

        <div class="two-columns">

            <section class="panel">

                <h2>${tr("الملف الشخصي", "Student profile")}</h2>

                <form id="profileForm" class="form-stack">

                    <div class="field">
                        <label for="profileName">${tr("اسم العرض", "Display name")}</label>
                        <input class="input" id="profileName" maxlength="70"
                            value="${escapeHTML(state.name)}">
                    </div>

                    <div class="field">
                        <label for="profileGoal">${tr("الهدف الدراسي", "Learning goal")}</label>
                        <textarea class="input" id="profileGoal" maxlength="180">${escapeHTML(state.goal)}</textarea>
                    </div>

                    <button type="submit" class="btn">
                        ${tr("حفظ الملف", "Save profile")}
                    </button>

                </form>

            </section>

            <section class="panel">

                <h2>${tr("المظهر والبيانات", "Appearance & data")}</h2>

                <p>
                    ${tr(
                        "يتم حفظ البيانات داخل المتصفح فقط. لا يوجد حساب حقيقي أو خادم.",
                        "Data is saved only in your browser. There is no real account or server."
                    )}
                </p>

                <div class="actions">

                    ${button("export-data", "",
                        tr("تصدير بياناتي", "Export my data"),
                        "btn-outline")}

                    ${button("reset-data", "",
                        tr("مسح البيانات", "Clear data"),
                        "btn-danger")}

                </div>

            </section>

        </div>
    `;
}

/* ========================================
   SEARCH
======================================== */

function renderSearch() {
    let query = "";

    try {
        query = decodeURIComponent(routeParts.join("/"));
    } catch {
        query = routeParts.join("/");
    }

    const scholarships = SCHOLARSHIPS.filter(item =>
        matches(query, [item.title, item.country, item.description])
    );

    const courses = COURSES.filter(item =>
        matches(query, [item.title, item.description])
    );

    return `
        ${heading(
            tr("نتائج البحث", "Search results"),
            escapeHTML(query)
        )}

        ${scholarships.length ? `
            ${section(tr("المنح الدراسية", "Scholarships"))}
            ${demoNotice()}
            <div class="card-grid">
                ${scholarships.map(scholarshipCard).join("")}
            </div>
        ` : ""}

        ${courses.length ? `
            ${section(tr("الدورات", "Courses"))}
            <div class="card-grid">
                ${courses.map(courseCard).join("")}
            </div>
        ` : ""}

        ${!scholarships.length && !courses.length
            ? emptyState(tr("لا توجد نتائج", "No results"), tr("جرّب كلمة أخرى.", "Try another keyword."))
            : ""}
    `;
}

/* ========================================
   ABOUT PAGE
======================================== */

function renderAbout() {
    return `
        ${heading(
            tr("حول EduBridge", "About EduBridge"),
            tr("جسور التعليم والفرص.", "Connecting education and opportunity.")
        )}

        <div class="panel">
            <h2>${tr("رؤيتنا", "Our vision")}</h2>

            <p>${tr(
                "مساعدة الطلاب على اكتشاف الفرص وتطوير المهارات وإدارة رحلتهم التعليمية.",
                "Help students discover opportunities, develop skills and manage their learning journeys."
            )}</p>

            <div style="margin-top:20px;">
                ${demoNotice()}
            </div>

            <p>${tr(
                "هذه النسخة مشروع تعليمي ثابت ولا تحتوي على تسجيل دخول حقيقي أو تقديم طلبات فعلي أو شهادات معتمدة.",
                "This is an educational static project without real authentication, application submission or accredited certificates."
            )}</p>
        </div>
    `;
}

/* ========================================
   MODAL, TOAST & MOBILE MENU
======================================== */

function openModal(title, content) {
    $("modalContent").innerHTML = `
        <div class="modal-heading">
            <h2>${title}</h2>
            <button class="icon-button" data-action="close-modal"
                aria-label="${tr("إغلاق", "Close")}">×</button>
        </div>
        ${content}
    `;

    if (!$("modal").open) $("modal").showModal();
}

function closeModal() {
    if ($("modal").open) $("modal").close();
}

$("modal").addEventListener("click", event => {
    if (event.target === $("modal")) closeModal();
});

function showToast(message) {
    $("toast").textContent = message;
    $("toast").hidden = false;

    clearTimeout(toastTimer);

    toastTimer = setTimeout(() => {
        $("toast").hidden = true;
    }, 3000);
}

function closeMenu() {
    $("sidebar").classList.remove("open");
    $("overlay").hidden = true;
}

$("menuButton").addEventListener("click", () => {
    const open = $("sidebar").classList.toggle("open");
    $("overlay").hidden = !open;
});

$("overlay").addEventListener("click", closeMenu);

/* ========================================
   BUTTON EVENTS
======================================== */

document.addEventListener("click", event => {

    const element = event.target.closest("[data-action]");

    if (!element) return;

    const { action, id } = element.dataset;

    switch (action) {

        case "save-scholarship":

            if (!SCHOLARSHIPS.some(item => item.id === id)) return;

            if (state.saved.includes(id)) {
                state.saved = state.saved.filter(item => item !== id);

                showToast(tr("تمت الإزالة من المفضلة", "Removed from saved"));
            } else {
                state.saved.push(id);

                showToast(tr("تم حفظ المنحة", "Scholarship saved"));
            }

            saveState();
            render();

            if ($("modal").open) openScholarship(id);

            break;

        case "scholarship-details":
            openScholarship(id);
            break;

        case "close-modal":
            closeModal();
            break;

        case "reset-filters":

            Object.assign(filters, {
                query: "",
                level: "",
                funding: "",
                country: "",
                sort: "earliest"
            });

            render();
            break;

        case "track-scholarship":

            if (!SCHOLARSHIPS.some(item => item.id === id)) return;

            if (!Object.hasOwn(state.applications, id)) {
                state.applications[id] = {
                    status: "planning",
                    checked: [],
                    note: ""
                };
            }

            saveState();
            closeModal();
            go("tracker");

            showToast(tr("تمت الإضافة للمتابعة", "Added to application tracker"));

            break;

        case "remove-application":

            if (confirm(tr("هل تريد إزالة الطلب؟", "Remove this application?"))) {
                delete state.applications[id];
                saveState();
                render();
            }

            break;

        case "save-note":

            if (state.applications[id]) {
                state.applications[id].note = $("note-" + id).value.slice(0, 500);
                saveState();
                showToast(tr("تم حفظ الملاحظات", "Notes saved"));
            }

            break;

        case "start-course": {

            const course = COURSES.find(item => item.id === id);

            if (!course) return;

            if (!Object.hasOwn(state.courses, id)) {
                state.courses[id] = [];
                saveState();
            }

            const next = course.lessons.findIndex(
                (_, index) => !getCompleted(course).includes(index)
            );

            go("lesson/" + id + "/" + Math.max(0, next));

            break;
        }

        case "open-lesson":
            go("lesson/" + id);
            break;

        case "open-resource": {

            const resource = RESOURCES.find(item => item.id === id);

            if (!resource) return;

            openModal(
                t(resource.title),
                `<ol class="modal-list">
                    ${resource.items.map(item => `<li>${t(item)}</li>`).join("")}
                 </ol>`
            );

            break;
        }

        case "export-data": {

            const file = new Blob(
                [JSON.stringify(state, null, 2)],
                { type: "application/json" }
            );

            const url = URL.createObjectURL(file);
            const anchor = document.createElement("a");

            anchor.href = url;
            anchor.download = "edubridge-data.json";

            document.body.appendChild(anchor);
            anchor.click();
            anchor.remove();

            setTimeout(() => URL.revokeObjectURL(url), 1000);

            break;
        }

        case "reset-data":

            if (confirm(tr(
                "هل تريد مسح جميع بياناتك؟",
                "Clear all your data?"
            ))) {

                const { language, theme } = state;

                state = {
                    ...defaultState(),
                    language,
                    theme
                };

                saveState();
                render();

                showToast(tr("تم مسح البيانات", "Data cleared"));
            }

            break;
    }
});

/* ========================================
   FORM EVENTS
======================================== */

document.addEventListener("submit", event => {

    if (event.target.id === "globalSearch") {

        event.preventDefault();

        const query = $("searchInput").value.trim();

        if (query) {
            go("search/" + encodeURIComponent(query));
        } else {
            go("scholarships");
        }
    }

    if (event.target.id === "profileForm") {

        event.preventDefault();

        state.name = $("profileName").value.trim().slice(0, 70);
        state.goal = $("profileGoal").value.trim().slice(0, 180);

        saveState();

        showToast(tr("تم حفظ الملف", "Profile saved"));
    }

    if (event.target.id === "quizForm") {

        event.preventDefault();

        const form = event.target;

        const course = COURSES.find(
            item => item.id === form.dataset.course
        );

        const index = Number(form.dataset.index);
        const current = course?.lessons[index];

        const answer = new FormData(form).get("answer");

        if (!current || answer === null) return;

        if (Number(answer) === current.answer) {

            const completed = getCompleted(course);

            if (!completed.includes(index)) {
                completed.push(index);
            }

            state.courses[course.id] = completed;

            saveState();
            render();

            $("quizFeedback").textContent = tr(
                "إجابة صحيحة! تم حفظ تقدمك.",
                "Correct answer! Your progress has been saved."
            );

        } else {

            $("quizFeedback").textContent = tr(
                "إجابة غير صحيحة. حاول مرة أخرى.",
                "Incorrect answer. Try again."
            );
        }
    }
});

/* ========================================
   LIVE FILTER EVENTS
======================================== */

document.addEventListener("input", event => {

    if (event.target.id === "schQuery") {
        filters.query = event.target.value;
        updateScholarships();
    }

    if (event.target.id === "courseQuery") {
        courseFilters.query = event.target.value;
        updateCourses();
    }

    if (event.target.id.startsWith("note-")) {
        const id = event.target.id.slice(5);

        if (state.applications[id]) {
            state.applications[id].note = event.target.value.slice(0, 500);
            saveState();
        }
    }
});

document.addEventListener("change", event => {

    const target = event.target;

    const filterNames = {
        schLevel: "level",
        schFunding: "funding",
        schCountry: "country",
        schSort: "sort"
    };

    if (filterNames[target.id]) {
        filters[filterNames[target.id]] = target.value;
        updateScholarships();
    }

    if (target.id === "courseTopic") {
        courseFilters.topic = target.value;
        updateCourses();
    }

    if (target.dataset.check !== undefined) {

        const id = target.dataset.id;
        const index = Number(target.dataset.check);
        const application = state.applications[id];

        if (!application) return;

        const checked = new Set(application.checked || []);

        if (target.checked) {
            checked.add(index);
        } else {
            checked.delete(index);
        }

        application.checked = [...checked];

        saveState();
        render();
    }

    if (target.dataset.status) {

        const application = state.applications[target.dataset.status];

        if (application && Object.hasOwn(STATUSES, target.value)) {

            application.status = target.value;

            saveState();

            showToast(tr("تم تحديث الحالة", "Application status updated"));
        }
    }
});

/* ========================================
   INITIALIZATION
======================================== */

route();
