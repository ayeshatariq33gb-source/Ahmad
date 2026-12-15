const mongoose = require('mongoose');
const Admission = require('../models/Admission');
const Course = require('../models/Course');
const clean = (v, max = 300) => typeof v === 'string' ? v.trim().slice(0, max) : '';
const phonePattern = /^[0-9+\-\s()]{7,20}$/;
const validId = id => mongoose.isValidObjectId(id);

exports.list = async (req, res) => {
  const { q = '', status = '', course = '', session = '', sort = 'createdAt', direction = 'desc' } = req.query;
  const filter = {};
  if (['pending', 'approved', 'rejected'].includes(status)) filter.status = status;
  if (['Girls', 'Boys'].includes(session)) filter.session = session;
  if (course) filter.courses = clean(course, 80);
  const search = clean(q, 100);
  if (search) {
    const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    filter.$or = ['studentName', 'fatherName', 'contact', 'whatsapp', 'appId'].map(key => ({ [key]: { $regex: escaped, $options: 'i' } }));
  }
  const sortField = ['createdAt', 'studentName', 'status', 'session'].includes(sort) ? sort : 'createdAt';
  const sortOrder = direction === 'asc' ? 1 : -1;
  const [rows, grouped] = await Promise.all([
    Admission.find(filter).sort({ [sortField]: sortOrder }).limit(5000).lean(),
    Admission.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }])
  ]);
  const stats = { total: grouped.reduce((sum, item) => sum + item.count, 0), pending: 0, approved: 0, rejected: 0 };
  grouped.forEach(item => { if (item._id in stats) stats[item._id] = item.count; });
  const [courses, sessions] = await Promise.all([Course.find().sort({ order: 1 }).select('name').lean(), Admission.distinct('session')]);
  res.json({ rows, stats, courses: courses.map(c => c.name), sessions: sessions.filter(Boolean) });
};

exports.get = async (req, res) => {
  if (!validId(req.params.id)) return res.status(400).json({ error: 'Invalid admission ID.' });
  const admission = await Admission.findById(req.params.id).lean();
  if (!admission) return res.status(404).json({ error: 'Admission not found.' });
  res.json({ admission: { status: 'pending', adminNote: '', ...admission } });
};

function editable(body = {}) {
  const studentName = clean(body.studentName, 120);
  const fatherName = clean(body.fatherName, 120);
  const contact = clean(body.contact, 20);
  const whatsapp = clean(body.whatsapp, 20);
  const age = body.age === '' || body.age == null ? null : Number(body.age);
  if (!studentName || !fatherName) throw Object.assign(new Error('Student aur father ka naam zaroori hai.'), { status: 400 });
  if (!phonePattern.test(contact)) throw Object.assign(new Error('Sahi contact number likhein.'), { status: 400 });
  if (whatsapp && !phonePattern.test(whatsapp)) throw Object.assign(new Error('Sahi WhatsApp number likhein.'), { status: 400 });
  if (age !== null && (!Number.isInteger(age) || age < 5 || age > 80)) throw Object.assign(new Error('Age 5 se 80 ke darmiyan honi chahiye.'), { status: 400 });
  if (body.status && !['pending', 'approved', 'rejected'].includes(body.status)) throw Object.assign(new Error('Invalid status.'), { status: 400 });
  if (body.gender && !['Male', 'Female'].includes(body.gender)) throw Object.assign(new Error('Invalid gender.'), { status: 400 });
  if (body.session && !['Girls', 'Boys'].includes(body.session)) throw Object.assign(new Error('Invalid session.'), { status: 400 });
  const photo = typeof body.photo === 'string' ? body.photo : '';
  if (photo && (photo.length > 400000 || !/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(photo))) {
    throw Object.assign(new Error('Photo must be a supported image under the size limit.'), { status: 400 });
  }
  const courses = Array.isArray(body.courses) ? [...new Set(body.courses.map(v => clean(v, 80)).filter(Boolean))].slice(0, 12) : [];
  return {
    studentName, fatherName, contact, whatsapp, address: clean(body.address, 300), age,
    gender: body.gender || '', education: clean(body.education, 50), educationOther: clean(body.educationOther, 80),
    courses, session: body.session || '',
    interests: Array.isArray(body.interests) ? [...new Set(body.interests.map(v => clean(v, 80)).filter(Boolean))].slice(0, 8) : [],
    interestOther: clean(body.interestOther, 100), photo,
    status: ['pending', 'approved', 'rejected'].includes(body.status) ? body.status : 'pending',
    adminNote: clean(body.adminNote, 1000)
  };
}

exports.update = async (req, res) => {
  if (!validId(req.params.id)) return res.status(400).json({ error: 'Invalid admission ID.' });
  const values = editable(req.body);
  const knownNames = (await Course.find().select('name').lean()).map(c => c.name);
  if (values.courses.some(name => !knownNames.includes(name))) return res.status(400).json({ error: 'Choose existing courses only.' });
  const updated = await Admission.findByIdAndUpdate(req.params.id, values, { new: true, runValidators: true });
  if (!updated) return res.status(404).json({ error: 'Admission not found.' });
  res.json({ admission: updated });
};

exports.remove = async (req, res) => {
  if (!validId(req.params.id)) return res.status(400).json({ error: 'Invalid admission ID.' });
  const deleted = await Admission.findByIdAndDelete(req.params.id);
  if (!deleted) return res.status(404).json({ error: 'Admission not found.' });
  res.json({ ok: true });
};

exports.bulk = async (req, res) => {
  const { ids, action } = req.body || {};
  if (!Array.isArray(ids) || !ids.length || ids.length > 500 || ids.some(id => !validId(id))) return res.status(400).json({ error: 'Valid admission IDs (up to 500) are required.' });
  if (action === 'delete') {
    const result = await Admission.deleteMany({ _id: { $in: ids } });
    return res.json({ ok: true, affected: result.deletedCount });
  }
  if (!['approve', 'reject', 'pending'].includes(action)) return res.status(400).json({ error: 'Action approve, reject, pending, ya delete honi chahiye.' });
  const status = action === 'approve' ? 'approved' : action === 'reject' ? 'rejected' : 'pending';
  const result = await Admission.updateMany({ _id: { $in: ids } }, { $set: { status } });
  res.json({ ok: true, affected: result.modifiedCount });
};

exports.courseNames = async () => (await Course.find().select('name').lean()).map(course => course.name);
