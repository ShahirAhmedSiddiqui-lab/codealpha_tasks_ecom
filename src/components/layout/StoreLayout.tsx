import React from 'react';
import { useLocation } from 'react-router-dom';
import { BackToTopButton, PageTransition, ScrollProgressBar } from '../common/MotionPrimitives';
import { Footer } from './Footer';
import { MobileTabBar } from './MobileTabBar';
import { Navbar } from './Navbar';

export function StoreLayout({ children }: { children: React.ReactNode }) {
  const location = useLocation();

  return (
    <div className="min-h-screen flex flex-col bg-white pb-[58px] md:pb-0">
      <ScrollProgressBar />
      <Navbar />
      <main className="flex-1">
        <PageTransition routeKey={location.pathname}>{children}</PageTransition>
      </main>
      <Footer />
      <MobileTabBar />
      <BackToTopButton />
    </div>
  );
}
