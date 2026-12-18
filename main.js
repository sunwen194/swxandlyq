/* ===========================================================
   幸福小屋 · 主脚本
   =========================================================== */
(function () {
  'use strict';

  function $(selector, root) { return (root || document).querySelector(selector); }
  function $$(selector, root) { return Array.prototype.slice.call((root || document).querySelectorAll(selector)); }

  /* ---------- 云服务初始化 ---------- */
  var cloud = null;
  if (window.WorkBuddyCloud && window.CLOUD_CONFIG) {
    cloud = window.WorkBuddyCloud.createWorkBuddyCloud({
      endpoint: window.CLOUD_CONFIG.endpoint,
      oauthRelayBaseUrl: window.CLOUD_CONFIG.oauthRelayBaseUrl,
      publishableKey: window.CLOUD_CONFIG.publishableKey
    });
  } else {
    console.warn('云服务 SDK 未加载，留言板将不可用。');
  }

  /* ---------- 1. 首屏轮播 ---------- */
  var slides = $$('.hero-slide');
  var dots = $$('.hero-dot');
  var hero = $('.hero');
  var currentSlide = 0;
  var slideTimer = null;
  var SLIDE_DELAY = 5200;

  function goToSlide(index) {
    if (!slides.length) return;
    if (index >= slides.length) index = 0;
    if (index < 0) index = slides.length - 1;

    slides[currentSlide].classList.remove('active');
    if (dots[currentSlide]) dots[currentSlide].classList.remove('active');

    currentSlide = index;
    slides[currentSlide].classList.add('active');
    if (dots[currentSlide]) dots[currentSlide].classList.add('active');
    restartSlideTimer();
  }

  function nextSlide() { goToSlide(currentSlide + 1); }
  function prevSlide() { goToSlide(currentSlide - 1); }

  function startSlideTimer() {
    slideTimer = window.setInterval(nextSlide, SLIDE_DELAY);
  }
  function restartSlideTimer() {
    window.clearInterval(slideTimer);
    startSlideTimer();
  }

  $('#heroPrev').addEventListener('click', prevSlide);
  $('#heroNext').addEventListener('click', nextSlide);
  dots.forEach(function (dot) {
    dot.addEventListener('click', function () {
      goToSlide(parseInt(dot.getAttribute('data-index'), 10));
    });
  });
  if (hero) {
    hero.addEventListener('mouseenter', function () { window.clearInterval(slideTimer); });
    hero.addEventListener('mouseleave', restartSlideTimer);
  }
  document.addEventListener('keydown', function (event) {
    if (event.key === 'ArrowLeft') prevSlide();
    if (event.key === 'ArrowRight') nextSlide();
  });
  startSlideTimer();

  /* ---------- 2. 恋爱天数 / 生日倒数 ---------- */
  function updateDays() {
    var start = new Date(2022, 0, 14);
    var now = new Date();
    var diff = Math.floor((now - start) / 86400000);
    if (diff < 0) diff = 0;

    ['#loveDays', '#togetherDays', '#footerDays'].forEach(function (selector) {
      var el = $(selector);
      if (el) el.textContent = diff;
    });

    var nextBirthday = new Date(now.getFullYear(), 6, 15);
    if (nextBirthday < now) nextBirthday = new Date(now.getFullYear() + 1, 6, 15);
    var daysToBirthday = Math.ceil((nextBirthday - now) / 86400000);
    var birthdayEl = $('#birthdayDays');
    if (birthdayEl) birthdayEl.textContent = daysToBirthday;
  }
  updateDays();

  /* ---------- 3. 导航 / 滚动效果 ---------- */
  var header = $('#siteHeader');
  var navToggle = $('#navToggle');
  var siteNav = $('#siteNav');
  var navLinks = $$('.nav-link');
  var sections = $$('main section[id]');

  navToggle.addEventListener('click', function () {
    var open = siteNav.classList.toggle('open');
    navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
  });

  navLinks.forEach(function (link) {
    link.addEventListener('click', function () {
      siteNav.classList.remove('open');
      navToggle.setAttribute('aria-expanded', 'false');
    });
  });

  function onScroll() {
    var y = window.scrollY || document.documentElement.scrollTop;
    header.classList.toggle('scrolled', y > 30);
    $('#toTop').classList.toggle('show', y > 500);

    var activeId = '';
    sections.forEach(function (section) {
      var top = section.getBoundingClientRect().top;
      if (top <= 140) activeId = section.id;
    });
    navLinks.forEach(function (link) {
      link.classList.toggle('active', link.getAttribute('href') === '#' + activeId);
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  $('#toTop').addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  /* ---------- 4. 入场动画 ---------- */
  if ('IntersectionObserver' in window) {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    $$('.reveal').forEach(function (el) { revealObserver.observe(el); });
  } else {
    $$('.reveal').forEach(function (el) { el.classList.add('visible'); });
  }

  /* ---------- 5. 图片预览 ---------- */
  var lightbox = $('#lightbox');
  var lightboxImg = $('#lightboxImg');
  $$('.photo-card').forEach(function (card) {
    card.addEventListener('click', function () {
      lightboxImg.src = card.getAttribute('data-src') || $('img', card).src;
      lightbox.classList.add('show');
    });
  });
  function closeLightbox() { lightbox.classList.remove('show'); }
  $('#lightboxClose').addEventListener('click', closeLightbox);
  lightbox.addEventListener('click', function (event) {
    if (event.target === lightbox) closeLightbox();
  });
  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape') closeLightbox();
  });

  /* ---------- 6. 音乐播放器 ---------- */
  var playlist = [
    { title: '浴室', artist: '未知', src: 'audio/yushi.MP3', cover: 'images/牵手.jpg', lrc: 'audio/yushi.lrc' },
    { title: '指纹', artist: '未知', src: 'audio/小孙.ogg', cover: 'images/合照3.jpg', lrc: 'audio/小孙.lrc' },
    { title: '痛苦', artist: '未知', src: 'audio/痛苦.MP3', cover: 'images/漂亮老婆2.jpg', lrc: 'audio/痛苦.lrc' },
    { title: '窗外的天气', artist: '未知', src: 'audio/窗外的天气.MP3', cover: 'images/小合照.jpg', lrc: 'audio/窗外的天气.lrc' },
    { title: '呜', artist: '未知', src: 'audio/呜.MP3', cover: 'images/牵手2.jpg', lrc: 'audio/呜.lrc' }
  ];

  var audioPlayer = $('#audioPlayer');
  var playIcon = $('#playIcon');
  var musicDisc = $('#musicDisc');
  var albumCover = $('#albumCover');
  var musicTitle = $('#musicTitle');
  var musicArtist = $('#musicArtist');
  var progressFill = $('#progressFill');
  var progressTrack = $('#progressTrack');
  var currentTimeEl = $('#currentTime');
  var totalTimeEl = $('#totalTime');
  var lyricsPanel = $('#lyricsPanel');
  var lyricsContainer = $('#lyricsContainer');
  var playlistPanel = $('#playlistPanel');
  var playlistContent = $('#playlistContent');

  var currentSongIndex = 0;
  var isPlaying = false;
  var lyricsData = [];
  var currentLyricIndex = -1;

  function initPlaylist() {
    playlistContent.innerHTML = playlist.map(function (song, index) {
      var active = index === currentSongIndex;
      return '<div class="playlist-item' + (active ? ' active' : '') + '" data-index="' + index + '">' +
        '<i class="fas ' + (active && isPlaying ? 'fa-volume-up' : 'fa-music') + '"></i>' +
        '<span>' + song.title + '</span></div>';
    }).join('');
    $$('.playlist-item', playlistContent).forEach(function (item) {
      item.addEventListener('click', function () {
        playSong(parseInt(item.getAttribute('data-index'), 10));
      });
    });
  }

  function playSong(index) {
    currentSongIndex = index;
    var song = playlist[index];
    audioPlayer.src = song.src;
    musicTitle.textContent = song.title;
    musicArtist.textContent = song.artist;
    albumCover.src = song.cover;
    initPlaylist();
    loadLyrics(song.lrc);

    audioPlayer.play().then(function () {
      isPlaying = true;
      updatePlayButton();
    }).catch(function (err) {
      isPlaying = false;
      musicArtist.textContent = '点击播放重试';
      updatePlayButton();
      console.warn('播放失败：', err);
    });
  }

  function togglePlay() {
    if (!audioPlayer.src) {
      playSong(0);
      return;
    }
    if (isPlaying || !audioPlayer.paused) {
      audioPlayer.pause();
      isPlaying = false;
      updatePlayButton();
    } else {
      audioPlayer.play().then(function () {
        isPlaying = true;
        updatePlayButton();
      }).catch(function (err) {
        isPlaying = false;
        updatePlayButton();
        console.warn('播放失败：', err);
      });
    }
  }

  function updatePlayButton() {
    playIcon.className = isPlaying ? 'fas fa-pause' : 'fas fa-play';
    musicDisc.classList.toggle('playing', isPlaying);
    initPlaylist();
  }

  function prevSong() {
    var index = currentSongIndex - 1;
    if (index < 0) index = playlist.length - 1;
    playSong(index);
  }
  function nextSong() {
    var index = currentSongIndex + 1;
    if (index >= playlist.length) index = 0;
    playSong(index);
  }

  function formatTime(seconds) {
    if (!isFinite(seconds) || seconds < 0) return '0:00';
    var mins = Math.floor(seconds / 60);
    var secs = Math.floor(seconds % 60);
    return mins + ':' + (secs < 10 ? '0' : '') + secs;
  }

  function seekMusic(event) {
    if (!isFinite(audioPlayer.duration)) return;
    var rect = progressTrack.getBoundingClientRect();
    var percent = (event.clientX - rect.left) / rect.width;
    percent = Math.max(0, Math.min(1, percent));
    audioPlayer.currentTime = percent * audioPlayer.duration;
  }

  progressTrack.addEventListener('click', seekMusic);

  audioPlayer.addEventListener('timeupdate', function () {
    if (isFinite(audioPlayer.duration) && audioPlayer.duration > 0) {
      progressFill.style.width = (audioPlayer.currentTime / audioPlayer.duration * 100) + '%';
    }
    currentTimeEl.textContent = formatTime(audioPlayer.currentTime);
    updateLyrics(audioPlayer.currentTime);
  });
  audioPlayer.addEventListener('loadedmetadata', function () {
    totalTimeEl.textContent = formatTime(audioPlayer.duration);
  });
  audioPlayer.addEventListener('ended', nextSong);
  audioPlayer.addEventListener('error', function () {
    isPlaying = false;
    musicArtist.textContent = '音频加载失败';
    updatePlayButton();
  });

  function parseLRC(text) {
    var result = [];
    var timeReg = /\[(\d{2}):(\d{2})\.(\d{2,3})\]/g;
    text.split('\n').forEach(function (line) {
      var matches = [];
      var match;
      timeReg.lastIndex = 0;
      while ((match = timeReg.exec(line)) !== null) matches.push(match);
      if (!matches.length) return;
      var content = line.replace(timeReg, '').trim();
      if (!content) return;
      matches.forEach(function (m) {
        var ms = m[3].length === 2 ? parseInt(m[3], 10) * 10 : parseInt(m[3], 10);
        result.push({
          time: parseInt(m[1], 10) * 60 + parseInt(m[2], 10) + ms / 1000,
          text: content
        });
      });
    });
    result.sort(function (a, b) { return a.time - b.time; });
    return result;
  }

  async function loadLyrics(path) {
    try {
      var response = await fetch(path);
      if (!response.ok) throw new Error('no lyrics');
      lyricsData = parseLRC(await response.text());
      currentLyricIndex = -1;
      renderLyrics();
    } catch (err) {
      lyricsData = [];
      lyricsContainer.innerHTML = '<div class="panel-empty"><i class="fas fa-compact-disc"></i><p>暂无歌词</p></div>';
    }
  }

  function renderLyrics() {
    if (!lyricsData.length) return;
    lyricsContainer.innerHTML = lyricsData.map(function (item, index) {
      return '<div class="lyrics-line" data-index="' + index + '">' + item.text + '</div>';
    }).join('');
  }

  function updateLyrics(currentTime) {
    if (!lyricsData.length) return;
    var index = -1;
    for (var i = 0; i < lyricsData.length; i++) {
      if (currentTime >= lyricsData[i].time) index = i;
    }
    if (index === currentLyricIndex) return;
    currentLyricIndex = index;
    $$('.lyrics-line', lyricsContainer).forEach(function (line, i) {
      var active = i === index;
      line.classList.toggle('active', active);
      if (active) line.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  }

  function toggleLyrics() {
    lyricsPanel.classList.toggle('show');
    if (lyricsPanel.classList.contains('show')) playlistPanel.classList.remove('show');
  }
  function togglePlaylist() {
    playlistPanel.classList.toggle('show');
    if (playlistPanel.classList.contains('show')) lyricsPanel.classList.remove('show');
  }

  initPlaylist();

  /* ---------- 7. 留言板 ---------- */
  var PAGE_SIZE = 20;
  var guestOffset = 0;
  var guestList = $('#messageList');
  var guestForm = $('#guestbookForm');
  var guestName = $('#guestName');
  var guestContent = $('#guestContent');
  var guestSubmit = $('#guestSubmit');
  var guestNote = $('#guestFormNote');
  var guestCount = $('#guestCount');
  var loadMore = $('#loadMore');
  var contentCount = $('#contentCount');
  var guestHint = $('#guestHint');
  var guestHintText = $('#guestHintText');
  var guestRefresh = $('#guestRefresh');
  var officialUrl = window.CLOUD_CONFIG
    ? window.CLOUD_CONFIG.endpoint + '/?sharecode=' + encodeURIComponent(window.CLOUD_CONFIG.shareCode || '')
    : '';

  function setGuestHint(message, showLink) {
    if (!guestHint) return;
    if (!message) {
      guestHint.hidden = true;
      guestHint.innerHTML = '';
      return;
    }
    guestHint.hidden = false;
    guestHint.innerHTML = '<i class="fas fa-circle-info"></i><span></span>';
    var span = guestHint.querySelector('span');
    span.textContent = message;
    if (showLink && officialUrl) {
      var link = document.createElement('a');
      link.href = officialUrl;
      link.rel = 'noopener';
      link.textContent = '打开正式链接';
      span.appendChild(document.createTextNode(' '));
      span.appendChild(link);
    }
  }

  function isOfficialOrigin() {
    if (!window.CLOUD_CONFIG) return false;
    try {
      return window.location.origin === new URL(window.CLOUD_CONFIG.endpoint).origin;
    } catch (e) {
      return window.location.origin === window.CLOUD_CONFIG.endpoint;
    }
  }

  function setGuestNote(message, type) {
    guestNote.textContent = message;
    guestNote.className = 'form-note' + (type ? ' ' + type : '');
  }

  function formatDateTime(value) {
    var date = new Date(value);
    if (isNaN(date.getTime())) return '';
    return date.toLocaleString('zh-CN', {
      month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit'
    });
  }

  function createMessageCard(message) {
    var card = document.createElement('article');
    card.className = 'message-card';

    var avatar = document.createElement('div');
    avatar.className = 'message-avatar';
    var displayName = (message.name || '匿名访客').trim();
    avatar.textContent = displayName.charAt(0);
    var palette = [
      'linear-gradient(135deg,#ff9aae,#e85d75)',
      'linear-gradient(135deg,#ffca9a,#f08a5d)',
      'linear-gradient(135deg,#b8a1e3,#8f6fc7)',
      'linear-gradient(135deg,#8fd3c7,#4fa89a)',
      'linear-gradient(135deg,#9ec5ff,#5b8ede)'
    ];
    var hash = 0;
    for (var i = 0; i < displayName.length; i++) hash = (hash * 31 + displayName.charCodeAt(i)) >>> 0;
    avatar.style.background = palette[hash % palette.length];

    var body = document.createElement('div');
    body.className = 'message-body';

    var head = document.createElement('div');
    head.className = 'message-head';

    var name = document.createElement('strong');
    name.textContent = displayName;

    var time = document.createElement('time');
    time.textContent = formatDateTime(message.created_at);
    if (message.created_at) time.title = new Date(message.created_at).toLocaleString('zh-CN');

    head.appendChild(name);
    head.appendChild(time);

    var content = document.createElement('p');
    content.textContent = message.content;

    body.appendChild(head);
    body.appendChild(content);
    card.appendChild(avatar);
    card.appendChild(body);
    return card;
  }

  function showGuestStatus(html, detail) {
    guestList.innerHTML = '<div class="message-status">' + html + (detail ? '<p></p>' : '') + '</div>';
    if (detail) guestList.querySelector('.message-status p').textContent = detail;
  }

  function showGuestError(title, detail) {
    showGuestStatus(
      '<i class="fas fa-exclamation-circle"></i> ' + title +
      '<br><button type="button" class="retry-btn" data-guest-retry><i class="fas fa-rotate-right"></i> 重新加载</button>',
      detail
    );
  }

  function describeGuestError(error) {
    if (!error) return { title: '留言读取失败，请稍后再试。', detail: '' };
    var code = error.code || '';
    var status = error.status || 0;
    if (status === 403 || status === 401 || code === '42501') {
      return { title: '当前入口没有留言读取权限。', detail: '请通过页面上的正式链接打开，留言才能跨设备保存。' };
    }
    if (code === '42P01') {
      return { title: '留言板还未初始化，请联系主人。', detail: '' };
    }
    var message = error.message ? String(error.message) : '';
    return { title: '留言读取失败，请稍后再试。', detail: message.slice(0, 160) };
  }

  function loadingGuest(loading) {
    if (guestRefresh) guestRefresh.classList.toggle('is-loading', !!loading);
  }

  async function loadMessages(reset, attempt) {
    attempt = attempt || 0;
    if (!isOfficialOrigin()) {
      setGuestHint('当前不是正式访问地址，留言只会在正式链接中显示和保存。', true);
      showGuestError('当前入口暂不支持留言。', '请使用正式链接打开本页面。');
      guestSubmit.disabled = true;
      return;
    }
    setGuestHint('');

    if (!cloud) {
      showGuestError('留言服务暂不可用，请稍后再试。', '云服务脚本加载失败，请刷新页面重试。');
      guestSubmit.disabled = true;
      return;
    }

    if (reset) {
      guestOffset = 0;
      guestList.innerHTML = '';
    }
    showGuestStatus('<i class="fas fa-spinner fa-spin"></i> 正在读取留言…');
    loadingGuest(true);

    try {
      var result = await cloud.database
        .from('guestbook')
        .select('*', { count: 'exact' })
        .order('created_at', { ascending: false })
        .range(guestOffset, guestOffset + PAGE_SIZE - 1);
      if (result.error) throw result.error;

      var rows = result.data || [];
      if (reset) guestList.innerHTML = '';

      if (!rows.length && reset) {
        showGuestStatus('<i class="fas fa-envelope-open-text"></i> 还没有留言，来做第一个吧～');
      }

      rows.forEach(function (row) {
        guestList.appendChild(createMessageCard(row));
      });

      guestOffset += rows.length;
      loadMore.hidden = rows.length < PAGE_SIZE;
      guestCount.textContent = '共 ' + (result.count || guestOffset) + ' 条留言';
      guestSubmit.disabled = false;
    } catch (error) {
      if (attempt === 0 && !error.code && !error.status) {
        setTimeout(function () { loadMessages(reset, 1); }, 1500);
        return;
      }
      var info = describeGuestError(error);
      showGuestError(info.title, info.detail);
      console.warn('读取留言失败：', error);
    } finally {
      loadingGuest(false);
    }
  }

  guestContent.addEventListener('input', function () {
    contentCount.textContent = guestContent.value.length;
  });

  guestForm.addEventListener('submit', async function (event) {
    event.preventDefault();
    var name = guestName.value.trim() || '匿名访客';
    var content = guestContent.value.trim();

    if (!content) {
      setGuestNote('先写点什么再送出去吧～', 'error');
      guestContent.focus();
      return;
    }

    if (!isOfficialOrigin()) {
      setGuestHint('当前不是正式访问地址，留言只会在正式链接中显示和保存。', true);
      setGuestNote('请通过正式链接留言。', 'error');
      return;
    }

    if (!cloud) {
      setGuestNote('留言服务暂不可用，请稍后再试。', 'error');
      return;
    }

    guestSubmit.disabled = true;
    setGuestNote('正在送出留言…');

    try {
      var result = await cloud.database
        .from('guestbook')
        .insert({ name: name, content: content })
        .select();
      if (result.error) throw result.error;

      guestForm.reset();
      contentCount.textContent = '0';
      setGuestNote('留言已送达，谢谢你 ♥', 'success');
      await loadMessages(true);
    } catch (error) {
      var code = error && error.code;
      var status = error && error.status;
      if (status === 403 || status === 401 || code === '42501') {
        setGuestNote('没有权限提交留言，请通过正式链接打开。', 'error');
        setGuestHint('当前入口没有留言写入权限。', true);
      } else {
        setGuestNote('留言提交失败，请稍后再试。', 'error');
      }
      console.warn('提交留言失败：', error);
    } finally {
      guestSubmit.disabled = false;
    }
  });

  loadMore.addEventListener('click', function () { loadMessages(false); });
  if (guestRefresh) guestRefresh.addEventListener('click', function () { loadMessages(true); });
  guestList.addEventListener('click', function (event) {
    if (event.target.closest('[data-guest-retry]')) loadMessages(true);
  });
  loadMessages(true);

  /* ---------- 暴露给内联事件 ---------- */
  window.toggleLyrics = toggleLyrics;
  window.togglePlaylist = togglePlaylist;
  window.togglePlay = togglePlay;
  window.prevSong = prevSong;
  window.nextSong = nextSong;

  console.log('%c幸福小屋已加载 ♥', 'color:#e85d75;font-size:14px;font-weight:bold;');
})();
