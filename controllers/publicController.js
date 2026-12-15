const Admission = require('../models/Admission');
const Course = require('../models/Course');
const connectDB = require('../config/db');

const str = (value, max = 200) => typeof value === 'string' ? value.trim().slice(0, max) : '';
const phonePattern = /^[0-9+\-\s()]{7,20}$/;

exports.courses = async (req, res) => {
  try {
    await connectDB();
    const rows = await Course.find({ active: true }).sort({ order: 1, name: 1 }).select('name code description color order').lean();
    return res.json({ courses: rows });
  } catch (error) {
    res.set('X-Course-Source', 'defaults');
    return res.json({ courses: Course.defaultPublicCourses() });
  }
};

exports.submit = async (req, res) => {
  const body = req.body || {};
  const contact = str(body.contact, 20);
  const courses = Array.isArray(body.courses) ? [...new Set(body.courses.map(v => str(v, 80)).filter(Boolean))].slice(0, 12) : [];
  if (!str(body.studentName, 120) || !str(body.fatherName, 120)) return res.status(400).json({ error: 'Student aur father ka naam zaroori hai.' });
  if (!phonePattern.test(contact)) return res.status(400).json({ error: 'Sahi contact number likhein.' });
  if (body.whatsapp && !phonePattern.test(str(body.whatsapp, 20))) return res.status(400).json({ error: 'Sahi WhatsApp number likhein.' });
  if (!courses.length) return res.status(400).json({ error: 'Kam az kam aik course select karein.' });
  const available = await Course.find({ active: true, name: { $in: courses } }).select('name').lean();
  if (available.length !== courses.length) return res.status(400).json({ error: 'Selected course available nahi. Form refresh karke dobara try karein.' });
  const age = body.age === '' || body.age == null ? null : Number(body.age);
  if (age !== null && (!Number.isInteger(age) || age < 5 || age > 80)) return res.status(400).json({ error: 'Age 5 se 80 ke darmiyan honi chahiye.' });
  const photo = typeof body.photo === 'string' && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(body.photo) && body.photo.length <= 400000 ? body.photo : '';
  if (body.photo && !photo) return res.status(400).json({ error: 'Photo valid image nahi ya size zyada hai.' });
  const admission = await Admission.create({
    studentName: str(body.studentName, 120), fatherName: str(body.fatherName, 120), contact,
    whatsapp: str(body.whatsapp, 20), address: str(body.address, 300), age,
    gender: ['Male', 'Female'].includes(body.gender) ? body.gender : '',
    education: str(body.education, 50), educationOther: str(body.educationOther, 80),
    courses, session: ['Girls', 'Boys'].includes(body.session) ? body.session : '',
    interests: Array.isArray(body.interests) ? [...new Set(body.interests.map(v => str(v, 80)).filter(Boolean))].slice(0, 8) : [],
    interestOther: str(body.interestOther, 100), photo, status: 'pending'
  });
  res.status(201).json({ ok: true, appId: admission.appId });
};

exports.status = async (req, res) => {
  const appId = str(req.body?.appId, 24).toUpperCase();
  const contact = str(req.body?.contact, 20).replace(/[^0-9]/g, '');
  if (!/^AR-[A-F0-9]{6}$/.test(appId) || contact.length < 7) return res.status(400).json({ error: 'Application ID aur sahi contact number enter karein.' });
  const admission = await Admission.findOne({ appId }).lean();
  const savedPhone = (admission?.contact || '').replace(/[^0-9]/g, '');
  if (!admission || savedPhone !== contact) return res.status(404).json({ error: 'Application ID ya contact number match nahi hua.' });
  res.json({ appId: admission.appId, status: admission.status || 'pending', adminNote: admission.adminNote || '', courses: admission.courses || [], studentName: admission.studentName });
};
