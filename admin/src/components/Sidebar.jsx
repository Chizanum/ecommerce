import React from 'react'
import { useUser } from '@clerk/clerk-react';
import { ShoppingBagIcon } from 'lucide-react';
import { Link, useLocation } from 'react-router';
import { NAVIGATION } from './Navbar';

function Sidebar() {
    const location = useLocation();
    const { user } = useUser();

    return (
        <div className='drawer-side is-drawer-close:overflow-visible'>
            <label htmlFor="my-drawer" className="drawer-overlay" aria-label='close sidebar'></label>

            <div className='flex min-h-full flex-col justify-between items-start bg-base-200 is-drawer-close:w-15 is-drawer-open:w-64 '>


                <div className='p-4 w-full'>
                    <div className='flex items-center gap-3'>
                        <div className='size-10 bg-primary rounded-xl flex items-center justify-center shrink-0'>
                            <ShoppingBagIcon className='size-6 text-primary-content' />
                        </div>
                        <span className='text-primary text-xl font-bold is-drawer-close:hidden'>Admin</span>
                    </div>
                </div>

                <ul className='menu w-full grow flex flex-col gap-2 '>
                    {NAVIGATION.map(item => {
                        const isActive = location.pathname === item.path;
                        return (
                            <li key={item.name}>
                                <Link to={item.path} className={`rounded-lg is-drawer-close:tooltip-right is-drawer-close:tooltip ${isActive ? 'bg-primary text-primary-content' : 'hover:bg-base-200'}`}>
                                    <div className='flex items-center gap-3'>
                                        {item.icon}
                                        <span className='is-drawer-close:hidden'>{item.name}</span>
                                    </div>
                                </Link>
                            </li>
                        )
                    })}
                </ul>

                <div className='p-4 w-full '>
                    <div className='flex items-center gap-3'>
                        <div className='avatar shrink-0'>
                            <img src={user?.imageUrl} alt={user?.name} className='size-10 rounded-full' />
                        </div>
                        <div className='is-drawer-close:hidden flex-1 min-w-0'>
                            <p className='text-sm font-semibold truncate'>{user?.firstName} {user?.lastName}</p>
                            <p className='text-xs opacity-60 truncate'>{user?.primaryEmailAddress?.emailAddress}</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default Sidebar
