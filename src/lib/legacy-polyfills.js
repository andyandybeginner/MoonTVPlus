/* eslint-disable */
// 旧电视的系统 WebView 缺少的全局对象（例如小米电视 Android 9 自带的 Chrome 66）。
// 由 next.config.js 插到客户端入口 main-app 的最前面，必须在 Next/React 代码之前执行，
// 所以只能用 ES5 写法，也不能 import 任何东西。Next 自带的 polyfill-module
// 已经覆盖了 Array.prototype.flat、Object.fromEntries 等，这里只补它没覆盖的，
// 以及旧内核上 fetch 不带 cookie 的默认行为。
(function () {
  var g =
    typeof self !== 'undefined'
      ? self
      : typeof window !== 'undefined'
      ? window
      : Function('return this')();

  // Chrome 71+
  if (typeof g.globalThis === 'undefined') {
    Object.defineProperty(g, 'globalThis', {
      value: g,
      writable: true,
      configurable: true,
    });
  }

  // Chrome 71+
  if (typeof g.queueMicrotask !== 'function') {
    g.queueMicrotask = function (callback) {
      Promise.resolve()
        .then(callback)
        .catch(function (error) {
          setTimeout(function () {
            throw error;
          });
        });
    };
  }

  // Chrome 72 之前 fetch 默认 credentials 为 'omit'：请求不带 cookie，响应里的
  // Set-Cookie 也被丢弃（扫码登录拿不到登录态，登录后的接口都会 401）。
  // 新浏览器默认是 'same-origin'，这里在旧内核上补成同样的默认值。
  if (
    typeof g.fetch === 'function' &&
    typeof g.Request === 'function' &&
    new g.Request('/').credentials === 'omit'
  ) {
    var nativeFetch = g.fetch;
    g.fetch = function (input, init) {
      if (init && init.credentials) return nativeFetch.call(this, input, init);
      var nextInit = {};
      if (init) {
        for (var key in init) nextInit[key] = init[key];
      }
      nextInit.credentials = 'same-origin';
      if (input instanceof g.Request && input.credentials === 'omit') {
        input = new g.Request(input, { credentials: 'same-origin' });
      }
      return nativeFetch.call(this, input, nextInit);
    };
  }

  // Chrome 76+
  if (typeof Promise.allSettled !== 'function') {
    Promise.allSettled = function (items) {
      return Promise.all(
        Array.prototype.map.call(items, function (item) {
          return Promise.resolve(item).then(
            function (value) {
              return { status: 'fulfilled', value: value };
            },
            function (reason) {
              return { status: 'rejected', reason: reason };
            }
          );
        })
      );
    };
  }
})();
