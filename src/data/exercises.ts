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
}

export const STOP_WARNING_TEXT =
  'Stop immediately if you feel any pain, dizziness, lightheadedness, chest discomfort, or shortness of breath.';

export const DOCTOR_CONSULT_WARNING =
  'General wellness guidance only. If you have heart disease, recent surgery, uncontrolled blood pressure, severe arthritis, or high fall risk, consult your doctor before starting any new movement.';

export const GENTLE_EXERCISES: GentleExercise[] = [
  {
    id: 'ex-ankle-circles',
    title: 'Seated Ankle Circles',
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
    avoidIfKeywords: [],
  },
  {
    id: 'ex-shoulder-rolls',
    title: 'Gentle Shoulder & Neck Rolls',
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
  },
  {
    id: 'ex-seated-marching',
    title: 'Seated Gentle Marching',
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
  },
  {
    id: 'ex-deep-breathing',
    title: 'Calm Belly Breathing & Arm Reach',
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
  },
  {
    id: 'ex-heel-raises',
    title: 'Supported Heel Raises',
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
  },
  {
    id: 'ex-gentle-walking',
    title: 'Supported Indoor Hallway Walk',
    imageUrl: gentleWalking,
    imageAlt: 'Illustration of an older adult walking slowly at a comfortable pace in a bright indoor hallway near supportive seating.',
    durationLabel: '3 to 5 minutes',
    durationSeconds: 180,
    repetitions: 'Slow comfortable pace with rest breaks',
    posture: 'Gentle Walking',
    benefit: 'Promotes daily mobility, heart comfort, and gentle joint lubrication.',
    steps: [
      'Wear supportive, non-slip shoes and keep your cane or walker ready if you normally use one.',
      'Walk slowly along a clear, well-lit hallway or room free of loose rugs or cords.',
      'Keep your steps short and steady, pausing by a chair whenever you want to rest.',
      'Sip water afterward and sit comfortably to catch your breath.',
    ],
    easierAlternative: 'Stay seated and practice 2 minutes of Seated Gentle Marching instead.',
    safetyTip: 'Use your prescribed walking aid and walk only in well-lit, clutter-free spaces.',
    avoidIfKeywords: ['wheelchair', 'cannot walk', 'bedridden', 'non-ambulatory', 'severe knee', 'severe pain', 'cast', 'surgery'],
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
