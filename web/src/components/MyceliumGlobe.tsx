'use client'

import { useRef, useMemo } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { OrbitControls, Stars } from '@react-three/drei'
import * as THREE from 'three'

export interface MushroomData {
  id: string
  lat: number
  lng: number
  active: boolean
  color: string
  clusterId?: string
  username?: string
}

export interface FilamentData {
  fromId: string
  toId: string
  active: boolean
}

export const BIOME_COLORS: Record<string, string> = {
  tropical:  '#4ade80',
  temperate: '#60a5fa',
  arid:      '#fb923c',
  boreal:    '#a5f3fc',
  oceanic:   '#818cf8',
  alpine:    '#f472b6',
}

// ── Textura procedural da Terra (noturna) ────────────────────────────────────

function useEarthTexture() {
  return useMemo(() => {
    const W = 2048, H = 1024
    const canvas = document.createElement('canvas')
    canvas.width = W; canvas.height = H
    const ctx = canvas.getContext('2d')!

    // lat/lng → pixel
    const px = (lat: number, lng: number): [number, number] => [
      (lng + 180) / 360 * W,
      (90 - lat) / 180 * H,
    ]

    const poly = (pts: [number, number][], fill: string) => {
      ctx.fillStyle = fill
      ctx.beginPath()
      ctx.moveTo(...px(...pts[0]))
      pts.slice(1).forEach(p => ctx.lineTo(...px(...p)))
      ctx.closePath()
      ctx.fill()
    }

    // Oceano noturno (visível)
    ctx.fillStyle = '#0d2240'
    ctx.fillRect(0, 0, W, H)

    // Continentes
    const LAND = '#1e4020'
    const LAND2 = '#1a3a1c'

    // América do Norte
    poly([[72,-141],[83,-70],[65,-65],[50,-55],[44,-66],[25,-80],[15,-90],
          [20,-105],[30,-115],[48,-124],[60,-141]], LAND)
    // América Central + Caribe (pequeno)
    poly([[20,-90],[22,-80],[12,-83],[8,-77],[9,-90],[15,-92]], LAND)
    // América do Sul
    poly([[12,-72],[10,-62],[6,-52],[0,-50],[-5,-35],[-15,-38],[-22,-42],
          [-35,-57],[-55,-68],[-45,-74],[-25,-70],[0,-78],[10,-77]], LAND)
    // Europa
    poly([[71,25],[70,-5],[58,-8],[45,-9],[36,-5],[36,30],[42,42],[55,22],[71,25]], LAND2)
    // Escandinávia
    poly([[57,4],[71,28],[71,18],[65,14],[57,7]], LAND2)
    // África
    poly([[37,-5],[37,37],[30,32],[15,42],[10,44],[-5,40],[-18,36],
          [-35,18],[-34,26],[-20,36],[0,42],[10,44],[37,37]], LAND)
    // Ásia (massa principal)
    poly([[71,28],[55,22],[42,42],[37,37],[22,60],[8,78],[12,100],[22,115],
          [38,120],[52,140],[68,140],[77,110],[77,28]], LAND2)
    // Japão (simplificado)
    poly([[31,130],[43,141],[45,142],[40,141],[31,130]], LAND2)
    // Austrália
    poly([[-14,130],[-14,141],[-26,152],[-38,146],[-38,130],[-26,113],[-20,114]], LAND)
    // Groenlândia
    poly([[60,-44],[76,-18],[83,-30],[83,-55],[70,-52],[60,-44]], '#182a3a')
    // Antártica
    const ay = (90 - (-70)) / 180 * H
    ctx.fillStyle = '#1a2e42'
    ctx.fillRect(0, ay, W, H - ay)

    // Grid sutil
    ctx.strokeStyle = 'rgba(30,60,100,0.12)'
    ctx.lineWidth = 0.8
    for (let lat = -60; lat <= 60; lat += 30) {
      const y = (90 - lat) / 180 * H
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke()
    }
    for (let lng = -150; lng <= 150; lng += 30) {
      const x = (lng + 180) / 360 * W
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke()
    }

    // Luzes de cidades
    const CITIES: [number, number][] = [
      [40.7,-74],[51.5,-0.1],[48.8,2.3],[52.5,13.4],[41.9,12.5],[59.9,30.3],
      [35.6,139.6],[37.5,127],[31.2,121.5],[22.3,114],[1.3,103.8],[19.4,-99.1],
      [-23.5,-46.6],[-34,-58],[30,31.2],[28.6,77.2],[19,72.8],[55.7,37.6],
      [-33.8,151.2],[43.7,-79.4],[34,-118.2],[47.6,-122.3],[45.5,-73.5],
      [25.2,55.3],[24.8,46.7],[36.7,3.1],[33.6,-7.6],
    ]
    CITIES.forEach(([lat, lng]) => {
      const [x, y] = px(lat, lng)
      const g = ctx.createRadialGradient(x, y, 0, x, y, 10)
      g.addColorStop(0, 'rgba(255,220,100,0.7)')
      g.addColorStop(0.4, 'rgba(255,190,60,0.2)')
      g.addColorStop(1, 'rgba(255,160,30,0)')
      ctx.fillStyle = g
      ctx.beginPath(); ctx.arc(x, y, 10, 0, Math.PI * 2); ctx.fill()
    })

    const tex = new THREE.CanvasTexture(canvas)
    tex.colorSpace = THREE.SRGBColorSpace
    return tex
  }, [])
}

// ─────────────────────────────────────────────────────────────────────────────

function spherePoint(lat: number, lng: number, radius: number) {
  const phi = (90 - lat) * (Math.PI / 180)
  const theta = (lng + 180) * (Math.PI / 180)
  return new THREE.Vector3(
    -radius * Math.sin(phi) * Math.cos(theta),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta)
  )
}

function Mushroom({ position, scale = 1, color = '#4ade80', pulse = false }: {
  position: THREE.Vector3
  scale?: number
  color?: string
  pulse?: boolean
}) {
  const groupRef = useRef<THREE.Group>(null)
  const capMatRef = useRef<THREE.MeshStandardMaterial>(null)
  const haloMatRef = useRef<THREE.MeshStandardMaterial>(null)
  const t = useRef(Math.random() * Math.PI * 2)

  // Orientar o grupo perpendicular à superfície (normal apontando para fora)
  const quaternion = useMemo(() => {
    const up = new THREE.Vector3(0, 1, 0)
    const normal = position.clone().normalize()
    return new THREE.Quaternion().setFromUnitVectors(up, normal)
  }, [position])

  useFrame((_, delta) => {
    t.current += delta

    if (capMatRef.current) {
      if (pulse) {
        // Pulsação ativa: emissiveIntensity de 1.2 a 2.5
        capMatRef.current.emissiveIntensity = 1.2 + Math.sin(t.current * 2) * 0.65
      } else {
        // Pulsação suave em repouso: 0.8 a 1.0
        capMatRef.current.emissiveIntensity = 0.8 + Math.sin(t.current * 1.5) * 0.2
      }
    }

    if (haloMatRef.current) {
      haloMatRef.current.opacity = pulse
        ? 0.07 + Math.sin(t.current * 2) * 0.03
        : 0.05
    }

    if (groupRef.current) {
      if (pulse) {
        const s = scale * (1.0 + Math.sin(t.current * 2) * 0.1)
        groupRef.current.scale.setScalar(s)
      } else {
        groupRef.current.scale.setScalar(scale)
      }
    }
  })

  return (
    <group ref={groupRef} position={position} quaternion={quaternion}>
      {/* Stem (caule) */}
      <mesh position={[0, 0.015, 0]}>
        <cylinderGeometry args={[0.012, 0.018, 0.06, 8]} />
        <meshStandardMaterial
          color="#f5f0e8"
          emissive="#d4c9a8"
          emissiveIntensity={0.3}
          roughness={0.7}
        />
      </mesh>

      {/* Cap (chapéu) — meio hemisfério */}
      <mesh position={[0, 0.03, 0]}>
        <sphereGeometry args={[0.045, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial
          ref={capMatRef}
          color={color}
          emissive={color}
          emissiveIntensity={pulse ? 1.8 : 0.9}
          transparent
          opacity={0.95}
          roughness={0.4}
          metalness={0.1}
        />
      </mesh>

      {/* Halo ao redor do cap */}
      <mesh position={[0, 0.03, 0]}>
        <sphereGeometry args={[0.07, 8, 8]} />
        <meshStandardMaterial
          ref={haloMatRef}
          color={color}
          emissive={color}
          emissiveIntensity={0.3}
          transparent
          opacity={0.08}
          depthWrite={false}
        />
      </mesh>
    </group>
  )
}

function Filament({ from, to, strength = 1, active = false }: {
  from: THREE.Vector3
  to: THREE.Vector3
  strength?: number
  active?: boolean
}) {
  const meshRef = useRef<THREE.Mesh>(null)
  const matRef = useRef<THREE.MeshStandardMaterial>(null)
  const t = useRef(Math.random() * Math.PI * 2)

  const geometry = useMemo(() => {
    const mid = from.clone().add(to).normalize().multiplyScalar(2.3)
    const curve = new THREE.QuadraticBezierCurve3(from, mid, to)
    return new THREE.TubeGeometry(curve, 20, active ? 0.004 : 0.002, 4, false)
  }, [from, to, active])

  useFrame((_, delta) => {
    if (!matRef.current || !active) return
    t.current += delta
    matRef.current.opacity = 0.4 + Math.sin(t.current * 2.5) * 0.2
  })

  return (
    <mesh ref={meshRef} geometry={geometry}>
      <meshStandardMaterial
        ref={matRef}
        color={active ? '#4ade80' : '#14532d'}
        emissive={active ? '#4ade80' : '#14532d'}
        emissiveIntensity={active ? 0.8 : 0.2}
        transparent
        opacity={active ? 0.6 : strength * 0.3}
        roughness={0.6}
        depthWrite={false}
      />
    </mesh>
  )
}

function AtmospherePulse() {
  const lightRef = useRef<THREE.PointLight>(null)
  const t = useRef(0)

  useFrame((_, delta) => {
    t.current += delta
    if (lightRef.current) {
      lightRef.current.intensity = 0.4 + Math.sin(t.current * 0.8) * 0.15
    }
  })

  return (
    <pointLight
      ref={lightRef}
      position={[0, 2.5, 0]}
      color="#052e16"
      intensity={0.4}
      distance={6}
    />
  )
}

function Globe({
  mushrooms,
  filaments = [],
}: {
  mushrooms: MushroomData[]
  filaments: FilamentData[]
}) {
  const groupRef = useRef<THREE.Group>(null)
  const earthTexture = useEarthTexture()

  useFrame((_, delta) => {
    if (groupRef.current) groupRef.current.rotation.y += delta * 0.04
  })

  const positionById = useMemo(() => {
    const map = new Map<string, THREE.Vector3>()
    mushrooms.forEach(m => {
      map.set(m.id, spherePoint(m.lat, m.lng, 2.02))
    })
    return map
  }, [mushrooms])

  const positions = useMemo(() =>
    mushrooms.map(m => positionById.get(m.id)!), [mushrooms, positionById])

  return (
    <group ref={groupRef}>
      {/* Globo com textura da Terra noturna */}
      <mesh>
        <sphereGeometry args={[2, 64, 64]} />
        <meshStandardMaterial
          map={earthTexture}
          emissiveMap={earthTexture}
          emissive="#ffffff"
          emissiveIntensity={0.9}
          roughness={0.9}
          metalness={0}
        />
      </mesh>

      {/* Atmosfera — brilho azulado nas bordas */}
      <mesh>
        <sphereGeometry args={[2.08, 64, 64]} />
        <meshStandardMaterial
          color="#0a2a4a"
          emissive="#0a2a4a"
          emissiveIntensity={0.4}
          transparent
          opacity={0.18}
          side={THREE.BackSide}
          depthWrite={false}
        />
      </mesh>

      {/* Segunda camada — halo externo */}
      <mesh>
        <sphereGeometry args={[2.18, 48, 48]} />
        <meshStandardMaterial
          color="#061524"
          transparent
          opacity={0.06}
          side={THREE.BackSide}
          depthWrite={false}
        />
      </mesh>

      <AtmospherePulse />

      {mushrooms.map((m, i) => (
        <Mushroom key={m.id} position={positions[i]} scale={m.active ? 1.4 : 1} color={m.color} pulse={m.active} />
      ))}

      {filaments.map((f, i) => {
        const from = positionById.get(f.fromId)
        const to = positionById.get(f.toId)
        if (!from || !to) return null
        return (
          <Filament key={i} from={from} to={to} strength={0.7} active={f.active} />
        )
      })}
    </group>
  )
}

const DEMO_MUSHROOMS: MushroomData[] = [
  { id: 'demo-0', lat: -23.5, lng: -46.6, active: true,  color: '#4ade80' },
  { id: 'demo-1', lat: -15.8, lng: -47.9, active: false, color: '#4ade80' },
  { id: 'demo-2', lat: -3.1,  lng: -60.0, active: true,  color: '#4ade80' },
  { id: 'demo-3', lat: 48.8,  lng: 2.3,   active: false, color: '#60a5fa' },
  { id: 'demo-4', lat: 51.5,  lng: -0.1,  active: true,  color: '#60a5fa' },
  { id: 'demo-5', lat: 40.7,  lng: -74.0, active: false, color: '#f472b6' },
  { id: 'demo-6', lat: 37.7,  lng: -122.4,active: true,  color: '#f472b6' },
  { id: 'demo-7', lat: 35.6,  lng: 139.6, active: false, color: '#facc15' },
  { id: 'demo-8', lat: 1.3,   lng: 103.8, active: true,  color: '#facc15' },
  { id: 'demo-9', lat: -33.8, lng: 151.2, active: false, color: '#a78bfa' },
]

const DEMO_FILAMENTS: FilamentData[] = [
  { fromId: 'demo-0', toId: 'demo-1', active: true },
  { fromId: 'demo-1', toId: 'demo-2', active: false },
  { fromId: 'demo-3', toId: 'demo-4', active: true },
  { fromId: 'demo-5', toId: 'demo-6', active: false },
]

export default function MyceliumGlobe({
  mushrooms = [],
  filaments = [],
  className = '',
}: {
  mushrooms?: MushroomData[]
  filaments?: FilamentData[]
  className?: string
}) {
  const effectiveMushrooms = mushrooms.length > 0 ? mushrooms : DEMO_MUSHROOMS
  const effectiveFilaments = mushrooms.length > 0 ? filaments : DEMO_FILAMENTS

  return (
    <div className={`w-full h-full ${className}`}>
      <Canvas camera={{ position: [0, 0, 5.5], fov: 45 }} gl={{ alpha: true }} style={{ background: 'transparent' }}>
        <ambientLight intensity={0.5} />
        <pointLight position={[8, 5, 8]} intensity={1.2} color="#c8e0ff" />
        <pointLight position={[-6, -3, -6]} intensity={0.3} color="#4ade80" />
        <Stars radius={100} depth={50} count={1000} factor={4} fade speed={0.5} />
        <Globe mushrooms={effectiveMushrooms} filaments={effectiveFilaments} />
        <OrbitControls enablePan={false} minDistance={3.5} maxDistance={9} />
      </Canvas>
    </div>
  )
}
