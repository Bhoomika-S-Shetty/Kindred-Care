import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import type { NextFunction, Request, Response } from 'express';
import { getApp, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

interface FirebaseAppletConfig {
  projectId?: string;
  firestoreDatabaseId?: string;
}

function loadFirebaseProjectId(): string | null {
  try {
    const configPath = path.resolve(__dirname, 'firebase-applet-config.json');
    if (!fs.existsSync(configPath)) return null;
    const raw = fs.readFileSync(configPath, 'utf-8');
    const parsed = JSON.parse(raw) as FirebaseAppletConfig;
    if (
      !parsed.projectId ||
      parsed.projectId === 'remixed-project-id' ||
      parsed.projectId.trim() === ''
    ) {
      return null;
    }
    return parsed.projectId.trim();
  } catch {
    return null;
  }
}

const projectId = loadFirebaseProjectId();
const adminApp = projectId
  ? getApps().length > 0
    ? getApp()
    : initializeApp({ projectId })
  : null;

interface AuthenticatedRequest extends Request {
  authUser?: {
    uid: string;
    email?: string;
  };
}

async function requireAuth(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  if (!adminApp) {
    res.status(503).json({ error: 'Authentication service is not configured.' });
    return;
  }

  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Missing Bearer authentication token.' });
    return;
  }

  const token = header.slice('Bearer '.length).trim();
  if (!token || token.length > 4096) {
    res.status(401).json({ error: 'Invalid authentication token.' });
    return;
  }

  try {
    const decoded = await getAuth(adminApp).verifyIdToken(token);
    if (!decoded.uid || decoded.email_verified !== true) {
      res.status(403).json({ error: 'Verified account sign-in is required.' });
      return;
    }
    req.authUser = {
      uid: decoded.uid,
      email: decoded.email,
    };
    next();
  } catch {
    res.status(401).json({ error: 'Invalid or expired authentication token.' });
  }
}

function cleanStr(val: unknown, maxLen: number, fallback = ''): string {
  if (typeof val !== 'string') return fallback;
  return val.trim().slice(0, maxLen);
}

function formatTime12h(time24: string): string {
  const [hStr, mStr] = time24.split(':');
  const hour = Number(hStr);
  const minute = Number(mStr);
  if (Number.isNaN(hour) || Number.isNaN(minute)) return time24;
  const ampm = hour >= 12 ? 'PM' : 'AM';
  const hour12 = hour % 12 === 0 ? 12 : hour % 12;
  return `${hour12}:${String(minute).padStart(2, '0')} ${ampm}`;
}

function getTodayDateKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

async function createServer() {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '150kb' }));

  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  // Public health check
  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      service: 'kindred-care-backend',
      timestamp: new Date().toISOString(),
    });
  });

  // Authenticated daily care summary generator
  app.post('/api/care/summary', requireAuth, (req: AuthenticatedRequest, res: Response) => {
    const body = req.body as Record<string, unknown>;
    const rawMeds = Array.isArray(body?.medications) ? body.medications.slice(0, 50) : [];
    const rawLogs = Array.isArray(body?.medicationLogs) ? body.medicationLogs.slice(0, 200) : [];
    const rawExercises = Array.isArray(body?.completedExercises)
      ? body.completedExercises.slice(0, 20)
      : [];
    const profile =
      body?.userProfile && typeof body.userProfile === 'object'
        ? (body.userProfile as Record<string, unknown>)
        : {};

    const todayKey = getTodayDateKey();
    const takenKeys = new Set<string>();
    for (const l of rawLogs) {
      if (l && typeof l === 'object') {
        const logObj = l as Record<string, unknown>;
        if (logObj.scheduledDate === todayKey && logObj.status === 'taken') {
          takenKeys.add(`${cleanStr(logObj.medicationId, 128)}::${cleanStr(logObj.scheduledTime, 10)}`);
        }
      }
    }

    const doses: { name: string; dosage: string; time: string; taken: boolean }[] = [];
    for (const m of rawMeds) {
      if (!m || typeof m !== 'object') continue;
      const med = m as Record<string, unknown>;
      const medId = cleanStr(med.id, 128);
      const name = cleanStr(med.name, 120, 'Medication');
      const dosage = cleanStr(med.dosage, 120);
      const times = Array.isArray(med.times) ? med.times.slice(0, 8) : ['09:00'];
      for (const t of times) {
        const tStr = cleanStr(t, 10, '09:00');
        doses.push({
          name,
          dosage,
          time: tStr,
          taken: takenKeys.has(`${medId}::${tStr}`),
        });
      }
    }

    const dueDoses = doses.filter((d) => !d.taken).sort((a, b) => a.time.localeCompare(b.time));
    const takenCount = doses.length - dueDoses.length;
    const adherencePercent =
      doses.length > 0 ? Math.round((takenCount / doses.length) * 100) : 100;

    const fullName = cleanStr(profile.fullName, 120, 'Friend');
    const firstName = fullName.split(/\s+/)[0] || 'Friend';
    const nextDose = dueDoses[0] ?? null;

    const now = new Date();
    const hour = now.getHours();
    const greeting =
      hour < 12 ? 'Good Morning' : hour < 17 ? 'Good Afternoon' : 'Good Evening';
    const formattedDate = now.toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
    });
    const formattedClock = now.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
    });

    const medSummary =
      doses.length === 0
        ? 'You do not have any medications scheduled yet.'
        : nextDose
          ? `You have ${dueDoses.length} medication dose${dueDoses.length === 1 ? '' : 's'} remaining today. Next is ${nextDose.name}, ${nextDose.dosage}, at ${formatTime12h(nextDose.time)}.`
          : 'You have taken all of your scheduled medication doses for today.';

    const exerciseNote =
      rawExercises.length > 0
        ? ` You also completed ${rawExercises.length} gentle movement exercise${rawExercises.length === 1 ? '' : 's'} today.`
        : '';

    res.json({
      totalDosesToday: doses.length,
      takenCount,
      dueCount: dueDoses.length,
      adherencePercent,
      completedExercisesCount: rawExercises.length,
      spokenSummary: `${greeting}, ${firstName}. Today is ${formattedDate}, and the time is ${formattedClock}. ${medSummary}${exerciseNote}`,
    });
  });

  // Authenticated First Responder Medical Handoff Summary
  app.post('/api/emergency/handoff', requireAuth, (req: AuthenticatedRequest, res: Response) => {
    const body = req.body as Record<string, unknown>;
    const profile =
      body?.userProfile && typeof body.userProfile === 'object'
        ? (body.userProfile as Record<string, unknown>)
        : {};
    const emergencyNumber = cleanStr(body?.emergencyNumber, 30, '911');
    const primaryContact =
      body?.primaryContact && typeof body.primaryContact === 'object'
        ? (body.primaryContact as Record<string, unknown>)
        : null;
    const nearestHospital =
      body?.nearestHospital && typeof body.nearestHospital === 'object'
        ? (body.nearestHospital as Record<string, unknown>)
        : null;
    const rawMeds = Array.isArray(body?.medications) ? body.medications.slice(0, 50) : [];

    const medLines = rawMeds
      .filter((m): m is Record<string, unknown> => Boolean(m && typeof m === 'object'))
      .map((m) => {
        const name = cleanStr(m.name, 120, 'Medication');
        const dosage = cleanStr(m.dosage, 120);
        const times = Array.isArray(m.times)
          ? m.times.map((t) => formatTime12h(cleanStr(t, 10, '09:00'))).join(', ')
          : 'Scheduled';
        const instructions = cleanStr(m.instructions, 200);
        return `- ${name} (${dosage}) at ${times}${instructions ? ` · ${instructions}` : ''}`;
      });

    const lines = [
      'KINDRED CARE — EMERGENCY MEDICAL SUMMARY',
      `Generated: ${new Date().toLocaleString('en-US')}`,
      `Emergency Dispatch: ${emergencyNumber}`,
      '',
      'PATIENT HEALTH PROFILE',
      `Name: ${cleanStr(profile.fullName, 120, 'Not provided')}`,
      `Age / DOB: ${cleanStr(profile.age, 12, 'Not provided')} / ${cleanStr(profile.dateOfBirth, 40, 'Not provided')}`,
      `Blood Group: ${cleanStr(profile.bloodGroup, 40, 'Not provided')}`,
      `Allergies: ${cleanStr(profile.allergies, 400, 'None listed')}`,
      `Medical Conditions: ${cleanStr(profile.medicalConditions, 500, 'None listed')}`,
      `Current Concerns: ${cleanStr(profile.currentConcerns, 400, 'None listed')}`,
      `Mobility Limitations: ${cleanStr(profile.mobilityLimitations, 300, 'None listed')}`,
      `Home Address: ${cleanStr(profile.homeAddress, 300, 'Not provided')}`,
      `Primary Doctor: ${cleanStr(profile.doctorName, 120, 'Not provided')} (${cleanStr(profile.doctorContact, 40, 'No phone listed')})`,
    ];

    if (primaryContact) {
      lines.push(
        '',
        'PRIMARY EMERGENCY CONTACT',
        `${cleanStr(primaryContact.name, 120)} (${cleanStr(primaryContact.relationship, 120)}) — ${cleanStr(primaryContact.phone, 40)}`
      );
    }

    if (nearestHospital) {
      lines.push(
        '',
        'SAVED HOSPITAL / HEALTHCARE PROVIDER',
        `${cleanStr(nearestHospital.name, 150)} — ${cleanStr(nearestHospital.phone, 40)}`,
        `${cleanStr(nearestHospital.address, 300)}`
      );
    }

    if (medLines.length > 0) {
      lines.push('', 'ACTIVE MEDICATIONS', ...medLines);
    }

    res.json({
      textSummary: lines.join('\n'),
      generatedAt: new Date().toISOString(),
    });
  });

  // Authenticated deterministic voice command interpreter matching dynamic contacts
  app.post('/api/voice/parse', requireAuth, (req: AuthenticatedRequest, res: Response) => {
    const body = req.body as Record<string, unknown>;
    const rawInput = cleanStr(body?.transcript, 300);
    const text = rawInput.toLowerCase();
    const rawContacts = Array.isArray(body?.contacts) ? body.contacts.slice(0, 30) : [];

    const contacts = rawContacts
      .filter((c): c is Record<string, unknown> => Boolean(c && typeof c === 'object'))
      .map((c) => ({
        id: cleanStr(c.id, 128),
        name: cleanStr(c.name, 120),
        relationship: cleanStr(c.relationship, 120),
      }))
      .filter((c) => c.id && c.name);

    if (!text) {
      res.json({
        type: 'unknown',
        reply: 'Please say a command such as "Open medications", "Open wellness", or "Help me".',
      });
      return;
    }

    if (
      text.includes('profile') ||
      text.includes('health details') ||
      text.includes('medical id')
    ) {
      res.json({
        type: 'navigate',
        view: 'profile',
        reply: 'Opening your personal health profile.',
      });
      return;
    }

    if (
      text.includes('food') ||
      text.includes('allergy') ||
      text.includes('wellness') ||
      text.includes('nutrition')
    ) {
      res.json({
        type: 'navigate',
        view: 'wellness',
        reply: 'Opening Exercise, Wellness, and Food Assistance.',
      });
      return;
    }

    if (
      text.includes('exercise') ||
      text.includes('stretch') ||
      text.includes('movement') ||
      text.includes('walk')
    ) {
      res.json({
        type: 'exercise',
        reply: 'Opening a gentle daily exercise suggestion tailored to your profile.',
      });
      return;
    }

    if (
      text.includes('help') ||
      text.includes('emergency') ||
      text.includes('911') ||
      text.includes('hurt') ||
      text.includes('fall') ||
      text.includes('sos')
    ) {
      res.json({
        type: 'help',
        reply: 'Opening Instant Help with emergency contacts and your medical summary.',
      });
      return;
    }

    if (
      text.includes('read') &&
      (text.includes('med') || text.includes('pill') || text.includes('schedule'))
    ) {
      res.json({
        type: 'read_medications',
        reply: 'Reading your medication schedule for today.',
      });
      return;
    }

    if (
      (text.includes('take') || text.includes('took') || text.includes('mark')) &&
      (text.includes('med') || text.includes('pill') || text.includes('dose'))
    ) {
      res.json({
        type: 'take_next_medication',
        reply: 'Marking your next due medication dose as taken.',
      });
      return;
    }

    if (
      text.includes('hospital') ||
      text.includes('clinic') ||
      text.includes('urgent care') ||
      text.includes('pharmacy') ||
      text.includes('nearby')
    ) {
      res.json({
        type: 'navigate',
        view: 'hospitals',
        reply: 'Opening your hospitals and nearby healthcare assistance.',
      });
      return;
    }

    if (
      text.includes('medication') ||
      text.includes('medicine') ||
      text.includes('pill') ||
      text.includes('reminder')
    ) {
      res.json({
        type: 'navigate',
        view: 'medications',
        reply: 'Opening your medication reminders.',
      });
      return;
    }

    if (text.includes('video') || text.includes('face') || text.includes('call') || text.includes('phone')) {
      const matchedContact = contacts.find((c) => {
        const firstName = c.name.toLowerCase().split(/\s+/)[0];
        const fullName = c.name.toLowerCase();
        const relationTokens = c.relationship
          .toLowerCase()
          .split(/[^a-z]+/)
          .filter((t) => t.length >= 3);
        return (
          (firstName && text.includes(firstName)) ||
          text.includes(fullName) ||
          relationTokens.some((tok) => text.includes(tok))
        );
      });

      if (matchedContact) {
        res.json({
          type: 'call_contact',
          query: matchedContact.name.toLowerCase(),
          contactId: matchedContact.id,
          video: true,
          reply: `Starting a video call with ${matchedContact.name}.`,
        });
        return;
      }

      if (text.includes('video') || text.includes('face')) {
        res.json({
          type: 'navigate',
          view: 'videocall',
          reply: 'Opening simplified video calling.',
        });
        return;
      }
    }

    if (text.includes('contrast') || text.includes('dark')) {
      res.json({
        type: 'toggle_contrast',
        reply: 'Switching display contrast mode.',
      });
      return;
    }

    if (
      text.includes('bigger') ||
      text.includes('larger') ||
      text.includes('text size')
    ) {
      res.json({
        type: 'increase_text',
        reply: 'Increasing text size for easier reading.',
      });
      return;
    }

    if (
      text.includes('home') ||
      text.includes('dashboard') ||
      text.includes('main') ||
      text.includes('back')
    ) {
      res.json({
        type: 'navigate',
        view: 'home',
        reply: 'Returning to the main dashboard.',
      });
      return;
    }

    res.json({
      type: 'unknown',
      reply: `I heard "${rawInput}". Try saying "Open medications", "Open wellness", "Show hospitals", or "Help me".`,
    });
  });

  // Server-side Gemini AI personalization endpoint (non-diagnostic, profile-aware)
  app.post('/api/ai/personalize', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
    const apiKey = process.env.GEMINI_API_KEY;
    console.log('Gemini API key loaded:', Boolean(apiKey), 'Length:', apiKey?.trim().length);
    if (!apiKey || apiKey.trim() === '' || apiKey === 'MY_GEMINI_API_KEY') {
      res.status(503).json({
        error:
          'AI personalization requires GEMINI_API_KEY to be configured in Settings > Secrets.',
      });
      return;
    }

    const body = req.body as Record<string, unknown>;
    const profile =
      body?.userProfile && typeof body.userProfile === 'object'
        ? (body.userProfile as Record<string, unknown>)
        : {};
    const rawExercises = Array.isArray(body?.exercises) ? body.exercises.slice(0, 10) : [];
    const exercises = rawExercises
      .filter((e): e is Record<string, unknown> => Boolean(e && typeof e === 'object'))
      .map((e) => ({
        id: cleanStr(e.id, 80),
        title: cleanStr(e.title, 120),
        posture: cleanStr(e.posture, 60),
        benefit: cleanStr(e.benefit, 200),
      }))
      .filter((e) => e.id && e.title);

    const profileSummary = {
      age: cleanStr(profile.age, 12) || cleanStr(profile.dateOfBirth, 40) || 'Not specified',
      gender: cleanStr(profile.gender, 40) || 'Not specified',
      allergies: cleanStr(profile.allergies, 400) || 'None entered',
      medicalConditions: cleanStr(profile.medicalConditions, 500) || 'None entered',
      currentConcerns: cleanStr(profile.currentConcerns, 400) || 'None entered',
      mobilityLimitations: cleanStr(profile.mobilityLimitations, 300) || 'None entered',
      dietaryRestrictions: cleanStr(profile.dietaryRestrictions, 300) || 'None entered',
      activityLevel: cleanStr(profile.activityLevel, 20) || 'Light',
      wellnessGoals: cleanStr(profile.wellnessGoals, 300) || 'General daily comfort',
    };

    try {
      const ai = new GoogleGenAI({
        apiKey: apiKey.trim(),
        httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
      });

      async function retryGemini<T>(
  operation: () => Promise<T>,
  maxAttempts = 3
): Promise<T> {
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await operation();
    } catch (error) {
      const status = (error as { status?: number }).status;
      const message =
        error instanceof Error ? error.message : String(error);

      const isTemporary =
        status === 503 ||
        /UNAVAILABLE|high demand|temporarily unavailable/i.test(message);

      if (!isTemporary || attempt === maxAttempts) {
        throw error;
      }

      console.log(
        `Gemini temporarily unavailable. Retry ${attempt}/${maxAttempts}...`
      );

      await new Promise((resolve) =>
        setTimeout(resolve, 1500 * attempt)
      );
    }
  }

  throw new Error('Gemini request failed after retries.');
}
      const response = await retryGemini(() => ai.models.generateContent({
        model: 'gemini-3.8-flash',
        config: {
          systemInstruction:
            'You are a warm, clear, non-diagnostic wellness assistant for senior citizens. ' +
            'Rules: (1) NEVER diagnose conditions, prescribe medications, or recommend changing medication dosages. ' +
            '(2) Always respect mobilityLimitations and medicalConditions—never suggest standing or intense movement if mobility/balance/fall risk is mentioned; suggest seated or supported alternatives instead. ' +
            '(3) Include a clear reminder to stop immediately if feeling pain, dizziness, or shortness of breath, and to consult their doctor for serious conditions. ' +
            '(4) For food & allergies: explicitly warn about any entered allergies/dietaryRestrictions, never recommend foods containing them, NEVER claim guaranteed safety when hidden ingredients or cross-contamination are possible, and if allergies are "None entered", gently remind the user to double-check and enter allergies if applicable. ' +
            '(5) Write in calm, plain, encouraging sentences suited for older adults.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              wellnessSummary: { type: Type.STRING },
              exerciseAdaptations: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    exerciseId: { type: Type.STRING },
                    suitabilityNote: { type: Type.STRING },
                    easierAlternative: { type: Type.STRING },
                  },
                  required: ['exerciseId', 'suitabilityNote', 'easierAlternative'],
                },
              },
              foodGuidanceSummary: { type: Type.STRING },
              allergyWarnings: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              safeFoodIdeas: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    whySuitable: { type: Type.STRING },
                  },
                  required: ['title', 'whySuitable'],
                },
              },
              doctorQuestions: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              disclaimer: { type: Type.STRING },
            },
            required: [
              'wellnessSummary',
              'exerciseAdaptations',
              'foodGuidanceSummary',
              'allergyWarnings',
              'safeFoodIdeas',
              'doctorQuestions',
              'disclaimer',
            ],
          },
        },
        contents: JSON.stringify({
          userProfile: profileSummary,
          availableExercises: exercises,
        }),
      }));

      const rawText = response.text;
      if (!rawText) {
        res.status(502).json({
          error: 'The AI service returned an empty response. Please try again.',
        });
        return;
      }

      const parsed = JSON.parse(rawText) as Record<string, unknown>;
      res.json({
        wellnessSummary: cleanStr(parsed.wellnessSummary, 2000, 'Gentle wellness guidance generated.'),
        exerciseAdaptations: Array.isArray(parsed.exerciseAdaptations)
          ? parsed.exerciseAdaptations.slice(0, 12)
          : [],
        foodGuidanceSummary: cleanStr(parsed.foodGuidanceSummary, 2000),
        allergyWarnings: Array.isArray(parsed.allergyWarnings)
          ? parsed.allergyWarnings.slice(0, 15)
          : [],
        safeFoodIdeas: Array.isArray(parsed.safeFoodIdeas)
          ? parsed.safeFoodIdeas.slice(0, 12)
          : [],
        doctorQuestions: Array.isArray(parsed.doctorQuestions)
          ? parsed.doctorQuestions.slice(0, 10)
          : [],
        disclaimer: cleanStr(
          parsed.disclaimer,
          600,
          'This guidance is for general wellness only and is not a medical diagnosis or treatment plan. Consult your doctor before making health changes.'
        ),
        generatedAt: new Date().toISOString(),
      });
    } catch (error) {
      console.error('Gemini personalization error:', error);
      res.status(502).json({
        error:
          'Could not generate AI guidance right now. Check that GEMINI_API_KEY is valid in Settings > Secrets and try again.',
      });
    }
  });

  

  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`Kindred Care server listening on http://0.0.0.0:${port}`);
  });
}

void createServer();
