const Course = require('../models/Course');
const clean = (v, max) => typeof v === 'string' ? v.trim().slice(0, max) : '';

function data(body = {}) {
  const name = clean(body.name, 80);
  const code = clean(body.code, 12).toUpperCase();
  const color = clean(body.color, 7);
  const order = Number(body.order ?? 0);
  const active = body.active === undefined ? true : body.active;
  if (!name || !/^[A-Z0-9_-]{1,12}$/.test(code)) throw Object.assign(new Error('Course name aur valid short code zaroori hain.'), { status: 400 });
  if (color && !/^#[0-9a-fA-F]{6}$/.test(color)) throw Object.assign(new Error('Color hex format mein hona chahiye.'), { status: 400 });
  if (!Number.isInteger(order) || order < 0 || order > 10000) throw Object.assign(new Error('Order 0 aur 10000 ke darmiyan integer ho.'), { status: 400 });
  if (typeof active !== 'boolean') throw Object.assign(new Error('Active must be true or false.'), { status: 400 });
  return { name, code, description: clean(body.description, 180), color: color || '#2457d6', order, active };
}

exports.list = async (req, res) => res.json({ courses: await Course.find().sort({ order: 1, name: 1 }).lean() });
exports.create = async (req, res) => res.status(201).json({ course: await Course.create(data(req.body)) });
exports.update = async (req, res) => {
  const course = await Course.findByIdAndUpdate(req.params.id, data(req.body), { new: true, runValidators: true });
  if (!course) return res.status(404).json({ error: 'Course not found.' });
  res.json({ course });
};
exports.remove = async (req, res) => {
  const course = await Course.findById(req.params.id);
  if (!course) return res.status(404).json({ error: 'Course not found.' });
  await course.deleteOne();
  res.json({ ok: true });
};
