'use client';

import { useEffect } from 'react';

// 页面脚本在旧电视内核上解析失败时，React 不会启动，页面会停在服务端渲染的
// 初始状态且没有任何提示。这段内联脚本只用 ES5 语法，不依赖打包产物：
// 等待一段时间后如果 React 仍未启动，就在屏幕底部显示内核版本，便于排查。
const PROBE_SCRIPT = `(function(){
  var WAIT_MS = 12000;
  setTimeout(function(){
    if (window.__MOONTV_TV_READY) return;
    var ua = navigator.userAgent || '';
    var m = /(Chrome|Firefox)\\/(\\d+)/.exec(ua);
    var box = document.createElement('div');
    box.id = 'moontv-tv-compat-notice';
    box.style.cssText = 'position:fixed;left:0;right:0;bottom:0;z-index:99999;'
      + 'padding:16px 24px;background:#7f1d1d;color:#fff;font-size:22px;line-height:1.5;'
      + 'word-break:break-all;';
    box.appendChild(document.createTextNode(
      '页面脚本未能运行，浏览器内核可能过旧：' + (m ? m[1] + ' ' + m[2] : '未知')
    ));
    var small = document.createElement('div');
    small.style.cssText = 'font-size:14px;opacity:.8;margin-top:6px;';
    small.appendChild(document.createTextNode(ua));
    box.appendChild(small);
    document.body.appendChild(box);
  }, WAIT_MS);
})();`;

export default function TVCompatNotice() {
  useEffect(() => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (window as any).__MOONTV_TV_READY = true;
    // 脚本只是启动得慢时，提示可能已经显示出来，这里把它撤掉
    document.getElementById('moontv-tv-compat-notice')?.remove();
  }, []);

  return <script dangerouslySetInnerHTML={{ __html: PROBE_SCRIPT }} />;
}
