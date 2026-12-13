'use client';

import { useEffect, useState } from 'react';
import { onAuthStateChanged, type User as FirebaseUser } from 'firebase/auth';
import {
  getAuthClient,
  completeAuthRedirect,
  markRedirectInFlight,
  clearRedirectInFlight,
  googlePopup,
  googleRedirect,
  isRedirectInFlight,
  logout,
} from '@/lib/firebase';

/** Lightweight env detection for mobile auth edge cases */
function detectProblematicEnv() {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') {
    return { inApp: false, isStandalonePWA: false, isIOS: false };
  }
  const ua = navigator.userAgent || '';

  // In-app browsers that frequently break OAuth (cookies/webview)
  const inApp =
    /\bFBAN|FBAV|Instagram|Line\/|Twitter|LinkedInApp|Pinterest|Snapchat|WhatsApp|WeChat|TikTok|Messenger/i.test(ua) ||
    /\bwv\b/.test(ua) ||
    (/\b(iPhone|iPad|iPod)\b/i.test(ua) && !/(Safari|CriOS|FxiOS|EdgiOS)/i.test(ua));

  const isIOS = /\b(iPhone|iPad|iPod)\b/i.test(ua);
  const isStandalonePWA =
    (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true;

  return { inApp, isStandalonePWA, isIOS };
}

export function useNavAuth() {
  const auth = getAuthClient();
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [signingIn, setSigningIn] = useState(false);

  // Subscribe FIRST, then finalize any pending redirect (prevents iOS race)
  useEffect(() => {
    let active = true;

    const unsub = onAuthStateChanged(auth, (u) => {
      if (!active) return;
      setUser(u);
      setSigningIn(false);
    });

    (async () => {
      if (isRedirectInFlight()) await completeAuthRedirect();
      if (active) setAuthReady(true);
    })();

    return () => {
      active = false;
      unsub();
    };
  }, [auth]);

  const signInDesktop = async () => {
    try {
      setSigningIn(true);
      await googlePopup(); // onAuthStateChanged sets user & clears signingIn
    } catch (err) {
      console.error('[signin] popup error', err);
      setSigningIn(false);
    }
  };

  const signInMobile = async () => {
    const env = detectProblematicEnv();

    if (env.inApp || env.isStandalonePWA) {
      alert(
        'To sign in with Google, please open this site in your browser.\n' +
          (env.isIOS
            ? 'Tap the ••• menu and choose "Open in Safari".'
            : 'Tap the menu and choose "Open in Chrome".')
      );
      return;
    }

    try {
      setSigningIn(true);
      await googlePopup(); // popup first: more reliable than redirect on many devices
    } catch (err) {
      const code = (err as { code?: string })?.code;
      console.error('[mobile signin][popup] error:', err);

      if (code === 'auth/popup-blocked' || code === 'auth/popup-opener-blocked') {
        try {
          markRedirectInFlight();
          await googleRedirect(true); // navigates away
        } catch (e) {
          console.error('[mobile signin][redirect] error:', e);
          clearRedirectInFlight();
          setSigningIn(false);
          alert('Sign-in was blocked. Please allow pop-ups or try a different browser.');
        }
        return;
      }

      setSigningIn(false);
      if (code !== 'auth/popup-closed-by-user') alert('Sign-in failed. Please try again.');
    }
  };

  const signOut = async () => {
    try {
      await logout();
    } catch (err) {
      console.error('Sign out error:', err);
    }
  };

  return { user, authReady, signingIn, signInDesktop, signInMobile, signOut };
}

export type NavAuth = ReturnType<typeof useNavAuth>;
