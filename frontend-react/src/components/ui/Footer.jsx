import React from "react";

export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white py-8">
      <div className="container mx-auto px-4 text-center text-sm text-slate-500">
        <p>
          &copy; {new Date().getFullYear()} Hệ thống hồ sơ y tế blockchain.
          Powered by Hyperledger Fabric.
        </p>
      </div>
    </footer>
  );
}
