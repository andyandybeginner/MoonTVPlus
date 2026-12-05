/* MoonTVPlus Tizen TV 壳：保存服务端地址，确认可达后跳转到 <地址>/tv */
(function () {
  'use strict';

  var STORAGE_KEY = 'moontv_tizen_base_url';
  var CONNECT_TIMEOUT_MS = 8000;
  var KEY_BACK = 10009;
  var MEDIA_KEYS = [
    'MediaPlayPause',
    'MediaPlay',
    'MediaPause',
    'MediaStop',
    'MediaRewind',
    'MediaFastForward',
    'ChannelUp',
    'ChannelDown',
  ];

  var splash = document.getElementById('splash');
  var splashText = document.getElementById('splash-text');
  var setup = document.getElementById('setup');
  var input = document.getElementById('base-url');
  var connectButton = document.getElementById('connect');
  var exitButton = document.getElementById('exit');
  var errorText = document.getElementById('error');
  var focusables = [input, connectButton, exitButton];

  function registerKeys() {
    try {
      window.tizen.tvinputdevice.registerKeyBatch(MEDIA_KEYS);
    } catch (e) {
      // 非 Tizen 环境（浏览器调试）或个别按键不支持时忽略
    }
  }

  function exitApp() {
    try {
      window.tizen.application.getCurrentApplication().exit();
    } catch (e) {
      window.close();
    }
  }

  function normalizeBaseUrl(value) {
    var url = (value || '').trim().replace(/\/+$/, '');
    if (!url) {
      return '';
    }
    if (!/^https?:\/\//i.test(url)) {
      url = 'http://' + url;
    }
    return url.replace(/\/tv$/i, '');
  }

  function showSetup(message, value) {
    splash.classList.add('hidden');
    setup.classList.remove('hidden');
    errorText.textContent = message || '';
    input.value = value || input.value || 'http://';
    connectButton.focus();
  }

  function showSplash(text) {
    setup.classList.add('hidden');
    splash.classList.remove('hidden');
    splashText.textContent = text;
  }

  // no-cors 请求只用来判断服务端是否可达，避免直接跳到打不开的地址后卡在错误页
  function probe(baseUrl) {
    var controller = new AbortController();
    var timer = setTimeout(function () {
      controller.abort();
    }, CONNECT_TIMEOUT_MS);
    return fetch(baseUrl + '/api/server-config', {
      mode: 'no-cors',
      cache: 'no-store',
      signal: controller.signal,
    }).then(
      function () {
        clearTimeout(timer);
      },
      function (err) {
        clearTimeout(timer);
        throw err;
      }
    );
  }

  function connect(rawValue) {
    var baseUrl = normalizeBaseUrl(rawValue);
    if (!baseUrl) {
      showSetup('请输入服务端地址');
      return;
    }
    showSplash('正在连接 ' + baseUrl + ' …');
    probe(baseUrl).then(
      function () {
        localStorage.setItem(STORAGE_KEY, baseUrl);
        window.location.replace(baseUrl + '/tv');
      },
      function () {
        showSetup('无法连接 ' + baseUrl + '，请检查地址和网络', baseUrl);
      }
    );
  }

  function moveFocus(step) {
    var index = focusables.indexOf(document.activeElement);
    var next = Math.max(0, Math.min(focusables.length - 1, index + step));
    focusables[next].focus();
  }

  document.addEventListener('keydown', function (event) {
    if (setup.classList.contains('hidden')) {
      if (event.keyCode === KEY_BACK) {
        exitApp();
      }
      return;
    }
    switch (event.keyCode) {
      case KEY_BACK:
        event.preventDefault();
        if (document.activeElement === input) {
          connectButton.focus();
        } else {
          exitApp();
        }
        break;
      case 38: // 上
        event.preventDefault();
        input.focus();
        break;
      case 40: // 下
        event.preventDefault();
        if (document.activeElement === input) {
          connectButton.focus();
        }
        break;
      case 37: // 左
      case 39: // 右
        if (document.activeElement !== input) {
          event.preventDefault();
          moveFocus(event.keyCode === 37 ? -1 : 1);
        }
        break;
      case 13: // 确认
      case 65376: // 屏幕键盘“完成”
        if (document.activeElement === input) {
          event.preventDefault();
          input.blur();
          connectButton.focus();
        }
        break;
    }
  });

  connectButton.addEventListener('click', function () {
    connect(input.value);
  });
  exitButton.addEventListener('click', exitApp);

  registerKeys();

  var saved =
    localStorage.getItem(STORAGE_KEY) ||
    normalizeBaseUrl(window.MOONTV_DEFAULT_BASE_URL);
  if (saved) {
    connect(saved);
  } else {
    showSetup('');
  }
})();
