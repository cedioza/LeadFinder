
import React from 'react';

const Footer: React.FC = () => {
  return (
    <footer className="max-w-[1200px] mx-auto px-6 py-8 border-t border-[#f0f2f4] dark:border-[#2a343e] mt-12 flex flex-col sm:flex-row justify-between items-center gap-4">
      <div className="text-sm text-[#617589] dark:text-[#9ca3af]">
        © 2024 Real Estate Radar AI. Data refreshed every 5 minutes.
      </div>
      <div className="flex gap-6">
        <a className="text-sm font-medium hover:text-primary transition-colors" href="#">Support</a>
        <a className="text-sm font-medium hover:text-primary transition-colors" href="#">API Status</a>
        <a className="text-sm font-medium hover:text-primary transition-colors" href="#">Privacy Policy</a>
      </div>
    </footer>
  );
};

export default Footer;
