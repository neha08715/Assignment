
import nextConnect from 'next-connect';
import multer from 'multer';
import streamifier from 'streamifier';
import { v2 as cloudinary } from 'cloudinary';
import { getPool } from '../../../lib/db';

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024 } });

const handler = nextConnect();
handler.use(upload.single('image'));

handler.post(async (req, res) => {
  try {
    const { name, address, city, state, contact, email_id } = req.body;
    if (!name || !address || !city) return res.status(400).json({ error: 'Missing required fields' });

    let imageUrl = null;
    if (req.file) {
      const result = await new Promise((resolve, reject) => {
        const uploadStream = cloudinary.uploader.upload_stream({ folder: 'schoolImages' }, (error, result) => {
          if (error) return reject(error);
          resolve(result);
        });
        streamifier.createReadStream(req.file.buffer).pipe(uploadStream);
      });
      imageUrl = result.secure_url;
    }

    const pool = await getPool();
    const [result] = await pool.query(
      `INSERT INTO schools (name, address, city, state, contact, image, email_id) VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [name, address, city, state || '', contact || null, imageUrl, email_id || '']
    );

    res.status(201).json({ message: 'School added', id: result.insertId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Upload/DB failed' });
  }
});

handler.get(async (req, res) => {
  try {
    const pool = await getPool();
    const [rows] = await pool.query(`SELECT id, name, address, city, image FROM schools ORDER BY id DESC`);
    res.status(200).json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'DB fetch failed' });
  }
});

export const config = { api: { bodyParser: false } };
export default handler;
