export const MUSCLES = ['Chest', 'Back', 'Legs', 'Shoulders', 'Arms', 'Core', 'Cardio'];

export const MUSCLE_ICON = {
  Chest: 'barbell', Back: 'body', Legs: 'walk', Shoulders: 'fitness',
  Arms: 'flash', Core: 'ellipse', Cardio: 'heart',
};

// type: 'strength' = sets/reps/weight, 'timed' = duration only
export const EXERCISES = [
  { name: 'Bench Press', muscle: 'Chest', equipment: 'Barbell', type: 'strength' },
  { name: 'Incline Dumbbell Press', muscle: 'Chest', equipment: 'Dumbbell', type: 'strength' },
  { name: 'Push-up', muscle: 'Chest', equipment: 'Bodyweight', type: 'strength' },
  { name: 'Cable Fly', muscle: 'Chest', equipment: 'Cable', type: 'strength' },
  { name: 'Chest Dip', muscle: 'Chest', equipment: 'Bodyweight', type: 'strength' },

  { name: 'Deadlift', muscle: 'Back', equipment: 'Barbell', type: 'strength' },
  { name: 'Pull-up', muscle: 'Back', equipment: 'Bodyweight', type: 'strength' },
  { name: 'Barbell Row', muscle: 'Back', equipment: 'Barbell', type: 'strength' },
  { name: 'Lat Pulldown', muscle: 'Back', equipment: 'Cable', type: 'strength' },
  { name: 'Seated Cable Row', muscle: 'Back', equipment: 'Cable', type: 'strength' },

  { name: 'Squat', muscle: 'Legs', equipment: 'Barbell', type: 'strength' },
  { name: 'Leg Press', muscle: 'Legs', equipment: 'Machine', type: 'strength' },
  { name: 'Romanian Deadlift', muscle: 'Legs', equipment: 'Barbell', type: 'strength' },
  { name: 'Walking Lunge', muscle: 'Legs', equipment: 'Dumbbell', type: 'strength' },
  { name: 'Calf Raise', muscle: 'Legs', equipment: 'Machine', type: 'strength' },

  { name: 'Overhead Press', muscle: 'Shoulders', equipment: 'Barbell', type: 'strength' },
  { name: 'Lateral Raise', muscle: 'Shoulders', equipment: 'Dumbbell', type: 'strength' },
  { name: 'Face Pull', muscle: 'Shoulders', equipment: 'Cable', type: 'strength' },
  { name: 'Arnold Press', muscle: 'Shoulders', equipment: 'Dumbbell', type: 'strength' },

  { name: 'Barbell Curl', muscle: 'Arms', equipment: 'Barbell', type: 'strength' },
  { name: 'Hammer Curl', muscle: 'Arms', equipment: 'Dumbbell', type: 'strength' },
  { name: 'Triceps Pushdown', muscle: 'Arms', equipment: 'Cable', type: 'strength' },
  { name: 'Skull Crusher', muscle: 'Arms', equipment: 'Barbell', type: 'strength' },

  { name: 'Plank', muscle: 'Core', equipment: 'Bodyweight', type: 'timed' },
  { name: 'Crunch', muscle: 'Core', equipment: 'Bodyweight', type: 'strength' },
  { name: 'Hanging Leg Raise', muscle: 'Core', equipment: 'Bodyweight', type: 'strength' },
  { name: 'Russian Twist', muscle: 'Core', equipment: 'Bodyweight', type: 'strength' },

  { name: 'Running', muscle: 'Cardio', equipment: 'Outdoor / Treadmill', type: 'timed' },
  { name: 'Cycling', muscle: 'Cardio', equipment: 'Bike', type: 'timed' },
  { name: 'Jump Rope', muscle: 'Cardio', equipment: 'Rope', type: 'timed' },
  { name: 'Rowing Machine', muscle: 'Cardio', equipment: 'Machine', type: 'timed' },
  { name: 'Swimming', muscle: 'Cardio', equipment: 'Pool', type: 'timed' },
  { name: 'Walking', muscle: 'Cardio', equipment: 'Outdoor', type: 'timed' },
];
