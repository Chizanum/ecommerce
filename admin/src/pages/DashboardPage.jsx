import React from 'react'
import { useQuery } from '@tanstack/react-query';
import { orderApi, statsApi } from '../lib/api';
import { LoaderIcon, PackageIcon, ShoppingBagIcon, UserIcon } from 'lucide-react';
import { FaNairaSign } from "react-icons/fa6";
import { capitalizeText, formatDate, getOrderStatusBadge } from '../lib/utils';
function DashboardPage() {
  const { data: ordersData, isLoading: ordersLoading, isError: ordersError } = useQuery({
    queryKey: ['orders'],
    queryFn: orderApi.getAll
  });

  const { data: statsData, isLoading: statsLoading, isError: statsError } = useQuery({
    queryKey: ['stats'],
    queryFn: statsApi.getDashboard
  });


  const recentOrders = ordersData?.orders || [];
  const stats = [
    {
      name: "Total Revenue",
      value: statsLoading
        ? <LoaderIcon className="animate-spin size-10 text-primary" />
        : `₦${statsData?.totalSales?.toFixed(2) ?? "0.00"}`,
      icon: <FaNairaSign className="size-8" />,
    },
    {
      name: "Total Orders",
      value: statsLoading
        ? <LoaderIcon className="animate-spin size-10 text-primary" />
        : statsData?.totalOrders ?? 0,
      icon: <ShoppingBagIcon className="size-8" />,
    },
    {
      name: "Total Customers",
      value: statsLoading
        ? <LoaderIcon className="animate-spin size-10 text-primary" />
        : statsData?.totalCustomers ?? 0,
      icon: <UserIcon className="size-8" />,
    },
    {
      name: "Total Products",
      value: statsLoading
        ? <LoaderIcon className="animate-spin size-10 text-primary" />
        : statsData?.totalProducts ?? 0,
      icon: <PackageIcon className="size-8" />,
    },
  ];
  return (
    <div className='space-y-6'>
      {/* Stats Cards */}
      <div className='stats stats-vertical lg:stats-horizontal shadow w-full bg-base-100'>
        {stats.map((stat) => (
          <div key={stat.name} className='stat'>
            <div className='stat-figure text-primary-content'>{stat.icon}</div>
            <div className='stat-title'>{stat.name}</div>
            <div className='stat-value text-primary'>{stat.value}</div>
          </div>
        ))}
      </div>

      {/* Recent Orders Table */}
      <div className='card bg-base-100 shadow-xl'>
        <div className='card-body' >
          <h2 className='card-title '>Recent Orders</h2>

          {
            ordersLoading ? (
              <div className='flex justify-center py-8'>
                <span className='loading loading-spinner loading-lg' />
              </div>
            ) : recentOrders.length === 0 ? (
              <div className='flex justify-center py-8'>
                <p className='text-base-content/60 '>No recent orders</p>
              </div>
            ) : (
              <div className='overflow-x-auto'>
                <table className='table w-full'>
                  <thead>
                    <tr>
                      <th>Order ID</th>
                      <th>Customer</th>
                      <th>items</th>
                      <th>Total Price</th>
                      <th>Status</th>
                      <th>Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentOrders.slice(0, 10).map((order) => (
                      <tr key={order._id}>
                        <td><span className='font-medium'>#{order._id?.slice(-8).toUpperCase() || 'N/A'} </span></td>
                        <td>
                          <div>
                            <div className='font-medium'>{order.shippingAddress?.fullName || 'N/A'} </div>
                            <div className='text-sm opacity-60'>
                              {order.items?.length || 0} item(s)
                            </div>
                          </div>
                        </td>
                        <td>
                          <div className='text-sm'>
                            {order.items?.[0]?.name}
                            {order.items?.length > 1 && ` +${order.items.length - 1} more`}
                          </div>
                        </td>
                        <td><span className='font-semibold'>₦{(order.totalPrice ?? 0).toFixed(2)}</span></td>
                        <td>
                          <div className={`badge ${getOrderStatusBadge(order.status)}`}>
                            {capitalizeText(order.status)}
                          </div>
                        </td>
                        <td>
                          <span className='text-sm opacity-60'>{formatDate(order.createdAt)}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )
          }
        </div>

      </div>
    </div>
  )
}

export default DashboardPage
