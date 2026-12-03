import React from 'react'
import Header from './header'
import Footer from './footer'
import WhatsAppImage from './whatsAppIcon/index.jsx';
import { Outlet } from 'react-router-dom'

function Layout() {
    return (
        <div className="flex flex-col min-h-screen">
            <Header />
            <main>
                <Outlet />
            </main>
            <WhatsAppImage />
            <Footer />
        </div>
    )
}

export default Layout