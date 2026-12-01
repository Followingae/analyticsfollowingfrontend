'use client'
import { useState } from 'react'
import { defineStories } from '@/platform/kit/define'
import { Slider, SliderRange, SliderThumb, SliderTrack } from './slider'

function Floor() {
  const [at, setAt] = useState<readonly number[]>([40])
  return (
    <div className="flex w-[18rem] max-w-full flex-col gap-s3">
      <Slider value={[...at]} onValueChange={setAt} max={100} step={1}><SliderTrack><SliderRange /></SliderTrack><SliderThumb aria-label="Lowest share" /></Slider>
      <p className="text-small text-ink-2" role="status">{`At least ${at[0] ?? 0} of 100`}</p>
    </div>
  )
}

export default defineStories({
  id: 'primitives/slider', layer: 'primitives', covers: [],
  do: ['Give every thumb a name of its own.', 'Listen to onValueCommit for what is costly: it answers on release.', 'Two values make a range.'],
  dont: ['Never as the only way to set an exact value: put a field beside it.', 'Never a step so small that the arrow keys seem to do nothing.'],
  stories: {
    default: {
      play: [{ press: 'ArrowRight', expect: 'text=At least 41 of 100' }, { press: 'Shift+ArrowRight', expect: 'text=At least 51 of 100' }, { press: 'Home', expect: 'text=At least 0 of 100' }],
      render: () => <Floor />,
    },
    range: {
      render: () => (
        <div className="flex w-[18rem] max-w-full flex-col gap-s2">
          <Slider defaultValue={[25, 70]} max={100} step={5} minStepsBetweenThumbs={1}><SliderTrack><SliderRange /></SliderTrack><SliderThumb aria-label="From" /><SliderThumb aria-label="To" /></Slider>
          <div className="flex justify-between text-caption text-ink-3"><span>0</span><span>50</span><span>100</span></div>
        </div>
      ),
    },
    upright: { render: () => <div className="flex h-[10rem]"><Slider orientation="vertical" defaultValue={[60]} max={100}><SliderTrack><SliderRange /></SliderTrack><SliderThumb aria-label="Level" /></Slider></div> },
    disabled: {
      render: () => (
        <div className="flex w-[18rem] max-w-full flex-col gap-s5">
          <Slider defaultValue={[40]} max={100} disabled><SliderTrack><SliderRange /></SliderTrack><SliderThumb aria-label="Lowest share, closed" /></Slider>
          <Slider defaultValue={[25, 70]} max={100} disabled><SliderTrack><SliderRange /></SliderTrack><SliderThumb aria-label="From, closed" /><SliderThumb aria-label="To, closed" /></Slider>
        </div>
      ),
    },
  },
})
