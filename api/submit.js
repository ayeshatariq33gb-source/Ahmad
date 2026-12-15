const getCol = require('./_db');
const s = (v, n = 200) => typeof v === 'string' ? v.trim().slice(0, n) : '';

module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  try {
    const b = typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {};
    const doc = {
      studentName: s(b.studentName), fatherName: s(b.fatherName),
      contact: s(b.contact, 20), whatsapp: s(b.whatsapp, 20), address: s(b.address, 300),
      education: s(b.education, 50), educationOther: s(b.educationOther, 50),
      age: Number.isInteger(Number(b.age)) && Number(b.age) >= 5 && Number(b.age) <= 80 ? Number(b.age) : null,
      gender: s(b.gender, 10),
      courses: Array.isArray(b.courses) ? [...new Set(b.courses.slice(0, 12).map(c => s(c, 60)).filter(Boolean))] : [],
      session: s(b.session, 10),
      interests: Array.isArray(b.interests) ? [...new Set(b.interests.slice(0, 6).map(c => s(c, 60)).filter(Boolean))] : [],
      interestOther: s(b.interestOther, 80),
      photo: typeof b.photo === 'string' && b.photo.startsWith('data:image/') && b.photo.length < 400000 ? b.photo : '',
      createdAt: new Date()
    };
    if (!doc.studentName || !doc.fatherName) return res.status(400).json({ error: 'Name zaroori hai' });
    if (!/^[0-9+\-\s]{10,15}$/.test(doc.contact)) return res.status(400).json({ error: 'Sahi contact number likhein' });
    if (doc.whatsapp && !/^[0-9+\-\s]{10,15}$/.test(doc.whatsapp)) return res.status(400).json({ error: 'Sahi WhatsApp number likhein' });
    if (!doc.courses.length) return res.status(400).json({ error: 'Kam az kam aik course select karein' });
    if (!['', 'Male', 'Female'].includes(doc.gender)) return res.status(400).json({ error: 'Sahi gender select karein' });
    if (!['', 'Girls', 'Boys'].includes(doc.session)) return res.status(400).json({ error: 'Sahi session select karein' });
    await (await getCol()).insertOne(doc);
    res.status(200).json({ ok: true });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Server error' });
  }
};
