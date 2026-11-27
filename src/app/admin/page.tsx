import { Suspense } from 'react';
import dbConnect from '@/lib/db';
import Booking from '@/models/Booking';
import { BookingRow } from '@/components/BookingRow';
import { BrandLogo } from '@/components/BrandLogo';
import {
    Users, Calendar, DollarSign, Search, Filter
} from 'lucide-react';

export const dynamic = 'force-dynamic';

async function getBookings() {
    try {
        await dbConnect();
        // Sort by createdAt descending (newest first)
        const bookings = await Booking.find({}).sort({ createdAt: -1 }).lean();

        // Convert _id and dates to string to pass to client component safely
        return bookings.map((booking) => ({
            ...booking,
            _id: booking._id.toString(),
            createdAt: booking.createdAt.toISOString(),
            updatedAt: booking.updatedAt.toISOString(),
            consent: {
                ...booking.consent,
                signedAt: booking.consent.signedAt.toISOString(),
            }
        }));
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
    } catch (error) {
        console.error("Failed to fetch bookings:", error);
        return [];
    }
}

export default async function AdminPage() {
    const bookings = await getBookings();

    const totalBookings = bookings.length;
    // Calculate total revenue from 'paid' bookings
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const totalRevenue = bookings.reduce((acc: number, curr: any) => {
        return curr.paymentInfo.paymentStatus === 'paid' ? acc + curr.paymentInfo.sessionFee : acc;
    }, 0);

    return (
        <div className="min-h-screen bg-slate-50 font-sans">

            {/* Header */}
            <header className="bg-white border-b border-slate-200 sticky top-0 z-10 w-full">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-bold text-slate-800 tracking-tight flex items-center gap-3">
                            <BrandLogo size={34} className="shadow-sm rounded-lg shrink-0" />
                            <span>Caroline Touch <span className="text-sage-600 font-semibold">Admin</span></span>
                        </h1>
                        <p className="text-sm text-slate-500 mt-1">Manage appointments and track revenue.</p>
                    </div>

                    <div className="flex items-center gap-3">
                        <div className="bg-sage-50 px-4 py-2 rounded-lg border border-sage-100 flex flex-col items-center min-w-[100px]">
                            <span className="text-xs text-sage-600 font-semibold uppercase tracking-wider">Bookings</span>
                            <span className="text-xl font-bold text-sage-800">{totalBookings}</span>
                        </div>
                        <div className="bg-slate-50 px-4 py-2 rounded-lg border border-slate-100 flex flex-col items-center min-w-[120px]">
                            <span className="text-xs text-slate-500 font-semibold uppercase tracking-wider">Revenue</span>
                            <span className="text-xl font-bold text-slate-800">₦{totalRevenue.toLocaleString()}</span>
                        </div>
                    </div>
                </div>
            </header>

            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">

                {/* Controls (Visual Only for now) */}
                <div className="flex flex-col sm:flex-row gap-4 mb-6">
                    <div className="relative flex-1">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                        <input
                            type="text"
                            placeholder="Search clients..."
                            className="w-full pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-700 outline-none focus:ring-2 focus:ring-sage-400 focus:border-sage-400 transition-all shadow-sm"
                        />
                    </div>
                    <button className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-600 hover:bg-slate-50 hover:border-slate-300 transition-colors shadow-sm">
                        <Filter size={16} /> Filter
                    </button>
                </div>

                {/* Table Container */}
                <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-slate-50/80 border-b border-slate-200">
                                    <th className="px-4 md:px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider w-1/3 md:w-1/4">Client</th>
                                    <th className="px-4 md:px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Session</th>
                                    <th className="hidden md:table-cell px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Service</th>
                                    <th className="hidden lg:table-cell px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Payment</th>
                                    <th className="px-4 md:px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider w-20 md:w-32 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                <Suspense fallback={
                                    <tr>
                                        <td colSpan={6} className="p-8 text-center text-slate-400 italic">
                                            Loading bookings...
                                        </td>
                                    </tr>
                                }>
                                    {bookings.length > 0 ? (
                                        bookings.map((booking) => (
                                            <BookingRow key={booking._id} booking={booking} />
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan={6} className="px-6 py-12 text-center">
                                                <div className="flex flex-col items-center justify-center text-slate-400">
                                                    <Calendar size={48} className="mb-4 opacity-20" />
                                                    <p className="text-lg font-medium text-slate-600">No bookings yet</p>
                                                    <p className="text-sm">New appointments will appear here.</p>
                                                </div>
                                            </td>
                                        </tr>
                                    )}
                                </Suspense>
                            </tbody>
                        </table>
                    </div>
                </div>

            </main>
        </div>
    );
}
