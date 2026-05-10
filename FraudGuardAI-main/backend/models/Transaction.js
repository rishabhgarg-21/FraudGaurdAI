const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    amount: {
        type: Number,
        required: [true, 'Please provide amount'],
        min: [0, 'Amount cannot be negative']
    },
    location: {
        type: String,
        required: [true, 'Please provide location'],
        trim: true
    },
    locationDetails: {
        source: {
            type: String,
            default: 'google-maps'
        },
        name: {
            type: String,
            trim: true,
            default: ''
        },
        formattedAddress: {
            type: String,
            trim: true,
            default: ''
        },
        placeId: {
            type: String,
            trim: true,
            default: ''
        },
        mapsUrl: {
            type: String,
            trim: true,
            default: ''
        },
        coordinates: {
            lat: {
                type: Number,
                default: null
            },
            lng: {
                type: Number,
                default: null
            }
        },
        addressComponents: {
            type: [
                {
                    longName: { type: String, default: '' },
                    shortName: { type: String, default: '' },
                    types: { type: [String], default: [] }
                }
            ],
            default: []
        }
    },
    description: {
        type: String,
        trim: true,
        maxlength: [200, 'Description cannot be more than 200 characters'],
        default: ''
    },
    time: {
        type: Date,
        required: [true, 'Please provide time'],
        default: Date.now
    },
    fraudResult: {
        isFraud: {
            type: Boolean,
            default: false
        },
        confidence: {
            type: Number,
            min: 0,
            max: 1
        },
        checkedAt: {
            type: Date,
            default: Date.now
        }
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('Transaction', transactionSchema);