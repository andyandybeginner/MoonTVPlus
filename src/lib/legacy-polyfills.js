/* eslint-disable */
// 旧电视的系统 WebView 缺少的全局对象（例如小米电视 Android 9 自带的 Chrome 66）。
// 由 next.config.js 插到客户端入口 main-app 的最前面，必须在 Next/React 代码之前执行，
// 所以只能用 ES5 写法，也不能 import 任何东西。Next 自带的 polyfill-module
// 已经覆盖了 Array.prototype.flat、Object.fromEntries 等，这里只补它没覆盖的。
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
