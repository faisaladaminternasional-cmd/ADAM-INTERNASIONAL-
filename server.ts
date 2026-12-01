import 'dotenv/config';
import crypto from 'crypto';
import express, { NextFunction, Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import {
  hashPassword,
  issueAuthToken,
  sanitizeUser,
  signUploadUrl,
  TokenPayload,
  verifyAuthToken,
  verifyEnvAdminPasscode,
  verifyPassword,
  verifyUploadSignature,
} from './server/auth';
import { store, UPLOADS_DIR } from './server/store';
import {
  Agen,
  CrmSnapshot,
  DokumenTipe,
  Hotel,
  Jamaah,
  Kamar,
  Keberangkatan,
  Layanan,
  Maskapai,
  Mitra,
  PaketUmroh,
  PembelianLayanan,
  PembelianProduk,
  PengeluaranProduk,
  ProdukGudang,
  SetoranLayanan,
  StockOpname,
  Supplier,
  SuratRekomendasi,
  TipeKamar,
  UserRole,
} from './src/types/crm';

declare global {
  namespace Express {
    interface Request {
      authUser?: TokenPayload;
    }
  }
}

const VALID_ROLES: UserRole[] = [
  'pimpinan',
  'travel',
  'operasional',
  'surat',
  'manifest',
  'layanan',
  'gudang',
  'agen',
];

function extractBearerToken(req: Request): string | null {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return null;
  return header.slice(7).trim();
}

function requireAuth(req: Request, res: Response, next: NextFunction) {
  const token = extractBearerToken(req);
  if (!token) {
    res.status(401).json({ error: 'Sesi tidak ditemukan. Silakan login terlebih dahulu.' });
    return;
  }
  const payload = verifyAuthToken(token);
  if (!payload) {
    res.status(401).json({ error: 'Sesi berakhir atau tidak valid. Silakan login ulang.' });
    return;
  }
  req.authUser = payload;
  next();
}

function requireRoles(...roles: UserRole[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.authUser) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }
    if (!roles.includes(req.authUser.role)) {
      res.status(403).json({ error: 'Divisi Anda tidak memiliki akses ke fitur ini.' });
      return;
    }
    next();
  };
}

function detectMagicMime(buf: Buffer): { ext: string; mime: string } | null {
  if (buf.length < 4) return null;
  // JPEG: FF D8 FF
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return { ext: 'jpg', mime: 'image/jpeg' };
  }
  // PNG: 89 50 4E 47
  if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) {
    return { ext: 'png', mime: 'image/png' };
  }
  // WEBP: RIFF....WEBP
  if (
    buf.length >= 12 &&
    buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buf.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return { ext: 'webp', mime: 'image/webp' };
  }
  // PDF: %PDF
  if (buf.subarray(0, 4).toString('ascii') === '%PDF') {
    return { ext: 'pdf', mime: 'application/pdf' };
  }
  return null;
}

function buildScopedSnapshot(role: UserRole, agenId?: string): CrmSnapshot {
  const db = store.getReadonly();
  const empty: CrmSnapshot = {
    maskapai: [],
    hotels: [],
    pakets: [],
    keberangkatan: [],
    agens: [],
    jamaah: [],
    kamar: [],
    surat: [],
    mitra: [],
    layanan: [],
    pembelianLayanan: [],
    setoran: [],
    suppliers: [],
    produk: [],
    stockOpname: [],
    pembelianProduk: [],
    pengeluaranProduk: [],
  };

  if (role === 'pimpinan') {
    const { users: _users, ...rest } = db;
    return rest;
  }

  if (role === 'travel') {
    return {
      ...empty,
      maskapai: db.maskapai,
      hotels: db.hotels,
      pakets: db.pakets,
      keberangkatan: db.keberangkatan,
      agens: db.agens,
      jamaah: db.jamaah,
      kamar: db.kamar,
    };
  }

  if (role === 'agen') {
    return {
      ...empty,
      maskapai: db.maskapai,
      hotels: db.hotels,
      pakets: db.pakets,
      keberangkatan: db.keberangkatan,
      agens: db.agens.filter((a) => a.id === agenId),
      jamaah: db.jamaah.filter((j) => j.agenId === agenId),
    };
  }

  if (role === 'operasional') {
    return {
      ...empty,
      maskapai: db.maskapai,
      hotels: db.hotels,
      pakets: db.pakets,
      keberangkatan: db.keberangkatan,
      agens: db.agens,
      jamaah: db.jamaah,
      kamar: db.kamar,
    };
  }

  if (role === 'surat') {
    return {
      ...empty,
      pakets: db.pakets,
      keberangkatan: db.keberangkatan,
      jamaah: db.jamaah,
      surat: db.surat,
    };
  }

  if (role === 'manifest') {
    return {
      ...empty,
      pakets: db.pakets,
      keberangkatan: db.keberangkatan,
      jamaah: db.jamaah,
    };
  }

  if (role === 'layanan') {
    return {
      ...empty,
      keberangkatan: db.keberangkatan,
      mitra: db.mitra,
      layanan: db.layanan,
      pembelianLayanan: db.pembelianLayanan,
      setoran: db.setoran,
    };
  }

  if (role === 'gudang') {
    return {
      ...empty,
      keberangkatan: db.keberangkatan,
      jamaah: db.jamaah.map((j) => ({ ...j, pembayaran: [], dokumen: [] })),
      suppliers: db.suppliers,
      produk: db.produk,
      stockOpname: db.stockOpname,
      pembelianProduk: db.pembelianProduk,
      pengeluaranProduk: db.pengeluaranProduk,
    };
  }

  return empty;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '10mb' }));

  // --- AUTH ROUTES ---
  app.get('/api/auth/status', (_req, res) => {
    const db = store.getReadonly();
    const envAdminConfigured = Boolean(process.env.ADMIN_PASSCODE?.trim());
    const hasPimpinan = db.users.some((u) => u.role === 'pimpinan' && u.aktif);
    res.json({
      needsSetup: !envAdminConfigured && !hasPimpinan,
      envAdminConfigured,
    });
  });

  app.post('/api/auth/setup', async (req, res) => {
    const envAdminConfigured = Boolean(process.env.ADMIN_PASSCODE?.trim());
    const db = store.getReadonly();
    const hasPimpinan = db.users.some((u) => u.role === 'pimpinan' && u.aktif);
    if (envAdminConfigured || hasPimpinan) {
      res.status(409).json({ error: 'Akun Pimpinan utama sudah diaktivasi.' });
      return;
    }

    const username = String(req.body?.username || '').trim().toLowerCase();
    const namaLengkap = String(req.body?.namaLengkap || '').trim();
    const password = String(req.body?.password || '');

    if (!/^[a-z0-9_.-]{3,30}$/.test(username)) {
      res.status(400).json({ error: 'Username harus 3-30 karakter (huruf kecil, angka, titik, underscore).' });
      return;
    }
    if (namaLengkap.length < 3) {
      res.status(400).json({ error: 'Nama lengkap minimal 3 karakter.' });
      return;
    }
    if (password.length < 6) {
      res.status(400).json({ error: 'Password minimal 6 karakter.' });
      return;
    }

    const created = await store.mutate((draft) => {
      if (draft.users.some((u) => u.role === 'pimpinan' && u.aktif)) {
        return null;
      }
      const user = {
        id: `usr-${crypto.randomUUID().slice(0, 8)}`,
        username,
        namaLengkap,
        role: 'pimpinan' as UserRole,
        aktif: true,
        createdAt: new Date().toISOString().slice(0, 10),
        passwordHash: hashPassword(password),
      };
      draft.users.push(user);
      return sanitizeUser(user);
    });

    if (!created) {
      res.status(409).json({ error: 'Akun Pimpinan sudah terdaftar.' });
      return;
    }

    const token = issueAuthToken(created);
    res.json({ token, user: created });
  });

  app.post('/api/auth/login', (req, res) => {
    const username = String(req.body?.username || '').trim().toLowerCase();
    const password = String(req.body?.password || '');

    if (!username || !password) {
      res.status(400).json({ error: 'Username dan password wajib diisi.' });
      return;
    }

    const db = store.getReadonly();

    // Env override for main pimpinan account
    if (username === 'pimpinan' && verifyEnvAdminPasscode(password)) {
      const existing = db.users.find((u) => u.role === 'pimpinan' && u.aktif);
      const user = existing
        ? sanitizeUser(existing)
        : {
            id: 'usr-env-pimpinan',
            username: 'pimpinan',
            namaLengkap: 'Pimpinan Utama Adam Internasional',
            role: 'pimpinan' as UserRole,
            aktif: true,
            createdAt: new Date().toISOString().slice(0, 10),
          };
      const token = issueAuthToken(user);
      res.json({ token, user });
      return;
    }

    const found = db.users.find((u) => u.username.toLowerCase() === username);
    if (!found || !verifyPassword(password, found.passwordHash)) {
      res.status(401).json({ error: 'Username atau password tidak sesuai.' });
      return;
    }
    if (!found.aktif) {
      res.status(403).json({ error: 'Akun ini sedang dinonaktifkan oleh Pimpinan.' });
      return;
    }

    const safeUser = sanitizeUser(found);
    const token = issueAuthToken(safeUser);
    res.json({ token, user: safeUser });
  });

  app.get('/api/auth/me', requireAuth, (req, res) => {
    const payload = req.authUser!;
    if (payload.uid === 'usr-env-pimpinan') {
      res.json({
        user: {
          id: 'usr-env-pimpinan',
          username: 'pimpinan',
          namaLengkap: 'Pimpinan Utama Adam Internasional',
          role: 'pimpinan',
          aktif: true,
          createdAt: new Date().toISOString().slice(0, 10),
        },
      });
      return;
    }
    const found = store.getReadonly().users.find((u) => u.id === payload.uid && u.aktif);
    if (!found) {
      res.status(401).json({ error: 'Akun tidak aktif atau tidak ditemukan.' });
      return;
    }
    res.json({ user: sanitizeUser(found) });
  });

  // --- FILE UPLOAD & SECURE SERVING ---
  app.post('/api/upload', requireAuth, (req, res) => {
    const mimeType = String(req.body?.mimeType || '');
    const originalName = String(req.body?.filename || 'berkas').replace(/[^a-zA-Z0-9._-]/g, '_');
    let base64Data = String(req.body?.base64Data || '');
    if (base64Data.includes(',')) {
      base64Data = base64Data.split(',')[1] || '';
    }
    if (!base64Data) {
      res.status(400).json({ error: 'Data berkas kosong.' });
      return;
    }
    const buf = Buffer.from(base64Data, 'base64');
    if (buf.length > 5 * 1024 * 1024) {
      res.status(400).json({ error: 'Ukuran berkas maksimal 5 MB.' });
      return;
    }
    const detected = detectMagicMime(buf);
    if (!detected) {
      res.status(400).json({ error: 'Format berkas harus JPG, PNG, WEBP, atau PDF.' });
      return;
    }

    const savedName = `${crypto.randomUUID()}.${detected.ext}`;
    const targetPath = path.resolve(UPLOADS_DIR, savedName);
    if (!targetPath.startsWith(UPLOADS_DIR + path.sep)) {
      res.status(400).json({ error: 'Path berkas tidak valid.' });
      return;
    }
    fs.writeFileSync(targetPath, buf);

    res.json({
      url: signUploadUrl(savedName),
      fileName: originalName || savedName,
      mimeType: mimeType || detected.mime,
    });
  });

  app.get('/api/uploads/:filename', (req, res) => {
    const filename = path.basename(String(req.params.filename || ''));
    const bearer = extractBearerToken(req);
    const hasValidBearer = Boolean(bearer && verifyAuthToken(bearer));
    const exp = String(req.query.exp || '');
    const sig = String(req.query.sig || '');
    const hasValidSig = Boolean(exp && sig && verifyUploadSignature(filename, exp, sig));

    if (!hasValidBearer && !hasValidSig) {
      res.status(401).json({ error: 'Akses berkas ditolak.' });
      return;
    }

    const resolvedPath = path.resolve(UPLOADS_DIR, filename);
    if (!resolvedPath.startsWith(UPLOADS_DIR + path.sep) || !fs.existsSync(resolvedPath)) {
      res.status(404).json({ error: 'Berkas tidak ditemukan.' });
      return;
    }

    const ext = path.extname(filename).toLowerCase();
    const contentType =
      ext === '.pdf'
        ? 'application/pdf'
        : ext === '.png'
          ? 'image/png'
          : ext === '.webp'
            ? 'image/webp'
            : 'image/jpeg';

    res.setHeader('Content-Type', contentType);
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Content-Disposition', 'inline');
    res.sendFile(resolvedPath);
  });

  // --- USER MANAGEMENT (PIMPINAN ONLY) ---
  app.get('/api/users', requireAuth, requireRoles('pimpinan'), (_req, res) => {
    const users = store.getReadonly().users.map(sanitizeUser);
    res.json({ users });
  });

  app.post('/api/users', requireAuth, requireRoles('pimpinan'), async (req, res) => {
    const username = String(req.body?.username || '').trim().toLowerCase();
    const namaLengkap = String(req.body?.namaLengkap || '').trim();
    const password = String(req.body?.password || '');
    const role = req.body?.role as UserRole;
    const agenId = req.body?.agenId ? String(req.body.agenId) : undefined;

    if (!/^[a-z0-9_.-]{3,30}$/.test(username)) {
      res.status(400).json({ error: 'Username harus 3-30 karakter (huruf kecil, angka, titik, underscore).' });
      return;
    }
    if (namaLengkap.length < 2) {
      res.status(400).json({ error: 'Nama lengkap wajib diisi.' });
      return;
    }
    if (password.length < 6) {
      res.status(400).json({ error: 'Password minimal 6 karakter.' });
      return;
    }
    if (!VALID_ROLES.includes(role)) {
      res.status(400).json({ error: 'Divisi / role tidak valid.' });
      return;
    }
    if (role === 'agen' && !agenId) {
      res.status(400).json({ error: 'Pilih profil Agen untuk akun role Agen.' });
      return;
    }

    const result = await store.mutate((draft) => {
      if (draft.users.some((u) => u.username.toLowerCase() === username)) {
        return { error: 'Username sudah digunakan.' };
      }
      const user = {
        id: `usr-${crypto.randomUUID().slice(0, 8)}`,
        username,
        namaLengkap,
        role,
        agenId: role === 'agen' ? agenId : undefined,
        aktif: true,
        createdAt: new Date().toISOString().slice(0, 10),
        passwordHash: hashPassword(password),
      };
      draft.users.push(user);
      return { user: sanitizeUser(user) };
    });

    if ('error' in result) {
      res.status(409).json({ error: result.error });
      return;
    }
    res.status(201).json(result);
  });

  app.patch('/api/users/:id', requireAuth, requireRoles('pimpinan'), async (req, res) => {
    const { id } = req.params;
    const updated = await store.mutate((draft) => {
      const idx = draft.users.findIndex((u) => u.id === id);
      if (idx === -1) return null;
      const target = draft.users[idx];
      if (typeof req.body?.namaLengkap === 'string' && req.body.namaLengkap.trim().length >= 2) {
        target.namaLengkap = req.body.namaLengkap.trim();
      }
      if (typeof req.body?.aktif === 'boolean') {
        target.aktif = req.body.aktif;
      }
      if (req.body?.role && VALID_ROLES.includes(req.body.role)) {
        target.role = req.body.role;
      }
      if (req.body?.agenId !== undefined) {
        target.agenId = target.role === 'agen' ? String(req.body.agenId) : undefined;
      }
      if (typeof req.body?.password === 'string' && req.body.password.length >= 6) {
        target.passwordHash = hashPassword(req.body.password);
      }
      return sanitizeUser(target);
    });

    if (!updated) {
      res.status(404).json({ error: 'Akun tidak ditemukan.' });
      return;
    }
    res.json({ user: updated });
  });

  app.delete('/api/users/:id', requireAuth, requireRoles('pimpinan'), async (req, res) => {
    const { id } = req.params;
    if (req.authUser!.uid === id) {
      res.status(400).json({ error: 'Tidak dapat menghapus akun Anda sendiri.' });
      return;
    }
    const deleted = await store.mutate((draft) => {
      const before = draft.users.length;
      draft.users = draft.users.filter((u) => u.id !== id);
      return draft.users.length < before;
    });
    if (!deleted) {
      res.status(404).json({ error: 'Akun tidak ditemukan.' });
      return;
    }
    res.json({ ok: true });
  });

  // --- CRM SNAPSHOT ---
  app.get('/api/crm/snapshot', requireAuth, (req, res) => {
    const snapshot = buildScopedSnapshot(req.authUser!.role, req.authUser!.agenId);
    res.json(snapshot);
  });

  // --- TRAVEL & JAMAAH ---
  app.post('/api/jamaah', requireAuth, requireRoles('pimpinan', 'travel', 'agen'), async (req, res) => {
    const body = req.body || {};
    const db = store.getReadonly();
    const paket = db.pakets.find((p) => p.id === body.paketId);
    const keberangkatan = db.keberangkatan.find((k) => k.id === body.keberangkatanId);
    if (!paket || !keberangkatan) {
      res.status(400).json({ error: 'Paket dan Keberangkatan wajib dipilih.' });
      return;
    }

    const currentSeats = db.jamaah.filter((j) => j.keberangkatanId === keberangkatan.id).length;
    if (currentSeats >= keberangkatan.kuota) {
      res.status(400).json({ error: 'Kuota keberangkatan sudah penuh.' });
      return;
    }

    const tipeKamar: TipeKamar =
      body.tipeKamar === 'Double' || body.tipeKamar === 'Triple' ? body.tipeKamar : 'Quad';
    const hargaDefault =
      tipeKamar === 'Double'
        ? paket.hargaDouble
        : tipeKamar === 'Triple'
          ? paket.hargaTriple
          : paket.hargaQuad;

    const effectiveAgenId =
      req.authUser!.role === 'agen' ? req.authUser!.agenId : body.agenId || undefined;

    const initialPayment =
      Number(body.dpNominal) > 0
        ? [
            {
              id: `pay-${crypto.randomUUID().slice(0, 8)}`,
              jenis: (body.dpJenis || 'DP') as 'DP' | 'Cicilan' | 'Pelunasan',
              nominal: Number(body.dpNominal),
              tanggalBayar: String(body.dpTanggal || new Date().toISOString().slice(0, 10)),
              metode: String(body.dpMetode || 'Transfer Bank'),
              buktiTransferUrl: String(body.dpBuktiUrl || ''),
              buktiFileName: String(body.dpBuktiFileName || 'Bukti Transfer'),
              catatan: String(body.dpCatatan || 'Pembayaran saat pendaftaran'),
              dicatatOleh: req.authUser!.username,
            },
          ]
        : [];

    const newJamaah: Jamaah = {
      id: `jmh-${crypto.randomUUID().slice(0, 8)}`,
      kodePendaftaran: `REG-${new Date().getFullYear()}-${String(db.jamaah.length + 1).padStart(3, '0')}`,
      fullName: String(body.fullName || '').trim().toUpperCase(),
      title: body.title || 'Mr',
      jenisKelamin: body.jenisKelamin === 'P' ? 'P' : 'L',
      placeOfBirth: String(body.placeOfBirth || '').trim().toUpperCase(),
      dateOfBirth: String(body.dateOfBirth || ''),
      nik: String(body.nik || '').trim(),
      passportNo: String(body.passportNo || '').trim().toUpperCase(),
      issuedDate: String(body.issuedDate || ''),
      expireDate: String(body.expireDate || ''),
      issuePlace: String(body.issuePlace || '').trim().toUpperCase(),
      relation: String(body.relation || 'Sendiri'),
      keluargaId: String(body.keluargaId || `KEL-${crypto.randomUUID().slice(0, 6).toUpperCase()}`),
      grup: String(body.grup || 'Reguler'),
      kontak: String(body.kontak || ''),
      email: String(body.email || ''),
      alamat: String(body.alamat || ''),
      keberangkatanId: keberangkatan.id,
      paketId: paket.id,
      agenId: effectiveAgenId,
      tipeKamar,
      totalTagihan: Number(body.totalTagihan) > 0 ? Number(body.totalTagihan) : hargaDefault,
      pembayaran: initialPayment,
      dokumen: Array.isArray(body.dokumen) ? body.dokumen : [],
      createdAt: new Date().toISOString().slice(0, 10),
      createdBy: req.authUser!.username,
    };

    if (!newJamaah.fullName) {
      res.status(400).json({ error: 'Nama lengkap jamaah wajib diisi.' });
      return;
    }

    await store.mutate((draft) => {
      draft.jamaah.push(newJamaah);
    });

    res.status(201).json({ jamaah: newJamaah });
  });

  app.patch('/api/jamaah/:id', requireAuth, requireRoles('pimpinan', 'travel', 'agen', 'operasional', 'manifest'), async (req, res) => {
    const { id } = req.params;
    const result = await store.mutate((draft) => {
      const idx = draft.jamaah.findIndex((j) => j.id === id);
      if (idx === -1) return { status: 404 as const, error: 'Jamaah tidak ditemukan.' };
      const existing = draft.jamaah[idx];
      if (req.authUser!.role === 'agen' && existing.agenId !== req.authUser!.agenId) {
        return { status: 403 as const, error: 'Anda hanya dapat mengubah data jamaah milik Anda.' };
      }
      const allowedFields: (keyof Jamaah)[] = [
        'fullName', 'title', 'jenisKelamin', 'placeOfBirth', 'dateOfBirth', 'nik',
        'passportNo', 'issuedDate', 'expireDate', 'issuePlace', 'relation', 'keluargaId',
        'grup', 'kontak', 'email', 'alamat', 'keberangkatanId', 'paketId', 'tipeKamar', 'totalTagihan',
      ];
      for (const field of allowedFields) {
        if (req.body?.[field] !== undefined) {
          (existing as unknown as Record<string, unknown>)[field] = req.body[field];
        }
      }
      if (req.authUser!.role !== 'agen' && req.body?.agenId !== undefined) {
        existing.agenId = req.body.agenId || undefined;
      }
      return { status: 200 as const, jamaah: existing };
    });

    if (result.status !== 200) {
      res.status(result.status).json({ error: result.error });
      return;
    }
    res.json({ jamaah: result.jamaah });
  });

  app.delete('/api/jamaah/:id', requireAuth, requireRoles('pimpinan', 'travel'), async (req, res) => {
    const { id } = req.params;
    const ok = await store.mutate((draft) => {
      const before = draft.jamaah.length;
      draft.jamaah = draft.jamaah.filter((j) => j.id !== id);
      return draft.jamaah.length < before;
    });
    if (!ok) {
      res.status(404).json({ error: 'Jamaah tidak ditemukan.' });
      return;
    }
    res.json({ ok: true });
  });

  app.post('/api/jamaah/:id/pembayaran', requireAuth, requireRoles('pimpinan', 'travel', 'agen'), async (req, res) => {
    const { id } = req.params;
    const nominal = Number(req.body?.nominal);
    if (!Number.isFinite(nominal) || nominal <= 0) {
      res.status(400).json({ error: 'Nominal pembayaran harus lebih dari 0.' });
      return;
    }
    const result = await store.mutate((draft) => {
      const jamaah = draft.jamaah.find((j) => j.id === id);
      if (!jamaah) return { status: 404 as const, error: 'Jamaah tidak ditemukan.' };
      if (req.authUser!.role === 'agen' && jamaah.agenId !== req.authUser!.agenId) {
        return { status: 403 as const, error: 'Akses ditolak.' };
      }
      const item = {
        id: `pay-${crypto.randomUUID().slice(0, 8)}`,
        jenis: (req.body?.jenis || 'Cicilan') as 'DP' | 'Cicilan' | 'Pelunasan',
        nominal,
        tanggalBayar: String(req.body?.tanggalBayar || new Date().toISOString().slice(0, 10)),
        metode: String(req.body?.metode || 'Transfer Bank'),
        buktiTransferUrl: String(req.body?.buktiTransferUrl || ''),
        buktiFileName: String(req.body?.buktiFileName || 'Bukti Transfer'),
        catatan: String(req.body?.catatan || ''),
        dicatatOleh: req.authUser!.username,
      };
      jamaah.pembayaran.push(item);
      return { status: 200 as const, jamaah };
    });

    if (result.status !== 200) {
      res.status(result.status).json({ error: result.error });
      return;
    }
    res.json({ jamaah: result.jamaah });
  });

  app.post('/api/jamaah/:id/dokumen', requireAuth, requireRoles('pimpinan', 'travel', 'agen'), async (req, res) => {
    const { id } = req.params;
    const tipe = req.body?.tipe as DokumenTipe;
    const validTipes: DokumenTipe[] = ['KTP', 'KK', 'Paspor', 'BukuNikah', 'Vaksin', 'Foto'];
    if (!validTipes.includes(tipe)) {
      res.status(400).json({ error: 'Tipe dokumen tidak valid.' });
      return;
    }
    const result = await store.mutate((draft) => {
      const jamaah = draft.jamaah.find((j) => j.id === id);
      if (!jamaah) return { status: 404 as const, error: 'Jamaah tidak ditemukan.' };
      if (req.authUser!.role === 'agen' && jamaah.agenId !== req.authUser!.agenId) {
        return { status: 403 as const, error: 'Akses ditolak.' };
      }
      const entry = {
        tipe,
        fileUrl: String(req.body?.fileUrl || ''),
        fileName: String(req.body?.fileName || `${tipe}.pdf`),
        uploadedAt: new Date().toISOString().slice(0, 10),
      };
      const existingIdx = jamaah.dokumen.findIndex((d) => d.tipe === tipe);
      if (existingIdx >= 0) {
        jamaah.dokumen[existingIdx] = entry;
      } else {
        jamaah.dokumen.push(entry);
      }
      return { status: 200 as const, jamaah };
    });

    if (result.status !== 200) {
      res.status(result.status).json({ error: result.error });
      return;
    }
    res.json({ jamaah: result.jamaah });
  });

  app.delete('/api/jamaah/:id/dokumen/:tipe', requireAuth, requireRoles('pimpinan', 'travel', 'agen'), async (req, res) => {
    const { id, tipe } = req.params;
    const result = await store.mutate((draft) => {
      const jamaah = draft.jamaah.find((j) => j.id === id);
      if (!jamaah) return { status: 404 as const, error: 'Jamaah tidak ditemukan.' };
      if (req.authUser!.role === 'agen' && jamaah.agenId !== req.authUser!.agenId) {
        return { status: 403 as const, error: 'Akses ditolak.' };
      }
      jamaah.dokumen = jamaah.dokumen.filter((d) => d.tipe !== tipe);
      return { status: 200 as const, jamaah };
    });
    if (result.status !== 200) {
      res.status(result.status).json({ error: result.error });
      return;
    }
    res.json({ jamaah: result.jamaah });
  });

  // --- AGEN ---
  app.post('/api/agens', requireAuth, requireRoles('pimpinan', 'travel'), async (req, res) => {
    const item: Agen = {
      id: `agn-${crypto.randomUUID().slice(0, 8)}`,
      nama: String(req.body?.nama || '').trim(),
      kodeAgen: String(req.body?.kodeAgen || `AGN-${Date.now().toString().slice(-4)}`),
      telepon: String(req.body?.telepon || ''),
      email: String(req.body?.email || ''),
      kota: String(req.body?.kota || ''),
      komisiPerJamaah: Number(req.body?.komisiPerJamaah) || 0,
      aktif: true,
    };
    if (!item.nama) {
      res.status(400).json({ error: 'Nama agen wajib diisi.' });
      return;
    }
    await store.mutate((d) => d.agens.push(item));
    res.status(201).json({ agen: item });
  });

  app.patch('/api/agens/:id', requireAuth, requireRoles('pimpinan', 'travel'), async (req, res) => {
    const updated = await store.mutate((d) => {
      const item = d.agens.find((a) => a.id === req.params.id);
      if (!item) return null;
      Object.assign(item, {
        nama: req.body?.nama ?? item.nama,
        kodeAgen: req.body?.kodeAgen ?? item.kodeAgen,
        telepon: req.body?.telepon ?? item.telepon,
        email: req.body?.email ?? item.email,
        kota: req.body?.kota ?? item.kota,
        komisiPerJamaah: req.body?.komisiPerJamaah !== undefined ? Number(req.body.komisiPerJamaah) : item.komisiPerJamaah,
        aktif: req.body?.aktif !== undefined ? Boolean(req.body.aktif) : item.aktif,
      });
      return item;
    });
    if (!updated) {
      res.status(404).json({ error: 'Agen tidak ditemukan.' });
      return;
    }
    res.json({ agen: updated });
  });

  app.delete('/api/agens/:id', requireAuth, requireRoles('pimpinan', 'travel'), async (req, res) => {
    const ok = await store.mutate((d) => {
      const len = d.agens.length;
      d.agens = d.agens.filter((a) => a.id !== req.params.id);
      return d.agens.length < len;
    });
    if (!ok) {
      res.status(404).json({ error: 'Agen tidak ditemukan.' });
      return;
    }
    res.json({ ok: true });
  });

  // --- OPERASIONAL: MASKAPAI, HOTEL, PAKET, KEBERANGKATAN, KAMAR ---
  app.post('/api/maskapai', requireAuth, requireRoles('pimpinan', 'operasional'), async (req, res) => {
    const item: Maskapai = {
      id: `msk-${crypto.randomUUID().slice(0, 8)}`,
      nama: String(req.body?.nama || '').trim(),
      kodeIata: String(req.body?.kodeIata || '').trim().toUpperCase(),
      rute: String(req.body?.rute || ''),
      bagasiKg: Number(req.body?.bagasiKg) || 30,
      catatan: String(req.body?.catatan || ''),
    };
    if (!item.nama) {
      res.status(400).json({ error: 'Nama maskapai wajib diisi.' });
      return;
    }
    await store.mutate((d) => d.maskapai.push(item));
    res.status(201).json({ maskapai: item });
  });

  app.delete('/api/maskapai/:id', requireAuth, requireRoles('pimpinan', 'operasional'), async (req, res) => {
    await store.mutate((d) => {
      d.maskapai = d.maskapai.filter((m) => m.id !== req.params.id);
    });
    res.json({ ok: true });
  });

  app.post('/api/hotels', requireAuth, requireRoles('pimpinan', 'operasional'), async (req, res) => {
    const item: Hotel = {
      id: `htl-${crypto.randomUUID().slice(0, 8)}`,
      nama: String(req.body?.nama || '').trim(),
      kota: req.body?.kota || 'Makkah',
      bintang: Number(req.body?.bintang) || 5,
      jarakMasjid: String(req.body?.jarakMasjid || ''),
      tipeKamarTersedia: String(req.body?.tipeKamarTersedia || 'Quad, Triple, Double'),
    };
    if (!item.nama) {
      res.status(400).json({ error: 'Nama hotel wajib diisi.' });
      return;
    }
    await store.mutate((d) => d.hotels.push(item));
    res.status(201).json({ hotel: item });
  });

  app.delete('/api/hotels/:id', requireAuth, requireRoles('pimpinan', 'operasional'), async (req, res) => {
    await store.mutate((d) => {
      d.hotels = d.hotels.filter((h) => h.id !== req.params.id);
    });
    res.json({ ok: true });
  });

  app.post('/api/pakets', requireAuth, requireRoles('pimpinan', 'operasional'), async (req, res) => {
    const item: PaketUmroh = {
      id: `pkt-${crypto.randomUUID().slice(0, 8)}`,
      namaPaket: String(req.body?.namaPaket || '').trim(),
      kodePaket: String(req.body?.kodePaket || '').trim().toUpperCase(),
      jumlahHari: Number(req.body?.jumlahHari) || 9,
      hargaQuad: Number(req.body?.hargaQuad) || 0,
      hargaTriple: Number(req.body?.hargaTriple) || 0,
      hargaDouble: Number(req.body?.hargaDouble) || 0,
      maskapaiId: String(req.body?.maskapaiId || ''),
      hotelMakkahId: String(req.body?.hotelMakkahId || ''),
      hotelMadinahId: String(req.body?.hotelMadinahId || ''),
      kuotaDefault: Number(req.body?.kuotaDefault) || 45,
      fasilitasBlocks: Array.isArray(req.body?.fasilitasBlocks) ? req.body.fasilitasBlocks : [],
      flyerUrl: req.body?.flyerUrl ? String(req.body.flyerUrl) : undefined,
      aktif: true,
    };
    if (!item.namaPaket) {
      res.status(400).json({ error: 'Nama paket wajib diisi.' });
      return;
    }
    await store.mutate((d) => d.pakets.push(item));
    res.status(201).json({ paket: item });
  });

  app.patch('/api/pakets/:id', requireAuth, requireRoles('pimpinan', 'operasional'), async (req, res) => {
    const updated = await store.mutate((d) => {
      const pkt = d.pakets.find((p) => p.id === req.params.id);
      if (!pkt) return null;
      Object.assign(pkt, {
        namaPaket: req.body?.namaPaket ?? pkt.namaPaket,
        kodePaket: req.body?.kodePaket ?? pkt.kodePaket,
        jumlahHari: req.body?.jumlahHari !== undefined ? Number(req.body.jumlahHari) : pkt.jumlahHari,
        hargaQuad: req.body?.hargaQuad !== undefined ? Number(req.body.hargaQuad) : pkt.hargaQuad,
        hargaTriple: req.body?.hargaTriple !== undefined ? Number(req.body.hargaTriple) : pkt.hargaTriple,
        hargaDouble: req.body?.hargaDouble !== undefined ? Number(req.body.hargaDouble) : pkt.hargaDouble,
        maskapaiId: req.body?.maskapaiId ?? pkt.maskapaiId,
        hotelMakkahId: req.body?.hotelMakkahId ?? pkt.hotelMakkahId,
        hotelMadinahId: req.body?.hotelMadinahId ?? pkt.hotelMadinahId,
        kuotaDefault: req.body?.kuotaDefault !== undefined ? Number(req.body.kuotaDefault) : pkt.kuotaDefault,
        fasilitasBlocks: Array.isArray(req.body?.fasilitasBlocks) ? req.body.fasilitasBlocks : pkt.fasilitasBlocks,
        flyerUrl: req.body?.flyerUrl !== undefined ? req.body.flyerUrl : pkt.flyerUrl,
        aktif: req.body?.aktif !== undefined ? Boolean(req.body.aktif) : pkt.aktif,
      });
      return pkt;
    });
    if (!updated) {
      res.status(404).json({ error: 'Paket tidak ditemukan.' });
      return;
    }
    res.json({ paket: updated });
  });

  app.delete('/api/pakets/:id', requireAuth, requireRoles('pimpinan', 'operasional'), async (req, res) => {
    await store.mutate((d) => {
      d.pakets = d.pakets.filter((p) => p.id !== req.params.id);
    });
    res.json({ ok: true });
  });

  app.post('/api/keberangkatan', requireAuth, requireRoles('pimpinan', 'operasional'), async (req, res) => {
    const item: Keberangkatan = {
      id: `kbr-${crypto.randomUUID().slice(0, 8)}`,
      paketId: String(req.body?.paketId || ''),
      namaKeberangkatan: String(req.body?.namaKeberangkatan || '').trim(),
      tanggalBerangkat: String(req.body?.tanggalBerangkat || ''),
      tanggalPulang: String(req.body?.tanggalPulang || ''),
      kuota: Number(req.body?.kuota) || 45,
      status: req.body?.status || 'Dibuka',
      tourLeader: String(req.body?.tourLeader || ''),
    };
    if (!item.namaKeberangkatan || !item.paketId) {
      res.status(400).json({ error: 'Paket dan nama keberangkatan wajib diisi.' });
      return;
    }
    await store.mutate((d) => d.keberangkatan.push(item));
    res.status(201).json({ keberangkatan: item });
  });

  app.patch('/api/keberangkatan/:id', requireAuth, requireRoles('pimpinan', 'operasional'), async (req, res) => {
    const updated = await store.mutate((d) => {
      const k = d.keberangkatan.find((x) => x.id === req.params.id);
      if (!k) return null;
      Object.assign(k, {
        paketId: req.body?.paketId ?? k.paketId,
        namaKeberangkatan: req.body?.namaKeberangkatan ?? k.namaKeberangkatan,
        tanggalBerangkat: req.body?.tanggalBerangkat ?? k.tanggalBerangkat,
        tanggalPulang: req.body?.tanggalPulang ?? k.tanggalPulang,
        kuota: req.body?.kuota !== undefined ? Number(req.body.kuota) : k.kuota,
        status: req.body?.status ?? k.status,
        tourLeader: req.body?.tourLeader ?? k.tourLeader,
      });
      return k;
    });
    if (!updated) {
      res.status(404).json({ error: 'Keberangkatan tidak ditemukan.' });
      return;
    }
    res.json({ keberangkatan: updated });
  });

  app.delete('/api/keberangkatan/:id', requireAuth, requireRoles('pimpinan', 'operasional'), async (req, res) => {
    await store.mutate((d) => {
      d.keberangkatan = d.keberangkatan.filter((k) => k.id !== req.params.id);
    });
    res.json({ ok: true });
  });

  // --- PEMBAGIAN KAMAR (ROOMING LIST) ---
  app.post('/api/kamar', requireAuth, requireRoles('pimpinan', 'operasional', 'travel'), async (req, res) => {
    const tipe: TipeKamar =
      req.body?.tipe === 'Double' || req.body?.tipe === 'Triple' ? req.body.tipe : 'Quad';
    const kapasitas = tipe === 'Double' ? 2 : tipe === 'Triple' ? 3 : 4;
    const item: Kamar = {
      id: `kmr-${crypto.randomUUID().slice(0, 8)}`,
      keberangkatanId: String(req.body?.keberangkatanId || ''),
      nomorKamar: String(req.body?.nomorKamar || '').trim(),
      tipe,
      kapasitas,
      catatan: String(req.body?.catatan || ''),
    };
    if (!item.keberangkatanId || !item.nomorKamar) {
      res.status(400).json({ error: 'Keberangkatan dan nomor kamar wajib diisi.' });
      return;
    }
    await store.mutate((d) => d.kamar.push(item));
    res.status(201).json({ kamar: item });
  });

  app.delete('/api/kamar/:id', requireAuth, requireRoles('pimpinan', 'operasional', 'travel'), async (req, res) => {
    await store.mutate((d) => {
      d.kamar = d.kamar.filter((k) => k.id !== req.params.id);
      d.jamaah.forEach((j) => {
        if (j.kamarId === req.params.id) {
          j.kamarId = undefined;
        }
      });
    });
    res.json({ ok: true });
  });

  app.post('/api/kamar/assign', requireAuth, requireRoles('pimpinan', 'operasional', 'travel'), async (req, res) => {
    const jamaahId = String(req.body?.jamaahId || '');
    const kamarId = req.body?.kamarId ? String(req.body.kamarId) : undefined;
    const result = await store.mutate((d) => {
      const j = d.jamaah.find((x) => x.id === jamaahId);
      if (!j) return { error: 'Jamaah tidak ditemukan.' };
      if (kamarId) {
        const kmr = d.kamar.find((k) => k.id === kamarId);
        if (!kmr) return { error: 'Kamar tidak ditemukan.' };
        const occupants = d.jamaah.filter((x) => x.kamarId === kamarId && x.id !== jamaahId).length;
        if (occupants >= kmr.kapasitas) {
          return { error: `Kamar ${kmr.nomorKamar} sudah penuh (kapasitas ${kmr.kapasitas}).` };
        }
      }
      j.kamarId = kamarId;
      return { jamaah: j };
    });
    if ('error' in result) {
      res.status(400).json({ error: result.error });
      return;
    }
    res.json(result);
  });

  app.post('/api/kamar/auto-assign', requireAuth, requireRoles('pimpinan', 'operasional', 'travel'), async (req, res) => {
    const keberangkatanId = String(req.body?.keberangkatanId || '');
    if (!keberangkatanId) {
      res.status(400).json({ error: 'Keberangkatan wajib dipilih.' });
      return;
    }

    const result = await store.mutate((d) => {
      const pilgrims = d.jamaah.filter((j) => j.keberangkatanId === keberangkatanId && !j.kamarId);
      if (pilgrims.length === 0) {
        return { assignedCount: 0, message: 'Semua jamaah pada keberangkatan ini sudah memiliki kamar.' };
      }

      const existingRooms = d.kamar.filter((k) => k.keberangkatanId === keberangkatanId);
      let roomSeq = existingRooms.length + 1;

      const makeRoom = (tipe: TipeKamar, label: string, catatan: string): Kamar => {
        const kapasitas = tipe === 'Double' ? 2 : tipe === 'Triple' ? 3 : 4;
        const prefix = tipe === 'Double' ? 'D' : tipe === 'Triple' ? 'T' : 'Q';
        const kmr: Kamar = {
          id: `kmr-${crypto.randomUUID().slice(0, 8)}`,
          keberangkatanId,
          nomorKamar: `${prefix}-${100 + roomSeq++} (${label})`,
          tipe,
          kapasitas,
          catatan,
        };
        d.kamar.push(kmr);
        return kmr;
      };

      const roomOccupancy = (roomId: string) =>
        d.jamaah.filter((x) => x.keberangkatanId === keberangkatanId && x.kamarId === roomId).length;

      // 1. Group families together (keluargaId shared by >= 2 unassigned pilgrims, or join existing family room)
      const byFamily = new Map<string, Jamaah[]>();
      for (const p of pilgrims) {
        const key = p.keluargaId || `SOLO-${p.id}`;
        const arr = byFamily.get(key) || [];
        arr.push(p);
        byFamily.set(key, arr);
      }

      let assignedCount = 0;

      for (const [famKey, members] of byFamily.entries()) {
        // Check if another member of this family already has a room with space
        const existingFamilyRoomId = d.jamaah.find(
          (x) => x.keberangkatanId === keberangkatanId && x.keluargaId === famKey && x.kamarId
        )?.kamarId;

        if (existingFamilyRoomId) {
          const kmr = d.kamar.find((k) => k.id === existingFamilyRoomId);
          if (kmr) {
            while (members.length > 0 && roomOccupancy(kmr.id) < kmr.kapasitas) {
              const m = members.shift()!;
              m.kamarId = kmr.id;
              assignedCount++;
            }
          }
        }

        if (members.length >= 2) {
          // Allocate family room(s) keeping family together
          while (members.length > 0) {
            const preferredType: TipeKamar =
              members.length <= 2
                ? members[0].tipeKamar === 'Double'
                  ? 'Double'
                  : members[0].tipeKamar
                : members.length === 3
                  ? members[0].tipeKamar === 'Quad'
                    ? 'Quad'
                    : 'Triple'
                  : 'Quad';
            const kmr = makeRoom(preferredType, `Keluarga ${members[0].grup || famKey}`, 'Pembagian Otomatis — Sekamar Keluarga');
            while (members.length > 0 && roomOccupancy(kmr.id) < kmr.kapasitas) {
              const m = members.shift()!;
              m.kamarId = kmr.id;
              assignedCount++;
            }
          }
        }
      }

      // 2. Remaining solo pilgrims: group by tipeKamar + jenisKelamin so men and women are separated properly
      const remainingSolos = d.jamaah.filter((j) => j.keberangkatanId === keberangkatanId && !j.kamarId);
      const soloBuckets = new Map<string, Jamaah[]>();
      for (const s of remainingSolos) {
        const key = `${s.tipeKamar}::${s.jenisKelamin}`;
        const arr = soloBuckets.get(key) || [];
        arr.push(s);
        soloBuckets.set(key, arr);
      }

      for (const [bucketKey, list] of soloBuckets.entries()) {
        const [tipeStr, gender] = bucketKey.split('::');
        const tipe = tipeStr as TipeKamar;
        const genderLabel = gender === 'L' ? 'Ikhwan' : 'Akhwat';

        // Try filling existing compatible rooms with same gender occupants & same tipe
        const compatibleRooms = d.kamar.filter((k) => {
          if (k.keberangkatanId !== keberangkatanId || k.tipe !== tipe) return false;
          const occ = d.jamaah.filter((x) => x.kamarId === k.id);
          if (occ.length >= k.kapasitas) return false;
          if (occ.length === 0) return true;
          // Only join if not a locked family room or same gender solo room
          return occ.every((x) => x.jenisKelamin === gender);
        });

        for (const kmr of compatibleRooms) {
          while (list.length > 0 && roomOccupancy(kmr.id) < kmr.kapasitas) {
            const p = list.shift()!;
            p.kamarId = kmr.id;
            assignedCount++;
          }
        }

        while (list.length > 0) {
          const kmr = makeRoom(tipe, genderLabel, `Pembagian Otomatis — ${tipe} ${genderLabel}`);
          while (list.length > 0 && roomOccupancy(kmr.id) < kmr.kapasitas) {
            const p = list.shift()!;
            p.kamarId = kmr.id;
            assignedCount++;
          }
        }
      }

      return { assignedCount, message: `Berhasil menempatkan ${assignedCount} jamaah ke kamar.` };
    });

    res.json(result);
  });

  // --- SURAT REKOMENDASI ---
  app.post('/api/surat', requireAuth, requireRoles('pimpinan', 'surat'), async (req, res) => {
    const item: SuratRekomendasi = {
      id: `srt-${crypto.randomUUID().slice(0, 8)}`,
      jenis: req.body?.jenis || 'Paspor',
      nomorSurat: String(req.body?.nomorSurat || `${Math.floor(100 + Math.random() * 900)}/REK/ADM/${new Date().getFullYear()}`),
      tanggalSurat: String(req.body?.tanggalSurat || new Date().toISOString().slice(0, 10)),
      jamaahId: req.body?.jamaahId ? String(req.body.jamaahId) : undefined,
      namaSubjek: String(req.body?.namaSubjek || '').trim(),
      nikOrNip: String(req.body?.nikOrNip || ''),
      jabatanAtauTujuan: String(req.body?.jabatanAtauTujuan || ''),
      instansiAtauKanim: String(req.body?.instansiAtauKanim || ''),
      keberangkatanId: req.body?.keberangkatanId ? String(req.body.keberangkatanId) : undefined,
      keterangan: String(req.body?.keterangan || ''),
      dibuatOleh: req.authUser!.username,
    };
    if (!item.namaSubjek) {
      res.status(400).json({ error: 'Nama subjek surat wajib diisi.' });
      return;
    }
    await store.mutate((d) => d.surat.push(item));
    res.status(201).json({ surat: item });
  });

  app.delete('/api/surat/:id', requireAuth, requireRoles('pimpinan', 'surat'), async (req, res) => {
    await store.mutate((d) => {
      d.surat = d.surat.filter((s) => s.id !== req.params.id);
    });
    res.json({ ok: true });
  });

  // --- LAYANAN ---
  app.post('/api/mitra', requireAuth, requireRoles('pimpinan', 'layanan'), async (req, res) => {
    const item: Mitra = {
      id: `mtr-${crypto.randomUUID().slice(0, 8)}`,
      namaMitra: String(req.body?.namaMitra || '').trim(),
      kategori: String(req.body?.kategori || ''),
      pic: String(req.body?.pic || ''),
      telepon: String(req.body?.telepon || ''),
      email: String(req.body?.email || ''),
      alamat: String(req.body?.alamat || ''),
    };
    if (!item.namaMitra) {
      res.status(400).json({ error: 'Nama mitra wajib diisi.' });
      return;
    }
    await store.mutate((d) => d.mitra.push(item));
    res.status(201).json({ mitra: item });
  });

  app.delete('/api/mitra/:id', requireAuth, requireRoles('pimpinan', 'layanan'), async (req, res) => {
    await store.mutate((d) => {
      d.mitra = d.mitra.filter((m) => m.id !== req.params.id);
    });
    res.json({ ok: true });
  });

  app.post('/api/layanan', requireAuth, requireRoles('pimpinan', 'layanan'), async (req, res) => {
    const item: Layanan = {
      id: `lyn-${crypto.randomUUID().slice(0, 8)}`,
      namaLayanan: String(req.body?.namaLayanan || '').trim(),
      mitraId: String(req.body?.mitraId || ''),
      hargaSatuan: Number(req.body?.hargaSatuan) || 0,
      satuan: String(req.body?.satuan || 'Pax'),
      deskripsi: String(req.body?.deskripsi || ''),
    };
    if (!item.namaLayanan) {
      res.status(400).json({ error: 'Nama layanan wajib diisi.' });
      return;
    }
    await store.mutate((d) => d.layanan.push(item));
    res.status(201).json({ layanan: item });
  });

  app.delete('/api/layanan/:id', requireAuth, requireRoles('pimpinan', 'layanan'), async (req, res) => {
    await store.mutate((d) => {
      d.layanan = d.layanan.filter((l) => l.id !== req.params.id);
    });
    res.json({ ok: true });
  });

  app.post('/api/pembelian-layanan', requireAuth, requireRoles('pimpinan', 'layanan'), async (req, res) => {
    const qty = Number(req.body?.qty) || 1;
    const totalHarga = Number(req.body?.totalHarga) || 0;
    const item: PembelianLayanan = {
      id: `bly-${crypto.randomUUID().slice(0, 8)}`,
      layananId: String(req.body?.layananId || ''),
      mitraId: String(req.body?.mitraId || ''),
      keberangkatanId: req.body?.keberangkatanId ? String(req.body.keberangkatanId) : undefined,
      qty,
      totalHarga,
      tanggal: String(req.body?.tanggal || new Date().toISOString().slice(0, 10)),
      statusBayar: req.body?.statusBayar || 'Lunas',
      buktiTransferUrl: String(req.body?.buktiTransferUrl || ''),
      buktiFileName: String(req.body?.buktiFileName || 'Bukti Transfer'),
      catatan: String(req.body?.catatan || ''),
    };
    await store.mutate((d) => d.pembelianLayanan.push(item));
    res.status(201).json({ pembelianLayanan: item });
  });

  app.post('/api/setoran', requireAuth, requireRoles('pimpinan', 'layanan'), async (req, res) => {
    const item: SetoranLayanan = {
      id: `str-${crypto.randomUUID().slice(0, 8)}`,
      mitraId: String(req.body?.mitraId || ''),
      pembelianLayananId: req.body?.pembelianLayananId ? String(req.body.pembelianLayananId) : undefined,
      tanggal: String(req.body?.tanggal || new Date().toISOString().slice(0, 10)),
      nominal: Number(req.body?.nominal) || 0,
      metode: String(req.body?.metode || 'Transfer Bank'),
      buktiTransferUrl: String(req.body?.buktiTransferUrl || ''),
      buktiFileName: String(req.body?.buktiFileName || ''),
      status: req.body?.status || 'Terverifikasi',
      catatan: String(req.body?.catatan || ''),
    };
    await store.mutate((d) => d.setoran.push(item));
    res.status(201).json({ setoran: item });
  });

  // --- GUDANG ---
  app.post('/api/suppliers', requireAuth, requireRoles('pimpinan', 'gudang'), async (req, res) => {
    const item: Supplier = {
      id: `sup-${crypto.randomUUID().slice(0, 8)}`,
      namaSupplier: String(req.body?.namaSupplier || '').trim(),
      kategori: String(req.body?.kategori || ''),
      kontak: String(req.body?.kontak || ''),
      telepon: String(req.body?.telepon || ''),
      alamat: String(req.body?.alamat || ''),
    };
    if (!item.namaSupplier) {
      res.status(400).json({ error: 'Nama supplier wajib diisi.' });
      return;
    }
    await store.mutate((d) => d.suppliers.push(item));
    res.status(201).json({ supplier: item });
  });

  app.delete('/api/suppliers/:id', requireAuth, requireRoles('pimpinan', 'gudang'), async (req, res) => {
    await store.mutate((d) => {
      d.suppliers = d.suppliers.filter((s) => s.id !== req.params.id);
    });
    res.json({ ok: true });
  });

  app.post('/api/produk', requireAuth, requireRoles('pimpinan', 'gudang'), async (req, res) => {
    const item: ProdukGudang = {
      id: `prd-${crypto.randomUUID().slice(0, 8)}`,
      kodeProduk: String(req.body?.kodeProduk || `GDG-${Date.now().toString().slice(-4)}`).toUpperCase(),
      namaProduk: String(req.body?.namaProduk || '').trim(),
      kategori: String(req.body?.kategori || 'Perlengkapan'),
      satuan: String(req.body?.satuan || 'Pcs'),
      stok: Number(req.body?.stok) || 0,
      stokMinimal: Number(req.body?.stokMinimal) || 10,
      hargaBeli: Number(req.body?.hargaBeli) || 0,
      supplierId: String(req.body?.supplierId || ''),
    };
    if (!item.namaProduk) {
      res.status(400).json({ error: 'Nama produk wajib diisi.' });
      return;
    }
    await store.mutate((d) => d.produk.push(item));
    res.status(201).json({ produk: item });
  });

  app.delete('/api/produk/:id', requireAuth, requireRoles('pimpinan', 'gudang'), async (req, res) => {
    await store.mutate((d) => {
      d.produk = d.produk.filter((p) => p.id !== req.params.id);
    });
    res.json({ ok: true });
  });

  app.post('/api/stock-opname', requireAuth, requireRoles('pimpinan', 'gudang'), async (req, res) => {
    const produkId = String(req.body?.produkId || '');
    const stokFisik = Number(req.body?.stokFisik);
    if (!produkId || !Number.isFinite(stokFisik) || stokFisik < 0) {
      res.status(400).json({ error: 'Produk dan stok fisik valid wajib diisi.' });
      return;
    }
    const opname = await store.mutate((d) => {
      const prd = d.produk.find((p) => p.id === produkId);
      if (!prd) return null;
      const item: StockOpname = {
        id: `opn-${crypto.randomUUID().slice(0, 8)}`,
        produkId,
        tanggal: String(req.body?.tanggal || new Date().toISOString().slice(0, 10)),
        stokSistem: prd.stok,
        stokFisik,
        selisih: stokFisik - prd.stok,
        catatan: String(req.body?.catatan || ''),
        petugas: req.authUser!.username,
      };
      prd.stok = stokFisik;
      d.stockOpname.push(item);
      return item;
    });
    if (!opname) {
      res.status(404).json({ error: 'Produk tidak ditemukan.' });
      return;
    }
    res.status(201).json({ stockOpname: opname });
  });

  app.post('/api/pembelian-produk', requireAuth, requireRoles('pimpinan', 'gudang'), async (req, res) => {
    const produkId = String(req.body?.produkId || '');
    const qty = Number(req.body?.qty);
    const hargaSatuan = Number(req.body?.hargaSatuan) || 0;
    if (!produkId || !Number.isFinite(qty) || qty <= 0) {
      res.status(400).json({ error: 'Produk dan jumlah pembelian valid wajib diisi.' });
      return;
    }
    const created = await store.mutate((d) => {
      const prd = d.produk.find((p) => p.id === produkId);
      if (!prd) return null;
      const item: PembelianProduk = {
        id: `pbp-${crypto.randomUUID().slice(0, 8)}`,
        produkId,
        supplierId: String(req.body?.supplierId || prd.supplierId),
        tanggal: String(req.body?.tanggal || new Date().toISOString().slice(0, 10)),
        qty,
        hargaSatuan,
        totalHarga: qty * hargaSatuan,
        buktiTransferUrl: String(req.body?.buktiTransferUrl || ''),
        buktiFileName: String(req.body?.buktiFileName || 'Bukti Transfer'),
        catatan: String(req.body?.catatan || ''),
      };
      prd.stok += qty;
      d.pembelianProduk.push(item);
      return item;
    });
    if (!created) {
      res.status(404).json({ error: 'Produk tidak ditemukan.' });
      return;
    }
    res.status(201).json({ pembelianProduk: created });
  });

  app.post('/api/pengeluaran-produk', requireAuth, requireRoles('pimpinan', 'gudang'), async (req, res) => {
    const produkId = String(req.body?.produkId || '');
    const qty = Number(req.body?.qty);
    if (!produkId || !Number.isFinite(qty) || qty <= 0) {
      res.status(400).json({ error: 'Produk dan jumlah pengeluaran wajib diisi.' });
      return;
    }
    const result = await store.mutate((d) => {
      const prd = d.produk.find((p) => p.id === produkId);
      if (!prd) return { error: 'Produk tidak ditemukan.' };
      if (prd.stok < qty) {
        return { error: `Stok ${prd.namaProduk} tidak mencukupi (tersedia: ${prd.stok}).` };
      }
      prd.stok -= qty;
      const item: PengeluaranProduk = {
        id: `klr-${crypto.randomUUID().slice(0, 8)}`,
        produkId,
        keberangkatanId: req.body?.keberangkatanId ? String(req.body.keberangkatanId) : undefined,
        jamaahId: req.body?.jamaahId ? String(req.body.jamaahId) : undefined,
        tanggal: String(req.body?.tanggal || new Date().toISOString().slice(0, 10)),
        qty,
        penerima: String(req.body?.penerima || '').trim(),
        catatan: String(req.body?.catatan || ''),
      };
      d.pengeluaranProduk.push(item);
      return { pengeluaranProduk: item };
    });
    if ('error' in result) {
      res.status(400).json({ error: result.error });
      return;
    }
    res.status(201).json(result);
  });

  // --- VITE / STATIC SERVING ---
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('/{*path}', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const PORT = Number(process.env.PORT) || 3000;
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`CRM Adam Internasional server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
