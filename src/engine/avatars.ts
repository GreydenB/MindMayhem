// These keys are saved in player profiles and name the files in public/avatars.
export const avatars = {
  fox: 'Red fox',
  owl: 'Owl',
  wolf: 'Wolf',
  deer: 'Deer',
  'brown-bear': 'Brown bear',
  raccoon: 'Raccoon',
  'arctic-hare': 'Arctic hare',
  'red-panda': 'Red panda',
  bat: 'Bat',
  cat: 'Cat',
  lion: 'Lion',
  elephant: 'Elephant',
  jaguar: 'Jaguar',
  giraffe: 'Giraffe',
  zebra: 'Zebra',
  sloth: 'Sloth',
  panda: 'Panda',
  koala: 'Koala',
  toucan: 'Toucan',
  butterfly: 'Butterfly',
  frog: 'Frog',
  flamingo: 'Flamingo',
  alligator: 'Alligator',
  heron: 'Heron',
  otter: 'Otter',
  turtle: 'Turtle',
  octopus: 'Octopus',
  penguin: 'Penguin',
  'polar-bear': 'Polar bear',
  'arctic-fox': 'Arctic fox',
  magician: 'Magician',
  jester: 'Jester',
  camera: 'Camera',
  ghost: 'Lantern ghost',
  potion: 'Potion',
  knight: 'Chess knight',
  rocket: 'Rocket',
  robot: 'Robot',
  teacup: 'Teacup',
  compass: 'Compass',
};

export type AvatarId = keyof typeof avatars;

export function isAvatar(value: unknown): value is AvatarId {
  return typeof value === 'string' && Object.hasOwn(avatars, value);
}

export function avatarId(value: unknown): AvatarId {
  return isAvatar(value) ? value : 'fox';
}
