import { useQuery } from "@tanstack/react-query";
import { useParams, Link } from "react-router";
import { customerApi } from "../lib/api";
import { formatDate } from "../lib/utils";
import { ArrowLeft, Package, MapPin, Mail, Calendar } from "lucide-react";

function CustomerDetailsPage() {
    const { id } = useParams();
    const { data, isLoading, error } = useQuery({
        queryKey: ["customer", id],
        queryFn: () => customerApi.getById(id),
    });

    if (isLoading) {
        return (
            <div className="flex justify-center py-20">
                <span className="loading loading-spinner loading-lg text-primary" />
            </div>
        );
    }

    if (error || !data) {
        return (
            <div className="alert alert-error">
                <span>Error loading customer details.</span>
            </div>
        );
    }

    const { user, orders, cart, totalSpent } = data;

    return (
        <div className="space-y-6 animate-in fade-in duration-500">
            {/* Header / Back Button */}
            <div className="flex items-center gap-4">
                <Link to="/customers" className="btn btn-ghost btn-sm gap-2">
                    <ArrowLeft className="w-4 h-4" />
                    Back to Customers
                </Link>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Left Column: Customer Profile & Stats */}
                <div className="lg:col-span-1 space-y-6">
                    {/* Profile Card */}
                    <div className="card bg-base-100 shadow-xl">
                        <div className="card-body items-center text-center">
                            <div className="avatar placeholder mb-2">
                                <div className="bg-primary text-primary-content rounded-full w-24 ring ring-primary ring-offset-base-100 ring-offset-2">
                                    {user.imageUrl ? (
                                        <img src={user.imageUrl} alt={user.name} />
                                    ) : (
                                        <span className="text-3xl">{user.name.charAt(0)}</span>
                                    )}
                                </div>
                            </div>
                            <h2 className="card-title text-2xl">{user.name}</h2>
                            <div className="flex items-center gap-2 text-base-content/70 text-sm mt-1">
                                <Mail className="w-4 h-4" />
                                {user.email}
                            </div>
                            <div className="flex items-center gap-2 text-base-content/70 text-sm">
                                <Calendar className="w-4 h-4" />
                                <span className="opacity-70">Joined:</span> {formatDate(user.createdAt)}
                            </div>
                        </div>
                    </div>

                    {/* Key Metrics Card */}
                    <div className="card bg-base-100 shadow-xl">
                        <div className="card-body">
                            <h3 className="card-title text-lg mb-4">
                                Customer Insights
                            </h3>
                            <div className="stats stats-vertical shadow w-full">
                                <div className="stat">
                                    <div className="stat-title">Total Spent</div>
                                    <div className="stat-value text-primary text-3xl">${totalSpent?.toFixed(2) || '0.00'}</div>
                                    <div className="stat-desc">Lifetime value</div>
                                </div>
                                <div className="stat">
                                    <div className="stat-title">Last Active</div>
                                    <div className="stat-value text-lg">
                                        {user.lastActive ? formatDate(user.lastActive) : 'Never'}
                                    </div>
                                    <div className="stat-desc">Most recent interaction</div>
                                </div>
                            </div>
                        </div>
                    </div>


                    {/* Address Book Card */}
                    <div className="card bg-base-100 shadow-xl">
                        <div className="card-body">
                            <h3 className="card-title text-lg flex items-center gap-2 mb-2">
                                <MapPin className="w-5 h-5 text-primary" />
                                Address Book
                            </h3>
                            {user.addresses && user.addresses.length > 0 ? (
                                <div className="space-y-4">
                                    {user.addresses.map((addr, idx) => (
                                        <div key={idx} className="p-3 bg-base-200 rounded-lg text-sm">
                                            <p className="font-semibold">{addr.fullName} <span className="opacity-50">({addr.label})</span></p>
                                            <p>{addr.streetAddress}</p>
                                            <p>{addr.city}, {addr.state} {addr.zipCode}</p>
                                            <p>{addr.country}</p>
                                            {addr.isDefault && <div className="badge badge-primary badge-sm mt-2">Default</div>}
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <p className="text-base-content/50 italic">No addresses saved.</p>
                            )}
                        </div>
                    </div>
                </div>

                {/* Right Column: Activity & History */}
                <div className="lg:col-span-2 space-y-6">

                    {/* Active Cart */}
                    <div className="card bg-base-100 shadow-xl border-l-4 border-primary">
                        <div className="card-body">
                            <div className="flex justify-between items-center mb-4">
                                <h3 className="card-title text-lg flex items-center gap-2">
                                    <Package className="w-5 h-5 text-primary" />
                                    Active Cart
                                    {cart?.items?.length > 0 && <span className="badge badge-primary">{cart.items.length}</span>}
                                </h3>
                            </div>

                            {cart && cart.items && cart.items.length > 0 ? (
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {cart.items.map((item, idx) => (
                                        <div key={idx} className="flex gap-3 items-center bg-base-200 p-2 rounded-lg">
                                            {/* Safely check for productId existence */}
                                            {item.productId ? (
                                                <>
                                                    <img
                                                        src={item.productId.imageUrl?.[0] || item.productId.imageUrl}
                                                        alt={item.productId.name}
                                                        className="w-12 h-12 object-cover rounded bg-base-300"
                                                    />
                                                    <div>
                                                        <div className="font-medium">{item.productId.name}</div>
                                                        <div className="text-xs opacity-60">Qty: {item.quantity}</div>
                                                    </div>
                                                </>
                                            ) : (
                                                <span className="text-error text-xs">Product Deleted</span>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <p className="text-base-content/50 italic">Cart is empty.</p>
                            )}
                        </div>
                    </div>

                    {/* Order History */}
                    <div className="card bg-base-100 shadow-xl">
                        <div className="card-body">
                            <h3 className="card-title text-lg flex items-center gap-2 mb-4">
                                <Package className="w-5 h-5 text-primary" />
                                Order History
                            </h3>

                            {orders && orders.length > 0 ? (
                                <div className="overflow-x-auto">
                                    <table className="table table-zebra w-full">
                                        <thead>
                                            <tr>
                                                <th>Order ID</th>
                                                <th>Date</th>
                                                <th>Items</th>
                                                <th>Total</th>
                                                <th>Status</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {orders.map((order) => (
                                                <tr key={order._id} className="hover">
                                                    <td className="font-mono text-xs opacity-70">#{order._id.slice(-8).toUpperCase()}</td>
                                                    <td className="text-sm">{formatDate(order.createdAt)}</td>
                                                    <td className="text-sm">
                                                        {order.items.length} item(s)
                                                        <div className="text-xs opacity-50 truncate max-w-[150px]">
                                                            {order.items.map(i => i.name).join(", ")}
                                                        </div>
                                                    </td>
                                                    <td className="font-bold">${order.totalPrice.toFixed(2)}</td>
                                                    <td>
                                                        <div className={`badge badge-sm ${order.status === 'Delivered' ? 'badge-success text-white' :
                                                            order.status === 'Shipped' ? 'badge-info text-white' :
                                                                order.status === 'Cancelled' ? 'badge-error text-white' :
                                                                    'badge-warning'
                                                            }`}>
                                                            {order.status}
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            ) : (
                                <div className="text-center py-10">
                                    <Package className="w-12 h-12 text-base-300 mx-auto mb-2" />
                                    <p className="text-base-content/60">No orders found for this customer.</p>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Wishlist & Recently Viewed Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Wishlist */}
                        <div className="card bg-base-100 shadow-xl">
                            <div className="card-body p-4">
                                <h3 className="card-title text-md flex items-center gap-2 mb-2">
                                    Wishlist ({user.wishlist?.length || 0})
                                </h3>
                                <div className="h-64 overflow-y-auto space-y-2 pr-2">
                                    {user.wishlist && user.wishlist.length > 0 ? (
                                        user.wishlist.map(p => (
                                            <div key={p._id} className="flex gap-2 items-center text-sm p-2 hover:bg-base-200 rounded cursor-default">
                                                <img src={p.imageUrl?.[0] || p.imageUrl} className="w-8 h-8 rounded object-cover bg-base-300" />
                                                <span className="truncate flex-1">{p.name}</span>
                                            </div>
                                        ))
                                    ) : (
                                        <p className="text-xs italic opacity-50">Empty wishlist</p>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Recently Viewed */}
                        <div className="card bg-base-100 shadow-xl">
                            <div className="card-body p-4">
                                <h3 className="card-title text-md flex items-center gap-2 mb-2">
                                    Recently Viewed
                                </h3>
                                <div className="h-64 overflow-y-auto space-y-2 pr-2">
                                    {user.lastViewedProducts && user.lastViewedProducts.length > 0 ? (
                                        user.lastViewedProducts.map((item, idx) => (
                                            item.productId && (
                                                <div key={idx} className="flex gap-2 items-center text-sm p-2 hover:bg-base-200 rounded cursor-default">
                                                    <img src={item.productId.imageUrl?.[0] || item.productId.imageUrl} className="w-8 h-8 rounded object-cover bg-base-300" />
                                                    <div className="flex-1 overflow-hidden">
                                                        <div className="truncate">{item.productId.name}</div>
                                                        <div className="text-[10px] opacity-50">{formatDate(item.viewedAt, true)}</div>
                                                    </div>
                                                </div>
                                            )
                                        ))
                                    ) : (
                                        <p className="text-xs italic opacity-50">No recent activity</p>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>

                </div>
            </div>
        </div>
    );
}

export default CustomerDetailsPage;
