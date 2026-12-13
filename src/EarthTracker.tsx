import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'

type Position = { latitude: number; longitude: number; altitude: number; velocity: number; timestamp: number }

export default function EarthTracker() {
  const host = useRef<HTMLDivElement>(null)
  const [position, setPosition] = useState<Position | null>(null)
  const [status, setStatus] = useState('Connecting to ISS position feed…')
  const [lastUpdated, setLastUpdated] = useState('')

  useEffect(() => {
    let active = true
    async function loadPosition() {
      try {
        const response = await fetch('https://api.wheretheiss.at/v1/satellites/25544')
        if (!response.ok) throw new Error('Position service unavailable')
        const data = await response.json() as Position
        if (!active) return
        setPosition(data)
        setStatus('LIVE PUBLIC POSITION · ISS')
        setLastUpdated(new Date().toLocaleTimeString())
      } catch {
        if (active) setStatus('Position feed unavailable · retrying')
      }
    }
    void loadPosition()
    const timer = window.setInterval(loadPosition, 10000)
    return () => { active = false; window.clearInterval(timer) }
  }, [])

  useEffect(() => {
    const element = host.current
    if (!element) return
    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(42, element.clientWidth / element.clientHeight, 0.1, 100)
    camera.position.set(0, 1.2, 6.5)
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.setSize(element.clientWidth, element.clientHeight)
    element.appendChild(renderer.domElement)
    const controls = new OrbitControls(camera, renderer.domElement)
    controls.enableDamping = true
    controls.minDistance = 3.2
    controls.maxDistance = 10
    const earth = new THREE.Mesh(
      new THREE.SphereGeometry(2, 64, 64),
      new THREE.MeshPhongMaterial({ color: 0x397db5, shininess: 12, specular: 0x244466 })
    )
    scene.add(earth)
    const textureLoader = new THREE.TextureLoader()
    textureLoader.load('https://threejs.org/examples/textures/planets/earth_atmos_2048.jpg', texture => {
      if (earth.material instanceof THREE.MeshPhongMaterial) {
        earth.material.map = texture
        earth.material.color.set(0xffffff)
        earth.material.needsUpdate = true
      }
    }, undefined, () => {})
    const atmosphere = new THREE.Mesh(new THREE.SphereGeometry(2.035, 48, 48), new THREE.MeshBasicMaterial({ color: 0x438fe8, transparent: true, opacity: 0.09, side: THREE.BackSide }))
    scene.add(atmosphere)
    scene.add(new THREE.AmbientLight(0x9bbce8, 1.5))
    const sun = new THREE.DirectionalLight(0xffffff, 2.2)
    sun.position.set(4, 3, 5)
    scene.add(sun)
    const orbit = new THREE.Mesh(new THREE.TorusGeometry(2.65, 0.006, 8, 180), new THREE.MeshBasicMaterial({ color: 0x7faeff, transparent: true, opacity: 0.55 }))
    orbit.rotation.x = Math.PI / 2.8
    orbit.rotation.y = 0.35
    scene.add(orbit)
    const marker = new THREE.Mesh(new THREE.SphereGeometry(0.075, 20, 20), new THREE.MeshBasicMaterial({ color: 0xffc56e }))
    scene.add(marker)
    const markerGlow = new THREE.Mesh(new THREE.SphereGeometry(0.14, 16, 16), new THREE.MeshBasicMaterial({ color: 0xffb34d, transparent: true, opacity: 0.24 }))
    scene.add(markerGlow)
    const updateMarker = (event: Event) => {
      const detail = (event as CustomEvent<{ x: number; y: number; z: number }>).detail
      marker.position.set(detail.x, detail.y, detail.z)
      markerGlow.position.set(detail.x, detail.y, detail.z)
    }
    window.addEventListener('orbit-iss-position', updateMarker)
    let frame = 0
    let disposed = false
    const animate = () => {
      if (disposed) return
      frame = requestAnimationFrame(animate)
      earth.rotation.y += 0.0007
      orbit.rotation.y += 0.00015
      controls.update()
      renderer.render(scene, camera)
    }
    animate()
    const resize = () => {
      if (!element.clientWidth || !element.clientHeight) return
      camera.aspect = element.clientWidth / element.clientHeight
      camera.updateProjectionMatrix()
      renderer.setSize(element.clientWidth, element.clientHeight)
    }
    const observer = new ResizeObserver(resize)
    observer.observe(element)
    return () => {
      disposed = true
      cancelAnimationFrame(frame)
      observer.disconnect()
      window.removeEventListener('orbit-iss-position', updateMarker)
      controls.dispose()
      renderer.dispose()
      earth.geometry.dispose()
      ;(earth.material as THREE.Material).dispose()
      atmosphere.geometry.dispose()
      ;(atmosphere.material as THREE.Material).dispose()
      orbit.geometry.dispose()
      ;(orbit.material as THREE.Material).dispose()
      marker.geometry.dispose()
      ;(marker.material as THREE.Material).dispose()
      markerGlow.geometry.dispose()
      ;(markerGlow.material as THREE.Material).dispose()
      element.removeChild(renderer.domElement)
    }
  }, [])

  useEffect(() => {
    const marker = host.current?.querySelector('canvas')
    if (!marker || !position) return
    // Geographic coordinates are mapped onto the globe's surface.
    const lat = THREE.MathUtils.degToRad(position.latitude)
    const lon = THREE.MathUtils.degToRad(position.longitude)
    const radius = 2.09
    const x = -radius * Math.cos(lat) * Math.sin(lon)
    const y = radius * Math.sin(lat)
    const z = radius * Math.cos(lat) * Math.cos(lon)
    // The marker is updated by the globe scene's shared render objects below.
    window.dispatchEvent(new CustomEvent('orbit-iss-position', { detail: { x, y, z } }))
  }, [position])

  return <div className="earth-tracker">
    <div className="earth-stage" ref={host} />
    <div className="earth-overlay"><span className="live-pulse"/> {status}<small>Drag to rotate · Scroll to zoom</small></div>
    <div className="earth-data">
      <div><span>ISS LATITUDE</span><b>{position ? position.latitude.toFixed(3) + '°' : '—'}</b></div>
      <div><span>ISS LONGITUDE</span><b>{position ? position.longitude.toFixed(3) + '°' : '—'}</b></div>
      <div><span>ALTITUDE</span><b>{position ? Math.round(position.altitude).toLocaleString() + ' km' : '—'}</b></div>
      <div><span>VELOCITY</span><b>{position ? Math.round(position.velocity).toLocaleString() + ' km/h' : '—'}</b></div>
    </div>
    <p className="earth-footnote">ISS location is fetched from a public position service and refreshed every 10 seconds. It is an estimated public position, not spacecraft telemetry.{lastUpdated ? ' Updated: ' + lastUpdated : ''}</p>
  </div>
}
