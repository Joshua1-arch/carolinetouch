'use client';

import { useState } from 'react';
import {
    ChevronDown, ChevronUp, Trash2, Phone, MapPin,
    Clock, Calendar, DollarSign, CheckCircle2, AlertCircle, ShieldCheck,
    CreditCard, User, ExternalLink
} from 'lucide-react';
import { format } from 'date-fns';
import { togglePaymentStatus, deleteBooking } from '@/actions/admin';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

interface BookingRowProps {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    booking: any;
}

export function BookingRow({ booking }: BookingRowProps) {
    const [isExpanded, setIsExpanded] = useState(false);
    const [isUpdating, setIsUpdating] = useState(false);

    const handleToggleStatus = async () => {
        setIsUpdating(true);
        try {
            await togglePaymentStatus(booking._id);
        } catch (error) {
            alert('Failed to update status');
        } finally {
            setIsUpdating(false);
        }
    };

    const handleDelete = async () => {
        if (confirm('Are you sure you want to delete this booking?')) {
            setIsUpdating(true);
            try {
                await deleteBooking(booking._id);
            } catch (error) {
                alert('Failed to delete booking');
                setIsUpdating(false);
            }
        }
    };

    const isPaid = booking.paymentInfo.paymentStatus === 'paid';
    const hasDeposit = booking.securityDeposit?.proofImage;

    return (
        <>
            <tr className={cn(
                "group transition-all border-b border-slate-100 last:border-0",
                isExpanded ? "bg-slate-50" : "hover:bg-slate-50/50"
            )}>
                {/* 1. Client Info */}
                <td className="p-4 md:px-6 align-top">
                    <div className="flex flex-col gap-1">
                        <span className="font-semibold text-slate-800 text-sm">{booking.clientInfo.fullName}</span>
                        <a href={`mailto:${booking.clientInfo.email}`} className="text-xs text-slate-500 hover:text-sage-600 transition-colors truncate max-w-[140px] md:max-w-[180px]">
                            {booking.clientInfo.email}
                        </a>
                        <div className="flex items-center gap-1 text-xs text-slate-400 font-mono mt-0.5">
                            <Phone size={10} />
                            {booking.clientInfo.phoneNumber}
                        </div>
                    </div>
                </td>

                {/* 2. Session Details */}
                <td className="p-4 md:px-6 align-top">
                    <div className="flex flex-col gap-1.5">
                        <div className="flex items-center gap-2 text-sm font-medium text-slate-700">
                            <Calendar size={14} className="text-sage-500 shrink-0" />
                            <span className="whitespace-nowrap">{booking.sessionDetails.preferredDate}</span>
                        </div>
                        <div className="flex items-center gap-2 text-xs text-slate-500">
                            <Clock size={14} className="text-sage-400 shrink-0" />
                            <span className="whitespace-nowrap">{booking.sessionDetails.preferredTime}</span>
                        </div>
                    </div>
                </td>

                {/* 3. Service Info (Hidden on Mobile) */}
                <td className="hidden md:table-cell p-4 md:px-6 align-top">
                    <div className="flex flex-col gap-2 items-start">
                        <span className="inline-flex px-2.5 py-1 rounded-md text-xs font-medium bg-sage-100 text-sage-800 capitalize shadow-sm border border-sage-200">
                            {booking.sessionDetails.massageType.replace('-', ' ')}
                        </span>
                        <div className="text-xs text-slate-500 flex items-center gap-1.5">
                            <span className="font-medium text-slate-600">{booking.sessionDetails.duration} min</span>
                            <span className="text-slate-300">•</span>
                            <span className="flex items-center gap-1"><MapPin size={10} /> {booking.sessionDetails.location}</span>
                        </div>
                    </div>
                </td>

                {/* 4. Payment Info (Hidden on Tablet/Mobile) */}
                <td className="hidden lg:table-cell p-4 md:px-6 align-top">
                    <div className="space-y-2">
                        <div
                            onClick={handleToggleStatus}
                            className={cn(
                                "cursor-pointer inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border transition-all shadow-sm select-none active:scale-95 w-fit",
                                isPaid
                                    ? "bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100"
                                    : "bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100",
                                isUpdating && "opacity-50 cursor-wait"
                            )}
                        >
                            {isPaid ? <CheckCircle2 size={12} /> : <AlertCircle size={12} />}
                            {isPaid ? "Paid" : "Pending"}
                        </div>

                        <div className="text-xs text-slate-500 font-medium pl-1">
                            ₦{booking.paymentInfo.sessionFee.toLocaleString()}
                            <span className="text-slate-400 font-normal"> via {booking.paymentInfo.paymentMethod}</span>
                        </div>

                        {hasDeposit && (
                            <div className="inline-flex items-center gap-1 text-[10px] text-sky-600 bg-sky-50 px-1.5 py-0.5 rounded border border-sky-100">
                                <ShieldCheck size={10} /> Deposit
                            </div>
                        )}
                    </div>
                </td>

                {/* 5. Actions */}
                <td className="p-4 md:px-6 align-top text-right">
                    <div className="flex items-center justify-end gap-2">
                        <button
                            onClick={() => setIsExpanded(!isExpanded)}
                            className={cn(
                                "p-2 rounded-lg transition-all duration-200 border",
                                isExpanded
                                    ? "bg-sage-100 text-sage-700 border-sage-200"
                                    : "bg-white text-slate-400 border-slate-200 hover:text-sage-600 hover:border-sage-300"
                            )}
                            title={isExpanded ? "Collapse" : "View Details"}
                        >
                            {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                        </button>

                        <button
                            onClick={handleDelete}
                            disabled={isUpdating}
                            className="p-2 bg-white text-slate-400 border border-slate-200 rounded-lg hover:text-red-600 hover:border-red-200 hover:bg-red-50 transition-all duration-200 shadow-sm"
                            title="Delete Booking"
                        >
                            <Trash2 size={16} />
                        </button>
                    </div>
                </td>
            </tr>

            {isExpanded && (
                <tr className="bg-slate-50 border-b border-slate-200 shadow-inner">
                    <td colSpan={5} className="p-0">
                        <div className="p-4 md:p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8 animate-in slide-in-from-top-2 duration-300 ease-out">

                            {/* Health & Personal Info */}
                            <div className="space-y-4">
                                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2 border-b border-slate-200 pb-2">
                                    <User size={14} /> Personal & Health
                                </h4>
                                <div className="grid grid-cols-2 gap-y-3 text-sm">
                                    <div className="text-slate-500">Age/Gender</div>
                                    <div className="font-medium text-slate-700 capitalize">{booking.clientInfo.age} / {booking.clientInfo.gender}</div>

                                    <div className="text-slate-500">Address</div>
                                    <div className="font-medium text-slate-700 truncate" title={booking.clientInfo.homeAddress}>{booking.clientInfo.homeAddress}</div>

                                    <div className="text-slate-500">Condition</div>
                                    <div className="font-medium text-slate-700 capitalize">{booking.healthInfo.medicalCondition}</div>

                                    {booking.healthInfo.medicalDetails && (
                                        <>
                                            <div className="text-slate-500">Details</div>
                                            <div className="text-slate-700 bg-white p-2 rounded border border-slate-200 text-xs">{booking.healthInfo.medicalDetails}</div>
                                        </>
                                    )}
                                </div>
                            </div>

                            {/* Payment & Security Deposit */}
                            <div className="space-y-4">
                                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2 border-b border-slate-200 pb-2">
                                    <CreditCard size={14} /> Financials
                                </h4>
                                <div className="space-y-4">
                                    <div className="bg-white p-3 rounded-lg border border-slate-200 shadow-sm">
                                        <div className="text-xs text-slate-500 mb-1">Session Fee</div>
                                        <div className="text-lg font-bold text-slate-800">₦{booking.paymentInfo.sessionFee.toLocaleString()}</div>
                                        <div className="text-xs text-emerald-600 font-medium mt-1 flex items-center gap-1">
                                            {isPaid ? <CheckCircle2 size={10} /> : null}
                                            Status: {isPaid ? 'Paid' : 'Pending Payment'}
                                        </div>
                                    </div>

                                    {/* Deposit Section */}
                                    <div className="bg-sky-50 p-3 rounded-lg border border-sky-100">
                                        <div className="flex items-center justify-between mb-2">
                                            <span className="text-xs font-bold text-sky-700 flex items-center gap-1">
                                                <ShieldCheck size={12} /> Security Deposit
                                            </span>
                                            <span className="text-xs font-mono text-sky-800">$100.00</span>
                                        </div>

                                        {booking.securityDeposit?.paymentMethod && (
                                            <div className="text-xs text-sky-600 mb-2">
                                                via <span className="capitalize font-medium">{booking.securityDeposit.paymentMethod}</span>
                                            </div>
                                        )}

                                        {booking.securityDeposit?.proofImage ? (
                                            <a
                                                href={booking.securityDeposit.proofImage}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="block relative group overflow-hidden rounded border border-sky-200 hover:border-sky-400 transition-colors"
                                            >
                                                <div className="aspect-[3/1] bg-slate-100 relative">
                                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                                    <img
                                                        src={booking.securityDeposit.proofImage}
                                                        alt="Proof"
                                                        className="object-cover w-full h-full"
                                                    />
                                                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 flex items-center justify-center transition-all">
                                                        <ExternalLink className="text-white opacity-0 group-hover:opacity-100 drop-shadow-sm" size={16} />
                                                    </div>
                                                </div>
                                                <div className="text-[10px] text-center bg-white text-sky-600 py-1 font-medium">View Receipt</div>
                                            </a>
                                        ) : (
                                            <div className="text-xs text-slate-400 italic">No proof uploaded</div>
                                        )}

                                        {booking.securityDeposit?.refundDetails && (
                                            <div className="mt-2 pt-2 border-t border-sky-100">
                                                <div className="text-[10px] text-sky-500 uppercase font-bold">Refund To:</div>
                                                <div className="text-xs text-sky-800 break-all bg-white/50 p-1.5 rounded mt-0.5 font-mono">
                                                    {booking.securityDeposit.refundDetails}
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* Meta & Requests */}
                            <div className="space-y-4">
                                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2 border-b border-slate-200 pb-2">
                                    <AlertCircle size={14} /> Requests & Meta
                                </h4>
                                <div className="space-y-3">
                                    {/* Mobile/Tablet Fallback for Service Details */}
                                    <div className="lg:hidden bg-slate-50 p-3 rounded-lg border border-slate-200">
                                        <div className="text-xs font-semibold text-slate-600 mb-2">Service Details</div>
                                        <div className="grid grid-cols-2 gap-2 text-xs">
                                            <div className="text-slate-500">Type:</div>
                                            <div className="font-medium text-slate-700 capitalize">{booking.sessionDetails.massageType.replace('-', ' ')}</div>
                                            <div className="text-slate-500">Duration:</div>
                                            <div className="font-medium text-slate-700">{booking.sessionDetails.duration} min</div>
                                            <div className="text-slate-500">Location:</div>
                                            <div className="font-medium text-slate-700 capitalize">{booking.sessionDetails.location}</div>
                                        </div>
                                    </div>

                                    <div>
                                        <div className="text-xs text-slate-500 mb-1">Focus Areas / Notes</div>
                                        <div className="text-sm text-slate-700 italic bg-white p-3 rounded border border-slate-200 border-dashed">
                                            "{booking.specialRequests.focusAreas || "No special requests"}"
                                        </div>
                                    </div>

                                    <div className="pt-4 flex flex-col gap-2 text-xs text-slate-400">
                                        <div className="flex justify-between">
                                            <span>Created:</span>
                                            <span className="font-mono text-slate-500">{format(new Date(booking.createdAt), 'MMM dd, yyyy HH:mm')}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span>Signed By:</span>
                                            <span className="font-script text-sm text-slate-600">{booking.consent.signature}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span>ID:</span>
                                            <span className="font-mono text-[10px]">{booking._id.slice(-6)}</span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                        </div>
                    </td>
                </tr>
            )}
        </>
    );
}
