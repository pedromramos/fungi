'use client'

import dynamic from 'next/dynamic'
import type { MushroomData, FilamentData } from './MyceliumGlobe'

const MyceliumGlobe = dynamic(() => import('./MyceliumGlobe'), { ssr: false })

export default function GlobeWrapper({
  mushrooms,
  filaments,
}: {
  mushrooms?: MushroomData[]
  filaments?: FilamentData[]
}) {
  return <MyceliumGlobe mushrooms={mushrooms} filaments={filaments} />
}
