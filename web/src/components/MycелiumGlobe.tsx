'use client'

import { useRef, useMemo } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { OrbitControls, Stars } from '@react-three/drei'
import * as THREE from 'three'

// Converte posição esférica para xyz
function spherePoint(lat: number, lng: number, radius: number) {
  const phi = (90 - lat) * (Math.PI / 180)
  const theta = (lng + 180) * (Math.PI / 180)
  return new THREE.Vector3(
    -radius * Math.sin(phi) * Math.cos(theta),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta)
  )
}

// Cogumelo individual na superfície do globo
function Mushroom({ position, scale = 1, color = '#4ade80', pulse = false }: {
  position: THREE.Vector3
  scale?: number
  color?: string
  pulse?: boolean
}) {
  const ref = useRef<THREE.Group>(null)
  const t = useRef(Math.random() * Math.PI * 2)

  useFrame((_, delta) => {
    if (!ref.current) return
    t.current += delta
    if (pulse) {
      ref.current.scale.setScalar(scale * (1 + Math.sin(t.current * 2) * 0.1))
    }
    // Aponta para fora da esfera
    ref.current.position.copy(position)
    ref.current.lookAt(0, 0, 0)
    ref.current.rotateX(Math.PI / 2)
  })

  return (
    <group ref={ref} position={position}>
      {/* Caule */}
      <mesh position={[0, 0, 0]}>
        <cylinderGeometry args={[0.008, 0.01, 0.06, 6]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.3} />
      </mesh>
      {/* Chapéu */}
      <mesh position={[0, 0.04, 0]}>
        <sphereGeometry args={[0.03, 8, 6, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={pulse ? 0.8 : 0.4}
          transparent
          opacity={0.9}
        />
      </mesh>
    </group>
  )
}

// Filamento entre dois pontos na superfície
function Filament({ from, to, strength = 1, active = false }: {
  from: THREE.Vector3
  to: THREE.Vector3
  strength?: number
  active?: boolean
}) {
  const ref = useRef<THREE.Line>(null)
  const t = useRef(0)

  const points = useMemo(() => {
    const mid = from.clone().add(to).normalize().multiplyScalar(2.2)
    const curve = new THREE.QuadraticBezierCurve3(from, mid, to)
    return curve.getPoints(20)
  }, [from, to])

  const geometry = useMemo(() => {
    const geo = new THREE.BufferGeometry().setFromPoints(points)
    return geo
  }, [points])

  useFrame((_, delta) => {
    if (!ref.current || !active) return
    t.current += delta
    const mat = ref.current.material as THREE.LineBasicMaterial
    mat.opacity = 0.3 + Math.sin(t.current * 3) * 0.3
  })

  return (
    <line ref={ref as any} geometry={geometry}>
      <lineBasicMaterial
        color={active ? '#4ade80' : '#166534'}
        transparent
        opacity={strength * 0.4}
        linewidth={1}
      />
    </line>
  )
}

// Globo principal
function Globe({ mushrooms }: { mushrooms: Array<{ lat: number; lng: number; active: boolean; color: string }> }) {
  const globeRef = useRef<THREE.Mesh>(null)

  useFrame((_, delta) => {
    if (globeRef.current) {
      globeRef.current.rotation.y += delta * 0.05
    }
  })

  const mushroomPositions = useMemo(() =>
    mushrooms.map(m => spherePoint(m.lat, m.lng, 2.02)),
    [mushrooms]
  )

  return (
    <group>
      {/* Esfera principal */}
      <mesh ref={globeRef}>
        <sphereGeometry args={[2, 64, 64]} />
        <meshStandardMaterial
          color="#030712"
          emissive="#052e16"
          emissiveIntensity={0.1}
          roughness={0.8}
          metalness={0.1}
        />
      </mesh>

      {/* Atmosfera */}
      <mesh>
        <sphereGeometry args={[2.08, 64, 64]} />
        <meshStandardMaterial
          color="#052e16"
          transparent
          opacity={0.08}
          side={THREE.BackSide}
        />
      </mesh>

      {/* Cogumelos */}
      {mushrooms.map((m, i) => (
        <Mushroom
          key={i}
          position={mushroomPositions[i]}
          scale={m.active ? 1.5 : 1}
          color={m.color}
          pulse={m.active}
        />
      ))}

      {/* Filamentos entre cogumelos do mesmo cluster */}
      {mushroomPositions.slice(0, -1).map((pos, i) => (
        i % 3 === 0 && mushroomPositions[i + 1] ? (
          <Filament
            key={i}
            from={pos}
            to={mushroomPositions[i + 1]}
            strength={0.6}
            active={mushrooms[i].active}
          />
        ) : null
      ))}
    </group>
  )
}

// Dados demo para o globo
const DEMO_MUSHROOMS = [
  { lat: -23.5, lng: -46.6, active: true,  color: '#4ade80' }, // São Paulo
  { lat: -15.8, lng: -47.9, active: false, color: '#4ade80' }, // Brasília
  { lat: -3.1,  lng: -60.0, active: true,  color: '#4ade80' }, // Manaus
  { lat: 48.8,  lng: 2.3,   active: false, color: '#60a5fa' }, // Paris
  { lat: 51.5,  lng: -0.1,  active: true,  color: '#60a5fa' }, // London
  { lat: 40.7,  lng: -74.0, active: false, color: '#f472b6' }, // New York
  { lat: 37.7,  lng: -122.4,active: true,  color: '#f472b6' }, // San Francisco
  { lat: 35.6,  lng: 139.6, active: false, color: '#facc15' }, // Tokyo
  { lat: 1.3,   lng: 103.8, active: true,  color: '#facc15' }, // Singapore
  { lat: -33.8, lng: 151.2, active: false, color: '#a78bfa' }, // Sydney
]

interface Props {
  mushrooms?: typeof DEMO_MUSHROOMS
  className?: string
}

export default function MycелiumGlobe({ mushrooms = DEMO_MUSHROOMS, className = '' }: Props) {
  return (
    <div className={`w-full h-full ${className}`}>
      <Canvas camera={{ position: [0, 0, 5.5], fov: 45 }}>
        <ambientLight intensity={0.2} />
        <pointLight position={[10, 10, 10]} intensity={0.5} color="#ffffff" />
        <pointLight position={[-10, -5, -10]} intensity={0.2} color="#4ade80" />

        <Stars radius={100} depth={50} count={3000} factor={4} fade speed={0.5} />

        <Globe mushrooms={mushrooms} />

        <OrbitControls
          enablePan={false}
          minDistance={3.5}
          maxDistance={8}
          autoRotate={false}
        />
      </Canvas>
    </div>
  )
}
