require('dotenv').config();

const bcrypt = require('bcryptjs');
const cors = require('cors');
const crypto = require('crypto');
const express = require('express');
const mongoose = require('mongoose');
const os = require('os');

const PORT = Number.parseInt(String(process.env.PORT || '8080'), 10);
const MONGO_URI = String(process.env.MONGO_URI || '').trim();
const VERBOSE_LOGS = String(process.env.VERBOSE_LOGS || '').toLowerCase() === 'true';

// Logger estruturado (inspirado em Travly + agenda.app)
function logTs() {
  return new Date().toLocaleTimeString('pt-BR');
}

const logger = {
  register: (name, email, success = true) => {
    if (success) {
      if (VERBOSE_LOGS) {
        console.log(`✅ [CADASTRO] ${logTs()} | Novo usuário: ${name} <${email}>`);
      }
      return;
    }

    console.warn(`❌ [CADASTRO] ${logTs()} | Falha ao cadastrar: ${email}`);
  },
  login: (email, success = true, reason = '') => {
    if (success) {
      if (VERBOSE_LOGS) {
        console.log(`🔓 [LOGIN] ${logTs()} | Entrou: ${email}`);
      }
      return;
    }

    console.warn(`⛔ [LOGIN] ${logTs()} | Acesso negado: ${email} | ${reason}`);
  },
  logout: (email) => {
    if (VERBOSE_LOGS) console.log(`🔒 [LOGOUT] ${logTs()} | Saiu: ${email}`);
  },
  groupCreate: (groupName, groupCode, success = true) => {
    if (success) {
      if (VERBOSE_LOGS) {
        console.log(`👥 [GRUPO] ${logTs()} | ➕ Criado: ${groupName} (${groupCode})`);
      }
      return;
    }

    console.warn(`❌ [GRUPO] ${logTs()} | Falha ao criar grupo`);
  },
  groupJoin: (email, groupCode, success = true) => {
    if (success) {
      if (VERBOSE_LOGS) {
        console.log(`👥 [GRUPO] ${logTs()} | 🔓 ${email} entrou no grupo (${groupCode})`);
      }
      return;
    }

    console.warn(`❌ [GRUPO] ${logTs()} | Falha ao entrar no grupo: ${groupCode}`);
  },
  roleCreate: (name, emoji, success = true) => {
    if (success) {
      if (VERBOSE_LOGS) {
        console.log(`🎪 [FUNÇÃO] ${logTs()} | ➕ Criada: ${emoji} ${name}`);
      }
      return;
    }

    console.warn(`❌ [FUNÇÃO] ${logTs()} | Falha ao criar função: ${name}`);
  },
  roleDelete: (name, emoji) => {
    if (VERBOSE_LOGS) console.log(`🎪 [FUNÇÃO] ${logTs()} | 🗑️ Deletada: ${emoji} ${name}`);
  },
  scheduleCreate: (date, shift, roleName, userName, success = true) => {
    if (success) {
      if (VERBOSE_LOGS) {
        console.log(`📅 [ESCALA] ${logTs()} | ➕ Criada: ${date} | ${shift} | ${roleName} > ${userName}`);
      }
      return;
    }

    console.warn(`❌ [ESCALA] ${logTs()} | Falha ao criar escala`);
  },
  scheduleDelete: (date, shift, roleName) => {
    if (VERBOSE_LOGS) console.log(`📅 [ESCALA] ${logTs()} | 🗑️ Deletada: ${date} | ${shift} | ${roleName}`);
  },
  availabilityUpdate: (email, availability) => {
    const emoji = availability === 'available' ? '✅' : availability === 'maybe' ? '❓' : '❌';
    if (VERBOSE_LOGS) console.log(`📍 [DISPONIBILIDADE] ${logTs()} | ${emoji} ${email}: ${availability}`);
  },
  profileUpdate: (email, fields, success = true) => {
    if (success) {
      if (VERBOSE_LOGS) {
        console.log(`💾 [PERFIL] ${logTs()} | ✏️ Atualizado: ${email} | ${fields}`);
      }
      return;
    }

    console.warn(`❌ [PERFIL] ${logTs()} | Falha ao atualizar perfil: ${email}`);
  },
  error: (context, message) => {
    console.error(`📕 [ERRO:${context}] ${logTs()} | ${message}`);
  },
  warn: (context, message) => {
    console.warn(`⚠️  [AVISO] ${logTs()} | ${context}: ${message}`);
  },
  info: (context, message) => {
    if (VERBOSE_LOGS) console.log(`ℹ️  [INFO] ${logTs()} | ${context}: ${message}`);
  },
  success: (context, details = '') => {
    if (VERBOSE_LOGS) console.log(`✅ [SUCESSO] ${logTs()} | ${context}: ${typeof details === 'object' ? JSON.stringify(details) : details}`);
  },
};

if (!MONGO_URI) {
  logger.error('Configuração', 'MONGO_URI não configurada no .env');
  process.exit(1);
}

const app = express();
app.use(cors({ origin: true }));
app.use(express.json());

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    email: { type: String, required: true, trim: true, lowercase: true, unique: true },
    passwordHash: { type: String, required: true },
    currentGroupId: { type: mongoose.Schema.Types.ObjectId, ref: 'Group', default: null },
  },
  { timestamps: true }
);

const groupSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    code: { type: String, required: true, trim: true, uppercase: true, unique: true, index: true },
    createdByUserId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

const membershipSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    groupId: { type: mongoose.Schema.Types.ObjectId, ref: 'Group', required: true, index: true },
    role: { type: String, enum: ['admin', 'member'], default: 'member' },
    availability: {
      type: String,
      enum: ['available', 'maybe', 'unavailable'],
      default: 'maybe',
    },
    availabilityBySchedule: {
      type: Map,
      of: {
        type: String,
        enum: ['available', 'maybe', 'unavailable'],
      },
      default: {},
    },
  },
  { timestamps: true }
);
membershipSchema.index({ userId: 1, groupId: 1 }, { unique: true });

const authTokenSchema = new mongoose.Schema(
  {
    token: { type: String, required: true, unique: true, index: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    expiresAt: { type: Date, required: true, index: true },
  },
  { timestamps: true }
);

const roleSchema = new mongoose.Schema(
  {
    groupId: { type: mongoose.Schema.Types.ObjectId, ref: 'Group', required: true, index: true },
    name: { type: String, required: true, trim: true, maxlength: 80 },
    emoji: { type: String, default: '🎤', maxlength: 5 },
  },
  { timestamps: true }
);
roleSchema.index({ groupId: 1, name: 1 }, { unique: true });

const scheduleSchema = new mongoose.Schema(
  {
    groupId: { type: mongoose.Schema.Types.ObjectId, ref: 'Group', required: true, index: true },
    eventDate: { type: String, required: true },
    shift: { type: String, required: true, trim: true, maxlength: 50 },
    roleId: { type: mongoose.Schema.Types.ObjectId, ref: 'Role', required: true, index: true },
    assignedUserId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    serviceName: { type: String, default: '', trim: true, maxlength: 120 },
    notes: { type: String, default: '', trim: true, maxlength: 500 },
    musicPhotoUrl: { type: String, default: '', trim: true, maxlength: 500 },
    attachmentUrl: { type: String, default: '', trim: true, maxlength: 500 },
    createdByUserId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);
scheduleSchema.index({ groupId: 1, eventDate: 1, shift: 1, roleId: 1, assignedUserId: 1 }, { unique: true });

const User = mongoose.model('User', userSchema);
const Group = mongoose.model('Group', groupSchema);
const Membership = mongoose.model('Membership', membershipSchema);
const AuthToken = mongoose.model('AuthToken', authTokenSchema);
const Role = mongoose.model('Role', roleSchema);
const Schedule = mongoose.model('Schedule', scheduleSchema);

function isObjectId(value) {
  return mongoose.Types.ObjectId.isValid(String(value || ''));
}

function escapeRegex(value = '') {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function createToken() {
  const token = crypto.randomBytes(32).toString('hex');
  const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
  return { token, expiresAt };
}

async function generateUniqueGroupCode(length = 6) {
  const attempts = 12;

  for (let i = 0; i < attempts; i += 1) {
    const code = crypto.randomBytes(8).toString('hex').toUpperCase().slice(0, length);
    const exists = await Group.exists({ code });
    if (!exists) {
      return code;
    }
  }

  throw new Error('Falha ao gerar código único de grupo');
}

function getMemberScheduleAvailability(member, scheduleId) {
  if (!member) return 'unavailable';

  const bySchedule = member.availabilityBySchedule;
  let specific = null;

  if (bySchedule && typeof bySchedule.get === 'function') {
    specific = bySchedule.get(String(scheduleId));
  } else if (bySchedule && typeof bySchedule === 'object') {
    specific = bySchedule[String(scheduleId)];
  }

  return specific || member.availability || 'unavailable';
}

function getLocalIpAddresses() {
  const interfaces = os.networkInterfaces();
  const ips = [];

  Object.values(interfaces).forEach((entries) => {
    (entries || []).forEach((entry) => {
      const isIpv4 = entry.family === 'IPv4' || entry.family === 4;
      if (isIpv4 && !entry.internal) {
        ips.push(entry.address);
      }
    });
  });

  return Array.from(new Set(ips));
}

async function authMiddleware(req, res, next) {
  try {
    const authHeader = req.headers.authorization || '';
    const match = authHeader.match(/^Bearer\s+(.+)$/i);
    const token = match ? match[1] : null;

    if (!token) {
      logger.warn('Auth', 'Token não fornecido');
      return res.status(401).json({ error: 'Token obrigatório' });
    }

    await AuthToken.deleteMany({ expiresAt: { $lt: new Date() } });

    const authDoc = await AuthToken.findOne({ token });
    if (!authDoc) {
      logger.warn('Auth', 'Token inválido');
      return res.status(401).json({ error: 'Token inválido' });
    }

    const user = await User.findById(authDoc.userId);
    if (!user) {
      logger.warn('Auth', 'Usuário não encontrado');
      return res.status(401).json({ error: 'Usuário não encontrado' });
    }

    req.user = user;
    req.token = token;
    next();
  } catch (err) {
    logger.error('AuthMiddleware', err);
    res.status(500).json({ error: 'Erro ao validar token' });
  }
}

app.get('/healthz', (req, res) => {
  res.json({ ok: true, app: 'turnify-backend', timestamp: new Date().toISOString() });
});

app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      logger.warn('CADASTRO', 'Dados incompletos');
      return res.status(400).json({ error: 'Nome, email e senha obrigatórios' });
    }

    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      logger.warn('CADASTRO', `Email ${email} já cadastrado`);
      return res.status(409).json({ error: 'Email já cadastrado' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({ name, email: email.toLowerCase(), passwordHash });
    logger.register(name, email, true);

    res.status(201).json({
      message: 'Usuário cadastrado com sucesso',
      user: { id: user._id, name: user.name, email: user.email },
    });
  } catch (err) {
    logger.error('CADASTRO', err.message);
    res.status(500).json({ error: 'Erro ao cadastrar usuário' });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const identifier = String(email || '').trim();

    if (!identifier || !password) {
      logger.warn('LOGIN', 'Email ou senha faltando');
      return res.status(400).json({ error: 'Email e senha obrigatórios' });
    }

    const normalizedEmail = identifier.toLowerCase();
    const safeLoginRegex = new RegExp(`^${escapeRegex(identifier)}$`, 'i');

    const user = await User.findOne({
      $or: [{ email: normalizedEmail }, { name: safeLoginRegex }],
    });

    if (!user) {
      logger.login(identifier, false, 'usuário não encontrado');
      return res.status(401).json({ error: 'Email ou senha inválidos' });
    }

    const isValid = await bcrypt.compare(password, user.passwordHash);
    if (!isValid) {
      logger.login(identifier, false, 'senha inválida');
      return res.status(401).json({ error: 'Email ou senha inválidos' });
    }

    const { token, expiresAt } = createToken();
    await AuthToken.create({ token, userId: user._id, expiresAt });
    logger.login(user.email, true);

    res.json({
      token,
      user: { id: user._id, name: user.name, email: user.email, currentGroupId: user.currentGroupId },
    });
  } catch (err) {
    logger.error('LOGIN', err.message);
    res.status(500).json({ error: 'Erro ao efetuar login' });
  }
});

app.post('/api/auth/forgot-password', async (req, res) => {
  try {
    const { email, newPassword, confirmPassword } = req.body;

    if (!email || !newPassword || !confirmPassword) {
      logger.warn('RECUPERAR_SENHA', 'Dados incompletos');
      return res.status(400).json({ error: 'E-mail, nova senha e confirmação são obrigatórios' });
    }

    if (newPassword !== confirmPassword) {
      logger.warn('RECUPERAR_SENHA', 'Senha e confirmação diferentes');
      return res.status(400).json({ error: 'A confirmação da senha não confere' });
    }

    const normalizedEmail = String(email).toLowerCase().trim();
    const user = await User.findOne({ email: normalizedEmail });
    if (!user) {
      logger.warn('RECUPERAR_SENHA', `E-mail não encontrado: ${normalizedEmail}`);
      return res.status(404).json({ error: 'E-mail não encontrado' });
    }

    const passwordHash = await bcrypt.hash(newPassword, 10);
    user.passwordHash = passwordHash;
    await user.save();

    logger.success('RECUPERAR_SENHA', `Senha redefinida para ${normalizedEmail}`);
    res.json({ message: 'Senha redefinida com sucesso' });
  } catch (err) {
    logger.error('RECUPERAR_SENHA', err.message);
    res.status(500).json({ error: 'Erro ao redefinir senha' });
  }
});

app.post('/api/groups/create', authMiddleware, async (req, res) => {
  try {
    const { groupName } = req.body;

    if (!groupName || groupName.trim().length === 0) {
      logger.warn('GRUPO', 'Nome do grupo vazio');
      return res.status(400).json({ error: 'Nome do grupo obrigatório' });
    }

    const code = await generateUniqueGroupCode(6);
    const group = await Group.create({
      name: groupName.trim(),
      code,
      createdByUserId: req.user._id,
    });

    await Membership.create({
      userId: req.user._id,
      groupId: group._id,
      role: 'admin',
    });

    await User.findByIdAndUpdate(req.user._id, { currentGroupId: group._id });
    logger.groupCreate(group.name, group.code, true);

    res.status(201).json({
      group: { id: group._id, name: group.name, code: group.code },
      currentGroupId: group._id,
    });
  } catch (err) {
    logger.error('GRUPO', err.message);
    res.status(500).json({ error: 'Erro ao criar grupo' });
  }
});

app.post('/api/groups/join', authMiddleware, async (req, res) => {
  try {
    const { code } = req.body;

    if (!code) {
      logger.warn('GRUPO', 'Código vazio');
      return res.status(400).json({ error: 'Código obrigatório' });
    }

    const group = await Group.findOne({ code: code.toUpperCase() });
    if (!group) {
      logger.warn('GRUPO', `Código ${code} não encontrado`);
      return res.status(404).json({ error: 'Código não encontrado' });
    }

    const existing = await Membership.findOne({ userId: req.user._id, groupId: group._id });
    if (existing) {
      logger.warn('GRUPO', `Usuário já membro do grupo ${group._id}`);
      return res.status(409).json({ error: 'Já é membro deste grupo' });
    }

    await Membership.create({
      userId: req.user._id,
      groupId: group._id,
      role: 'member',
    });

    await User.findByIdAndUpdate(req.user._id, { currentGroupId: group._id });
    logger.groupJoin(req.user.email, group.code, true);

    res.status(201).json({
      group: { id: group._id, name: group.name, code: group.code },
      currentGroupId: group._id,
    });
  } catch (err) {
    logger.error('GRUPO', err.message);
    res.status(500).json({ error: 'Erro ao entrar no grupo' });
  }
});

app.post('/api/groups/select', authMiddleware, async (req, res) => {
  try {
    const { groupId } = req.body;
    logger.info('SelectGroup BEGIN', { userId: req.user._id, groupId });

    if (!isObjectId(groupId)) {
      logger.warn('SelectGroup', 'GroupId inválido');
      return res.status(400).json({ error: 'GroupId inválido' });
    }

    const membership = await Membership.findOne({ userId: req.user._id, groupId });
    if (!membership) {
      logger.warn('SelectGroup', `Usuário não é membro do grupo ${groupId}`);
      return res.status(403).json({ error: 'Sem acesso a este grupo' });
    }

    await User.findByIdAndUpdate(req.user._id, { currentGroupId: groupId });
    logger.success('SelectGroup', { userId: req.user._id, groupId });

    res.json({ currentGroupId: groupId });
  } catch (err) {
    logger.error('SelectGroup', err);
    res.status(500).json({ error: 'Erro ao selecionar grupo' });
  }
});

app.get('/api/group/me', authMiddleware, async (req, res) => {
  try {
    logger.info('GetMe BEGIN', { userId: req.user._id });

    const group = req.user.currentGroupId ? await Group.findById(req.user.currentGroupId) : null;
    const membership = group ? await Membership.findOne({ userId: req.user._id, groupId: group._id }) : null;

    logger.success('GetMe', { userId: req.user._id, hasGroup: !!group });

    res.json({
      user: {
        id: req.user._id,
        name: req.user.name,
        email: req.user.email,
        currentGroupId: req.user.currentGroupId,
      },
      group: group ? { id: group._id, name: group.name, code: group.code } : null,
      membership: membership
        ? {
            role: membership.role,
            availability: membership.availability,
            availabilityBySchedule: membership.availabilityBySchedule || {},
          }
        : null,
    });
  } catch (err) {
    logger.error('GetMe', err);
    res.status(500).json({ error: 'Erro ao buscar dados do usuário' });
  }
});

app.get('/api/group/:id/members', async (req, res) => {
  try {
    const group = await Group.findById(req.params.id).populate('members.user');
    if (!group) return res.status(404).json({ error: 'Grupo não encontrado' });
    const members = group.members.map((m) => ({
      _id: m.user._id,
      name: m.user.name,
      role: m.user.role, // admin ou membro
      funcao: m.funcao // função cadastrada, se houver
    }));
    res.json(members);
  } catch (err) {
    res.status(500).json({ error: 'Erro ao buscar membros' });
  }
});

app.get('/api/group/users', authMiddleware, async (req, res) => {
  try {
    const groupId = req.user.currentGroupId;
    logger.info('GetGroupUsers BEGIN', { userId: req.user._id, groupId });

    if (!groupId) {
      logger.warn('GetGroupUsers', 'Usuário não tem grupo selecionado');
      return res.status(400).json({ error: 'Nenhum grupo selecionado' });
    }

    const memberships = await Membership.find({ groupId }).populate('userId', 'name email');
    const users = memberships.map((m) => ({
      id: m.userId._id,
      name: m.userId.name,
      email: m.userId.email,
      role: m.role,
      availability: m.availability,
      availabilityBySchedule: m.availabilityBySchedule || {},
    }));

    logger.success('GetGroupUsers', { groupId, userCount: users.length });
    res.json({ users });
  } catch (err) {
    logger.error('GetGroupUsers', err);
    res.status(500).json({ error: 'Erro ao buscar usuários do grupo' });
  }
});

app.put('/api/group/me/availability', authMiddleware, async (req, res) => {
  try {
    const { availability, scheduleId } = req.body;
    const groupId = req.user.currentGroupId;

    if (!['available', 'maybe', 'unavailable'].includes(availability)) {
      logger.warn('DISPONIBILIDADE', `Disponibilidade inválida: ${availability}`);
      return res.status(400).json({ error: 'Disponibilidade inválida' });
    }

    if (!groupId) {
      logger.warn('DISPONIBILIDADE', 'Usuário não tem grupo selecionado');
      return res.status(400).json({ error: 'Nenhum grupo selecionado' });
    }

    if (scheduleId && !isObjectId(scheduleId)) {
      logger.warn('DISPONIBILIDADE', `ScheduleId inválido: ${scheduleId}`);
      return res.status(400).json({ error: 'ScheduleId inválido' });
    }

    if (scheduleId) {
      const schedule = await Schedule.findOne({ _id: scheduleId, groupId }).select('_id');
      if (!schedule) {
        logger.warn('DISPONIBILIDADE', 'Escala não encontrada para atualizar disponibilidade');
        return res.status(404).json({ error: 'Escala não encontrada' });
      }
    }

    const update = scheduleId
      ? { $set: { [`availabilityBySchedule.${String(scheduleId)}`]: availability } }
      : { availability };

    const membership = await Membership.findOneAndUpdate({ userId: req.user._id, groupId }, update, { new: true });

    if (!membership) {
      logger.warn('DISPONIBILIDADE', 'Membership não encontrada');
      return res.status(404).json({ error: 'Membership não encontrada' });
    }

    logger.availabilityUpdate(req.user.email, availability);
    res.json({
      availability: scheduleId ? getMemberScheduleAvailability(membership, scheduleId) : membership.availability,
      scheduleId: scheduleId || null,
    });
  } catch (err) {
    logger.error('DISPONIBILIDADE', err.message);
    res.status(500).json({ error: 'Erro ao atualizar disponibilidade' });
  }
});

app.put('/api/group/users/:userId/role', authMiddleware, async (req, res) => {
  try {
    const { userId } = req.params;
    const { role } = req.body;
    const groupId = req.user.currentGroupId;
    logger.info('UpdateUserRole BEGIN', { adminId: req.user._id, userId, role, groupId });

    if (!['admin', 'member'].includes(role)) {
      logger.warn('UpdateUserRole', `Role inválida: ${role}`);
      return res.status(400).json({ error: 'Role inválida' });
    }

    if (!isObjectId(userId) || !isObjectId(groupId)) {
      logger.warn('UpdateUserRole', 'IDs inválidos');
      return res.status(400).json({ error: 'IDs inválidos' });
    }

    const adminMembership = await Membership.findOne({ userId: req.user._id, groupId });
    if (!adminMembership || adminMembership.role !== 'admin') {
      logger.warn('UpdateUserRole', 'Usuário não é admin');
      return res.status(403).json({ error: 'Sem permissão' });
    }

    const membership = await Membership.findOneAndUpdate(
      { userId, groupId },
      { role },
      { new: true }
    );

    if (!membership) {
      logger.warn('UpdateUserRole', 'Membership não encontrada');
      return res.status(404).json({ error: 'Membership não encontrada' });
    }

    logger.success('UpdateUserRole', { userId, role });
    res.json({ role: membership.role });
  } catch (err) {
    logger.error('UpdateUserRole', err);
    res.status(500).json({ error: 'Erro ao atualizar role' });
  }
});

app.post('/api/roles', authMiddleware, async (req, res) => {
  try {
    const { name, emoji } = req.body;
    const groupId = req.user.currentGroupId;

    if (!groupId) {
      logger.warn('FUNÇÃO', 'Usuário não tem grupo selecionado');
      return res.status(400).json({ error: 'Nenhum grupo selecionado' });
    }

    if (!name) {
      logger.warn('FUNÇÃO', 'Nome da função vazio');
      return res.status(400).json({ error: 'Nome obrigatório' });
    }

    const membership = await Membership.findOne({ userId: req.user._id, groupId });
    if (!membership || membership.role !== 'admin') {
      logger.warn('FUNÇÃO', 'Usuário não é admin');
      return res.status(403).json({ error: 'Sem permissão' });
    }

    const role = await Role.create({
      groupId,
      name: name.trim(),
      emoji: emoji || '🎤',
    });

    logger.roleCreate(role.name, role.emoji, true);
    res.status(201).json({ role: { id: role._id, name: role.name, emoji: role.emoji } });
  } catch (err) {
    logger.error('FUNÇÃO', err.message);
    res.status(500).json({ error: 'Erro ao criar função' });
  }
});

app.get('/api/roles', authMiddleware, async (req, res) => {
  try {
    const groupId = req.user.currentGroupId;
    logger.info('GetRoles BEGIN', { userId: req.user._id, groupId });

    if (!groupId) {
      logger.warn('GetRoles', 'Usuário não tem grupo selecionado');
      return res.status(400).json({ error: 'Nenhum grupo selecionado' });
    }

    const roles = await Role.find({ groupId });
    logger.success('GetRoles', { groupId, roleCount: roles.length });

    res.json({
      roles: roles.map((r) => ({ id: r._id, name: r.name, emoji: r.emoji })),
    });
  } catch (err) {
    logger.error('GetRoles', err);
    res.status(500).json({ error: 'Erro ao buscar funções' });
  }
});

app.delete('/api/roles/:roleId', authMiddleware, async (req, res) => {
  try {
    const { roleId } = req.params;
    const groupId = req.user.currentGroupId;

    if (!isObjectId(roleId) || !isObjectId(groupId)) {
      logger.warn('FUNÇÃO', 'IDs inválidos');
      return res.status(400).json({ error: 'IDs inválidos' });
    }

    const membership = await Membership.findOne({ userId: req.user._id, groupId });
    if (!membership || membership.role !== 'admin') {
      logger.warn('FUNÇÃO', 'Usuário não é admin');
      return res.status(403).json({ error: 'Sem permissão' });
    }

    const role = await Role.findOneAndDelete({ _id: roleId, groupId });
    if (!role) {
      logger.warn('FUNÇÃO', 'Função não encontrada');
      return res.status(404).json({ error: 'Função não encontrada' });
    }

    logger.roleDelete(role.name, role.emoji);
    res.json({ message: 'Função deletada' });
  } catch (err) {
    logger.error('FUNÇÃO', err.message);
    res.status(500).json({ error: 'Erro ao deletar função' });
  }
});

app.post('/api/schedules', authMiddleware, async (req, res) => {
  try {
    const { eventDate, shift, roleId, assignedUserId, serviceName, notes, musicPhotoUrl, attachmentUrl } = req.body;
    const groupId = req.user.currentGroupId;

    if (!groupId) {
      logger.warn('ESCALA', 'Usuário não tem grupo selecionado');
      return res.status(400).json({ error: 'Nenhum grupo selecionado' });
    }

    const membership = await Membership.findOne({ userId: req.user._id, groupId });
    if (!membership || membership.role !== 'admin') {
      logger.warn('ESCALA', 'Usuário não é admin');
      return res.status(403).json({ error: 'Sem permissão' });
    }

    const role = await Role.findById(roleId);
    const user = await User.findById(assignedUserId);

    const schedule = await Schedule.create({
      groupId,
      eventDate,
      shift,
      roleId,
      assignedUserId,
      serviceName,
      notes,
      musicPhotoUrl,
      attachmentUrl,
      createdByUserId: req.user._id,
    });

    logger.scheduleCreate(eventDate, shift, role?.name || 'Função', user?.name || 'Usuário', true);

    res.status(201).json({
      schedule: {
        id: schedule._id,
        eventDate: schedule.eventDate,
        shift: schedule.shift,
        roleId: schedule.roleId,
        assignedUserId: schedule.assignedUserId,
      },
    });
  } catch (err) {
    logger.error('ESCALA', err.message);
    res.status(500).json({ error: 'Erro ao criar escala' });
  }
});

app.get('/api/schedules', authMiddleware, async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    const groupId = req.user.currentGroupId;
    logger.info('GetSchedules BEGIN', { userId: req.user._id, groupId, startDate, endDate });

    if (!groupId) {
      logger.warn('GetSchedules', 'Usuário não tem grupo selecionado');
      return res.status(400).json({ error: 'Nenhum grupo selecionado' });
    }

    const query = { groupId };
    if (startDate || endDate) {
      query.eventDate = {};
      if (startDate) query.eventDate.$gte = startDate;
      if (endDate) query.eventDate.$lte = endDate;
    }

    const schedules = await Schedule.find(query)
      .populate('roleId', 'name emoji')
      .populate('assignedUserId', 'name email')
      .sort({ eventDate: 1, shift: 1 });

    const assignedUserIds = Array.from(
      new Set(schedules.map((s) => String(s.assignedUserId?._id || s.assignedUserId || '')).filter(Boolean))
    );

    const memberships = assignedUserIds.length
      ? await Membership.find({ groupId, userId: { $in: assignedUserIds } }).select('userId availability availabilityBySchedule')
      : [];

    const membershipByUserId = new Map(memberships.map((m) => [String(m.userId), m]));

    logger.success('GetSchedules', { groupId, scheduleCount: schedules.length });

    res.json({
      schedules: schedules.map((s) => ({
        id: s._id,
        eventDate: s.eventDate,
        shift: s.shift,
        role: s.roleId,
        assignedUser: s.assignedUserId,
        assignedUserAvailability: getMemberScheduleAvailability(
          membershipByUserId.get(String(s.assignedUserId?._id || s.assignedUserId || '')),
          s._id
        ),
        serviceName: s.serviceName,
        notes: s.notes,
        musicPhotoUrl: s.musicPhotoUrl,
        attachmentUrl: s.attachmentUrl,
      })),
    });
  } catch (err) {
    logger.error('GetSchedules', err);
    res.status(500).json({ error: 'Erro ao buscar escalas' });
  }
});

app.delete('/api/schedules/:scheduleId', authMiddleware, async (req, res) => {
  try {
    const { scheduleId } = req.params;
    const groupId = req.user.currentGroupId;

    if (!isObjectId(scheduleId) || !isObjectId(groupId)) {
      logger.warn('ESCALA', 'IDs inválidos');
      return res.status(400).json({ error: 'IDs inválidos' });
    }

    const membership = await Membership.findOne({ userId: req.user._id, groupId });
    if (!membership || membership.role !== 'admin') {
      logger.warn('ESCALA', 'Usuário não é admin');
      return res.status(403).json({ error: 'Sem permissão' });
    }

    const schedule = await Schedule.findOneAndDelete({ _id: scheduleId, groupId }).populate('roleId', 'name emoji');
    if (!schedule) {
      logger.warn('ESCALA', 'Escala não encontrada');
      return res.status(404).json({ error: 'Escala não encontrada' });
    }

    logger.scheduleDelete(schedule.eventDate, schedule.shift, schedule.roleId?.name || 'Função');
    res.json({ message: 'Escala deletada' });
  } catch (err) {
    logger.error('ESCALA', err.message);
    res.status(500).json({ error: 'Erro ao deletar escala' });
  }
});

app.put('/api/users/me', authMiddleware, async (req, res) => {
  try {
    const { name, email } = req.body;

    const updates = {};
    let fields = [];
    if (name) {
      updates.name = name.trim();
      fields.push('nome');
    }
    if (email) {
      updates.email = email.toLowerCase().trim();
      fields.push('email');
    }

    const updated = await User.findByIdAndUpdate(req.user._id, updates, { new: true });
    logger.profileUpdate(req.user.email, fields.join(', '), true);

    res.json({
      user: { id: updated._id, name: updated.name, email: updated.email },
    });
  } catch (err) {
    logger.error('PERFIL', err.message);
    res.status(500).json({ error: 'Erro ao atualizar perfil' });
  }
});

app.put('/api/users/me/password', authMiddleware, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    logger.info('ChangePassword BEGIN', { userId: req.user._id });

    if (!currentPassword || !newPassword) {
      logger.warn('ChangePassword', 'Dados faltando');
      return res.status(400).json({ error: 'Senha atual e nova obrigatórias' });
    }

    const user = await User.findById(req.user._id);
    const isValid = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!isValid) {
      logger.warn('ChangePassword', 'Senha atual inválida');
      return res.status(401).json({ error: 'Senha atual inválida' });
    }

    const passwordHash = await bcrypt.hash(newPassword, 10);
    await User.findByIdAndUpdate(req.user._id, { passwordHash });
    logger.success('ChangePassword', { userId: req.user._id });

    res.json({ message: 'Senha alterada com sucesso' });
  } catch (err) {
    logger.error('ChangePassword', err);
    res.status(500).json({ error: 'Erro ao alterar senha' });
  }
});

mongoose.connect(MONGO_URI).then(() => {
  logger.info('MongoDB', 'Conectado com sucesso');
  app.listen(PORT, () => {
    logger.info('Server', `🚀 Rodando em http://localhost:${PORT}`);
    console.log(`Servidor local: http://localhost:${PORT}`);

    const localIps = getLocalIpAddresses();
    if (localIps.length > 0) {
      console.log('IPs da rede para acesso na mesma Wi-Fi:');
      localIps.forEach((ip) => {
        console.log(`- http://${ip}:${PORT}`);
      });
    } else {
      console.log('Nenhum IP de rede local encontrado.');
    }
  });
}).catch((err) => {
  logger.error('MongoDB Connection', err.message);
  process.exit(1);
});
