const mongoose = require('mongoose');

const DEFAULT_COURSES = [
  ['HTML', 'Web Development', 'HTML, CSS, JavaScript', '#2457d6'],
  ['PHP', 'Laravel & PHP Development', 'PHP and Laravel', '#e0453a'],
  ['Re', 'React Development', 'React.js', '#0aa5c9'],
  ['Nx', 'Next.js Development', 'Next.js', '#111827'],
  ['JS', 'Node.js Development', 'Node.js & Express', '#3a9b3a'],
  ['DB', 'MongoDB', 'NoSQL database', '#12a150'],
  ['SQL', 'Database', 'MySQL & SQL', '#e08a00'],
  ['UI', 'Website Design', 'UI/UX Design', '#7a4dd8'],
  ['SEO', 'SEO & Digital Marketing', 'Search and digital marketing', '#d6336c'],
  ['Sec', 'Web Performance & Security', 'Performance and secure web practices', '#0b5cad'],
  ['Host', 'Web Deployment & Hosting', 'Deploy and host websites', '#3b6fe0'],
  ['Full', 'Full Stack Development', 'Frontend + Backend', '#0a1f5c']
];

const CourseSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 80 },
  code: { type: String, required: true, trim: true, uppercase: true, maxlength: 12, unique: true },
  description: { type: String, trim: true, maxlength: 180, default: '' },
  color: { type: String, match: /^#[0-9a-fA-F]{6}$/, default: '#2457d6' },
  order: { type: Number, min: 0, max: 10000, default: 0 },
  active: { type: Boolean, default: true }
}, { timestamps: true });

CourseSchema.statics.defaultPublicCourses = function defaultPublicCourses() {
  return DEFAULT_COURSES.map(([code, name, description, color], order) => ({ name, code, description, color, order }));
};

CourseSchema.statics.seedDefaults = async function seedDefaults() {
  if (await this.estimatedDocumentCount()) return;
  await this.insertMany(DEFAULT_COURSES.map(([code, name, description, color], order) => ({
    code, name, description, color, order, active: true
  })), { ordered: false });
};

module.exports = mongoose.models.Course || mongoose.model('Course', CourseSchema);
