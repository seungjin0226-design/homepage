// 스크롤 등장 효과와 휴대폰 메뉴
document.documentElement.classList.add('js');

// 새 페이지는 항상 맨 위에서 시작 (#위치로 이동하는 링크는 제외)
if ('scrollRestoration' in history) { history.scrollRestoration = 'manual'; }
function toTop() { if (!location.hash) { window.scrollTo(0, 0); } }
window.addEventListener('pageshow', toTop);
window.addEventListener('load', toTop);

document.addEventListener('DOMContentLoaded', function () {
  var items = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.12 });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add('in'); });
  }

  // 이벤트 팝업 (여러 개를 함께 띄움, 팝업마다 기간·오늘 하루 보지 않기 따로 적용)
  var pop = document.getElementById('event-pop');
  if (pop) {
    var today = new Date(); var ymd = today.getFullYear() + '-' + ('0' + (today.getMonth() + 1)).slice(-2) + '-' + ('0' + today.getDate()).slice(-2);
    var boxes = [].slice.call(pop.querySelectorAll('.pop-box'));
    var refresh = function () {
      var open = boxes.filter(function (b) { return !b.hidden; });
      pop.classList.toggle('pop-multi', open.length > 1);
      if (!open.length) { pop.hidden = true; document.body.classList.remove('pop-open'); }
      return open;
    };
    boxes.forEach(function (box) {
      var key = 'pop-hide-' + box.getAttribute('data-pop-id');
      var until = box.getAttribute('data-until');
      var hidden = false;
      try { hidden = localStorage.getItem(key) === ymd; } catch (e) {}
      box.hidden = !((!until || ymd <= until) && !hidden);
      var closeBox = function () { box.hidden = true; refresh(); };
      box.querySelectorAll('[data-pop-close]').forEach(function (b) { b.addEventListener('click', closeBox); });
      var t = box.querySelector('[data-pop-today]');
      if (t) t.addEventListener('click', function () { try { localStorage.setItem(key, ymd); } catch (e) {} closeBox(); });
    });
    var open = refresh();
    if (open.length) {
      pop.hidden = false; document.body.classList.add('pop-open');
      var first = open[0].querySelector('[data-pop-close]'); if (first) first.focus();
    }
    var closeAll = function () { pop.hidden = true; document.body.classList.remove('pop-open'); };
    pop.addEventListener('click', function (e) { if (e.target === pop || e.target.classList.contains('pop-list')) closeAll(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !pop.hidden) closeAll(); });
  }

  // 가격 분류 탭
  document.querySelectorAll('.ctabs').forEach(function (list) {
    var tabs = [].slice.call(list.querySelectorAll('[role="tab"]'));
    var show = function (tab, focus) {
      tabs.forEach(function (t) {
        var on = t === tab;
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        t.tabIndex = on ? 0 : -1;
        document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
      });
      if (focus) tab.focus();
    };
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { show(t); });
      t.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowRight') show(tabs[(i + 1) % tabs.length], true);
        if (e.key === 'ArrowLeft') show(tabs[(i - 1 + tabs.length) % tabs.length], true);
      });
    });
    var fromHash = tabs.filter(function (t) { return location.hash === '#' + t.getAttribute('aria-controls'); })[0];
    show(fromHash || tabs[0]);
  });

  var btn = document.querySelector('.menu-btn');
  var nav = document.getElementById('mobile-nav');
  if (btn && nav) {
    btn.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      btn.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기');
    });
  }
});
