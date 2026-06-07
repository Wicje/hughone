'use client';

import { Search, Bell } from 'lucide-react';
import { useState, useEffect } from 'react';
import { initAuth, googleSignIn, logout } from '@/lib/google-auth';
import type { User } from 'firebase/auth';

export default function Header() {
  const [user, setUser] = useState<User | null>(null);
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  useEffect(() => {
    const unsubscribe = initAuth(
      (user, token) => setUser(user),
      () => setUser(null)
    );
    return () => unsubscribe();
  }, []);

  const handleAuth = async () => {
    if (user) {
      await logout();
      setUser(null);
    } else {
      setIsLoggingIn(true);
      try {
        const result = await googleSignIn();
        if (result) setUser(result.user);
      } catch (err: any) {
        console.error('Login failed:', err);
        if (err?.code === 'auth/popup-blocked') {
          alert('Popup blocked by browser. Please open the app in a new tab by clicking the "Open in new tab" icon (or update your browser settings).');
        } else if (err?.code === 'auth/popup-closed-by-user') {
          alert('Sign in was canceled. Please try again, and ensure you complete the Google sign-in process. If the popup is closing automatically, try opening the app in a new tab.');
        }
      } finally {
        setIsLoggingIn(false);
      }
    }
  };

  return (
    <header className="flex justify-between items-center w-full h-20 px-grid-margin sticky top-0 z-30 bg-surface border-b-2 border-primary shrink-0 relative">
      <div className="flex items-center gap-8">
        <span className="font-display text-xl font-bold uppercase text-primary tracking-tighter md:hidden">WISCODE</span>
        <nav className="hidden lg:flex gap-6">
          <a className="text-on-surface hover:text-secondary transition-colors font-sans text-xs font-bold tracking-widest uppercase cursor-pointer">Projects</a>
          <a className="text-on-surface hover:text-secondary transition-colors font-sans text-xs font-bold tracking-widest uppercase cursor-pointer">Invoices</a>
          <a className="text-on-surface hover:text-secondary transition-colors font-sans text-xs font-bold tracking-widest uppercase cursor-pointer">Assets</a>
        </nav>
      </div>
      <div className="flex items-center gap-6">
        <div className="flex gap-4">
          <button className="text-primary hover:text-secondary transition-colors"><Search size={22} /></button>
          <button className="text-primary hover:text-secondary transition-colors"><Bell size={22} /></button>
        </div>
        
        {user ? (
          <button onClick={handleAuth} className="hidden md:flex border-2 border-primary px-4 py-2 font-sans text-[10px] font-bold tracking-widest uppercase hover:bg-red-500 hover:text-surface hover:border-red-500 transition-colors rounded-none">
            Sign Out
          </button>
        ) : (
          <button 
            onClick={handleAuth} 
            disabled={isLoggingIn}
            className="hidden md:flex items-center gap-2 border-2 border-primary px-4 py-2 font-sans text-xs font-bold tracking-widest uppercase hover:bg-primary hover:text-surface transition-colors rounded-none shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:shadow-none active:translate-x-[2px] active:translate-y-[2px]"
          >
            {isLoggingIn ? 'Connecting...' : 'Connect Workspace'}
          </button>
        )}
        
        <div className="w-10 h-10 border-2 border-primary overflow-hidden shrink-0 flex items-center justify-center bg-surface-container">
          {user && user.photoURL ? (
            <img src={user.photoURL} alt="User Profile" className="w-full h-full object-cover grayscale" referrerPolicy="no-referrer" />
          ) : (
            <div className="w-full h-full bg-primary text-surface flex items-center justify-center font-display font-bold">W</div>
          )}
        </div>
      </div>
    </header>
  )
}
