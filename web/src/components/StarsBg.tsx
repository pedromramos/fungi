'use client'

import { Canvas } from '@react-three/fiber'
import { Stars } from '@react-three/drei'

export default function StarsBg() {
  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 0,
        pointerEvents: 'none',
      }}
    >
      <Canvas camera={{ position: [0, 0, 1] }} gl={{ alpha: false }} style={{ background: '#000' }}>
        <Stars radius={100} depth={60} count={5000} factor={4} fade speed={0.3} />
      </Canvas>
    </div>
  )
}
