import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import GUI from 'lil-gui'
import earthVertexShader from './shaders/earth/vertex.glsl'
import earthFragmentShader from './shaders/earth/fragment.glsl'
import atmosphereVertexShader from './shaders/atmosphere/vertex.glsl'
import atmosphereFragmentShader from './shaders/atmosphere/fragment.glsl'
import sunGlowVertexShader from './shaders/sun/vertex.glsl'
import sunGlowFragmentShader from './shaders/sun/fragment.glsl'

/**
 * Base
 */
// Debug
const gui = new GUI()

// Canvas
const canvas = document.querySelector('canvas.webgl')

// Scene
const scene = new THREE.Scene()

// Loaders
const textureLoader = new THREE.TextureLoader()

/**
 * Earth
 */
const earthParams = {}
earthParams.atmosphereDayColor = '#00aaff'
earthParams.atmosphereTwilightColor = '#ff6600'

gui.addColor(earthParams, 'atmosphereDayColor').onChange(() => {
    earthMaterial.uniforms.uAtmosphereDayColor.value = new THREE.Color(earthParams.atmosphereDayColor)
    atmosphereMaterial.uniforms.uAtmosphereDayColor.value = new THREE.Color(earthParams.atmosphereDayColor)
})
gui.addColor(earthParams, 'atmosphereTwilightColor').onChange(() => {
    earthMaterial.uniforms.uAtmosphereTwilightColor.value = new THREE.Color(earthParams.atmosphereTwilightColor)
    atmosphereMaterial.uniforms.uAtmosphereTwilightColor.value = new THREE.Color(earthParams.atmosphereTwilightColor)
})
//Texture
const earthDayTexture = textureLoader.load('./earth/day.jpg')
earthDayTexture.colorSpace = THREE.SRGBColorSpace
earthDayTexture.anisotropy = 8
const earthNightTexture = textureLoader.load('./earth/night.jpg')
earthNightTexture.colorSpace = THREE.SRGBColorSpace
earthNightTexture.anisotropy = 8
const earthSpecularCloudsTexture = textureLoader.load('./earth/specularClouds.jpg')
earthSpecularCloudsTexture.anisotropy = 8

// Mesh
const earthGeometry = new THREE.SphereGeometry(2, 64, 64)
const earthMaterial = new THREE.ShaderMaterial({
    vertexShader: earthVertexShader,
    fragmentShader: earthFragmentShader,
    uniforms:
    {
        uDayTexture: new THREE.Uniform(earthDayTexture),
        uNightTexture: new THREE.Uniform(earthNightTexture),
        uSpecularCloudsTexture: new THREE.Uniform(earthSpecularCloudsTexture),
        uSunDirection: new THREE.Uniform(new THREE.Vector3(0.0, 0.0, 1.0)),
        uAtmosphereDayColor: new THREE.Uniform(new THREE.Color(earthParams.atmosphereDayColor)),
        uAtmosphereTwilightColor: new THREE.Uniform(new THREE.Color(earthParams.atmosphereTwilightColor))
    }
})
const earth = new THREE.Mesh(earthGeometry, earthMaterial)
scene.add(earth)

//Atmosphere
const atmosphereMaterial = new THREE.ShaderMaterial({
    vertexShader: atmosphereVertexShader,
    fragmentShader: atmosphereFragmentShader,
    side: THREE.BackSide,
    transparent: true,

    uniforms:
    {
        uSunDirection: new THREE.Uniform(new THREE.Vector3(0.0, 0.0, 1.0)),
        uAtmosphereDayColor: new THREE.Uniform(new THREE.Color(earthParams.atmosphereDayColor)),
        uAtmosphereTwilightColor: new THREE.Uniform(new THREE.Color(earthParams.atmosphereTwilightColor))
    }
    
})

const atmosphere = new THREE.Mesh(earthGeometry, atmosphereMaterial)
atmosphere.scale.set(1.04, 1.04, 1.04)
scene.add(atmosphere)


/**
 * Sun
 */
const sunSpherical = new THREE.Spherical(1,Math.PI*0.5,0.5)
const sunDirection = new THREE.Vector3()

//Debug
const debugSun = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.1,2),
    new THREE.MeshBasicMaterial()
)
scene.add(debugSun)

// 加载镜头光晕纹理
const lensflare0Texture = textureLoader.load('./lenses/lensflare0.png')
lensflare0Texture.colorSpace = THREE.SRGBColorSpace
const lensflare1Texture = textureLoader.load('./lenses/lensflare1.png')
lensflare1Texture.colorSpace = THREE.SRGBColorSpace

// 太阳光晕
const sunGlowParams = {
    color: '#ffdd88',
    intensity: 1.0,
    scale: 1.5
}

// 创建太阳光晕 Mesh（使用 billboard 平面始终面向相机）
const sunGlowGeometry = new THREE.PlaneGeometry(1, 1)
const sunGlowMaterial = new THREE.ShaderMaterial({
    vertexShader: sunGlowVertexShader,
    fragmentShader: sunGlowFragmentShader,
    uniforms: {
        uLensflareTexture: new THREE.Uniform(lensflare0Texture), // 光晕纹理
        uColor: new THREE.Uniform(new THREE.Color(sunGlowParams.color)), // 光晕颜色
        uIntensity: new THREE.Uniform(sunGlowParams.intensity) // 光晕强度
    },
    transparent: true,        // 开启透明
    depthWrite: false,        // 不写入深度缓冲区（避免遮挡问题）
    blending: THREE.AdditiveBlending // 加法混合，产生发光效果
})
const sunGlow = new THREE.Mesh(sunGlowGeometry, sunGlowMaterial)
sunGlow.scale.set(sunGlowParams.scale, sunGlowParams.scale, sunGlowParams.scale)
scene.add(sunGlow)

// 太阳光晕 GUI 控制面板
const sunGlowFolder = gui.addFolder('Sun Glow')
sunGlowFolder.addColor(sunGlowParams, 'color').onChange(() => {
    sunGlowMaterial.uniforms.uColor.value = new THREE.Color(sunGlowParams.color)
})
sunGlowFolder.add(sunGlowParams, 'intensity').min(0).max(3).step(0.01).onChange(() => {
    sunGlowMaterial.uniforms.uIntensity.value = sunGlowParams.intensity
})
sunGlowFolder.add(sunGlowParams, 'scale').min(0.5).max(5).step(0.1).onChange(() => {
    sunGlow.scale.set(sunGlowParams.scale, sunGlowParams.scale, sunGlowParams.scale)
})


// 更新
const updateSun = () => {
    // 太阳方向
    sunDirection.setFromSpherical(sunSpherical)

    // 调试太阳位置
    debugSun.position.copy(sunDirection).multiplyScalar(5)

    // 更新太阳光晕位置（与太阳位置同步）
    sunGlow.position.copy(sunDirection).multiplyScalar(5)

    // 更新着色器 uniform 变量
    earthMaterial.uniforms.uSunDirection.value.copy(sunDirection)
    atmosphereMaterial.uniforms.uSunDirection.value.copy(sunDirection)
}

updateSun()

gui.add(sunSpherical, 'phi').min(0).max(Math.PI).step(0.01).name('phi').onChange(updateSun)
gui.add(sunSpherical, 'theta').min(-Math.PI).max(Math.PI).step(0.01).name('theta').onChange(updateSun)


/**
 * Sizes
 */
const sizes = {
    width: window.innerWidth,
    height: window.innerHeight,
    pixelRatio: Math.min(window.devicePixelRatio, 2)
}

window.addEventListener('resize', () =>
{
    // Update sizes
    sizes.width = window.innerWidth
    sizes.height = window.innerHeight
    sizes.pixelRatio = Math.min(window.devicePixelRatio, 2)

    // Update camera
    camera.aspect = sizes.width / sizes.height
    camera.updateProjectionMatrix()

    // Update renderer
    renderer.setSize(sizes.width, sizes.height)
    renderer.setPixelRatio(sizes.pixelRatio)
})

/**
 * Camera
 */
// Base camera
const camera = new THREE.PerspectiveCamera(25, sizes.width / sizes.height, 0.1, 100)
camera.position.x = 12
camera.position.y = 5
camera.position.z = 4
scene.add(camera)

// Controls
const controls = new OrbitControls(camera, canvas)
controls.enableDamping = true

/**
 * Renderer
 */
const renderer = new THREE.WebGLRenderer({
    canvas: canvas,
    antialias: true
})
renderer.setSize(sizes.width, sizes.height)
renderer.setPixelRatio(sizes.pixelRatio)
renderer.setClearColor('#000011')



/**
 * Animate
 */
const clock = new THREE.Clock()

const tick = () =>
{
    const elapsedTime = clock.getElapsedTime()

    earth.rotation.y = elapsedTime * 0.1

    // Update controls
    controls.update()

    // Render
    renderer.render(scene, camera)

    // Call tick again on the next frame
    window.requestAnimationFrame(tick)
}

tick()