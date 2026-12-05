/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import { useEffect } from 'react';

import { fireTVRemoteKey } from '@/lib/tv-remote-core';
import type { TVRemoteKey } from '@/lib/tv-remote-types';

// 三星 Tizen 遥控器的专有 keyCode，映射到 TV 页面已经在处理的按键
const TIZEN_BACK_KEY_CODE = 10009;
const TIZEN_KEY_MAP: Record<number, TVRemoteKey> = {
  [TIZEN_BACK_KEY_CODE]: 'back',
  10252: 'playPause', // MediaPlayPause
  415: 'playPause', // MediaPlay
  19: 'playPause', // MediaPause
  412: 'left', // MediaRewind
  417: 'right', // MediaFastForward
  427: 'pageUp', // ChannelUp
  428: 'pageDown', // ChannelDown
};
const TIZEN_REGISTER_KEYS = [
  'MediaPlayPause',
  'MediaPlay',
  'MediaPause',
  'MediaRewind',
  'MediaFastForward',
  'ChannelUp',
  'ChannelDown',
];

function isTVHomePath() {
  return window.location.pathname.replace(/\/+$/, '') === '/tv';
}

/** 仅在三星 Tizen 电视上生效；其他环境不注册任何监听 */
export default function TVTizenKeyBridge() {
  useEffect(() => {
    const tizen = (window as any).tizen;
    if (!tizen && !/Tizen/i.test(navigator.userAgent)) return;

    try {
      tizen?.tvinputdevice?.registerKeyBatch(TIZEN_REGISTER_KEYS);
    } catch {
      // 个别机型不支持部分按键，忽略
    }

    const swallow = (event: KeyboardEvent) => {
      event.preventDefault();
      event.stopImmediatePropagation();
    };

    const onKeyDown = (event: KeyboardEvent) => {
      const mapped = TIZEN_KEY_MAP[event.keyCode];
      if (!mapped) return;
      swallow(event);

      // 首页没有可返回的页面：退出应用，而不是退回壳的启动页
      if (event.keyCode === TIZEN_BACK_KEY_CODE && isTVHomePath()) {
        try {
          tizen.application.getCurrentApplication().exit();
          return;
        } catch {
          // 电视自带浏览器里没有 tizen 对象，按普通返回处理
        }
      }

      fireTVRemoteKey(mapped, event.repeat);
    };

    const onKeyUp = (event: KeyboardEvent) => {
      if (TIZEN_KEY_MAP[event.keyCode]) swallow(event);
    };

    window.addEventListener('keydown', onKeyDown, true);
    window.addEventListener('keyup', onKeyUp, true);
    return () => {
      window.removeEventListener('keydown', onKeyDown, true);
      window.removeEventListener('keyup', onKeyUp, true);
    };
  }, []);

  return null;
}
