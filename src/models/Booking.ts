import mongoose, { Schema, Model, Document } from 'mongoose';

export interface IBooking extends Document {
    clientInfo: {
        fullName: string;
        phoneNumber: string;
        email: string;
        homeAddress: string;
        age: number;
        gender: 'female' | 'male' | 'other';
    };
    sessionDetails: {
        preferredDate: string;
        preferredTime: string;
        massageType: string;
        duration: string;
        location: string;
    };
    healthInfo: {
        medicalCondition: 'yes' | 'no';
        medicalDetails?: string;
        pregnant: 'yes' | 'no';
        allergies?: string;
    };
    specialRequests: {
        focusAreas?: string;
    };
    paymentInfo: {
        sessionFee: number;
        paymentMethod: string;
        paymentStatus: string;
    };
    securityDeposit: {
        amount: number;
        paymentMethod: string;
        proofImage: string; // URL from Cloudinary
        refundDetails: string;
        isRefunded: boolean;
    };
    consent: {
        isConfirmed: boolean;
        signature: string;
        signedAt: Date;
    };
    createdAt: Date;
    updatedAt: Date;
}

const bookingSchema = new Schema<IBooking>(
    {
        clientInfo: {
            fullName: { type: String, required: true },
            phoneNumber: { type: String, required: true },
            email: { type: String, required: true },
            homeAddress: { type: String, required: true },
            age: { type: Number, required: true },
            gender: { type: String, enum: ['female', 'male', 'other'], required: true },
        },
        sessionDetails: {
            preferredDate: { type: String, required: true },
            preferredTime: { type: String, required: true },
            massageType: { type: String, required: true },
            duration: { type: String, required: true },
            location: { type: String, required: true },
        },
        healthInfo: {
            medicalCondition: { type: String, enum: ['yes', 'no'], required: true },
            medicalDetails: { type: String },
            pregnant: { type: String, enum: ['yes', 'no'], required: true },
            allergies: { type: String },
        },
        specialRequests: {
            focusAreas: { type: String },
        },
        paymentInfo: {
            sessionFee: { type: Number, required: true },
            paymentMethod: { type: String, required: true },
            paymentStatus: { type: String, default: 'not-paid' },
        },
        securityDeposit: {
            amount: { type: Number, default: 100 },
            paymentMethod: { type: String, required: true },
            proofImage: { type: String, required: true },
            refundDetails: { type: String, required: true },
            isRefunded: { type: Boolean, default: false },
        },
        consent: {
            isConfirmed: { type: Boolean, required: true },
            signature: { type: String, required: true },
            signedAt: { type: Date, default: Date.now },
        },
    },
    {
        timestamps: true,
    }
);


// Check if the model is already compiled in mongoose.models, otherwise compile it
const Booking: Model<IBooking> = mongoose.models.Booking || mongoose.model<IBooking>('Booking', bookingSchema);

export default Booking;
