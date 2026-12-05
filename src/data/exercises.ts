import { UserProfile } from '../types/care';
import ankleCircles from '../assets/images/exercise-demos/seated-ankle-circles.png';
import shoulderRolls from '../assets/images/exercise-demos/shoulder-rolls.png';
import seatedMarching from '../assets/images/exercise-demos/seated-marching.png';
import bellyBreathing from '../assets/images/exercise-demos/belly-breathing.png';
import heelRaises from '../assets/images/exercise-demos/supported-heel-raises.png';
import gentleWalking from '../assets/images/exercise-demos/gentle-walking.png';
export interface GentleExercise {
  id: string;
  title: string;
  imageUrl: string;
  imageAlt: string;
  durationLabel: string;
  durationSeconds: number;
  repetitions: string;
  posture: 'Seated' | 'Standing with Support' | 'Gentle Walking';
  benefit: string;
  steps: string[];
  easierAlternative: string;
  safetyTip: string;
  avoidIfKeywords: string[];
  videoId: string;
 suitableFor?: string[];
cautionFor?: string[];
conditionCautions?: Record<string, string>;
}

export const STOP_WARNING_TEXT =
  'Stop immediately if you feel any pain, dizziness, lightheadedness, chest discomfort, or shortness of breath.';

export const DOCTOR_CONSULT_WARNING =
  'General wellness guidance only. If you have heart disease, recent surgery, uncontrolled blood pressure, severe arthritis, or high fall risk, consult your doctor before starting any new movement.';

export const GENTLE_EXERCISES: GentleExercise[] = [
  {
    id: 'ex-ankle-circles',
    title: 'Seated Ankle Circles',
    videoId: '38IeQkT1oiQ',
    imageUrl:ankleCircles,
    imageAlt: 'Illustration of an older adult seated in a sturdy chair gently lifting one foot to perform ankle circles.',
    durationLabel: '2 minutes',
    durationSeconds: 120,
    repetitions: '10 slow circles each direction, both feet',
    posture: 'Seated',
    benefit: 'Supports leg circulation, eases ankle stiffness, and keeps feet steady for walking.',
    steps: [
      'Sit comfortably upright in a sturdy chair with your back supported and both feet flat on the floor.',
      'Lift your right foot a few inches off the ground and slowly draw 10 smooth circles with your toes.',
      'Reverse direction for 10 gentle circles, then rest your right foot flat on the floor.',
      'Repeat the same slow circles with your left foot.',
    ],
    easierAlternative: 'Keep your heel resting lightly on the floor and gently point and flex your toes instead of lifting your leg.',
    safetyTip: 'Move slowly within a comfortable range without forcing your ankle joint.',
    avoidIfKeywords: ['acute ankle injury',
  'severe ankle pain'],
    suitableFor: [
  'general',
  'arthritis',
  'diabetes',
  'hypertension',
  'obesity'
],

cautionFor: [],

conditionCautions: {
  arthritis: 'Keep ankle movements small and comfortable. Do not force stiff joints.',
  diabetes: 'Check your feet for sores or injuries before exercising.',
  hypertension: 'Maintain normal breathing and avoid straining.'
},
  },
  {
    id: 'ex-shoulder-rolls',
    title: 'Gentle Shoulder & Neck Rolls',
    videoId: 'WH-z4ZVpl5c',
    imageUrl: shoulderRolls,
    imageAlt: 'Illustration of a senior seated upright rolling both shoulders gently backward to release tension.',
    durationLabel: '90 seconds',
    durationSeconds: 90,
    repetitions: '8 slow shoulder rolls',
    posture: 'Seated',
    benefit: 'Relieves upper-back and neck stiffness and encourages comfortable posture for easier breathing.',
    steps: [
      'Sit tall on a supportive chair with your hands resting loosely on your thighs.',
      'Breathe in slowly through your nose as you lift both shoulders gently toward your ears.',
      'Roll your shoulders smoothly backward and let them drop down as you breathe out.',
      'Repeat 8 times at an unhurried pace, then look gently left and right once.',
    ],
    easierAlternative: 'Skip the neck turns and perform smaller shoulder shrugs while leaning back comfortably against your chair.',
    safetyTip: 'Keep your jaw relaxed and stop if you feel any pinching or dizziness.',
    avoidIfKeywords: [],
    suitableFor: ['general'],

cautionFor: ['neckPain'],

conditionCautions: {
  neckPain:
    'Keep movements small and comfortable. Avoid neck movements that cause pain, dizziness, or discomfort.'
},
  },
  {
    id: 'ex-seated-marching',
    title: 'Seated Gentle Marching',
    videoId: 'S4RnWRSZ30I',
    imageUrl: seatedMarching,
    imageAlt: 'Illustration of an older adult seated in a chair holding the sides of the seat while gently lifting one knee at a time.',
    durationLabel: '2 minutes',
    durationSeconds: 120,
    repetitions: '12 to 16 gentle knee lifts total',
    posture: 'Seated',
    benefit: 'Warms up hip and thigh muscles safely while seated to support everyday walking strength.',
    steps: [
      'Sit upright near the middle of a sturdy, non-rolling chair with both feet flat.',
      'Hold the sides or armrests of the chair lightly for steady support.',
      'Slowly lift your right knee a couple of inches, then set your foot gently back down.',
      'Alternate lifting your left and right knees in a calm, steady rhythm.',
    ],
    easierAlternative: 'Lift your heels slightly while keeping your toes on the ground for a gentler hip and leg movement.',
    safetyTip: 'Breathe steadily and only lift each knee as high as feels completely comfortable.',
    avoidIfKeywords: [],
    suitableFor: ['general'],

cautionFor: [
  'arthritis',
  'kneePain',
  'hipPain',
  'balanceProblems'
],

conditionCautions: {
  arthritis:
    'Use a small, comfortable movement range. Stop if joint pain increases.',
  kneePain:
    'Avoid lifting the knee if the movement causes knee pain.',
  hipPain:
    'Keep the knee lift small and avoid movements that cause hip discomfort.',
  balanceProblems:
    'Perform this exercise while seated in a stable chair. Avoid unsupported standing.'
},
  },
  {
    id: 'ex-deep-breathing',
    title: 'Calm Belly Breathing & Arm Reach',
    videoId: 'HhQzi1XckrE',
    imageUrl: bellyBreathing,
    imageAlt: 'Illustration of a senior seated comfortably with one hand on their belly practicing calm deep breathing.',
    durationLabel: '2 minutes',
    durationSeconds: 120,
    repetitions: '6 slow, deep breaths',
    posture: 'Seated',
    benefit: 'Calms the nervous system, relaxes tight muscles, and gently opens the chest.',
    steps: [
      'Sit comfortably with your shoulders dropped and place one hand gently over your stomach.',
      'Breathe in slowly through your nose for 4 seconds, feeling your belly rise softly.',
      'Breathe out smoothly through your mouth for 5 seconds as your shoulders soften.',
      'On the last two breaths, reach your hands gently forward at chest height if comfortable.',
    ],
    easierAlternative: 'Keep both hands resting calmly in your lap and focus only on slow, comfortable breaths.',
    safetyTip: 'Never hold your breath or force a deep inhale; let each breath stay natural.',
    avoidIfKeywords: [],
    suitableFor: ['general'],

cautionFor: [
  'asthma',
  'copd',
  'anxiety',
],

conditionCautions: {
  asthma:
    'Breathe comfortably and do not force deep breaths. Follow your prescribed asthma management plan.',
  copd:
    'Keep breathing slow and comfortable. Do not force deep breaths or continue if breathing becomes difficult.',
  anxiety:
    'Keep your breathing natural and gentle. Stop if you feel dizzy or uncomfortable.'
},
  },
  {
    id: 'ex-heel-raises',
    title: 'Supported Heel Raises',
    videoId: 'fUHBfz7u6jU',
    imageUrl: heelRaises,
    imageAlt: 'Illustration of a senior standing behind a sturdy chair holding the backrest with both hands while gently lifting their heels.',
    durationLabel: '2 minutes',
    durationSeconds: 120,
    repetitions: '8 to 10 slow heel lifts',
    posture: 'Standing with Support',
    benefit: 'Strengthens calves and ankles to support balance and steady stepping.',
    steps: [
      'Stand behind a sturdy chair or solid kitchen counter and hold it firmly with both hands.',
      'Place your feet hip-width apart with your knees relaxed, not locked.',
      'Slowly lift both heels slightly off the floor onto the balls of your feet.',
      'Pause for 1 second, then lower your heels smoothly back down.',
    ],
    easierAlternative: 'Perform Seated Heel Raises by staying seated in a sturdy chair and lifting both heels off the floor.',
    safetyTip: 'Always hold a heavy, stationary chair or counter with both hands throughout the exercise.',
    avoidIfKeywords: ['wheelchair', 'cannot stand', 'bedridden', 'non-ambulatory', 'severe balance', 'vertigo', 'fall risk', 'fracture', 'broken'],
    suitableFor: ['general'],

cautionFor: [
  'arthritis',
  'diabetes',
  'hypertension',
  'heartDisease',
  'balanceProblems',
  'kneePain',
],

conditionCautions: {
  arthritis:
    'Lift your heels gently and avoid movements that cause ankle or foot pain.',
  diabetes:
    'Check your feet for sores or injuries before exercising. Wear suitable footwear.',
  hypertension:
    'Breathe normally and avoid holding your breath or straining.',
  heartDisease:
    'Check with your healthcare professional before performing standing exercises.',
  balanceProblems:
    'Hold a sturdy chair or counter with both hands throughout the exercise. Have someone nearby if needed.',
  kneePain:
    'Keep your knees relaxed and stop if the exercise causes knee discomfort.'
},
  },
  {
    id: 'ex-seated-finger-folds',
    title: 'Seated finger folds',
    videoId: 'w8ZUN_HpciQ',
    imageUrl: shoulderRolls,
    imageAlt: 'Illustration of an older adult seated and folding their fingers slowly.',
    durationLabel: '3 to 5 minutes',
    durationSeconds: 120,
    repetitions: 'Slow comfortable pace with rest breaks',
    posture: 'Seated',
    benefit: 'Encourages gentle finger movement and helps maintain hand flexibility.',
    steps: [
      'Sit comfortably and hold your hands in front of you.',
      'Gently fold your fingers together and then release them slowly.',
      'Repeat this folding and releasing motion for several repetitions, focusing on a slow and controlled pace.',
      'Continue for 3 to 5 minutes, taking breaks as needed and ensuring you remain comfortable throughout the exercise.',
    ],
    easierAlternative: 'Stay seated and practice 2 minutes of calm breathing with your hands resting in your lap.',
    safetyTip: "Focus on slow, controlled movements and stop if you feel any discomfort.",
    avoidIfKeywords: ['acute finger injury',
  'recent hand surgery',
  'severe finger pain',
  'swollen finger joints'],
    suitableFor: ['general'],

cautionFor: [
  'arthritis',
],

conditionCautions: {
  arthritis:
    'Fold and release your fingers slowly. Avoid forcing stiff or painful finger joints. Stop if pain increases.'
},
  },

  {
    id: 'ex-seated-knee-extensions',
    title: 'Seated Knee Extensions',
    imageUrl: seatedMarching,
    imageAlt: 'Older adult seated in a chair slowly straightening one knee.',
    videoId: '9Du-oWjs_lE',
    durationLabel: '2 minutes',
    durationSeconds: 120,
    repetitions: '8 repetitions per leg',
    posture: 'Seated',
    benefit: 'Encourages gentle knee movement and strengthens the thigh muscles.',
    steps: [
      'Sit upright in a sturdy chair with both feet flat on the floor.',
      'Slowly straighten your right knee until your leg is comfortably extended.',
      'Hold briefly without locking your knee.',
      'Lower your foot slowly and repeat with the other leg.',
    ],
    easierAlternative: 'Straighten your knee only halfway.',
    safetyTip: 'Do not force the knee straight or continue if you feel pain.',
    avoidIfKeywords: ['recent knee surgery', 'acute knee injury', 'severe knee pain'],
    suitableFor: ['general'],

cautionFor: [
  'arthritis',
  'kneePain',
],

conditionCautions: {
  arthritis:
    'Use a comfortable range of motion. Do not force the knee to straighten.',
  kneePain:
    'Avoid straightening the leg if it causes pain. Stop if discomfort increases.'
},
  },
  {
    id: 'ex-seated-toe-taps',
    title: 'Seated Toe Taps',
    imageUrl: ankleCircles,
    imageAlt: 'Older adult seated while gently tapping toes on the floor.',
    videoId: 'bJtPFNkfC78',
    durationLabel: '2 minutes',
    durationSeconds: 120,
    repetitions: '15 to 20 alternating toe taps',
    posture: 'Seated',
    benefit: 'Encourages gentle ankle movement and lower-leg activity.',
    steps: [
      'Sit comfortably with both heels resting on the floor.',
      'Lift the toes of your right foot gently.',
      'Lower them slowly and repeat with your left foot.',
      'Continue alternating at a comfortable pace.',
    ],
    easierAlternative: 'Perform fewer taps with smaller movements.',
    safetyTip: 'Keep your heels on the floor and avoid forcing your ankles.',
    avoidIfKeywords: ['acute foot injury', 'severe foot pain'],
    suitableFor: ['general'],

cautionFor: [
  'arthritis',
  'diabetes',
  'kneePain',
],

conditionCautions: {
  arthritis:
    'Move your ankles gently and avoid forcing stiff or painful joints.',
  diabetes:
    'Check your feet for sores or injuries before exercising. Stop if you notice discomfort.',
  kneePain:
    'Keep your knees relaxed and stop if the movement causes knee discomfort.'
},
  },
  {
    id: 'ex-seated-leg-lifts',
    title: 'Seated Leg Lifts',
    imageUrl: seatedMarching,
    imageAlt: 'Older adult seated upright lifting one foot slightly from the floor.',
    videoId: 'wO_2BVpvmnM',
    durationLabel: '2 minutes',
    durationSeconds: 120,
    repetitions: '8 lifts per leg',
    posture: 'Seated',
    benefit: 'Provides gentle movement for the hips and thighs.',
    steps: [
      'Sit upright in a sturdy chair.',
      'Keep your right knee bent and slowly lift your foot a little.',
      'Lower it gently back to the floor.',
      'Repeat with the left leg.',
    ],
    easierAlternative: 'Lift each foot only slightly.',
    safetyTip: 'Avoid leaning backward or holding your breath.',
    avoidIfKeywords: ['recent hip surgery', 'acute hip injury', 'severe hip pain'],
    suitableFor: ['general'],

cautionFor: [
  'arthritis',
  'kneePain',
  'hipPain',
],

conditionCautions: {
  arthritis:
    'Lift your leg only through a comfortable range. Do not force stiff or painful joints.',
  kneePain:
    'Avoid lifting the leg if it increases knee pain. Stop if discomfort develops.',
  hipPain:
    'Keep the movement small and comfortable. Stop if you feel hip pain.'
},
  },
  {
    id: 'ex-ankle-pumps',
    title: 'Seated Ankle Pumps',
    imageUrl: ankleCircles,
    imageAlt: 'Older adult seated moving their feet gently up and down.',
    videoId: 'ZGHdyFnNuZw',
    durationLabel: '2 minutes',
    durationSeconds: 120,
    repetitions: '10 to 15 repetitions per foot',
    posture: 'Seated',
    benefit: 'Maintains gentle ankle movement and activates lower-leg muscles.',
    steps: [
      'Sit with your feet resting comfortably on the floor.',
      'Point your toes gently away from your body.',
      'Pull your toes gently toward your body.',
      'Repeat slowly without forcing the movement.',
    ],
    easierAlternative: 'Perform smaller ankle movements.',
    safetyTip: 'Stay within a comfortable range and stop if pain develops.',
    avoidIfKeywords: ['acute ankle injury', 'severe ankle pain'],
    suitableFor: ['general'],

cautionFor: [
  'arthritis',
  'diabetes',
  'kneePain',
],

conditionCautions: {
  arthritis:
    'Move your ankles gently and avoid forcing stiff or painful joints.',
  diabetes:
    'Check your feet for sores or injuries before exercising. Stop if you notice discomfort.',
  kneePain:
    'Keep your knees relaxed and stop if the movement causes knee discomfort.'
},
  },
  {
    id: 'ex-arm-circles',
    title: 'Gentle Arm Circles',
    imageUrl: shoulderRolls,
    imageAlt: 'Older adult seated making small circles with their arms.',
    videoId: 'KpT-1dizkDM',
    durationLabel: '90 seconds',
    durationSeconds: 90,
    repetitions: '5 to 8 circles in each direction',
    posture: 'Seated',
    benefit: 'Encourages gentle shoulder movement and upper-body mobility.',
    steps: [
      'Sit upright with your arms relaxed by your sides.',
      'Raise your arms slightly if comfortable.',
      'Make small, slow circles with your hands.',
      'Reverse the direction gently.',
    ],
    easierAlternative: 'Keep your elbows bent and make smaller circles.',
    safetyTip: 'Do not raise your arms above a comfortable height.',
    avoidIfKeywords: ['recent shoulder surgery', 'acute shoulder injury', 'severe shoulder pain'],
    suitableFor: ['general'],

cautionFor: [
  'arthritis',
  'neckPain',
],

conditionCautions: {
  arthritis:
    'Make small, slow circles and avoid forcing stiff or painful shoulder joints.',
  neckPain:
    'Keep your neck relaxed and avoid movements that cause neck pain or dizziness.'
},
  },
  {
    id: 'ex-wrist-rotations',
    title: 'Seated Wrist Rotations',
    imageUrl: shoulderRolls,
    imageAlt: 'Older adult seated gently rotating both wrists.',
    videoId: 'sD5rYQZRos8',
    durationLabel: '1 minute',
    durationSeconds: 60,
    repetitions: '8 circles in each direction',
    posture: 'Seated',
    benefit: 'Maintains gentle wrist mobility and hand movement.',
    steps: [
      'Sit comfortably and hold your hands in front of you.',
      'Make slow circles with both wrists.',
      'Repeat in the opposite direction.',
      'Relax your hands afterward.',
    ],
    easierAlternative: 'Rotate one wrist at a time.',
    safetyTip: 'Keep movements gentle and avoid forcing stiff joints.',
    avoidIfKeywords: ['acute wrist injury', 'recent wrist surgery', 'severe wrist pain'],
    suitableFor: ['general'],

cautionFor: [
  'arthritis',
],

conditionCautions: {
  arthritis:
    'Make small, gentle wrist circles. Avoid forcing stiff or painful joints.'
},
  },
  {
    id: 'ex-seated-elbow-bends',
    title: 'Seated Elbow Bends',
    imageUrl: shoulderRolls,
    imageAlt: 'Older adult seated bending and straightening their elbows.',
    videoId: 'ECGzscAbWgE',
    durationLabel: '90 seconds',
    durationSeconds: 90,
    repetitions: '8 to 10 repetitions',
    posture: 'Seated',
    benefit: 'Encourages comfortable elbow and upper-arm movement.',
    steps: [
      'Sit upright with your arms relaxed beside your body.',
      'Slowly bend your elbows and bring your hands toward your shoulders.',
      'Lower your hands gently.',
      'Repeat at a comfortable pace.',
    ],
    easierAlternative: 'Move one arm at a time.',
    safetyTip: 'Avoid lifting weights or forcing your elbows to bend.',
    avoidIfKeywords: ['acute elbow injury', 'recent elbow surgery', 'severe elbow pain'],
    suitableFor: ['general'],

cautionFor: [
  'arthritis',
],

conditionCautions: {
  arthritis:
    'Bend and straighten your elbows slowly. Avoid forcing stiff or painful joints.'
},
  },
  {
    id: 'ex-seated-arm-reaches',
    title: 'Gentle Seated Arm Reaches',
    imageUrl: shoulderRolls,
    imageAlt: 'Older adult seated reaching both hands gently forward.',
    videoId: 'QBm72rJ9pnA',
    durationLabel: '2 minutes',
    durationSeconds: 120,
    repetitions: '6 to 8 gentle reaches',
    posture: 'Seated',
    benefit: 'Encourages upper-body movement and comfortable posture.',
    steps: [
      'Sit upright with your feet supported.',
      'Bring both hands forward at a comfortable height.',
      'Reach gently without leaning too far.',
      'Bring your hands back to your lap.',
    ],
    easierAlternative: 'Reach forward with one hand at a time.',
    safetyTip: 'Do not stretch into shoulder pain or lose your seated balance.',
    avoidIfKeywords: ['recent shoulder surgery', 'acute shoulder injury', 'severe shoulder pain'],
    suitableFor: ['general'],

cautionFor: [
  'arthritis',
  'neckPain',
],

conditionCautions: {
  arthritis:
    'Reach slowly and only within a comfortable range. Avoid forcing stiff or painful shoulder joints.',
  neckPain:
    'Keep your neck relaxed and avoid reaching movements that cause neck pain or dizziness.'
},
  },
  {
    id: 'ex-supported-side-leg-raises',
    title: 'Supported Side Leg Raises',
    imageUrl: heelRaises,
    imageAlt: 'Older adult standing behind a sturdy chair holding it while moving one leg sideways.',
    videoId: '1TUM8EutxOQ',
    durationLabel: '2 minutes',
    durationSeconds: 120,
    repetitions: '5 to 8 lifts per leg',
    posture: 'Standing with Support',
    benefit: 'Provides gentle hip movement while practicing supported standing.',
    steps: [
      'Stand behind a sturdy chair and hold it firmly with both hands.',
      'Keep your body upright and your toes pointing forward.',
      'Move one leg slowly out to the side.',
      'Return it gently and repeat with the other leg.',
    ],
    easierAlternative: 'Perform smaller side movements or choose a seated leg movement.',
    safetyTip: 'Do this only with stable support and another person nearby if needed.',
    avoidIfKeywords: ['wheelchair', 'cannot stand', 'bedridden', 'non-ambulatory', 'severe balance', 'vertigo', 'fall risk', 'recent hip surgery', 'fracture'],
    suitableFor: ['general'],

cautionFor: [
  'arthritis',
  'hipPain',
  'balanceProblems',
],

conditionCautions: {
  arthritis:
    'Move your leg slowly and only through a comfortable range. Stop if joint pain increases.',
  hipPain:
    'Keep the side movement small. Stop if you feel hip pain or discomfort.',
  balanceProblems:
    'Hold a sturdy chair or counter throughout the exercise. Do not perform it unsupported.'
},
  },
  {
    id: 'ex-sit-to-stand',
    title: 'Supported Sit-to-Stand',
    imageUrl: heelRaises,
    imageAlt: 'Older adult practicing standing up slowly from a sturdy chair.',
    videoId: 'ictT7kHuBJU',
    durationLabel: '2 minutes',
    durationSeconds: 120,
    repetitions: '3 to 5 repetitions',
    posture: 'Standing with Support',
    benefit: 'Practices a movement used in everyday activities and engages leg muscles.',
    steps: [
      'Sit toward the front of a sturdy chair with your feet flat.',
      'Place your hands on the armrests if needed.',
      'Lean forward slightly and stand up slowly.',
      'Reach back for the chair and sit down gently.',
    ],
    easierAlternative: 'Practice leaning forward while remaining seated.',
    safetyTip: 'Use a stable chair and assistance if needed. Do not attempt alone if standing is unsafe.',
    avoidIfKeywords: ['wheelchair', 'cannot stand', 'bedridden', 'non-ambulatory', 'severe balance', 'vertigo', 'fall risk', 'recent hip surgery', 'recent knee surgery', 'fracture'],
    suitableFor: ['general'],

cautionFor: [
  'arthritis',
  'kneePain',
  'hipPain',
  'balanceProblems',
],

conditionCautions: {
  arthritis:
    'Use a slow, comfortable movement. Do not force painful or stiff joints.',
  kneePain:
    'Avoid standing if it increases knee pain. Use the chair armrests for support.',
  hipPain:
    'Move slowly and stop if standing causes hip pain or discomfort.',
  balanceProblems:
    'Use a stable chair and assistance from another person if needed. Do not attempt this exercise alone if standing is unsafe.'
},
  },
  {
    id: 'ex-supported-mini-squats',
    title: 'Supported Mini Squats',
    imageUrl: heelRaises,
    imageAlt: 'Older adult holding a sturdy chair and bending their knees slightly.',
    videoId: 'ibneRIbeCPI',
    durationLabel: '90 seconds',
    durationSeconds: 90,
    repetitions: '5 gentle repetitions',
    posture: 'Standing with Support',
    benefit: 'Practices gentle leg movement with support.',
    steps: [
      'Stand behind a sturdy chair and hold it with both hands.',
      'Keep your feet comfortably apart.',
      'Bend your knees only a little while keeping your back comfortable.',
      'Straighten slowly and return to standing.',
    ],
    easierAlternative: 'Practice a very small knee bend or remain seated.',
    safetyTip: 'Do not squat deeply or allow your knees to become painful.',
    avoidIfKeywords: ['wheelchair', 'cannot stand', 'bedridden', 'non-ambulatory', 'severe balance', 'vertigo', 'fall risk', 'recent knee surgery', 'fracture'],
    suitableFor: ['general'],

cautionFor: [
  'arthritis',
  'kneePain',
  'hipPain',
  'balanceProblems',
],

conditionCautions: {
  arthritis:
    'Bend your knees only slightly and stay within a comfortable range. Stop if joint pain increases.',
  kneePain:
    'Avoid squatting if it causes knee pain. Keep the movement very small.',
  hipPain:
    'Keep the movement shallow and stop if you feel hip pain or discomfort.',
  balanceProblems:
    'Hold a sturdy chair with both hands throughout the exercise. Do not perform it unsupported.'
},
  },
  {
    id: 'ex-supported-weight-shifting',
    title: 'Supported Weight Shifting',
    imageUrl: heelRaises,
    imageAlt: 'Older adult holding a sturdy chair and gently shifting weight between feet.',
    videoId: '1VadI9KxKdg',
    durationLabel: '1 minute',
    durationSeconds: 60,
    repetitions: '5 gentle shifts each side',
    posture: 'Standing with Support',
    benefit: 'Practices controlled weight movement while holding stable support.',
    steps: [
      'Stand behind a sturdy chair and hold it with both hands.',
      'Keep both feet flat and comfortably apart.',
      'Shift a small amount of weight toward your right foot.',
      'Return to the middle and gently shift toward your left foot.',
    ],
    easierAlternative: 'Remain seated and gently shift your upper body from side to side.',
    safetyTip: 'Keep both hands on the support and do not lift either foot.',
    avoidIfKeywords: ['wheelchair', 'cannot stand', 'bedridden', 'non-ambulatory', 'severe balance', 'vertigo', 'fall risk', 'fracture'],
    suitableFor: ['general'],

cautionFor: [
  'arthritis',
  'hipPain',
  'kneePain',
  'balanceProblems',
],

conditionCautions: {
  arthritis:
    'Shift your weight slowly and only within a comfortable range. Stop if joint pain increases.',
  hipPain:
    'Keep the weight shifts small. Stop if you feel hip pain or discomfort.',
  kneePain:
    'Avoid shifting too much weight onto a painful knee. Stop if discomfort increases.',
  balanceProblems:
    'Keep both hands on a sturdy support throughout the exercise. Have someone nearby if needed.'
},
  },
  {
    id: 'ex-gentle-calf-stretch',
    title: 'Seated Calf Stretch',
    imageUrl: ankleCircles,
    imageAlt: 'Older adult seated with one leg extended and gently stretching the calf.',
    videoId: 'dEf2c5bdMuw',
    durationLabel: '1 minute',
    durationSeconds: 60,
    repetitions: 'Hold 10 seconds per leg',
    posture: 'Seated',
    benefit: 'Encourages gentle stretching in the lower legs.',
    steps: [
      'Sit toward the front of a sturdy chair.',
      'Extend one leg with your heel resting on the floor.',
      'Gently draw your toes toward your body.',
      'Hold briefly, relax, and repeat with the other leg.',
    ],
    easierAlternative: 'Keep your knee slightly bent while gently moving your toes toward you.',
    safetyTip: 'Do not bounce or pull forcefully on your foot.',
    avoidIfKeywords: ['acute calf injury', 'severe calf pain', 'recent leg surgery'],
    suitableFor: ['general'],

cautionFor: [
  'arthritis',
  'diabetes',
  'kneePain',
],

conditionCautions: {
  arthritis:
    'Stretch gently without forcing your ankle or knee. Stop if joint pain increases.',
  diabetes:
    'Check your feet for sores or injuries before exercising. Avoid stretching if it causes discomfort.',
  kneePain:
    'Keep your knee slightly bent if needed. Stop if the stretch causes knee pain.'
},
  },
  {
    id: 'ex-seated-side-stretch',
    title: 'Seated Side Stretch',
    imageUrl: shoulderRolls,
    imageAlt: 'Older adult seated upright gently reaching one arm overhead and leaning slightly sideways.',
    videoId: 'xe8Rz5qke-M',
    durationLabel: '1 minute',
    durationSeconds: 60,
    repetitions: 'Hold 5 to 10 seconds per side',
    posture: 'Seated',
    benefit: 'Encourages gentle movement through the sides of the upper body.',
    steps: [
      'Sit upright with both feet flat on the floor.',
      'Rest your left hand on your thigh.',
      'Reach your right arm slightly upward if comfortable.',
      'Lean gently to the left, return to the middle, and switch sides.',
    ],
    easierAlternative: 'Keep both hands on your thighs and make a small side lean.',
    safetyTip: 'Keep your hips on the chair and avoid twisting or leaning too far.',
    avoidIfKeywords: ['recent back surgery', 'acute back injury', 'severe back pain'],
    suitableFor: ['general'],

cautionFor: [
  'arthritis',
  'backPain',
  'neckPain',
],

conditionCautions: {
  arthritis:
    'Keep the stretch small and comfortable. Avoid forcing stiff or painful joints.',
  backPain:
    'Avoid leaning too far sideways. Stop if the movement increases back pain.',
  neckPain:
    'Keep your neck relaxed and facing forward. Stop if you experience neck pain or dizziness.'
},
  },

];

export interface PersonalizedExerciseItem {
  exercise: GentleExercise;
  suitabilityReason: string;
  preferEasierAlternative: boolean;
}


export type ExerciseSuitability =
  | 'recommended'
  | 'use-caution'
  | 'not-recommended';

export interface PersonalizedExerciseItem {
  exercise: GentleExercise;
  suitability: ExerciseSuitability;
  suitabilityReason: string;
  preferEasierAlternative: boolean;
}

export interface PersonalizedExercisePlan {
  items: PersonalizedExerciseItem[];
  hasMobilityCaution: boolean;
  hasSeriousConditionWarning: boolean;
  profileNote: string;
}

const CONDITION_KEYWORDS: Record<string, string[]> = {
  arthritis: [
    'arthritis',
    'osteoarthritis',
    'rheumatoid arthritis'
  ],

  diabetes: [
    'diabetes',
    'type 1 diabetes',
    'type 2 diabetes',
    'high blood sugar'
  ],

  hypertension: [
    'hypertension',
    'high blood pressure'
  ],

  heartDisease: [
    'heart disease',
    'cardiac disease',
    'coronary artery disease',
    'heart failure'
  ],

  asthma: [
    'asthma'
  ],

  copd: [
    'copd',
    'chronic obstructive pulmonary disease'
  ],

  backPain: [
    'back pain',
    'lower back pain',
    'chronic back pain'
  ],

  osteoporosis: [
    'osteoporosis',
    'low bone density'
  ],

  obesity: [
    'obesity',
    'overweight'
  ],

  kneePain: [
    'knee pain',
    'knee problems'
  ],

  stroke: [
    'stroke',
    'stroke history',
    'post stroke'
  ],

  parkinsons: [
    'parkinsons',
    "parkinson's disease"
  ],

  kidneyDisease: [
    'kidney disease',
    'chronic kidney disease',
    'ckd'
  ],

  balanceProblems: [
    'balance problems',
    'poor balance',
    'fall risk',
    'frequent falls'
  ],

  anxiety: [
    'anxiety',
    'anxiety disorder'
  ],

  neckPain: [
    'neck pain',
    'cervical pain'
  ],

  hipPain: [
    'hip pain',
    'hip problems'
  ]
};

export function getPersonalizedExercisePlan(
  profile: UserProfile | null
): PersonalizedExercisePlan {
  const profileIncomplete = !profile || !profile.isCompleted;

  const combinedText = profile
    ? [
        profile.mobilityLimitations,
        profile.medicalConditions,
        profile.currentConcerns,
      ]
        .join(' ')
        .toLowerCase()
    : '';
const detectedConditions = Object.entries(CONDITION_KEYWORDS)
  .filter(([, keywords]) =>
    keywords.some(keyword => combinedText.includes(keyword))
  )
  .map(([condition]) => condition);
  const mobilityLower = profile?.mobilityLimitations?.toLowerCase() ?? '';

  const hasMobilityCaution =
    /balance|fall|cane|walker|wheelchair|knee|hip|arthritis|dizz|vertigo|cannot stand|cannot walk|bedridden/.test(
      combinedText
    );

  const hasSeriousConditionWarning =
    /heart|cardiac|stroke|copd|asthma|breath|surgery|angina|pacemaker|uncontrolled|fracture|chest|blood pressure/.test(
      combinedText
    );

  const ageNum = Number(profile?.age);
  const lowActivity =
    profile?.activityLevel === 'Low' ||
    (!Number.isNaN(ageNum) && ageNum >= 80);

  const items: PersonalizedExerciseItem[] = GENTLE_EXERCISES.map(
    (exercise) => {
      if (profileIncomplete) {
        return {
          exercise,
          suitability: 'use-caution',
          suitabilityReason:
            'Complete the health profile before receiving personalized exercise recommendations.',
          preferEasierAlternative: false,
        };
      }

      const conflicts = exercise.avoidIfKeywords.filter((keyword) =>
        combinedText.includes(keyword)
      );

      if (conflicts.length > 0) {
        return {
          exercise,
          suitability: 'not-recommended',
          suitabilityReason:
            'Your recorded mobility or health information matches a restriction for this exercise. Do not attempt it without professional guidance.',
          preferEasierAlternative: false,
        };
      }
      const matchedCautionConditions = detectedConditions.filter(
  (condition) => exercise.cautionFor?.includes(condition)
);

if (matchedCautionConditions.length > 0) {
  const cautionMessages = matchedCautionConditions
    .map((condition) => exercise.conditionCautions?.[condition])
    .filter((message): message is string => Boolean(message));

  return {
    exercise,
    suitability: 'use-caution',
    suitabilityReason:
      cautionMessages.length > 0
        ? cautionMessages.join(' ')
        : 'Your recorded health condition may require modification or professional guidance before performing this exercise.',
    preferEasierAlternative: false,
  };
}

      const needsCaution =
        hasSeriousConditionWarning ||
        (exercise.posture !== 'Seated' &&
          (hasMobilityCaution || lowActivity));

      if (needsCaution) {
        let reason =
          'Your profile indicates that this exercise may need professional assessment or modification.';

        if (exercise.posture !== 'Seated' && hasMobilityCaution) {
          reason =
            'Your mobility information suggests that this standing or walking exercise may need modification and professional guidance.';
        } else if (hasSeriousConditionWarning) {
          reason =
            'A health condition or concern is recorded. Ask your healthcare professional whether this movement is appropriate.';
        } else if (lowActivity) {
          reason =
            'Your activity level suggests starting with a gentler option and seeking guidance before progressing.';
        }

        return {
          exercise,
          suitability: 'use-caution',
          suitabilityReason: reason,
          preferEasierAlternative: exercise.posture !== 'Seated',
        };
      }

      return {
        exercise,
        suitability: 'recommended',
        suitabilityReason: profile.wellnessGoals?.trim()
          ? `A gentle movement option to explore alongside your goal: ${profile.wellnessGoals.trim()}.`
          : `A gentle ${exercise.posture.toLowerCase()} movement option based on the information entered in your profile.`,
        preferEasierAlternative: false,
      };
    }
  );

  return {
    items,
    hasMobilityCaution,
    hasSeriousConditionWarning,
    profileNote: profileIncomplete
      ? 'Complete your health profile to personalize exercise suggestions.'
      : `Exercise suggestions are based on the information entered in ${profile.fullName || 'your'} profile. These are not medical clearance.`,
  };
}


export interface FoodSuggestion {
  id: string;
  title: string;
  description: string;
  whySuitable: string;
  containsTags: string[];
}

const FOOD_CATALOG: FoodSuggestion[] = [
  {
    id: 'food-oats',
    title: 'Warm Rolled Oats with Blueberries',
    description: 'Soft, fiber-rich breakfast cooked in water or unsweetened oat milk with fresh berries.',
    whySuitable: 'Easy to chew, gentle on digestion, and naturally low in added sodium and sugar.',
    containsTags: ['oats', 'berries'],
  },
  {
    id: 'food-salmon',
    title: 'Baked Salmon & Steamed Soft Carrots',
    description: 'Flaky oven-baked salmon seasoned with lemon and herbs alongside tender steamed carrots and zucchini.',
    whySuitable: 'Provides heart-friendly protein and omega-3 fats without heavy sauces or excess salt.',
    containsTags: ['fish', 'salmon', 'seafood'],
  },
  {
    id: 'food-chicken-soup',
    title: 'Low-Sodium Chicken & Vegetable Soup',
    description: 'Warm broth with tender shredded chicken, soft potatoes, carrots, and celery.',
    whySuitable: 'Hydrating, easy to digest, and supportive for blood pressure when prepared low-sodium.',
    containsTags: ['poultry', 'chicken'],
  },
  {
    id: 'food-yogurt',
    title: 'Plain Greek Yogurt with Sliced Banana',
    description: 'Creamy plain yogurt paired with ripe mashed or sliced banana for gentle sweetness.',
    whySuitable: 'Offers calcium and protein with no added refined sugars.',
    containsTags: ['dairy', 'milk', 'lactose'],
  },
  {
    id: 'food-lentil-stew',
    title: 'Soft Lentil & Spinach Vegetable Bowl',
    description: 'Well-cooked red lentils simmered with spinach, diced tomatoes, and olive oil over soft rice.',
    whySuitable: 'Plant-based protein and fiber that are naturally dairy-free, nut-free, and egg-free.',
    containsTags: ['legumes', 'lentils'],
  },
  {
    id: 'food-egg-toast',
    title: 'Soft Scrambled Eggs with Steamed Spinach',
    description: 'Lightly cooked soft eggs served with tender wilted spinach and sliced avocado.',
    whySuitable: 'High in protein and gentle to chew without relying on processed meats.',
    containsTags: ['egg', 'eggs'],
  },
  {
    id: 'food-apple-porridge',
    title: 'Cinnamon Stewed Apples & Rice Porridge',
    description: 'Warm white or brown rice simmered with peeled, soft cinnamon apples.',
    whySuitable: 'Naturally gluten-free, nut-free, dairy-free, and soothing for sensitive stomachs.',
    containsTags: ['fruit', 'rice'],
  },
];

export interface FoodAssistanceResult {
  hasAllergiesEntered: boolean;
  recordedAllergies: string;
  recordedDietaryRestrictions: string;
  suggestions: FoodSuggestion[];
  safetyReminders: string[];
}

export function getPersonalizedFoodAssistance(
  profile: UserProfile | null
): FoodAssistanceResult {
  const allergies = profile?.allergies.trim() ?? '';
  const dietary = profile?.dietaryRestrictions.trim() ?? '';
  const conditions = profile?.medicalConditions.toLowerCase() ?? '';
  const combinedRestrictions = `${allergies} ${dietary}`.toLowerCase();

  const hasAllergiesEntered = allergies.length > 0 || dietary.length > 0;

  const suggestions = FOOD_CATALOG.filter((item) => {
    const tags = item.containsTags;
    if (
      (/dairy|milk|lactose/.test(combinedRestrictions) || combinedRestrictions.includes('vegan')) &&
      tags.some((t) => ['dairy', 'milk', 'lactose'].includes(t))
    ) {
      return false;
    }
    if (
      (/fish|salmon|seafood/.test(combinedRestrictions) || combinedRestrictions.includes('vegetarian') || combinedRestrictions.includes('vegan')) &&
      tags.some((t) => ['fish', 'salmon', 'seafood', 'poultry', 'chicken'].includes(t))
    ) {
      return false;
    }
    if (
      (/poultry|chicken|meat/.test(combinedRestrictions) || combinedRestrictions.includes('vegetarian') || combinedRestrictions.includes('vegan')) &&
      tags.some((t) => ['poultry', 'chicken'].includes(t))
    ) {
      return false;
    }
    if (
      (/egg/.test(combinedRestrictions) || combinedRestrictions.includes('vegan')) &&
      tags.some((t) => ['egg', 'eggs'].includes(t))
    ) {
      return false;
    }
    if (
      /gluten|wheat|celiac/.test(combinedRestrictions) &&
      tags.some((t) => ['oats'].includes(t))
    ) {
      return false;
    }
    if (
      /oat/.test(combinedRestrictions) &&
      tags.includes('oats')
    ) {
      return false;
    }
    if (
      /lentil|legume|bean/.test(combinedRestrictions) &&
      tags.some((t) => ['lentils', 'legumes'].includes(t))
    ) {
      return false;
    }
    if (/apple/.test(combinedRestrictions) && item.id === 'food-apple-porridge') {
      return false;
    }
    return true;
  });

  const safetyReminders: string[] = [
    'Always read packaged food labels and check with your preparer—packaged items or restaurants may contain hidden ingredients or cross-contamination.',
  ];

  if (!hasAllergiesEntered) {
    safetyReminders.unshift(
      'You have not entered any food allergies or dietary restrictions yet. Please update your Health Profile if you have allergies so suggestions can filter them out.'
    );
  }
  if (/diabet|blood sugar|glucose/.test(conditions)) {
    safetyReminders.push(
      'Diabetes noted: Watch total carbohydrate portions and pair fruit or grains with protein.'
    );
  }
  if (/hypertension|blood pressure|heart|kidney/.test(conditions)) {
    safetyReminders.push(
      'Heart / blood pressure noted: Choose fresh herbs instead of table salt and ask your doctor about potassium or fluid limits.'
    );
  }

  return {
    hasAllergiesEntered,
    recordedAllergies: allergies,
    recordedDietaryRestrictions: dietary,
    suggestions,
    safetyReminders,
  };
}
