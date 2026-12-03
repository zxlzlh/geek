(function () {
  var contentEl = document.getElementById('content');
  var sidebarEl = document.getElementById('sidebar');
  var topnavEl = document.getElementById('topnav');
  var bannerEl = document.getElementById('banner');
  var backTopBtn = document.getElementById('backTop');

  // 顶部栏目 -> 左侧分组 的映射；home 显示全部分组
  var NAV_TO_GROUP = {
    nature: 'nature',
    history: 'history',
    food: 'food',
    about: 'about'
  };

  // 支持的图片格式，按优先级排列
  var IMG_EXT = ['svg', 'png', 'jpg', 'jpeg', 'webp', 'gif', 'avif', 'bmp'];

  // 顶部导航高亮
  function syncTopnav(view) {
    var v = VIEWS[view];
    var nav = v ? v.nav : 'home';
    var links = topnavEl.querySelectorAll('.topnav-link');
    for (var i = 0; i < links.length; i++) {
      var lv = links[i].getAttribute('data-view');
      links[i].classList.toggle('active', lv === nav);
    }
  }

  // 左侧分组显隐
  function syncSidebar(view) {
    var v = VIEWS[view];
    var nav = v ? v.nav : 'home';
    var groups = sidebarEl.querySelectorAll('.side-group');
    var links = sidebarEl.querySelectorAll('.side-link');

    if (nav === 'home') {
      // 首页：显示全部分组
      for (var g = 0; g < groups.length; g++) groups[g].style.display = '';
      for (var l = 0; l < links.length; l++) links[l].style.display = '';
    } else {
      // 非首页：只显示当前栏目对应的分组
      var showGroup = NAV_TO_GROUP[nav] || nav;
      for (var g2 = 0; g2 < groups.length; g2++) {
        var gg = groups[g2].getAttribute('data-group');
        groups[g2].style.display = (gg === showGroup) ? '' : 'none';
      }
      for (var l2 = 0; l2 < links.length; l2++) {
        var lg = links[l2].getAttribute('data-group');
        links[l2].style.display = (lg === showGroup) ? '' : 'none';
      }
    }

    // 高亮当前条目
    for (var l3 = 0; l3 < links.length; l3++) {
      links[l3].classList.toggle('active', links[l3].getAttribute('data-view') === view);
    }
  }

  // 横幅
  function renderBanner(view) {
    var v = VIEWS[view];
    var img = (v && v.card) ? v.card.img : 'images/banner';
    var alt = (v && v.card) ? v.card.alt : '张北草原天路';
    var title = (v && v.leadTitle) ? v.leadTitle : '张北县';
    var sub = (v && v.leadSub) ? v.leadSub : '坝上草原明珠 · 河北张家口';
    bannerEl.innerHTML =
      '<img data-src="' + img + '" alt="' + alt + '">' +
      '<div class="banner-title"><h1>' + title + '</h1><p>' + sub + '</p></div>';
    bindImgFallback(bannerEl);
  }

  // 右侧卡片（纯图片铺满）
  function cardHtml(card) {
    if (!card) return '';
    return '<div class="feature-card">' +
        '<div class="card-art"><img data-src="' + card.img + '" alt="' + card.alt + '"></div>' +
        '<div class="card-title">' + card.label + '</div>' +
      '</div>';
  }

  // 首页高亮区块
  function highlightsHtml(list) {
    if (!list || !list.length) return '';
    var items = list.map(function (h) {
      return '<div class="hl-item" data-view="' + (h.view || '') + '">' +
          '<img data-src="' + h.img + '" alt="' + h.title + '">' +
          '<div class="hl-title">' + h.title + '</div>' +
          '<div class="hl-desc">' + h.desc + '</div>' +
        '</div>';
    }).join('');
    return '<div class="highlights">' + items + '</div>';
  }

  function sectionHtml(s) {
    return '<div class="article">' +
        '<h2 class="section-title">' + s.leadTitle + '</h2>' +
        '<p class="section-sub">' + s.leadSub + '</p>' +
        '<div class="article-body">' +
          s.intro.map(function (p) { return '<p>' + p + '</p>'; }).join('') +
        '</div>' +
        highlightsHtml(s.highlights) +
      '</div>';
  }

  function render(view) {
    var v = VIEWS[view];
    if (!v) { view = 'home'; v = VIEWS.home; }

    var html;
    if (view === 'home') {
      html = '<div class="article">' +
          '<h2 class="section-title">' + v.leadTitle + '</h2>' +
          '<p class="section-sub">' + v.leadSub + '</p>' +
          '<div class="article-body">' + v.intro.map(function (p) { return '<p>' + p + '</p>'; }).join('') + '</div>' +
          highlightsHtml(v.highlights) +
        '</div>';
    } else {
      html = '<div class="article">' +
          '<h2 class="section-title">' + v.leadTitle + '</h2>' +
          '<p class="section-sub">' + v.leadSub + '</p>' +
          '<div class="article-body">' + v.intro.map(function (p) { return '<p>' + p + '</p>'; }).join('') + '</div>' +
        '</div>' +
        cardHtml(v.card);
    }

    contentEl.innerHTML = html;
    bindImgFallback(contentEl);

    // 首页高亮卡片点击跳转
    var hlItems = contentEl.querySelectorAll('.hl-item[data-view]');
    for (var i = 0; i < hlItems.length; i++) {
      hlItems[i].addEventListener('click', function () {
        var dv = this.getAttribute('data-view');
        if (dv && VIEWS[dv]) {
          location.hash = dv;
          render(dv);
          syncTopnav(dv);
          syncSidebar(dv);
        }
      });
    }

    syncTopnav(view);
    syncSidebar(view);
    renderBanner(view);
  }

  // 图片多格式回退
  function bindImgFallback(root) {
    var imgs = root.querySelectorAll('img[data-src]');
    for (var i = 0; i < imgs.length; i++) {
      (function (img) {
        var base = img.getAttribute('data-src');
        var idx = 0;
        function tryNext() {
          if (idx >= IMG_EXT.length) {
            img.classList.add('img-missing');
            return;
          }
          img.onerror = function () {
            idx++;
            tryNext();
          };
          img.onload = function () { img.classList.remove('img-missing'); };
          img.src = base + '.' + IMG_EXT[idx];
          idx++;
        }
        tryNext();
      })(imgs[i]);
    }
  }

  // 根据 hash 决定初始视图
  function viewFromHash() {
    var h = (location.hash || '').replace('#', '');
    if (h && VIEWS[h]) return h;
    return 'home';
  }

  // 顶部导航点击
  var topLinks = topnavEl.querySelectorAll('.topnav-link');
  for (var i = 0; i < topLinks.length; i++) {
    topLinks[i].addEventListener('click', function (e) {
      e.preventDefault();
      var dv = this.getAttribute('data-view');
      location.hash = dv;
      render(dv);
    });
  }

  // 左侧菜单点击
  var sideLinks = sidebarEl.querySelectorAll('.side-link');
  for (var j = 0; j < sideLinks.length; j++) {
    sideLinks[j].addEventListener('click', function (e) {
      e.preventDefault();
      var dv = this.getAttribute('data-view');
      location.hash = dv;
      render(dv);
    });
  }

  // hash 变化（浏览器前进/后退）
  window.addEventListener('hashchange', function () {
    render(viewFromHash());
  });

  // 返回顶部
  backTopBtn.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  window.addEventListener('scroll', function () {
    if (window.scrollY > 300) {
      backTopBtn.classList.add('show');
    } else {
      backTopBtn.classList.remove('show');
    }
  });

  // 初始渲染
  render(viewFromHash());
})();
