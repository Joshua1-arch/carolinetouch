'use server';

import dbConnect from '@/lib/db';
import Booking from '@/models/Booking';
import cloudinary from '@/lib/cloudinary';
import { z } from 'zod';

// Define the validation schema
const bookingSchema = z.object({
    fullName: z.string().min(2, "Full name is required"),
    phoneNumber: z.string().min(10, "Valid phone number is required"),
    email: z.string().email("Valid email is required"),
    homeAddress: z.string().min(5, "Address is required"),
    age: z.coerce.number().min(18, "Must be 18+").max(120, "Invalid age"),
    gender: z.enum(["female", "male", "other"]),

    preferredDate: z.string().min(1, "Date is required"),
    preferredTime: z.string().min(1, "Time is required"),
    massageType: z.enum(["swedish", "deep-tissue", "sports", "relaxation", "prenatal", "other"]),
    duration: z.enum(["30", "60", "90", "120"]),
    location: z.enum(["studio", "client-home", "hotel", "other"]),

    medicalCondition: z.enum(["yes", "no"]),
    medicalDetails: z.string().optional(),
    pregnant: z.enum(["yes", "no"]),
    allergies: z.string().optional(),

    focusAreas: z.string().optional(),

    sessionFee: z.coerce.number().min(1, "Fee is required"),
    paymentMethod: z.string().min(1, "Payment method is required"),
    paymentStatus: z.enum(["paid", "not-paid"]),

    // Security Deposit Fields
    depositPaymentMethod: z.string().min(1, "Please enter deposit payment method"),
    depositRefundDetails: z.string().min(5, "Please provide refund details"),

    consent: z.literal(true),
    signature: z.string().min(2, "Signature is required"),
});

// We need a helper to upload buffer to Cloudinary since it doesn't support streams directly from server actions easily in all environments
async function uploadToCloudinary(file: File): Promise<string> {
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    return new Promise((resolve, reject) => {
        cloudinary.uploader.upload_stream(
            { folder: 'massage_bookings_proofs' },
            (error, result) => {
                if (error) {
                    reject(error);
                    return;
                }
                resolve(result?.secure_url || '');
            }
        ).end(buffer);
    });
}

export async function createBooking(formData: FormData) {
    try {
        // Parse the textual data from formData
        const rawData = {
            fullName: formData.get('fullName'),
            phoneNumber: formData.get('phoneNumber'),
            email: formData.get('email'),
            homeAddress: formData.get('homeAddress'),
            age: formData.get('age'), // will be coerced by zod
            gender: formData.get('gender'),
            preferredDate: formData.get('preferredDate'),
            preferredTime: formData.get('preferredTime'),
            massageType: formData.get('massageType'),
            duration: formData.get('duration'),
            location: formData.get('location'),
            medicalCondition: formData.get('medicalCondition'),
            medicalDetails: formData.get('medicalDetails'),
            pregnant: formData.get('pregnant'),
            allergies: formData.get('allergies'),
            focusAreas: formData.get('focusAreas'),
            sessionFee: formData.get('sessionFee'), // will be coerced
            paymentMethod: formData.get('paymentMethod'),
            paymentStatus: formData.get('paymentStatus'),
            depositPaymentMethod: formData.get('depositPaymentMethod'),
            depositRefundDetails: formData.get('depositRefundDetails'),
            consent: formData.get('consent') === 'true' ? true : undefined,
            signature: formData.get('signature'),
        };

        const validatedFields = bookingSchema.safeParse(rawData);

        if (!validatedFields.success) {
            return {
                success: false,
                message: 'Validation failed. Please check your inputs.',
                errors: validatedFields.error.flatten().fieldErrors,
            };
        }

        // Handle File Upload separately
        const proofImageFile = formData.get('depositProofImage') as File;
        if (!proofImageFile || proofImageFile.size === 0) {
            return {
                success: false,
                message: 'Please upload a proof of payment for the security deposit.',
            };
        }

        // Start DB connection early (in parallel with upload)
        const dbConnectPromise = dbConnect();

        // Upload to Cloudinary
        let proofImageUrl = '';
        console.log('CLD Config Check:', {
            cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME || process.env.CLOUDINARY_CLOUD_NAME,
            api_key: process.env.NEXT_PUBLIC_CLOUDINARY_API_KEY || process.env.CLOUDINARY_API_KEY,
            api_secret_len: process.env.CLOUDINARY_API_SECRET?.length
        });

        const {
            fullName, phoneNumber, email, homeAddress, age, gender,
            preferredDate, preferredTime, massageType, duration, location,
            medicalCondition, medicalDetails, pregnant, allergies,
            focusAreas,
            sessionFee, paymentMethod, paymentStatus,
            depositPaymentMethod, depositRefundDetails,
            signature
        } = validatedFields.data;

        try {
            // Run Upload and DB Connection in parallel
            const [uploadResult] = await Promise.all([
                uploadToCloudinary(proofImageFile),
                dbConnectPromise
            ]);
            proofImageUrl = uploadResult;
        } catch (error) {
            console.error('Error during processing:', error);
            // check if it was an upload error or db error
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            const msg = (error as any)?.message || 'Unknown error';
            return {
                success: false,
                message: `Failed to process request: ${msg}`,
            };
        }

        const newBooking = new Booking({
            clientInfo: {
                fullName, phoneNumber, email, homeAddress, age, gender,
            },
            sessionDetails: {
                preferredDate, preferredTime, massageType, duration, location,
            },
            healthInfo: {
                medicalCondition, medicalDetails, pregnant, allergies,
            },
            specialRequests: {
                focusAreas,
            },
            paymentInfo: {
                sessionFee, paymentMethod, paymentStatus,
            },
            securityDeposit: {
                amount: 100, // Fixed amount as per requirement
                paymentMethod: depositPaymentMethod,
                proofImage: proofImageUrl,
                refundDetails: depositRefundDetails,
                isRefunded: false,
            },
            consent: {
                isConfirmed: true,
                signature,
                signedAt: new Date(),
            },
        });

        await newBooking.save();

        return { success: true, message: 'Booking confirmed successfully!' };
    } catch (error) {
        console.error('Database Error:', error);
        return {
            success: false,
            message: 'Failed to create booking. Please try again.',
        };
    }
}
