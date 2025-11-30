import React from 'react';
import { Link } from 'react-router-dom'; // [QUAN TRỌNG] Import Link để chuyển trang
import WalletConnection from "./WalletConnection.js";
import { Globe } from "lucide-react";

const Header = () => {
    return (
        <header className="bg-green-700 shadow-md border-b border-green-600 sticky top-0 z-50">
            <div className="container mx-auto px-4">
                <div className="flex items-center justify-between h-16">
                    
                    {/* Logo - Bấm vào sẽ về trang chủ */}
                    <Link to="/" className="flex items-center gap-3 hover:opacity-90 transition-opacity">
                        <Globe className="w-8 h-8 text-white" />
                        <h1 className="text-2xl font-bold text-white">VolunteerHub</h1>
                    </Link>
                    
                    {/* [PHẦN MỚI] Menu điều hướng */}
                    <nav className="hidden md:flex items-center gap-8">
                        <Link 
                            to="/" 
                            className="text-white font-medium hover:text-green-200 transition-colors py-2"
                        >
                            Gây Quỹ
                        </Link>
                        <Link 
                            to="/events" 
                            className="text-white font-medium hover:text-green-200 transition-colors py-2"
                        >
                            Hoạt động Tình nguyện
                        </Link>
                    </nav>
                    
                    {/* Kết nối ví */}
                    <div className="flex items-center gap-4">
                        <WalletConnection />
                    </div>
                </div>
            </div>
        </header>
    );
}

export default Header;