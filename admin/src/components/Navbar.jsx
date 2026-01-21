import { UserButton } from '@clerk/clerk-react';
import { ClipboardListIcon, HomeIcon, PanelLeftIcon, ShoppingBagIcon, ShieldCheckIcon, UserIcon } from 'lucide-react'
import React from 'react'
import { useLocation } from 'react-router'

export const NAVIGATION = [
    { name: 'Dashboard', path: '/dashboard', icon: <HomeIcon className='size-5' /> },
    { name: 'Products', path: '/products', icon: <ShoppingBagIcon className='size-5' /> },
    { name: 'Customers', path: '/customers', icon: <UserIcon className='size-5' /> },
    { name: 'Orders', path: '/orders', icon: <ClipboardListIcon className='size-5' /> },
    { name: 'Content', path: '/content', icon: <PanelLeftIcon className='size-5' /> },
    { name: 'Admins', path: '/admins', icon: <ShieldCheckIcon className='size-5' /> },
]

function Navbar() {
    const location = useLocation();
    return (
        <div className='navbar w-full bg-base-300'>
            <label htmlFor="my-drawer" className="btn btn-ghost btn-square" aria-label='open sidebar'>
                <PanelLeftIcon className='size-5' />
            </label>

            <div className='flex-1 px-4 '>
                <h1 className='text-2xl font-bold'>{NAVIGATION.find(nav => nav.path === location.pathname)?.name || 'Admin Panel'}</h1>
            </div>

            <div className='mr-5'>
                <UserButton />
            </div>
        </div>
    )
}

export default Navbar
