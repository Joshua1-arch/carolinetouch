'use server';

import { revalidatePath } from 'next/cache';
import dbConnect from '@/lib/db';
import Booking from '@/models/Booking';

export async function togglePaymentStatus(id: string) {
    try {
        await dbConnect();

        const booking = await Booking.findById(id);
        if (!booking) {
            throw new Error('Booking not found');
        }

        const newStatus = booking.paymentInfo.paymentStatus === 'paid' ? 'not-paid' : 'paid';

        await Booking.findByIdAndUpdate(id, {
            'paymentInfo.paymentStatus': newStatus
        });

        revalidatePath('/admin');
        return { success: true };
    } catch (error) {
        console.error('Failed to toggle payment status:', error);
        return { success: false, message: 'Failed to update status' };
    }
}

export async function deleteBooking(id: string) {
    try {
        await dbConnect();

        await Booking.findByIdAndDelete(id);

        revalidatePath('/admin');
        return { success: true };
    } catch (error) {
        console.error('Failed to delete booking:', error);
        return { success: false, message: 'Failed to delete booking' };
    }
}
