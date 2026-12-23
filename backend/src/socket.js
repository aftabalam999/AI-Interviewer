const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');
const groq = require('./config/groq');
const logger = require('./config/logger');
const User = require('./models/User.model');
const Session = require('./models/Session.model');
const Interview = require('./models/Interview.model');
const { getActivePrompt } = require('./services/ai.service');

const GROQ_MODEL = process.env.GROQ_MODEL || 'qwen/qwen3.8-27b';
const MAX_ANSWER_CHARS = 5000;
const WINDOW_MS = 5 * 60 * 1000;
const MAX_PER_WINDOW = 20;

// Per-user usage, so opening several sockets does not raise the limit.
const usage = new Map(); // userId → { count, resetAt, busy }

const getUsage = (userId) => {
  const now = Date.now();
  let entry = usage.get(userId);
  if (!entry) {
    entry = { count: 0, resetAt: now + WINDOW_MS, busy: false };
    usage.set(userId, entry);
  } else if (now > entry.resetAt) {
    entry.count = 0;
    entry.resetAt = now + WINDOW_MS;
  }
  return entry;
};

const findActiveUser = async (token) => {
  const decoded = jwt.verify(token, process.env.JWT_SECRET);
  const user = await User.findById(decoded.id).select('+sessionsValidFrom');
  if (!user || !user.isActive || user.isBanned || user.sessionEndedAfter(decoded.iat)) {
    throw new Error('inactive');
  }
  return user;
};

const initSocket = (httpServer) => {
  const io = new Server(httpServer, {
    cors: {
      origin: (process.env.CLIENT_URL || 'http://localhost:5173').replace(/\/$/, ''),
      methods: ['GET', 'POST'],
      credentials: true,
    },
    maxHttpBufferSize: 1e5,
  });

  // Same rules as the REST `protect` middleware: no valid login, no socket.
  io.use(async (socket, next) => {
    try {
      const user = await findActiveUser(socket.handshake.auth?.token);
      socket.data.userId = user._id.toString();
      next();
    } catch {
      next(new Error('Authentication required.'));
    }
  });

  io.on('connection', (socket) => {
    const { userId } = socket.data;

    socket.on('live_answer', async (payload) => {
      const { sessionId, questionId, answerText } = payload || {};
      if (![sessionId, questionId, answerText].every((v) => typeof v === 'string') || !answerText.trim()) {
        socket.emit('ai_error', 'Invalid request.');
        return;
      }

      const limits = getUsage(userId);
      if (limits.busy || limits.count >= MAX_PER_WINDOW) {
        socket.emit('ai_error', 'Too many live requests. Please wait a moment.');
        return;
      }
      limits.busy = true;
      limits.count += 1;

      try {
        // The account may have been banned since this socket connected
        await findActiveUser(socket.handshake.auth.token);

        // The question comes from the user's own running session, never from the client.
        const session = await Session.findOne({
          _id: sessionId, userId, status: { $in: ['started', 'in_progress'] },
        });
        const interview = session && await Interview.findById(session.interviewId);
        const question = interview?.questions.id(questionId);
        if (!question) {
          socket.emit('ai_error', 'Active session not found.');
          return;
        }

        const stream = await groq.chat.completions.create({
          model: GROQ_MODEL,
          messages: [
            { role: 'system', content: await getActivePrompt('interview') },
            {
              role: 'user',
              content: `Question: ${question.questionText}
Expected Keywords: ${question.expectedKeywords?.join(', ') || 'None'}
Candidate Answer: ${answerText.slice(0, MAX_ANSWER_CHARS)}`,
            },
          ],
          temperature: 0.5,
          max_tokens: 150,
          stream: true,
        });

        for await (const chunk of stream) {
          const content = chunk.choices[0]?.delta?.content;
          if (content) socket.emit('ai_chunk', content);
        }
        socket.emit('ai_complete');
      } catch (error) {
        logger.error(`Live answer failed: ${error.message}`);
        socket.emit('ai_error', 'Failed to get AI response.');
      } finally {
        limits.busy = false;
      }
    });
  });

  // Drop expired entries so the map does not grow forever.
  const cleanup = setInterval(() => {
    const now = Date.now();
    for (const [id, entry] of usage) {
      if (!entry.busy && now > entry.resetAt) usage.delete(id);
    }
  }, WINDOW_MS);
  cleanup.unref();
  httpServer.on('close', () => clearInterval(cleanup));

  return io;
};

module.exports = initSocket;
