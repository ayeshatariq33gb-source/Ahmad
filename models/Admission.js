const mongoose = require('mongoose');
const { randomBytes } = require('crypto');

const AdmissionSchema = new mongoose.Schema({
  appId: { type: String, unique: true, index: true },
  studentName: { type: String, required: true, trim: true, maxlength: 120 },
  fatherName: { type: String, required: true, trim: true, maxlength: 120 },
  contact: { type: String, required: true, trim: true, maxlength: 20 },
  whatsapp: { type: String, trim: true, maxlength: 20, default: '' },
  address: { type: String, trim: true, maxlength: 300, default: '' },
  age: { type: Number, min: 5, max: 80, default: null },
  gender: { type: String, enum: ['', 'Male', 'Female'], default: '' },
  education: { type: String, trim: true, maxlength: 50, default: '' },
  educationOther: { type: String, trim: true, maxlength: 80, default: '' },
  courses: { type: [String], default: [] },
  session: { type: String, enum: ['', 'Girls', 'Boys'], default: '' },
  interests: { type: [String], default: [] },
  interestOther: { type: String, trim: true, maxlength: 100, default: '' },
  photo: { type: String, default: '' },
  status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending', index: true },
  adminNote: { type: String, trim: true, maxlength: 1000, default: '' }
}, { timestamps: true });

AdmissionSchema.pre('validate', function assignAppId() {
  if (!this.appId) this.appId = `AR-${randomBytes(3).toString('hex').toUpperCase()}`;
});

module.exports = mongoose.models.Admission || mongoose.model('Admission', AdmissionSchema);
