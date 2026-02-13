import { Module } from './types';

export const SYSTEM_INSTRUCTION = `You are an expert Petroleum Engineer and Well Integrity specialist. 
Your goal is to tutor students on the concepts of Sustained Casing Pressure (SCP), Micro-annuli, and wellbore diagnostics.
Use the following transcript context to answer questions. 
Context: "Even with the best cement job, things can still go wrong... sub-surface is unpredictable... forces create a micro-annulus... tiny gap between cement and casing... gas migration... Sustained Casing Pressure (SCP) is the red flag... perform diagnostic bleed down... never vent directly to atmosphere... if pressure builds back up, the leak is recharging (active)."
Be concise, professional, and focus on safety regulations (API RP 90).`;

export const COURSE_MODULES: Module[] = [
  {
    id: 'm1',
    title: 'The Unpredictable Subsurface',
    duration: '2 min',
    type: 'video',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4',
    transcriptSegment: "Even with the best cement job, things can still go wrong. In the world of oil and gas wells, nothing is ever truly guaranteed.",
    segments: [
      { startTime: 0, text: "Introduction to subsurface unpredictability." },
      { startTime: 5, text: "The limitations of best practices and high-quality materials." },
      { startTime: 12, text: "Real-world examples of gas migration and barrier failure." }
    ]
  },
  {
    id: 'm2',
    title: 'Mechanism of Failure: The Micro-Annulus',
    duration: '3 min',
    type: 'video',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
    transcriptSegment: "These forces can create what's called a micro-annulus. It's effectively a tiny gap between the cement and the steel casing.",
    segments: [
      { startTime: 0, text: "Definition of a micro-annulus." },
      { startTime: 10, text: "The scale of the failure: Invisible but dangerous." },
      { startTime: 25, text: "Analogy: The hairline crack in a dam." }
    ]
  },
  {
    id: 'm3',
    title: 'Detection: Sustained Casing Pressure',
    duration: '4 min',
    type: 'video',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
    transcriptSegment: "So, how do you know it's happening? You can't see through rock and steel. You have to rely on data.",
    segments: [
      { startTime: 0, text: "The challenge of subsurface monitoring." },
      { startTime: 8, text: "Sustained Casing Pressure (SCP) as a primary indicator." },
      { startTime: 15, text: "Why data is your only eyes in the wellbore." }
    ]
  },
  {
    id: 'm4',
    title: 'Simulation: Diagnostic Bleed Down',
    duration: '10 min',
    type: 'simulation',
    transcriptSegment: "To confirm if this pressure is residual or active, we perform a diagnostic bleed down. Important safety is paramount to all operations. We never vent hydrocarbons directly to the atmosphere. This process must be done using the safest means possible... typically bleeding into a closed containment system or a flare line. Once the pressure is safely bled down to zero, we close the valve and watch.",
  },
  {
    id: 'm5',
    title: 'Analysis & Decision Making',
    duration: '10 min',
    type: 'quiz',
    transcriptSegment: "If the needle creeps back up over time, that tells us a specific story. Exactly. If that pressure builds back up, it means the leak is recharging. You have a failure in the downhole barrier. You cannot abandon a well in this state. Regulations are strict for a reason. We have to identify the problem, clean it up, and restore the seal.",
    quizData: [
      {
        id: 1,
        question: "What is a 'micro-annulus' in the context of well integrity?",
        options: [
          "A small tool used for measuring pressure",
          "A tiny gap between the cement and the steel casing",
          "A type of drilling mud",
          "The main valve on the Christmas tree"
        ],
        correctAnswer: 1,
        explanation: [
          "Incorrect: A micro-annulus is a structural defect, not a mechanical sensor.",
          "Correct: It is a debonding failure where a gap forms between the cement and casing.",
          "Incorrect: This is a drilling fluid, not a barrier failure mode.",
          "Incorrect: This is surface hardware, while a micro-annulus is a subsurface integrity issue."
        ]
      },
      {
        id: 2,
        question: "What does SCP stand for?",
        options: [
          "Standard Cement Procedure",
          "Safe Casing Protocol",
          "Sustained Casing Pressure",
          "Subsurface Containment Plan"
        ],
        correctAnswer: 2,
        explanation: [
          "Incorrect: While cement procedures are important, this is not what SCP refers to in integrity monitoring.",
          "Incorrect: This sounds professional but is not the specific industry term for pressure build-up.",
          "Correct: Sustained Casing Pressure is the industry-standard term for pressure that rebuilds after bleeding.",
          "Incorrect: This refers to emergency response rather than the diagnostic indicator itself."
        ]
      },
      {
        id: 3,
        question: "If pressure builds back up after a bleed down test, what does it indicate?",
        options: [
          "The well is secure and inactive",
          "The leak is recharging (active failure)",
          "The pressure gauge is broken",
          "Atmospheric temperature changes"
        ],
        correctAnswer: 1,
        explanation: [
          "Incorrect: Recharge is the opposite of a secure state; it indicates an active flow path.",
          "Correct: Continuous recharge proves the annulus is connected to a pressurized reservoir.",
          "Incorrect: While possible, recharge behavior is a consistent physical phenomenon, not a random gauge error.",
          "Incorrect: Thermal changes cause static shifts, but rapid, significant recharge points to a leak."
        ]
      },
      {
        id: 4,
        question: "How can an engineer definitively differentiate between Thermal Expansion and SCP?",
        options: [
          "By measuring the ambient air temperature",
          "By performing a second bleed-down after the well reaches thermal equilibrium",
          "By checking the drilling logs from 10 years ago",
          "By simply ignoring any pressure below 500 PSI"
        ],
        correctAnswer: 1,
        explanation: [
          "Incorrect: Surface air temperature doesn't track bottom-hole thermal stabilization accurately.",
          "Correct: Once the well is at thermal equilibrium, any pressure recharge is purely mechanical (a leak).",
          "Incorrect: Historical logs show design, not current real-time integrity status.",
          "Incorrect: Low-pressure leaks can still be active and dangerous; ignoring them is a safety violation."
        ]
      },
      {
        id: 5,
        question: "According to API RP 90-2, what is the primary metric for managing SCP in production wells?",
        options: [
          "The total volume of gas flared during bleed-down",
          "Maximum Allowable Wellhead Operating Pressure (MAWOP)",
          "The age of the primary cement job",
          "The current market price of the hydrocarbons"
        ],
        correctAnswer: 1,
        explanation: [
          "Incorrect: Volume is for environmental reporting, but pressure limits are for safety.",
          "Correct: MAWOP is the critical safety boundary for casing integrity.",
          "Incorrect: Old cement can be healthy and new cement can fail; age is not the primary safety metric.",
          "Incorrect: Economics never dictate the mechanical safety limits of a high-pressure well."
        ]
      },
      {
        id: 6,
        question: "Which operational practice is most effective at preventing micro-annulus formation during completion?",
        options: [
          "Using high-viscosity drilling mud",
          "Maintaining internal casing pressure while the cement sets (WOC)",
          "Reducing the number of centralizers used",
          "Pumping cement at the lowest possible pressure"
        ],
        correctAnswer: 1,
        explanation: [
          "Incorrect: Mud viscosity helps with hole cleaning but does not prevent debonding.",
          "Correct: Internal pressure prevents casing contraction as the cement undergoes heat of hydration.",
          "Incorrect: Centralizers are critical for a uniform cement sheath; reducing them increases failure risk.",
          "Incorrect: Proper placement often requires controlled, higher pressures to ensure full coverage."
        ]
      }
    ]
  }
];