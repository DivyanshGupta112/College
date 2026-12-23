/* UI helpers: zoomable map + quick-search chips.
   Does not touch script.js; it only uses the existing form and input. */
(function () {
    'use strict';

    /* ---------- Quick search chips ---------- */
    var chips = document.getElementById('quickChips');
    var input = document.getElementById('searchInput');
    var form = document.getElementById('searchForm');

    if (chips && input && form) {
        chips.addEventListener('click', function (e) {
            var btn = e.target.closest('.chip');
            if (!btn) return;
            input.value = btn.getAttribute('data-query') || btn.textContent;
            if (form.requestSubmit) {
                form.requestSubmit();
            } else {
                form.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
            }
            var list = document.getElementById('directory');
            if (list) list.scrollIntoView({ behavior: 'smooth' });
        });
    }

    /* ---------- Zoomable map ---------- */
    var viewport = document.getElementById('mapViewport');
    var stage = document.getElementById('mapStage');
    if (!viewport || !stage) return;

    var MIN = 1, MAX = 8;
    var scale = 1, tx = 0, ty = 0;
    var pointers = new Map();
    var lastPinch = 0;
    var moved = false;

    function clamp() {
        var w = viewport.clientWidth;
        var h = viewport.clientHeight;
        // keep the map covering the viewport
        tx = Math.min(0, Math.max(w - w * scale, tx));
        ty = Math.min(0, Math.max(h - h * scale, ty));
        if (scale <= MIN) { tx = 0; ty = 0; }
    }

    function apply() {
        clamp();
        stage.style.transform = 'translate(' + tx + 'px,' + ty + 'px) scale(' + scale + ')';
    }

    // zoom around a point (px, py) given in viewport coordinates
    function zoomAt(factor, px, py) {
        var next = Math.min(MAX, Math.max(MIN, scale * factor));
        var k = next / scale;
        tx = px - (px - tx) * k;
        ty = py - (py - ty) * k;
        scale = next;
        apply();
    }

    function centre() {
        return { x: viewport.clientWidth / 2, y: viewport.clientHeight / 2 };
    }

    function local(e) {
        var r = viewport.getBoundingClientRect();
        return { x: e.clientX - r.left, y: e.clientY - r.top };
    }

    // buttons
    var zin = document.getElementById('zoomIn');
    var zout = document.getElementById('zoomOut');
    var zreset = document.getElementById('zoomReset');
    if (zin) zin.addEventListener('click', function () { var c = centre(); zoomAt(1.4, c.x, c.y); });
    if (zout) zout.addEventListener('click', function () { var c = centre(); zoomAt(1 / 1.4, c.x, c.y); });
    if (zreset) zreset.addEventListener('click', function () { scale = 1; tx = 0; ty = 0; apply(); });

    // Ctrl / Cmd + wheel (and trackpad pinch) to zoom; plain wheel keeps scrolling the page
    viewport.addEventListener('wheel', function (e) {
        if (!e.ctrlKey && !e.metaKey) return;
        e.preventDefault();
        var p = local(e);
        zoomAt(e.deltaY < 0 ? 1.15 : 1 / 1.15, p.x, p.y);
    }, { passive: false });

    // double-click to zoom in
    viewport.addEventListener('dblclick', function (e) {
        var p = local(e);
        zoomAt(scale >= MAX ? 1 / scale : 1.8, p.x, p.y);
    });

    // drag to pan, two fingers to pinch
    viewport.addEventListener('pointerdown', function (e) {
        viewport.setPointerCapture(e.pointerId);
        pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
        moved = false;
        if (pointers.size === 2) lastPinch = pinchDistance();
        viewport.classList.add('is-dragging');
    });

    viewport.addEventListener('pointermove', function (e) {
        if (!pointers.has(e.pointerId)) return;
        var prev = pointers.get(e.pointerId);
        pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

        if (pointers.size === 2) {
            var d = pinchDistance();
            if (lastPinch) {
                var mid = pinchCentre();
                zoomAt(d / lastPinch, mid.x, mid.y);
            }
            lastPinch = d;
        } else if (pointers.size === 1) {
            tx += e.clientX - prev.x;
            ty += e.clientY - prev.y;
            moved = true;
            apply();
        }
    });

    function endPointer(e) {
        pointers.delete(e.pointerId);
        if (pointers.size < 2) lastPinch = 0;
        if (pointers.size === 0) viewport.classList.remove('is-dragging');
    }
    viewport.addEventListener('pointerup', endPointer);
    viewport.addEventListener('pointercancel', endPointer);

    function pinchPoints() {
        var arr = Array.from(pointers.values());
        return arr.slice(0, 2);
    }
    function pinchDistance() {
        var p = pinchPoints();
        return Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y);
    }
    function pinchCentre() {
        var p = pinchPoints();
        var r = viewport.getBoundingClientRect();
        return { x: (p[0].x + p[1].x) / 2 - r.left, y: (p[0].y + p[1].y) / 2 - r.top };
    }

    // keyboard support when the map has focus
    viewport.setAttribute('tabindex', '0');
    viewport.addEventListener('keydown', function (e) {
        var step = 40, c = centre();
        if (e.key === '+' || e.key === '=') zoomAt(1.3, c.x, c.y);
        else if (e.key === '-') zoomAt(1 / 1.3, c.x, c.y);
        else if (e.key === '0') { scale = 1; tx = 0; ty = 0; apply(); }
        else if (e.key === 'ArrowLeft') { tx += step; apply(); }
        else if (e.key === 'ArrowRight') { tx -= step; apply(); }
        else if (e.key === 'ArrowUp') { ty += step; apply(); }
        else if (e.key === 'ArrowDown') { ty -= step; apply(); }
        else return;
        e.preventDefault();
    });

    // viewport height comes from CSS aspect-ratio, so it never depends on the image loading
    window.addEventListener('resize', apply);

    // show a clear message if the map file cannot be loaded
    var img = stage.querySelector('img');
    if (img) {
        var showError = function () {
            var msg = document.createElement('div');
            msg.className = 'map-error';
            msg.textContent = 'Map image not found: ' + img.getAttribute('src') +
                '. Put college-map.svg in the same folder as index.html on your server.';
            stage.replaceChildren(msg);
        };
        img.addEventListener('error', showError);
        if (img.complete && img.naturalWidth === 0) showError();
    }
})();
