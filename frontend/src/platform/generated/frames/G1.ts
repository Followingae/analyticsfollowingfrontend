import type { Stories } from '@/platform/kit/define'

/** Written by gen.mjs: the story files of one owner, for the Kit's frame. Never edited by hand. */
export const STORIES: Stories = {
  'foundations/kit/art-direction': () => import('@/platform/foundations/kit/art-direction/art-direction.stories'),
  'foundations/kit/colour': () => import('@/platform/foundations/kit/colour/colour.stories'),
  'foundations/kit/density': () => import('@/platform/foundations/kit/density/density.stories'),
  'foundations/kit/focus': () => import('@/platform/foundations/kit/focus/focus.stories'),
  'foundations/kit/icons': () => import('@/platform/foundations/kit/icons/icons.stories'),
  'foundations/kit/images': () => import('@/platform/foundations/kit/images/images.stories'),
  'foundations/kit/lime': () => import('@/platform/foundations/kit/lime/lime.stories'),
  'foundations/kit/motion': () => import('@/platform/foundations/kit/motion/motion.stories'),
  'foundations/kit/patterns': () => import('@/platform/foundations/kit/patterns/patterns.stories'),
  'foundations/kit/registration': () => import('@/platform/foundations/kit/registration/registration.stories'),
  'foundations/kit/shape': () => import('@/platform/foundations/kit/shape/shape.stories'),
  'foundations/kit/space': () => import('@/platform/foundations/kit/space/space.stories'),
  'foundations/kit/states': () => import('@/platform/foundations/kit/states/states.stories'),
  'foundations/kit/tones': () => import('@/platform/foundations/kit/tones/tones.stories'),
  'foundations/kit/type': () => import('@/platform/foundations/kit/type/type.stories'),
  'foundations/kit/voice': () => import('@/platform/foundations/kit/voice/voice.stories'),
}
