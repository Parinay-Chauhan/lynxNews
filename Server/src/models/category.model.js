import mongoose, {Schema} from 'mongoose';

const categorySchema = new Schema({
    name: {
        type: String,
        unique: true,
        trim: true,
    },
    slug: {
        type: String,
        unique: true,
        lowercase: true,
    }
}, {timestamps: true})

export const Category = mongoose.model('Category', categorySchema);
