/** components 경로 */
function componentUrl(file) {
    var inPages = (location.pathname || "").indexOf("/pages/") !== -1;
    return (inPages ? "../components/" : "/components/") + file;
}

/** 모바일 메뉴 — components/mobile-menu.html */
function mountMobileMenu(done) {
    var header = document.getElementById("header");
    if (!header) {
        if (done) done();
        return;
    }

    var existing = document.getElementById("mobileMenu");
    if (existing) existing.remove();

    $.get(componentUrl("mobile-menu.html?v=37"))
        .done(function (mobileHtml) {
            header.insertAdjacentHTML("beforeend", mobileHtml);
            if (done) done();
        })
        .fail(function () {
            console.error("loadHeader: mobile-menu.html 로드 실패");
            if (done) done();
        });
}

/**
 * header.html → #header (PC 메뉴는 파일 안 #desktopNav 그대로)
 * 한 루트로 감싸 DOMParser 사용 — innerHTML 분리 삽입 시 메뉴 잘림 방지
 */
function mountHeaderFromSource(html) {
    var slot = document.getElementById("header");
    if (!slot) return;

    var doc = new DOMParser().parseFromString(
        '<div id="header-mount-root">' + html + "</div>",
        "text/html"
    );
    var root = doc.getElementById("header-mount-root");

    slot.replaceChildren();

    if (root) {
        Array.prototype.forEach.call(root.childNodes, function (node) {
            if (node.nodeType === Node.COMMENT_NODE) return;
            if (node.nodeType === Node.ELEMENT_NODE && node.id === "mobileMenu") return;
            slot.appendChild(node.cloneNode(true));
        });
    }

    function afterPcNav() {
        mountMobileMenu(initHeader);
    }

    var desktopNav = document.getElementById("desktopNav");
    if (!desktopNav || !desktopNav.querySelector('[data-nav="partners"]')) {
        $("#desktopNav").load(componentUrl("desktop-nav.html?v=37"), afterPcNav);
        return;
    }

    afterPcNav();
}

/** components/header.html + mobile-menu.html (+ 필요 시 desktop-nav.html) */
function loadHeader() {
    $.get(componentUrl("header.html?v=37"))
        .done(function (html) {
            mountHeaderFromSource(html);
        })
        .fail(function () {
            console.error("loadHeader: components/header.html 로드 실패");
        });
}

/** 헤더 초기화 — #header 하나만 사용  */
function initHeader() {
    var header = document.getElementById("header");
    if (!header) return;

    header.classList.add("header-wrap");

    if (!document.querySelector(".page-landing")) {
        header.classList.add("header--subpage");
    }

    $(document)
        .off("click.poseidonHeader", "#menuOpenBtn")
        .on("click.poseidonHeader", "#menuOpenBtn", function () {
            $("#header").toggleClass("header--nav-open");
            $("body").toggleClass("is-nav-open");
        });

    $(document)
        .off("click.poseidonHeader", "#mobileMenu .menu-toggle")
        .on("click.poseidonHeader", "#mobileMenu .menu-toggle", function (e) {
            e.preventDefault();
            $(this).closest(".menu-item").toggleClass("open").siblings(".has-sub").removeClass("open");
        });
}

/** architecture.html: 가로 넘침 시에만 커스텀 스크롤바 */
function initArchitectureHScroll() {
    var nodes = Array.prototype.slice.call(document.querySelectorAll(".architecture-hscroll"));
    if (!nodes.length) return;

    function updateProgress(el) {
        var shell = el.closest(".architecture-hscroll-shell");
        if (!shell) return;
        var track = shell.querySelector(".architecture-hscroll-progress__track");
        var thumb = shell.querySelector(".architecture-hscroll-progress__thumb");
        if (!track || !thumb) return;

        var trackWidth = track.clientWidth;
        var scrollWidth = el.scrollWidth;
        var clientWidth = el.clientWidth;
        var maxScroll = scrollWidth - clientWidth;
        if (maxScroll <= 0 || trackWidth <= 0) {
            thumb.style.width = "";
            thumb.style.transform = "";
            return;
        }

        var thumbWidth = Math.max((clientWidth / scrollWidth) * trackWidth, 48);
        var maxOffset = Math.max(trackWidth - thumbWidth, 0);
        var offset = maxScroll > 0 ? (el.scrollLeft / maxScroll) * maxOffset : 0;

        thumb.style.width = thumbWidth + "px";
        thumb.style.transform = "translateX(" + offset + "px)";
    }

    function updateAll() {
        nodes.forEach(function (el) {
            var hasOverflow = el.scrollWidth > el.clientWidth + 1;
            el.classList.toggle("architecture-hscroll--scrollable", hasOverflow);
            if (hasOverflow) updateProgress(el);
        });
    }

    nodes.forEach(function (el) {
        el.addEventListener(
            "scroll",
            function () {
                if (el.classList.contains("architecture-hscroll--scrollable")) {
                    updateProgress(el);
                }
            },
            { passive: true }
        );

        var inner = el.querySelector("[data-architecture-hscroll-inner]");
        if (inner && typeof ResizeObserver !== "undefined") {
            var ro = new ResizeObserver(function () {
                window.requestAnimationFrame(updateAll);
            });
            ro.observe(el);
            ro.observe(inner);
        }

        var shell = el.closest(".architecture-hscroll-shell");
        var track = shell && shell.querySelector(".architecture-hscroll-progress__track");
        if (track && typeof ResizeObserver !== "undefined") {
            var trackRo = new ResizeObserver(function () {
                window.requestAnimationFrame(function () {
                    if (el.classList.contains("architecture-hscroll--scrollable")) {
                        updateProgress(el);
                    }
                });
            });
            trackRo.observe(track);
        }
    });

    updateAll();
    window.addEventListener("resize", updateAll, { passive: true });
    if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(updateAll);
    }
    window.addEventListener("load", updateAll, { passive: true });
}

/** 랜딩 데이터센터 탭 — 인라인 display 없음 */
function initDataCenterTabs() {
    var list = document.getElementById("dc-tab-list");
    var mainImg = document.getElementById("dc-main-image");
    if (!list || !mainImg) return;

    var tabs = list.querySelectorAll('button[role="tab"][data-dc-index]');
    if (!tabs.length) return;

    function pad2(n) {
        return n < 10 ? "0" + n : String(n);
    }

    function setActive(selected) {
        var selectedIdx = parseInt(selected.getAttribute("data-dc-index"), 10);
        if (isNaN(selectedIdx)) selectedIdx = 0;

        tabs.forEach(function (tab, i) {
            var on = tab === selected;
            tab.setAttribute("aria-selected", on ? "true" : "false");

            var title = tab.querySelector(".dc-tab-title");
            if (title) {
                title.classList.toggle("text-[#4d97ff]", on);
                title.classList.toggle("text-white", !on);
            }

            var icon = tab.querySelector(".dc-tab-icon");
            if (icon) {
                var num = pad2(i + 1);
                icon.src = "/images/icon_dc_" + (on ? "active" : "off") + "_" + num + ".png";
            }
        });

        var src = selected.getAttribute("data-main-src");
        if (src) mainImg.setAttribute("src", src);
    }

    tabs.forEach(function (tab) {
        tab.addEventListener("click", function () {
            setActive(tab);
        });
    });
}

/** members.html 멘토 필터 */
function initMentorFilters() {
    var grid = document.getElementById("mentor-grid");
    if (!grid) return;

    var empty = document.getElementById("mentor-empty");
    var cards = grid.querySelectorAll(".mentor-card");

    function applyFilter(key) {
        var visible = 0;
        cards.forEach(function (card) {
            var cats = (card.getAttribute("data-categories") || "").split(/\s+/);
            var show = key === "all" || cats.indexOf(key) !== -1;
            card.classList.toggle("hidden", !show);
            if (show) visible++;
        });
        if (empty) {
            empty.classList.toggle("hidden", visible !== 0);
        }
    }

    function bindControls(root) {
        if (!root) return;
        var controls = root.querySelectorAll("[data-mentor-filter]");
        controls.forEach(function (btn) {
            btn.addEventListener("click", function () {
                var key = btn.getAttribute("data-mentor-filter") || "all";
                document.querySelectorAll("[data-mentor-filter]").forEach(function (b) {
                    var active = (b.getAttribute("data-mentor-filter") || "all") === key;
                    b.classList.toggle("is-active", active);
                    if (b.classList.contains("poseidon-members-tab")) {
                        b.setAttribute("aria-selected", active ? "true" : "false");
                    }
                });
                applyFilter(key);
            });
        });
    }

    bindControls(document.querySelector(".poseidon-members-sidenav"));
    bindControls(document.querySelector(".poseidon-members-mentors-main"));
    applyFilter("all");
}

$(document).ready(function () {
    loadHeader();
    $("#footer").load(componentUrl("footer.html"));
    $("#pagination").load(componentUrl("pagination.html"));
    $("#top_menu").load(componentUrl("top_menu.html"));
    $("#side_menu").load(componentUrl("side_menu.html"));

    initArchitectureHScroll();
    initDataCenterTabs();
    initMentorFilters();
});
