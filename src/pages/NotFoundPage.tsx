import React from 'react';
import { Link } from 'react-router-dom';

export function NotFoundPage() {
  return (
    <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-4">
      <p className="font-mono text-sm font-semibold text-[#1E6BFF]">404</p>
      <h1 className="font-display font-bold text-3xl text-[#0A1A3A]">Page not found</h1>
      <p className="text-sm text-slate-600">
        The page you&apos;re looking for doesn&apos;t exist or has been moved.
      </p>
      <Link
        to="/"
        className="inline-flex items-center justify-center h-11 px-6 rounded-xl bloop-gradient text-white font-semibold text-sm"
      >
        Back to Home
      </Link>
    </div>
  );
}
