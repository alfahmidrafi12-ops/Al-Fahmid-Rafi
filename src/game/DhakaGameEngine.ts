import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { soundEngine } from '../audio/soundEngine';
import {
  AnimatedVendorKind,
  BreakingNewsItem,
  CameraMode,
  DRIVER_PROFILES,
  DriverId,
  GamePhase,
  HudSnapshot,
  InputState,
  ReplayHighlightHudInfo,
  ScreenPopup,
  SignalColor,
  StallCategory,
  TrafficSignalHudInfo,
  WEATHER_LABELS_BN,
  WeatherType,
} from '../types/game';
import {
  AnimatedVendorCartRig,
  CityCellOpenShopData,
  CityCellStallData,
  CityCellVendorKioskData,
  CrowBirdRig,
  createAnimatedVendorCartModel,
  createBorkaWomanModel,
  createCityGridCell,
  createCngModel,
  createDhakaBusModel,
  createDhakaCarModel,
  createDhakaCrowFlock,
  createDhakaKiteFlock,
  createDhakaMetroTrainModel,
  createDhakaMotorcycleModel,
  createDhakaPigeonFlock,
  createDhakaTruckModel,
  createDriverModel,
  createFirstBuildingElectionBannerModel,
  createLegunaModel,
  createMobModel,
  createPickupModel,
  createRickshawModel,
  createRoadHazardModel,
  createTrafficRickshawModel,
  DriverRig,
  hasEwUTurnBay,
  hasNsUTurnBay,
  isSignalIntersection,
  KiteRig,
  MobRig,
  PedestrianRig,
  PigeonBirdRig,
  RickshawRig,
  RoadHazardKind,
  RoadShaderUniforms,
  SharedCellTemplateMap,
  TrafficLightRig,
} from './models';
import { createChainThiefModel, createDiverseDhakaNpcModel } from './npcModels';
import { createProtestRallyModel, ProtestRallyRig, ProtestStage } from './protestRallyModel';
import { createProceduralTextures, ProceduralTexturePack } from './textures';
import { createBatchMaterialCache, mergeStaticGroupByMaterial } from './meshBatcher';

// Module-scope reusable math helpers (Zero GC in animation loop)
const _v1 = new THREE.Vector3();
const _camDesired = new THREE.Vector3();
const _camLookTarget = new THREE.Vector3();
const _dummyObj = new THREE.Object3D();
const _colorTmp = new THREE.Color();

const CELL_SIZE = 96;
const GRID_SIZE = 5; // 5x5 = 25 seamless 96m super-cells (480m x 480m highest view range)
const HALF_GRID_SPAN = (CELL_SIZE * GRID_SIZE) / 2; // 240m
const ROAD_HALF_DRIVABLE = 7.95; // Allows brushing right up to the curb edge & crossing pedestrians
const BELL_COOLDOWN_SEC = 3.8;
const TURBO_DURATION_SEC = 4.5;
const INVINCIBLE_DURATION_SEC = 6.0;
const JHAL_MURI_DURATION_SEC = 4.5;
const COMBO_WINDOW_SEC = 4.2;
const HIGH_SCORE_STORAGE_KEY = 'dhandabaz_3d_highscore_v3';

// Spatial Full-Dhaka District & Crossing Names mapped geographically around (0, 0) Shahbagh/New Market core
const DHAKA_ZONES = {
  oldDhakaDistricts: [
    'সদরঘাট ও আহসান মঞ্জিল',
    'লালবাগ কেল্লা ও চকবাজার',
    'শাঁখারীবাজার ও তাঁতীবাজার',
    'নবাবপুর ও ওয়ারী পাড়া',
  ],
  oldDhakaCrossings: [
    'সদরঘাট লঞ্চ টার্মিনাল মোড়',
    'চকবাজার — লালবাগ কেল্লা মোড়',
    'গুলিস্তান জিরো পয়েন্ট',
    'বাবুবাজার ব্রিজ সংযোগ মোড়',
  ],
  centralSouthDistricts: [
    'শাহবাগ ও টিএসসি বটতলা',
    'ঢাকা নিউ মার্কেট ও গাউছিয়া',
    'নীলক্ষেত বই বাজার ও বুয়েট',
    'পল্টন ও বায়তুল মোকাররম',
  ],
  centralSouthCrossings: [
    'শাহবাগ জাতীয় জাদুঘর মোড়',
    'টিএসসি রাজু ভাস্কর্য ক্রসিং',
    'নিউ মার্কেট গেট নং ১ মোড়',
    'পল্টন — প্রেসক্লাব জংশন',
  ],
  westDistricts: [
    'ধানমন্ডি ২৭ ও রবীন্দ্র সরোবর',
    'সায়েন্স ল্যাব ও এলিফ্যান্ট রোড',
    'মোহাম্মদপুর টাউন হল ও আসাদগেট',
    'মিরপুর ১০ গোলচত্বর ও শ্যামলী',
  ],
  westCrossings: [
    'সায়েন্স ল্যাব — বাটা সিগন্যাল',
    'ধানমন্ডি ৩২ — রাসেল স্কয়ার',
    'শ্যামলী স্কয়ার — আসাদগেট মোড়',
    'মিরপুর ১০ মেট্রো গোলচত্বর',
  ],
  eastCommercialDistricts: [
    'মতিঝিল ও শাপলা চত্বর',
    'দিলকুশা বাণিজ্যিক এলাকা',
    'মগবাজার ও হাতিরঝিল পাড়',
    'রামপুরা ও বাড্ডা লিংক রোড',
  ],
  eastCommercialCrossings: [
    'মতিঝিল শাপলা চত্বর মোড়',
    'দৈনিক বাংলা ও ফকিরাপুল মোড়',
    'কাকরাইল — মগবাজার ক্রসিং',
    'হাতিরঝিল পুলিশ প্লাজা মোড়',
  ],
  northDistricts: [
    'কারওয়ান বাজার ও ফার্মগেট',
    'বিজয় সরণি ও সংসদ ভবন',
    'বনানী ১১ ও মহাখালী ফ্লাইওভার',
    'গুলশান ১ ও উত্তরা দিয়াবাড়ি',
  ],
  northCrossings: [
    'ফার্মগেট মেট্রো স্টেশন মোড়',
    'কারওয়ান বাজার সার্ক ফোয়ারা',
    'মহাখালী — বনানী ফ্লাইওভার মোড়',
    'গুলশান ১ সার্কেল ক্রসিং',
  ],
};

interface CityCell {
  group: THREE.Group;
  metroGroup: THREE.Group;
  signalGroup: THREE.Group;
  nsMedianSolid: THREE.Group;
  nsMedianUTurn: THREE.Group;
  ewMedianSolid: THREE.Group;
  ewMedianUTurn: THREE.Group;
  hasSignal: boolean;
  hasNsUTurn: boolean;
  hasEwUTurn: boolean;
  gridX: number;
  gridZ: number;
  xCenter: number;
  zCenter: number;
  stalls: CityCellStallData[];
  openShops: CityCellOpenShopData[];
  vendorKiosks: CityCellVendorKioskData[];
  lampBulbs: THREE.Mesh[];
  asphaltMats: THREE.MeshStandardMaterial[];
  lightRig: TrafficLightRig;
  state: SignalColor;
  timer: number;
  crossingNameBn: string;
  playerViolated: boolean;
  playerRewarded: boolean;
  firstBldgBanner?: THREE.Group;
}

type TrafficPersonality = 'cautious' | 'weaver' | 'blocker' | 'interceptor';

interface TrafficVehicle {
  mesh: THREE.Group;
  vehicleType: 'bus' | 'truck' | 'cng' | 'rickshaw' | 'leguna' | 'car' | 'motorcycle';
  halfLen: number;
  isBus: boolean;
  isTruck: boolean;
  axis: 'Z' | 'X';
  aveBase: number; // Grid avenue coordinate (multiples of 96): X for 'Z' axis, Z for 'X' axis
  baseLaneOffset: number; // Preferred home lane offset to return to after evading
  laneOffset: number; // Lateral lane offset within [-5.8, +5.8]
  targetLaneOffset: number;
  baseSpeed: number;
  currentSpeed: number;
  direction: -1 | 1;
  nearMissAwarded: boolean;
  hitCooldown: number;
  hornCooldown: number;
  stoppedAtLight: boolean;
  overtakeCooldown: number;
  avoidTimer: number;
  swayPhase: number;
  personality: TrafficPersonality;
  behaviorTimer: number;
  signalRunner: boolean;
  hp: number;
  maxHp: number;
  mass: number;
  wrecked: boolean;
  wreckTimer: number;
  impactVelX: number;
  impactVelZ: number;
  spinVel: number;
  tiltRoll: number;
  tiltPitch: number;
  damageSmokeAcc: number;
  isGridlocked: boolean;
}

const VEHICLE_COMBAT_SPECS: Record<
  TrafficVehicle['vehicleType'],
  { maxHp: number; mass: number }
> = {
  motorcycle: { maxHp: 35, mass: 0.75 },
  rickshaw: { maxHp: 40, mass: 1.0 },
  cng: { maxHp: 65, mass: 1.6 },
  leguna: { maxHp: 95, mass: 2.4 },
  car: { maxHp: 115, mass: 2.8 },
  bus: { maxHp: 175, mass: 4.6 },
  truck: { maxHp: 220, mass: 5.5 },
};

interface StreetPickup {
  mesh: THREE.Group;
  kind: 'biryani' | 'chai';
  active: boolean;
}

interface RoadHazardEntry {
  mesh: THREE.Group;
  kind: RoadHazardKind;
  axis: 'Z' | 'X';
  aveBase: number;
  laneOffset: number;
  hitRadiusSq: number;
  nearMissRadiusSq: number;
  hitCooldown: number;
  dodged: boolean;
  active: boolean;
}

interface AnimatedVendorEntry {
  rig: AnimatedVendorCartRig;
  kind: AnimatedVendorKind;
  axis: 'Z' | 'X';
  side: -1 | 1;
  aveBase: number;
  along: number;
  reactTimer: number;
  reactCooldown: number;
  phase: number;
}

interface BrokenPartState {
  mesh: THREE.Object3D;
  restPos: THREE.Vector3;
  restRot: THREE.Euler;
  vx: number;
  vy: number;
  vz: number;
  rvx: number;
  rvy: number;
  rvz: number;
  floorY: number;
}

interface StallHighlightClip {
  stallX: number;
  stallZ: number;
  impactX: number;
  impactZ: number;
  yaw: number;
  speed: number;
  steerAngle: number;
  category: StallCategory;
  isVeggie: boolean;
  combo: number;
  earned: number;
  districtNameBn: string;
  cellRef: CityCell;
  stallRef?: CityCellStallData;
  isFatalCrash?: boolean;
  crashCauseBn?: string;
  hitDirX?: number;
  hitDirZ?: number;
  scoreRank: number;
}

type NpcAiState =
  | 'WALK_SIDEWALK'
  | 'STOP_STALL_CHAT'
  | 'WAVE_RICKSHAW'
  | 'PHONE_IDLE'
  | 'JAYWALK'
  | 'PANIC_SCATTER';

interface PedestrianEntry {
  rig: PedestrianRig;
  axis: 'Z' | 'X';
  side: -1 | 1;
  aveBase: number;
  isCrosser: boolean;
  laneLateral: number;
  baseY: number;
  posY: number;
  fallenTimer: number;
  hitCooldown: number;
  knockVelX: number;
  knockVelZ: number;
  knockVelY: number;
  knockSpin: number;
  fallTiltX: number;
  fallYaw: number;
  stridePhase: number;
  currentYaw: number;
  targetYaw: number;
  aiState: NpcAiState;
  stateTimer: number;
  decisionCooldown: number;
  medianWaitTimer: number;
  jaywalkLatPos: number;
  jaywalkTargetLat: number;
  jaywalkSpeed: number;
  jaywalkDistracted: boolean;
  scatterX: number;
  scatterZ: number;
}

interface ActiveMob {
  rig: MobRig;
  stunTimer: number;
  fallenTimer: number;
  posY: number;
  velY: number;
  fallTiltX: number;
  knockVelX: number;
  knockVelZ: number;
  injuredLeaving: boolean;
  leaveTimer: number;
  leaveDirX: number;
  leaveDirZ: number;
  isProtester?: boolean;
  protesterFaction?: 0 | 1;
  chaseTimeLeft?: number;
  chaseExpiredLeaving?: boolean;
  attackCooldown?: number;
  flankAngle?: number;
  shoutTimer?: number;
}

interface ActiveChainSnatchEvent {
  axis: 'Z' | 'X';
  aveBase: number;
  side: -1 | 1;
  dir: -1 | 1;
  victimRig: PedestrianRig;
  victimStateTimer: number;
  thiefRig: PedestrianRig;
  thiefSpeed: number;
  thiefCaught: boolean;
  thiefKnockVelX: number;
  thiefKnockVelZ: number;
  thiefKnockVelY: number;
  thiefPosY: number;
  thiefTiltX: number;
  thiefFallTimer: number;
  chasers: Array<{ rig: PedestrianRig; speed: number; trailGap: number }>;
  lifeTimer: number;
  chaserShoutTimer: number;
}

interface ActiveProtestEvent {
  axis: 'Z' | 'X';
  aveBase: number;
  side: -1 | 1;
  marchDir: -1 | 1;
  centerX: number;
  centerZ: number;
  stage: ProtestStage;
  stageTimer: number;
  clashBlend: number;
  clashFxTimer: number;
  lifeTimer: number;
  bubbleTimer: number;
  bubbleStep: number;
  chantTimer: number;
  exciteTimer: number;
  hitCooldown: number;
  chaseSpawnCooldown: number;
  wantedEscalated: boolean;
}

interface DebrisParticle {
  active: boolean;
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  rot: THREE.Euler;
  rotVel: THREE.Vector3;
  scale: number;
  life: number;
  maxLife: number;
}

interface SpeechBubbleSlot {
  sprite: THREE.Sprite;
  active: boolean;
  targetObj: THREE.Object3D | null;
  yOffset: number;
  life: number;
  maxLife: number;
  baseScaleX: number;
  baseScaleY: number;
}

export interface EngineCallbacks {
  onHudUpdate: (snapshot: HudSnapshot) => void;
  onPhaseChange: (phase: GamePhase) => void;
  onPopup: (popup: ScreenPopup) => void;
}

function wrapCellLocal(val: number): number {
  const m = (((val + CELL_SIZE * 0.5) % CELL_SIZE) + CELL_SIZE) % CELL_SIZE;
  return m - CELL_SIZE * 0.5;
}

function dampAngle(current: number, target: number, lambda: number, dt: number): number {
  const twoPi = Math.PI * 2;
  let diff = (target - current) % twoPi;
  if (diff > Math.PI) diff -= twoPi;
  else if (diff < -Math.PI) diff += twoPi;
  return current + diff * (1 - Math.exp(-lambda * dt));
}

export class DhakaGameEngine {
  private container: HTMLElement;
  private callbacks: EngineCallbacks;
  private isSoftwareGl: boolean;

  private scene!: THREE.Scene;
  private camera!: THREE.PerspectiveCamera;
  private renderer!: THREE.WebGLRenderer;
  private roadShaderUniforms: RoadShaderUniforms | null = null;
  private textures!: ProceduralTexturePack;
  private envMapTexture: THREE.Texture | null = null;

  private hemiLight!: THREE.HemisphereLight;
  private sunLight!: THREE.DirectionalLight;
  private rimLight!: THREE.DirectionalLight;
  private sunOffset = new THREE.Vector3(28, 36, 22);

  private rickshaw!: RickshawRig;
  private rickshawBroken = false;
  private brokenParts: BrokenPartState[] = [];
  private lastDamageMeta: { causeBn: string; dirX: number; dirZ: number } = {
    causeBn: 'ভয়াবহ সড়ক দুর্ঘটনায় রিকশা ভেঙে গেছে!',
    dirX: 0.35,
    dirZ: -0.94,
  };
  private driver: DriverRig | null = null;
  private selectedDriverId: DriverId = 'kader';

  private cells: CityCell[] = [];
  private traffic: TrafficVehicle[] = [];
  private pedestrians: PedestrianEntry[] = [];
  private pickups: StreetPickup[] = [];
  private animatedVendors: AnimatedVendorEntry[] = [];
  private roadHazards: RoadHazardEntry[] = [];
  private hazardDynamicSpawnTimer = 9.5;
  private mobs: ActiveMob[] = [];
  private activeChainSnatches: ActiveChainSnatchEvent[] = [];
  private chainSnatchCooldown = 8;
  private protestRig: ProtestRallyRig | null = null;
  private activeProtest: ActiveProtestEvent | null = null;
  private protestCooldown = 11;
  private shadowFrameParity = 0;
  private crows: CrowBirdRig[] = [];
  private kites: KiteRig[] = [];
  private pigeons: PigeonBirdRig[] = [];
  private skylineRing?: THREE.InstancedMesh;
  private skylineMat?: THREE.MeshBasicMaterial;
  private metroTrain?: THREE.Group;
  private metroTrainZ = -58;
  private metroTrainB?: THREE.Group;
  private metroTrainBZ = 74;
  private activeCrossingHudInfo?: TrafficSignalHudInfo;

  // Instanced debris system (Zero GC)
  private debrisInstanced!: THREE.InstancedMesh;
  private debrisPool: DebrisParticle[] = [];
  private readonly maxDebris = 96;

  // Bell shockwave visual ring
  private shockwaveRing!: THREE.Mesh;
  private shockwaveTimer = 0;
  private shockwaveMaxRadius = 9.0;

  // Game & Physics state
  private phase: GamePhase = GamePhase.MENU;
  private cameraMode: CameraMode = CameraMode.CHASE;
  private weather: WeatherType = 'SUNNY';
  private autoWeather = true;
  private weatherChangeTimer = 34;
  private roadGrip = 1.0;

  private cloudGroup!: THREE.Group;
  private cloudMat!: THREE.MeshBasicMaterial;
  private clouds: { mesh: THREE.Group; speed: number; overcastOnly: boolean }[] = [];
  private ambientMotes!: THREE.Points;
  private ambientMotesMat!: THREE.PointsMaterial;
  private ambientMotesPos!: Float32Array;
  private readonly moteCount = 85;
  private rainLines!: THREE.LineSegments;
  private rainPos!: Float32Array;
  private readonly rainCount = 340;
  private lightningFlashTimer = 0;
  private nextThunderTimer = 6.5;
  private rainSplashAcc = 0;
  private skyDome!: THREE.Mesh;
  private skyUniforms!: {
    uZenithColor: { value: THREE.Color };
    uMidColor: { value: THREE.Color };
    uHorizonColor: { value: THREE.Color };
    uSunDir: { value: THREE.Vector3 };
    uSunGlow: { value: number };
    uNightAmount: { value: number };
    uTime: { value: number };
  };

  private speed = 0;
  private lateralVel = 0;
  private angularVel = 0;
  private steerAngle = 0;
  private yaw = 0;
  private pitchAngle = 0;
  private bounceHeight = 0;
  private bounceVel = 0;
  private wheelSpin = 0;
  private menuOrbitAngle = 0.45;
  private cameraShake = 0;
  private curbHitCooldown = 0;
  private currentLookAt = new THREE.Vector3(0, 1.4, 0);
  private lastPlayerGridX = 0;
  private lastPlayerGridZ = 0;
  private cityGround!: THREE.Mesh;

  private money = 0;
  private highScore = 0;
  private health = 100;
  private wantedLevel = 0;
  private combo = 0;
  private comboTimer = 0;
  private stallsSmashed = 0;
  private pedHits = 0;
  private distanceMeters = 0;
  private bellCooldown = 0;
  private turboTimer = 0;
  private invincibleTimer = 0;
  private jhalMuriTimer = 0;
  private bellJiggleTimer = 0;
  private popupCounter = 1;
  private speedBumpCooldown = 0;

  // Dynamic Camera & Breaking News states (Mob Chase & Vehicle Wreck Choreography)
  private accidentCamTimer = 0;
  private accidentCamFocal = new THREE.Vector3();
  private accidentRollTarget = 0;
  private mobChaseCamBlend = 0;
  private closestMobDist = Infinity;
  private currentCamRoll = 0;
  private activeNews?: BreakingNewsItem;
  private activeNewsTimer = 0;
  private newsCooldown = 0;
  private newsCounter = 1;
  private lastChaseNewsAt = 0;

  // Floating 3D Scold / Galagali Speech Bubble pool (Zero GC)
  private speechPool: SpeechBubbleSlot[] = [];

  // Procedural Dhaka Gridlock Event State
  private gridlockActive = false;
  private gridlockCooldown = 16;
  private gridlockTimer = 0;
  private gridlockAxis: 'Z' | 'X' = 'Z';
  private gridlockDir: -1 | 1 = -1;
  private gridlockAveBase = 0;
  private gridlockEndAlong = 0;
  private gridlockHitCount = 0;

  // Cinematic End-of-Run Stall-Smashing Replay State
  private stallHighlights: StallHighlightClip[] = [];
  private topReplayClips: StallHighlightClip[] = [];
  private replayActive = false;
  private replayClipIdx = 0;
  private replayClipTime = 0;
  private readonly replayClipDuration = 4.2;
  private readonly replayImpactTime = 1.75;
  private replayImpactTriggered = false;
  private replayHudEmitAcc = 0;
  private replaySavedState: {
    rx: number;
    rz: number;
    yaw: number;
    fov: number;
    wheelSpin: number;
  } | null = null;

  private input: InputState = {
    forward: false,
    backward: false,
    left: false,
    right: false,
    brake: false,
  };

  private clock = new THREE.Clock();
  private frameId = 0;
  private disposed = false;
  private hudEmitAccumulator = 0;

  constructor(container: HTMLElement, callbacks: EngineCallbacks) {
    this.container = container;
    this.callbacks = callbacks;
    this.highScore = this.loadHighScore();

    this.isSoftwareGl = (() => {
      try {
        const probeCanvas = document.createElement('canvas');
        const gl = probeCanvas.getContext('webgl2');
        if (!gl) return true;
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param));
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    this.initScene();
    this.buildWorld();
    this.setDriver('kader', false);
    this.applyWeather('SUNNY');
    this.bindEvents();

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    this.emitHudSnapshot();
    this.clock.start();
    this.scheduleNextFrame();
  }

  private loadHighScore(): number {
    try {
      const val = localStorage.getItem(HIGH_SCORE_STORAGE_KEY);
      return val ? Math.max(0, parseInt(val, 10) || 0) : 0;
    } catch {
      return 0;
    }
  }

  private saveHighScore(score: number): void {
    try {
      localStorage.setItem(HIGH_SCORE_STORAGE_KEY, String(Math.floor(score)));
    } catch {}
  }

  private initScene(): void {
    const width = this.container.clientWidth || window.innerWidth;
    const height = this.container.clientHeight || window.innerHeight;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0xbce0fa);
    this.scene.fog = new THREE.FogExp2(0xc9e4f8, 0.0026);

    this.camera = new THREE.PerspectiveCamera(60, width / height, 0.25, 340);
    this.camera.position.set(3.8, 2.8, 5.2);

    const targetDpr = this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 1.25);

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.04;
    this.renderer.setPixelRatio(targetDpr);
    this.renderer.setSize(width, height);
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.renderer.shadowMap.autoUpdate = false;
    this.renderer.shadowMap.needsUpdate = true;

    this.container.appendChild(this.renderer.domElement);

    const pmremGenerator = new THREE.PMREMGenerator(this.renderer);
    this.envMapTexture = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.environment = this.envMapTexture;
    this.scene.environmentIntensity = 0.68;
    pmremGenerator.dispose();

    const maxAniso = Math.min(4, this.renderer.capabilities.getMaxAnisotropy());
    this.textures = createProceduralTextures(maxAniso);

    this.hemiLight = new THREE.HemisphereLight(0xdbeafe, 0x475569, 1.15);
    this.hemiLight.position.set(0, 45, 0);
    this.scene.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight(0xfff1d6, 2.55);
    this.sunLight.position.set(28, 46, 22);
    this.sunLight.castShadow = !this.isSoftwareGl;
    this.sunLight.shadow.mapSize.set(1024, 1024);
    const d = 22;
    this.sunLight.shadow.camera.left = -d;
    this.sunLight.shadow.camera.right = d;
    this.sunLight.shadow.camera.top = d;
    this.sunLight.shadow.camera.bottom = -d;
    this.sunLight.shadow.camera.near = 2;
    this.sunLight.shadow.camera.far = 76;
    this.sunLight.shadow.bias = -0.0004;
    this.sunLight.shadow.normalBias = 0.024;
    this.sunLight.shadow.radius = 1.5;
    this.scene.add(this.sunLight);
    this.scene.add(this.sunLight.target);

    this.rimLight = new THREE.DirectionalLight(0x93c5fd, 0.48);
    this.rimLight.position.set(-22, 20, -30);
    this.scene.add(this.rimLight);
  }

  private getZoneBucket(gx: number, gz: number): 'old' | 'south' | 'west' | 'east' | 'north' {
    if (gz >= 2) return 'old';
    if (gz === 1 || (gz === 0 && gx === 0)) return 'south';
    if (gx <= -1 && gz >= -1) return 'west';
    if (gx >= 1 && gz >= -1) return 'east';
    return 'north';
  }

  private getCrossingName(gx: number, gz: number): string {
    const hash = Math.abs(gx * 7 + gz * 13);
    const bucket = this.getZoneBucket(gx, gz);
    const list =
      bucket === 'old'
        ? DHAKA_ZONES.oldDhakaCrossings
        : bucket === 'south'
          ? DHAKA_ZONES.centralSouthCrossings
          : bucket === 'west'
            ? DHAKA_ZONES.westCrossings
            : bucket === 'east'
              ? DHAKA_ZONES.eastCommercialCrossings
              : DHAKA_ZONES.northCrossings;
    return list[hash % list.length];
  }

  private getDistrictName(gx: number, gz: number): string {
    const hash = Math.abs(gx * 11 + gz * 5 + 3);
    const bucket = this.getZoneBucket(gx, gz);
    const list =
      bucket === 'old'
        ? DHAKA_ZONES.oldDhakaDistricts
        : bucket === 'south'
          ? DHAKA_ZONES.centralSouthDistricts
          : bucket === 'west'
            ? DHAKA_ZONES.westDistricts
            : bucket === 'east'
              ? DHAKA_ZONES.eastCommercialDistricts
              : DHAKA_ZONES.northDistricts;
    return list[hash % list.length];
  }

  private buildWorld(): void {
    // 1. Player Rickshaw + Breakable Sub-Assemblies
    this.rickshaw = createRickshawModel(this.textures);
    this.scene.add(this.rickshaw.root);
    this.initBrokenParts();

    // 2. Bell Sonic Shockwave Ring
    const ringGeo = new THREE.RingGeometry(0.75, 1.05, 32);
    ringGeo.rotateX(-Math.PI / 2);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xfacc15,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    this.shockwaveRing = new THREE.Mesh(ringGeo, ringMat);
    this.shockwaveRing.position.y = 0.14;
    this.shockwaveRing.visible = false;
    this.scene.add(this.shockwaveRing);

    // 2b. Infinite Ground Foundation following player (Zero horizon void anywhere)
    const groundGeo = new THREE.PlaneGeometry(1200, 1200);
    groundGeo.rotateX(-Math.PI / 2);
    const groundMat = new THREE.MeshStandardMaterial({
      color: 0x181c24,
      roughness: 0.94,
      metalness: 0.04,
    });
    this.cityGround = new THREE.Mesh(groundGeo, groundMat);
    this.cityGround.position.set(0, -0.02, 0);
    this.cityGround.receiveShadow = true;
    this.scene.add(this.cityGround);

    // 2c. Ultra-Real Atmospheric Gradient Sky Dome (Rayleigh/Mie scatter, solar/lunar disc, horizon haze & night stars)
    this.skyUniforms = {
      uZenithColor: { value: new THREE.Color(0x2d6cb5) },
      uMidColor: { value: new THREE.Color(0x78b8ed) },
      uHorizonColor: { value: new THREE.Color(0xd2e9fa) },
      uSunDir: { value: new THREE.Vector3(26, 48, 20).normalize() },
      uSunGlow: { value: 0.48 },
      uNightAmount: { value: 0.0 },
      uTime: { value: 0.0 },
    };
    const skyGeo = new THREE.SphereGeometry(310, 20, 14);
    const skyMat = new THREE.ShaderMaterial({
      uniforms: this.skyUniforms,
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
      vertexShader: `
        varying vec3 vWorldDir;
        void main() {
          vWorldDir = normalize(position);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform vec3 uZenithColor;
        uniform vec3 uMidColor;
        uniform vec3 uHorizonColor;
        uniform vec3 uSunDir;
        uniform float uSunGlow;
        uniform float uNightAmount;
        uniform float uTime;
        varying vec3 vWorldDir;

        float skyHash(vec2 p) {
          p = fract(p * vec2(234.34, 435.345));
          p += dot(p, p + 34.23);
          return fract(p.x * p.y);
        }

        void main() {
          vec3 dir = normalize(vWorldDir);
          float h = clamp(dir.y, 0.0, 1.0);
          vec3 col = mix(uHorizonColor, uMidColor, smoothstep(0.0, 0.26, h));
          col = mix(col, uZenithColor, smoothstep(0.22, 0.88, h));

          // Mie forward scatter + crisp solar/lunar disc
          float sunAmt = max(dot(dir, uSunDir), 0.0);
          vec3 glowTint = mix(vec3(1.0, 0.92, 0.76), vec3(0.76, 0.86, 1.0), uNightAmount);
          col += glowTint * pow(sunAmt, 10.0) * uSunGlow * 0.65;
          col += vec3(1.0, 0.98, 0.92) * smoothstep(0.9965, 0.9994, sunAmt) * uSunGlow * 1.65;

          // Subtle twinkling Dhaka night stars above horizon haze
          if (uNightAmount > 0.05 && dir.y > 0.08) {
            vec2 starUv = vec2(atan(dir.z, dir.x) * 38.0, dir.y * 76.0);
            vec2 cell = floor(starUv);
            vec2 f = fract(starUv) - 0.5;
            float rnd = skyHash(cell);
            if (rnd > 0.968) {
              float d = length(f);
              float twinkle = 0.65 + 0.35 * sin(uTime * 2.4 + rnd * 62.0);
              float star = smoothstep(0.18, 0.02, d) * twinkle * smoothstep(0.08, 0.32, dir.y);
              col += vec3(0.88, 0.93, 1.0) * star * uNightAmount * 1.15;
            }
          }

          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
    this.skyDome = new THREE.Mesh(skyGeo, skyMat);
    this.skyDome.frustumCulled = false;
    this.scene.add(this.skyDome);

    // 2c-ii. 1-Draw-Call Panoramic Dhaka Outer Skyline Silhouette Ring (zero glow, fog-blended horizon depth)
    const towerCount = 36;
    const towerGeo = new THREE.BoxGeometry(1, 1, 1);
    this.skylineMat = new THREE.MeshBasicMaterial({ color: 0x7b95b0, fog: true });
    this.skylineRing = new THREE.InstancedMesh(towerGeo, this.skylineMat, towerCount);
    this.skylineRing.frustumCulled = false;
    const dummy = new THREE.Object3D();
    for (let i = 0; i < towerCount; i++) {
      const ang = (i / towerCount) * Math.PI * 2 + ((i % 3) - 1) * 0.03;
      const radius = 222 + ((i * 17) % 46);
      const w = 12 + ((i * 5) % 13);
      const d = 12 + ((i * 7) % 11);
      const h = 28 + ((i * 19) % 48);
      dummy.position.set(Math.cos(ang) * radius, h * 0.5 - 0.5, Math.sin(ang) * radius);
      dummy.rotation.set(0, -ang, 0);
      dummy.scale.set(w, h, d);
      dummy.updateMatrix();
      this.skylineRing.setMatrixAt(i, dummy.matrix);
    }
    this.skylineRing.instanceMatrix.needsUpdate = true;
    this.scene.add(this.skylineRing);

    // 2d. Multi-Layered Drifting Sky Clouds (for Sunny & Cloudy Dhaka atmosphere)
    this.cloudGroup = new THREE.Group();
    this.cloudMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
    });
    const puffGeo = new THREE.SphereGeometry(1, 8, 6);
    for (let i = 0; i < 28; i++) {
      const cluster = new THREE.Group();
      const puffCount = 3 + (i % 4);
      for (let j = 0; j < puffCount; j++) {
        const puff = new THREE.Mesh(puffGeo, this.cloudMat);
        const rxScale = 7.4 + ((i * 7 + j * 3) % 7);
        const ryScale = 2.0 + ((i + j) % 3) * 0.55;
        const rzScale = 5.4 + ((i * 5 + j * 2) % 6);
        puff.scale.set(rxScale, ryScale, rzScale);
        puff.position.set(
          (j - (puffCount - 1) * 0.5) * 5.2,
          ((i + j) % 2) * 1.0,
          (((j * 3) % 3) - 1) * 2.6
        );
        cluster.add(puff);
      }
      const gridRow = Math.floor(i / 7);
      const gridCol = i % 7;
      cluster.position.set(
        -210 + gridCol * 70 + ((i * 19) % 28),
        52 + (i % 5) * 5.0,
        -200 + gridRow * 125 + ((i * 13) % 28)
      );
      this.cloudGroup.add(cluster);
      this.clouds.push({
        mesh: cluster,
        speed: 1.6 + (i % 4) * 0.6,
        overcastOnly: i % 2 === 1,
      });
    }
    this.scene.add(this.cloudGroup);

    // 2e. Subtle Atmospheric Sunbeam Dust / Humid Monsoon Breeze Motes (Zero-GC Points buffer)
    this.ambientMotesPos = new Float32Array(this.moteCount * 3);
    for (let i = 0; i < this.moteCount; i++) {
      this.ambientMotesPos[i * 3] = (Math.random() - 0.5) * 56;
      this.ambientMotesPos[i * 3 + 1] = 0.6 + Math.random() * 14;
      this.ambientMotesPos[i * 3 + 2] = (Math.random() - 0.5) * 56;
    }
    const moteGeo = new THREE.BufferGeometry();
    moteGeo.setAttribute('position', new THREE.BufferAttribute(this.ambientMotesPos, 3));
    this.ambientMotesMat = new THREE.PointsMaterial({
      color: 0xfef3c7,
      size: 0.22,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
    });
    this.ambientMotes = new THREE.Points(moteGeo, this.ambientMotesMat);
    this.ambientMotes.frustumCulled = false;
    this.scene.add(this.ambientMotes);

    // 2f. Monsoon Dhaka Rain Streaks (Zero-GC wind-slanted LineSegments buffer toggled cleanly on RAINY weather)
    this.rainPos = new Float32Array(this.rainCount * 6);
    for (let i = 0; i < this.rainCount; i++) {
      const rx = (Math.random() - 0.5) * 56;
      const ry = 0.5 + Math.random() * 17.5;
      const rz = (Math.random() - 0.5) * 56;
      const b = i * 6;
      this.rainPos[b] = rx;
      this.rainPos[b + 1] = ry;
      this.rainPos[b + 2] = rz;
      this.rainPos[b + 3] = rx - 0.22;
      this.rainPos[b + 4] = ry - 1.25;
      this.rainPos[b + 5] = rz;
    }
    const rainGeo = new THREE.BufferGeometry();
    rainGeo.setAttribute('position', new THREE.BufferAttribute(this.rainPos, 3));
    const rainMat = new THREE.LineBasicMaterial({
      color: 0xdbeafe,
      transparent: true,
      opacity: 0.52,
      depthWrite: false,
    });
    this.rainLines = new THREE.LineSegments(rainGeo, rainMat);
    this.rainLines.frustumCulled = false;
    this.rainLines.visible = false;
    this.scene.add(this.rainLines);

    // 3. 5x5 INFINITE 2D CITY SUPER-CELL GRID (Instanced/shared templates & pre-baked geometry for instant load & max view distance)
    const batchCache = createBatchMaterialCache();
    const sharedTemplates: SharedCellTemplateMap = new Map();
    let cellIdx = 0;
    for (let gz = -2; gz <= 2; gz++) {
      for (let gx = -2; gx <= 2; gx++) {
        const res = createCityGridCell(cellIdx, this.textures, batchCache, sharedTemplates);
        const xCenter = gx * CELL_SIZE;
        const zCenter = gz * CELL_SIZE;
        res.group.position.set(xCenter, 0, zCenter);
        let firstBldgBanner: THREE.Group | undefined;
        if (gx === 0 && gz === 0) {
          firstBldgBanner = createFirstBuildingElectionBannerModel(this.textures);
          firstBldgBanner.position.set(-17.3, 8.4, -17.3);
          firstBldgBanner.rotation.y = Math.PI / 4;
          firstBldgBanner.scale.setScalar(1.06);
          res.group.add(firstBldgBanner);
        }
        this.scene.add(res.group);

        const initialSignal: SignalColor = (gx + gz) % 2 === 0 ? 'GREEN' : 'RED';
        res.lightRig.setSignal(initialSignal);

        if (!this.roadShaderUniforms) {
          this.roadShaderUniforms = res.roadUniforms;
        }
        const cell: CityCell = {
          group: res.group,
          metroGroup: res.metroGroup,
          signalGroup: res.signalGroup,
          nsMedianSolid: res.nsMedianSolid,
          nsMedianUTurn: res.nsMedianUTurn,
          ewMedianSolid: res.ewMedianSolid,
          ewMedianUTurn: res.ewMedianUTurn,
          hasSignal: true,
          hasNsUTurn: false,
          hasEwUTurn: false,
          gridX: gx,
          gridZ: gz,
          xCenter,
          zCenter,
          stalls: res.stalls,
          openShops: res.openShops,
          vendorKiosks: res.vendorKiosks,
          lampBulbs: res.lampBulbs,
          asphaltMats: res.asphaltMats,
          lightRig: res.lightRig,
          state: initialSignal,
          timer: 6.0 + (cellIdx % 3) * 2.5,
          crossingNameBn: this.getCrossingName(gx, gz),
          playerViolated: false,
          playerRewarded: false,
          firstBldgBanner,
        };
        this.syncCellLayout(cell);
        this.cells.push(cell);
        cellIdx++;
      }
    }

    // 3b. Dedicated Animated Dual Opposing Dhaka Metro Rail (MRT-6) 4-Coach Trains along gridX === 0
    this.metroTrain = createDhakaMetroTrainModel(this.textures);
    this.metroTrain.position.set(2.0, 10.42, this.metroTrainZ);
    this.scene.add(this.metroTrain);

    this.metroTrainB = createDhakaMetroTrainModel(this.textures);
    this.metroTrainB.position.set(-2.0, 10.42, this.metroTrainBZ);
    this.metroTrainB.rotation.y = Math.PI;
    this.scene.add(this.metroTrainB);

    // 4. 2D INFINITE DHAKA 4-LANE DIVIDED TRAFFIC (Inner Fast Lane ±2.2m | Outer Slow/Rickshaw Lane ±5.7m)
    const zConfigs = [
      { type: 'rickshaw' as const, laneOffset: -5.75, dir: -1 as const, speed: 5.2, posOffset: -18 },
      { type: 'rickshaw' as const, laneOffset: -5.45, dir: -1 as const, speed: 4.8, posOffset: -54 },
      { type: 'rickshaw' as const, laneOffset: -5.85, dir: -1 as const, speed: 5.7, posOffset: 26 },
      { type: 'rickshaw' as const, laneOffset: -5.55, dir: -1 as const, speed: 5.0, posOffset: 76 },
      { type: 'rickshaw' as const, laneOffset: -5.7, dir: -1 as const, speed: 5.5, posOffset: -94 },
      { type: 'truck' as const, laneOffset: -2.55, dir: -1 as const, speed: 6.9, posOffset: -34 },
      { type: 'bus' as const, laneOffset: -2.65, dir: -1 as const, speed: 7.9, posOffset: -76 },
      { type: 'leguna' as const, laneOffset: -2.4, dir: -1 as const, speed: 9.2, posOffset: 42 },
      { type: 'car' as const, laneOffset: -2.1, dir: -1 as const, speed: 11.4, posOffset: -24 },
      { type: 'car' as const, laneOffset: -2.2, dir: -1 as const, speed: 10.8, posOffset: 88 },
      { type: 'motorcycle' as const, laneOffset: -1.65, dir: -1 as const, speed: 13.8, posOffset: -64 },
      { type: 'motorcycle' as const, laneOffset: -4.45, dir: -1 as const, speed: 14.5, posOffset: 12 },
      { type: 'cng' as const, laneOffset: -1.9, dir: -1 as const, speed: 12.2, posOffset: -46 },
      { type: 'cng' as const, laneOffset: -2.0, dir: -1 as const, speed: 11.4, posOffset: 62 },
      { type: 'rickshaw' as const, laneOffset: 5.75, dir: 1 as const, speed: 5.4, posOffset: -42 },
      { type: 'rickshaw' as const, laneOffset: 5.45, dir: 1 as const, speed: 4.9, posOffset: 16 },
      { type: 'rickshaw' as const, laneOffset: 5.85, dir: 1 as const, speed: 5.8, posOffset: 58 },
      { type: 'rickshaw' as const, laneOffset: 5.55, dir: 1 as const, speed: 5.1, posOffset: -84 },
      { type: 'truck' as const, laneOffset: 2.55, dir: 1 as const, speed: 6.7, posOffset: -60 },
      { type: 'bus' as const, laneOffset: 2.65, dir: 1 as const, speed: 7.6, posOffset: 28 },
      { type: 'leguna' as const, laneOffset: 2.4, dir: 1 as const, speed: 9.0, posOffset: -90 },
      { type: 'car' as const, laneOffset: 2.1, dir: 1 as const, speed: 11.6, posOffset: -10 },
      { type: 'car' as const, laneOffset: 2.2, dir: 1 as const, speed: 10.6, posOffset: 68 },
      { type: 'motorcycle' as const, laneOffset: 1.65, dir: 1 as const, speed: 14.2, posOffset: -50 },
      { type: 'motorcycle' as const, laneOffset: 4.45, dir: 1 as const, speed: 13.6, posOffset: 44 },
      { type: 'cng' as const, laneOffset: 1.9, dir: 1 as const, speed: 12.4, posOffset: -24 },
      { type: 'cng' as const, laneOffset: 2.0, dir: 1 as const, speed: 11.8, posOffset: 82 },
    ];

    const xConfigs = [
      { type: 'rickshaw' as const, laneOffset: -5.75, dir: 1 as const, speed: 5.3, posOffset: -82 },
      { type: 'rickshaw' as const, laneOffset: -5.45, dir: 1 as const, speed: 4.7, posOffset: -22 },
      { type: 'rickshaw' as const, laneOffset: -5.85, dir: 1 as const, speed: 5.6, posOffset: 48 },
      { type: 'truck' as const, laneOffset: -2.55, dir: 1 as const, speed: 6.8, posOffset: -52 },
      { type: 'bus' as const, laneOffset: -2.65, dir: 1 as const, speed: 7.8, posOffset: 32 },
      { type: 'car' as const, laneOffset: -2.1, dir: 1 as const, speed: 11.2, posOffset: -12 },
      { type: 'car' as const, laneOffset: -2.2, dir: 1 as const, speed: 10.8, posOffset: 88 },
      { type: 'motorcycle' as const, laneOffset: -1.65, dir: 1 as const, speed: 13.9, posOffset: -70 },
      { type: 'motorcycle' as const, laneOffset: -4.45, dir: 1 as const, speed: 14.6, posOffset: 14 },
      { type: 'cng' as const, laneOffset: -1.9, dir: 1 as const, speed: 12.0, posOffset: -32 },
      { type: 'leguna' as const, laneOffset: -2.4, dir: 1 as const, speed: 9.2, posOffset: 74 },
      { type: 'rickshaw' as const, laneOffset: 5.75, dir: -1 as const, speed: 5.1, posOffset: -64 },
      { type: 'rickshaw' as const, laneOffset: 5.45, dir: -1 as const, speed: 5.6, posOffset: 18 },
      { type: 'rickshaw' as const, laneOffset: 5.85, dir: -1 as const, speed: 4.8, posOffset: 84 },
      { type: 'truck' as const, laneOffset: 2.55, dir: -1 as const, speed: 6.7, posOffset: 52 },
      { type: 'bus' as const, laneOffset: 2.65, dir: -1 as const, speed: 7.7, posOffset: -36 },
      { type: 'car' as const, laneOffset: 2.1, dir: -1 as const, speed: 11.5, posOffset: -14 },
      { type: 'motorcycle' as const, laneOffset: 1.65, dir: -1 as const, speed: 14.0, posOffset: 62 },
      { type: 'cng' as const, laneOffset: 1.9, dir: -1 as const, speed: 11.8, posOffset: 24 },
      { type: 'leguna' as const, laneOffset: 2.4, dir: -1 as const, speed: 9.0, posOffset: -78 },
    ];

    const halfLengthByType: Record<TrafficVehicle['vehicleType'], number> = {
      truck: 3.2,
      bus: 4.15,
      leguna: 2.35,
      car: 1.9,
      cng: 1.25,
      rickshaw: 1.1,
      motorcycle: 0.9,
    };

    const buildVehicleMesh = (type: TrafficVehicle['vehicleType'], seed: number): THREE.Group => {
      let raw: THREE.Group;
      if (type === 'truck') raw = createDhakaTruckModel(this.textures, seed % 5);
      else if (type === 'bus') raw = createDhakaBusModel(this.textures);
      else if (type === 'leguna') raw = createLegunaModel(this.textures);
      else if (type === 'car') raw = createDhakaCarModel(this.textures, seed % 5);
      else if (type === 'motorcycle') raw = createDhakaMotorcycleModel(this.textures, seed % 4);
      else if (type === 'cng') raw = createCngModel(this.textures);
      else raw = createTrafficRickshawModel(this.textures, seed);

      const batched = mergeStaticGroupByMaterial(raw, batchCache, false);
      batched.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          (obj as THREE.Mesh).castShadow = false;
        }
      });
      return batched;
    };

    const assignPersonality = (
      type: TrafficVehicle['vehicleType'],
      seed: number
    ): TrafficPersonality => {
      if (type === 'bus' || type === 'truck' || type === 'leguna') return 'blocker';
      if (type === 'motorcycle' || type === 'cng') return 'weaver';
      if (type === 'car') return seed % 2 === 0 ? 'interceptor' : 'cautious';
      return 'cautious';
    };
    const isSignalRunnerType = (type: TrafficVehicle['vehicleType'], seed: number): boolean =>
      type === 'leguna' ||
      type === 'motorcycle' ||
      ((type === 'bus' || type === 'cng') && seed % 2 === 0);

    zConfigs.forEach((cfg, i) => {
      const mesh = buildVehicleMesh(cfg.type, i);
      mesh.position.set(cfg.laneOffset, 0, cfg.posOffset);
      mesh.rotation.y = cfg.dir === -1 ? 0 : Math.PI;
      this.scene.add(mesh);

      const spec = VEHICLE_COMBAT_SPECS[cfg.type];
      this.traffic.push({
        mesh,
        vehicleType: cfg.type,
        halfLen: halfLengthByType[cfg.type],
        isBus: cfg.type === 'bus',
        isTruck: cfg.type === 'truck',
        axis: 'Z',
        aveBase: 0,
        baseLaneOffset: cfg.laneOffset,
        laneOffset: cfg.laneOffset,
        targetLaneOffset: cfg.laneOffset,
        baseSpeed: cfg.speed,
        currentSpeed: cfg.speed,
        direction: cfg.dir,
        nearMissAwarded: false,
        hitCooldown: 0,
        hornCooldown: 1.5 + Math.random() * 4.5,
        stoppedAtLight: false,
        overtakeCooldown: 2.0 + Math.random() * 5.0,
        avoidTimer: 0,
        swayPhase: Math.random() * Math.PI * 2,
        personality: assignPersonality(cfg.type, i),
        behaviorTimer: 1.5 + (i % 5) * 1.1,
        signalRunner: isSignalRunnerType(cfg.type, i),
        hp: spec.maxHp,
        maxHp: spec.maxHp,
        mass: spec.mass,
        wrecked: false,
        wreckTimer: 0,
        impactVelX: 0,
        impactVelZ: 0,
        spinVel: 0,
        tiltRoll: 0,
        tiltPitch: 0,
        damageSmokeAcc: 0,
        isGridlocked: false,
      });
    });

    xConfigs.forEach((cfg, i) => {
      const mesh = buildVehicleMesh(cfg.type, i + 3);
      mesh.position.set(cfg.posOffset, 0, cfg.laneOffset);
      mesh.rotation.y = cfg.dir === 1 ? -Math.PI / 2 : Math.PI / 2;
      this.scene.add(mesh);

      const spec = VEHICLE_COMBAT_SPECS[cfg.type];
      this.traffic.push({
        mesh,
        vehicleType: cfg.type,
        halfLen: halfLengthByType[cfg.type],
        isBus: cfg.type === 'bus',
        isTruck: cfg.type === 'truck',
        axis: 'X',
        aveBase: 0,
        baseLaneOffset: cfg.laneOffset,
        laneOffset: cfg.laneOffset,
        targetLaneOffset: cfg.laneOffset,
        baseSpeed: cfg.speed,
        currentSpeed: cfg.speed,
        direction: cfg.dir,
        nearMissAwarded: false,
        hitCooldown: 0,
        hornCooldown: 2.0 + Math.random() * 5.0,
        stoppedAtLight: false,
        overtakeCooldown: 2.5 + Math.random() * 5.0,
        avoidTimer: 0,
        swayPhase: Math.random() * Math.PI * 2,
        personality: assignPersonality(cfg.type, i + 3),
        behaviorTimer: 1.8 + (i % 5) * 1.0,
        signalRunner: isSignalRunnerType(cfg.type, i + 3),
        hp: spec.maxHp,
        maxHp: spec.maxHp,
        mass: spec.mass,
        wrecked: false,
        wreckTimer: 0,
        impactVelX: 0,
        impactVelZ: 0,
        spinVel: 0,
        tiltRoll: 0,
        tiltPitch: 0,
        damageSmokeAcc: 0,
        isGridlocked: false,
      });
    });

    // 5. Animated Diverse Dhaka NPCs (Gramin, Smart, City-Style, Murubbi, Feriwala, Borka) with Multi-State AI & Jaywalking
    for (let i = 0; i < 52; i++) {
      const rig = createDiverseDhakaNpcModel(i, this.textures);
      const isCrosser = i >= 44;
      const axis: 'Z' | 'X' = isCrosser ? (i % 2 === 0 ? 'X' : 'Z') : i < 22 ? 'Z' : 'X';
      const side: -1 | 1 = i % 2 === 0 ? -1 : 1;
      const offset = -90 + (i % 22) * 8.4;
      // Clear inner footpath lane between guardrails/poles (8.75..9.1m) and stalls (10.45m+)
      const laneLateral = 9.45 + (i % 3) * 0.25;
      const baseY = isCrosser ? 0.02 : 0.26;
      const initialJaywalk = !isCrosser && (i === 5 || i === 14 || i === 27 || i === 38);
      const jaywalkLatPos = side * laneLateral;

      if (isCrosser) {
        const crossOffset = side * 9.5; // Intersection Zebra Crossings
        const walkPos = ((i - 44) - 3.5) * 2.1;
        if (axis === 'X') {
          rig.root.position.set(walkPos, baseY, crossOffset);
          rig.root.rotation.y = rig.direction === 1 ? -Math.PI / 2 : Math.PI / 2;
        } else {
          rig.root.position.set(crossOffset, baseY, walkPos);
          rig.root.rotation.y = rig.direction === 1 ? Math.PI : 0;
        }
      } else if (axis === 'Z') {
        rig.root.position.set(jaywalkLatPos, baseY, offset);
        rig.root.rotation.y = rig.direction === 1 ? Math.PI : 0;
      } else {
        rig.root.position.set(offset, baseY, jaywalkLatPos);
        rig.root.rotation.y = rig.direction === 1 ? -Math.PI / 2 : Math.PI / 2;
      }
      this.scene.add(rig.root);
      this.pedestrians.push({
        rig,
        axis,
        side,
        aveBase: 0,
        isCrosser,
        laneLateral,
        baseY,
        posY: baseY,
        fallenTimer: 0,
        hitCooldown: 0,
        knockVelX: 0,
        knockVelZ: 0,
        knockVelY: 0,
        knockSpin: 0,
        fallTiltX: 0,
        fallYaw: rig.root.rotation.y,
        stridePhase: (i * 1.37) % (Math.PI * 2),
        currentYaw: rig.root.rotation.y,
        targetYaw: rig.root.rotation.y,
        aiState: initialJaywalk ? 'JAYWALK' : 'WALK_SIDEWALK',
        stateTimer: initialJaywalk ? 6.0 : 0,
        decisionCooldown: 1.0 + (i % 7) * 0.55,
        medianWaitTimer: 0,
        jaywalkLatPos,
        jaywalkTargetLat: -side * laneLateral,
        jaywalkSpeed: rig.archetype === 'smart' || rig.archetype === 'city_style' ? 2.15 : 2.85,
        jaywalkDistracted: rig.archetype === 'smart' || rig.archetype === 'city_style',
        scatterX: 0,
        scatterZ: 0,
      });
    }

    // Animated Circling Dhaka Crows, Colourful Sky Kites & Curbside Street Pigeons ("কাক, ঘুড়ি ও কবুতর")
    this.crows = createDhakaCrowFlock(14);
    this.crows.forEach((c) => this.scene.add(c.root));
    this.kites = createDhakaKiteFlock(7);
    this.kites.forEach((k) => this.scene.add(k.root));
    this.pigeons = createDhakaPigeonFlock(14);
    this.pigeons.forEach((p) => this.scene.add(p.root));

    // 6. Street Pickups (Biryani & Chai across N-S and E-W avenues)
    const pickupStarts: Array<[number, number]> = [
      [-3.5, -36],
      [3.5, -82],
      [-36, 3.2],
      [48, -3.2],
      [-3.2, 54],
      [3.2, -124],
    ];
    pickupStarts.forEach(([px, pz], i) => {
      const kind: 'biryani' | 'chai' = i % 2 === 0 ? 'chai' : 'biryani';
      const pMesh = createPickupModel(kind);
      pMesh.position.set(px, 0, pz);
      this.scene.add(pMesh);
      this.pickups.push({ mesh: pMesh, kind, active: true });
    });

    // 6b. Dynamic Road Hazards Pool (Balanced count of 7 well-spaced Potholes, Construction Debris & WASA Excavations)
    const hazardBatchCache = createBatchMaterialCache();
    const hazardKinds: RoadHazardKind[] = [
      'pothole',
      'excavation',
      'debris',
      'pothole',
      'debris',
      'excavation',
      'pothole',
    ];
    for (let i = 0; i < hazardKinds.length; i++) {
      const kind = hazardKinds[i];
      const rawHazard = createRoadHazardModel(kind, i);
      const batchedHazard = mergeStaticGroupByMaterial(rawHazard, hazardBatchCache, false);
      batchedHazard.traverse((obj) => {
        obj.castShadow = false;
      });
      this.scene.add(batchedHazard);

      const entry: RoadHazardEntry = {
        mesh: batchedHazard,
        kind,
        axis: 'Z',
        aveBase: 0,
        laneOffset: -2.4,
        hitRadiusSq: kind === 'pothole' ? 1.85 : kind === 'excavation' ? 2.15 : 2.35,
        nearMissRadiusSq: kind === 'pothole' ? 6.8 : 7.8,
        hitCooldown: 0,
        dodged: false,
        active: true,
      };
      this.placeHazardAtInitialSlot(entry, i);
      this.roadHazards.push(entry);
    }

    // 7. Instanced Debris (Zero GC)
    const debGeo = new THREE.BoxGeometry(0.26, 0.16, 0.38);
    const debMat = new THREE.MeshStandardMaterial({ roughness: 0.55, metalness: 0.2 });
    this.debrisInstanced = new THREE.InstancedMesh(debGeo, debMat, this.maxDebris);
    this.debrisInstanced.frustumCulled = false;

    const veggiePalette = [
      0x581c87,
      0xea580c,
      0xdc2626,
      0x16a34a,
      0xa16207,
      0xfacc15,
      0xd97706,
      0x94a3b8,
    ];

    for (let i = 0; i < this.maxDebris; i++) {
      _dummyObj.position.set(0, -50, 0);
      _dummyObj.scale.setScalar(0);
      _dummyObj.updateMatrix();
      this.debrisInstanced.setMatrixAt(i, _dummyObj.matrix);
      _colorTmp.setHex(veggiePalette[i % veggiePalette.length]);
      this.debrisInstanced.setColorAt(i, _colorTmp);

      this.debrisPool.push({
        active: false,
        pos: new THREE.Vector3(0, -50, 0),
        vel: new THREE.Vector3(),
        rot: new THREE.Euler(),
        rotVel: new THREE.Vector3(),
        scale: 1,
        life: 0,
        maxLife: 1,
      });
    }
    this.debrisInstanced.instanceMatrix.needsUpdate = true;
    if (this.debrisInstanced.instanceColor) {
      this.debrisInstanced.instanceColor.needsUpdate = true;
    }
    this.scene.add(this.debrisInstanced);

    // 8. Reusable 3D Speech Bubble Sprite Pool (Bangla Scolding / Galagali & Protest Slogans)
    for (let i = 0; i < 14; i++) {
      const mat = new THREE.SpriteMaterial({
        map: this.textures.npcScoldBubbles[0],
        transparent: true,
        opacity: 1,
        depthWrite: false,
        depthTest: false,
      });
      const sprite = new THREE.Sprite(mat);
      sprite.visible = false;
      sprite.renderOrder = 25;
      sprite.scale.set(2.8, 0.96, 1);
      this.scene.add(sprite);
      this.speechPool.push({
        sprite,
        active: false,
        targetObj: null,
        yOffset: 2.0,
        life: 0,
        maxLife: 2.8,
        baseScaleX: 2.8,
        baseScaleY: 0.96,
      });
    }

    // 9. Animated Roadside Street Food Carts & Vendors ("চলমান ফুচকা, চানাচুর, সিঙ্গারা ও কেতলি চা-ওয়ালা")
    const vendorKinds: AnimatedVendorKind[] = ['fuchka', 'chanachur', 'singara', 'kettle_cha'];
    for (let i = 0; i < 12; i++) {
      const kind = vendorKinds[i % vendorKinds.length];
      const rig = createAnimatedVendorCartModel(kind, this.textures);
      this.scene.add(rig.root);
      const entry: AnimatedVendorEntry = {
        rig,
        kind,
        axis: i % 2 === 0 ? 'Z' : 'X',
        side: i % 4 < 2 ? -1 : 1,
        aveBase: 0,
        along: -30,
        reactTimer: 0,
        reactCooldown: 0,
        phase: i * 1.4,
      };
      this.placeVendorCartAtInitialSlot(entry, i);
      this.animatedVendors.push(entry);
    }

    // 10. Pre-warmed 56-NPC Instanced Protest / Andolon Rally Rig (Zero runtime spawn hitch!)
    this.protestRig = createProtestRallyModel(this.textures);
    this.protestRig.root.visible = false;
    this.scene.add(this.protestRig.root);
  }

  private initBrokenParts(): void {
    const r = this.rickshaw;
    const parts: THREE.Object3D[] = [
      r.hoodGroup,
      r.steeringColumn,
      r.frontWheel,
      r.rearWheelL,
      r.rearWheelR,
    ];
    this.brokenParts = parts.map((mesh, idx) => ({
      mesh,
      restPos: mesh.position.clone(),
      restRot: mesh.rotation.clone(),
      vx: 0,
      vy: 0,
      vz: 0,
      rvx: 0,
      rvy: 0,
      rvz: 0,
      floorY: idx <= 1 ? 0.32 : 0.44,
    }));
  }

  public setDriver(driverId: DriverId, playBellSound = true): void {
    this.selectedDriverId = driverId;
    if (this.driver) {
      this.rickshaw.driverSlot.remove(this.driver.root);
    }
    const profile = DRIVER_PROFILES[driverId];
    this.driver = createDriverModel(profile, this.textures);
    this.rickshaw.driverSlot.add(this.driver.root);

    if (playBellSound) {
      soundEngine.playBell();
      this.bellJiggleTimer = 0.35;
    }
  }

  public setCameraMode(mode: CameraMode): void {
    this.cameraMode = mode;
  }

  public setAutoWeather(enabled: boolean): void {
    this.autoWeather = enabled;
    if (enabled) {
      this.weatherChangeTimer = 30 + Math.random() * 14;
      this.rollRandomWeather(this.phase === GamePhase.PLAYING);
    } else {
      this.emitHudSnapshot();
    }
  }

  public rollRandomWeather(announce = true): void {
    const options: WeatherType[] = ['SUNNY', 'CLOUDY', 'RAINY', 'GOLDEN', 'NIGHT'];
    const pool = options.filter((w) => w !== this.weather);
    const next = pool[Math.floor(Math.random() * pool.length)];
    this.weatherChangeTimer = 34 + Math.random() * 16;
    this.applyWeather(next, announce);
  }

  public applyWeather(weather: WeatherType, announce = false): void {
    this.weather = weather;
    this.lightningFlashTimer = 0;

    if (weather === 'SUNNY') {
      soundEngine.stopRainSound();
      this.scene.background = new THREE.Color(0xbce0fa);
      (this.scene.fog as THREE.FogExp2).color.setHex(0xd6e8f8);
      (this.scene.fog as THREE.FogExp2).density = 0.0018;
      this.renderer.toneMappingExposure = 1.1;
      this.scene.environmentIntensity = 0.76;

      this.hemiLight.color.setHex(0xdbeafe);
      this.hemiLight.groundColor.setHex(0x8a725a);
      this.hemiLight.intensity = 1.24;
      this.sunLight.color.setHex(0xffe7bd);
      this.sunLight.intensity = 2.85;
      this.sunOffset.set(28, 44, 22);
      this.rimLight.color.setHex(0x93c5fd);
      this.rimLight.intensity = 0.54;
      this.rickshaw.headlightSpot.intensity = 0;
      this.roadGrip = 1.0;

      if (this.skyUniforms) {
        this.skyUniforms.uZenithColor.value.setHex(0x2563eb);
        this.skyUniforms.uMidColor.value.setHex(0x6fb7f0);
        this.skyUniforms.uHorizonColor.value.setHex(0xfce7c8);
        this.skyUniforms.uSunDir.value.set(28, 44, 22).normalize();
        this.skyUniforms.uSunGlow.value = 0.68;
        this.skyUniforms.uNightAmount.value = 0.0;
      }

      if (this.ambientMotesMat) {
        this.ambientMotesMat.color.setHex(0xfde68a);
        this.ambientMotesMat.opacity = 0.52;
      }
      if (this.rainLines) this.rainLines.visible = false;

      if (this.cloudMat) {
        this.cloudMat.color.setHex(0xffffff);
        this.cloudMat.opacity = 0.72;
      }
      for (const c of this.clouds) {
        c.mesh.visible = !c.overcastOnly;
      }
      if (this.roadShaderUniforms) {
        this.roadShaderUniforms.uWetness.value = 0.0;
      }
      (this.rickshaw.headlightBulb.material as THREE.MeshStandardMaterial).color.setHex(0xcbd5e1);
      (this.rickshaw.tailLampBulb.material as THREE.MeshStandardMaterial).color.setHex(0x7f1d1d);

      for (const cell of this.cells) {
        for (const am of cell.asphaltMats) {
          am.color.setHex(am.map ? 0xffffff : 0x262d37);
          am.roughness = 0.88;
          am.metalness = 0.02;
          am.envMapIntensity = 0.05;
        }
      }
    } else if (weather === 'RAINY') {
      // Dhaka Monsoon Rain (dark storm clouds, slanted rain, thunder/lightning, authentic dark damp tarmac + rainwater puddles)
      if (this.phase === GamePhase.PLAYING) {
        soundEngine.startRainSound();
      } else {
        soundEngine.stopRainSound();
      }
      this.nextThunderTimer = 3.5 + Math.random() * 5.5;

      this.scene.background = new THREE.Color(0x4b5c70);
      (this.scene.fog as THREE.FogExp2).color.setHex(0x627387);
      (this.scene.fog as THREE.FogExp2).density = 0.0044;
      this.renderer.toneMappingExposure = 0.96;
      this.scene.environmentIntensity = 0.42;

      this.hemiLight.color.setHex(0xa8bdd4);
      this.hemiLight.groundColor.setHex(0x25303f);
      this.hemiLight.intensity = 0.96;
      this.sunLight.color.setHex(0xcbd5e1);
      this.sunLight.intensity = 0.72;
      this.sunOffset.set(14, 48, 10);
      this.rimLight.color.setHex(0x93c5fd);
      this.rimLight.intensity = 0.52;
      this.rickshaw.headlightSpot.intensity = 1.65;
      this.roadGrip = 0.76;

      if (this.skyUniforms) {
        this.skyUniforms.uZenithColor.value.setHex(0x1f2937);
        this.skyUniforms.uMidColor.value.setHex(0x435469);
        this.skyUniforms.uHorizonColor.value.setHex(0x5f7186);
        this.skyUniforms.uSunDir.value.set(14, 48, 10).normalize();
        this.skyUniforms.uSunGlow.value = 0.05;
        this.skyUniforms.uNightAmount.value = 0.0;
      }

      if (this.ambientMotesMat) {
        this.ambientMotesMat.color.setHex(0xe2e8f0);
        this.ambientMotesMat.opacity = 0.42;
      }
      if (this.rainLines) this.rainLines.visible = true;

      if (this.cloudMat) {
        this.cloudMat.color.setHex(0x64748b);
        this.cloudMat.opacity = 0.95;
      }
      for (const c of this.clouds) {
        c.mesh.visible = true;
      }
      if (this.roadShaderUniforms) {
        this.roadShaderUniforms.uWetness.value = 1.0;
      }
      (this.rickshaw.headlightBulb.material as THREE.MeshStandardMaterial).color.setHex(0xfef3c7);
      (this.rickshaw.tailLampBulb.material as THREE.MeshStandardMaterial).color.setHex(0xb91c1c);

      for (const cell of this.cells) {
        for (const am of cell.asphaltMats) {
          am.color.setHex(am.map ? 0x56606b : 0x10141a);
          am.roughness = 0.72;
          am.metalness = 0.04;
          am.envMapIntensity = 0.11;
        }
      }
    } else if (weather === 'GOLDEN') {
      // Dhaka Golden-Hour Bikel / Sunset glow
      soundEngine.stopRainSound();
      this.scene.background = new THREE.Color(0xf6be88);
      (this.scene.fog as THREE.FogExp2).color.setHex(0xf1c295);
      (this.scene.fog as THREE.FogExp2).density = 0.0024;
      this.renderer.toneMappingExposure = 1.07;
      this.scene.environmentIntensity = 0.74;

      this.hemiLight.color.setHex(0xfde68a);
      this.hemiLight.groundColor.setHex(0x785038);
      this.hemiLight.intensity = 1.2;
      this.sunLight.color.setHex(0xffb56b);
      this.sunLight.intensity = 2.7;
      this.sunOffset.set(42, 18, -28);
      this.rimLight.color.setHex(0xfb923c);
      this.rimLight.intensity = 0.78;
      this.rickshaw.headlightSpot.intensity = 0.85;
      this.roadGrip = 0.96;

      if (this.skyUniforms) {
        this.skyUniforms.uZenithColor.value.setHex(0x1e3a8a);
        this.skyUniforms.uMidColor.value.setHex(0xd97706);
        this.skyUniforms.uHorizonColor.value.setHex(0xfdba74);
        this.skyUniforms.uSunDir.value.set(42, 18, -28).normalize();
        this.skyUniforms.uSunGlow.value = 0.95;
        this.skyUniforms.uNightAmount.value = 0.18;
      }

      if (this.ambientMotesMat) {
        this.ambientMotesMat.color.setHex(0xfbbf24);
        this.ambientMotesMat.opacity = 0.62;
      }
      if (this.rainLines) this.rainLines.visible = false;

      if (this.cloudMat) {
        this.cloudMat.color.setHex(0xfed7aa);
        this.cloudMat.opacity = 0.78;
      }
      for (const c of this.clouds) {
        c.mesh.visible = !c.overcastOnly;
      }
      if (this.roadShaderUniforms) {
        this.roadShaderUniforms.uWetness.value = 0.06;
      }
      (this.rickshaw.headlightBulb.material as THREE.MeshStandardMaterial).color.setHex(0xe2d7a7);
      (this.rickshaw.tailLampBulb.material as THREE.MeshStandardMaterial).color.setHex(0x991b1b);

      for (const cell of this.cells) {
        for (const am of cell.asphaltMats) {
          am.color.setHex(am.map ? 0xf2e7dc : 0x262b33);
          am.roughness = 0.84;
          am.metalness = 0.03;
          am.envMapIntensity = 0.05;
        }
      }
    } else if (weather === 'NIGHT') {
      // Dhaka Night City Vibe (indigo moonlit sky + stars, glowing amber streetlamp pools & halos, bright headlight beam, fairy lights)
      soundEngine.stopRainSound();
      this.scene.background = new THREE.Color(0x0b132b);
      (this.scene.fog as THREE.FogExp2).color.setHex(0x111c36);
      (this.scene.fog as THREE.FogExp2).density = 0.0029;
      this.renderer.toneMappingExposure = 1.08;
      this.scene.environmentIntensity = 0.42;

      this.hemiLight.color.setHex(0x7c8ea6);
      this.hemiLight.groundColor.setHex(0x263142);
      this.hemiLight.intensity = 0.95;
      this.sunLight.color.setHex(0x9cb8e8);
      this.sunLight.intensity = 1.15;
      this.sunOffset.set(-24, 42, -18);
      this.rimLight.color.setHex(0xf59e0b);
      this.rimLight.intensity = 0.36;
      this.rickshaw.headlightSpot.intensity = 2.6;
      (this.rickshaw.headlightBulb.material as THREE.MeshStandardMaterial).color.setHex(0xfde68a);
      this.roadGrip = 0.94;

      if (this.skyUniforms) {
        this.skyUniforms.uZenithColor.value.setHex(0x050914);
        this.skyUniforms.uMidColor.value.setHex(0x101c3a);
        this.skyUniforms.uHorizonColor.value.setHex(0x1e293b);
        this.skyUniforms.uSunDir.value.set(-24, 42, -18).normalize();
        this.skyUniforms.uSunGlow.value = 0.28;
        this.skyUniforms.uNightAmount.value = 1.0;
      }

      if (this.ambientMotesMat) {
        this.ambientMotesMat.color.setHex(0xd4b86a);
        this.ambientMotesMat.opacity = 0.32;
      }
      if (this.rainLines) this.rainLines.visible = false;

      if (this.cloudMat) {
        this.cloudMat.color.setHex(0x334155);
        this.cloudMat.opacity = 0.56;
      }
      for (const c of this.clouds) {
        c.mesh.visible = !c.overcastOnly;
      }
      if (this.roadShaderUniforms) {
        this.roadShaderUniforms.uWetness.value = 0.22;
      }
      (this.rickshaw.tailLampBulb.material as THREE.MeshStandardMaterial).color.setHex(0xdc2626);

      for (const cell of this.cells) {
        for (const am of cell.asphaltMats) {
          am.color.setHex(am.map ? 0x8694a4 : 0x161b24);
          am.roughness = 0.78;
          am.metalness = 0.04;
          am.envMapIntensity = 0.09;
        }
      }
    } else {
      // Monsoon overcast Cloudy Dhaka daylight (heavy overcast clouds + matte dark damp tarmac without sky glare)
      soundEngine.stopRainSound();
      this.scene.background = new THREE.Color(0x8899ad);
      (this.scene.fog as THREE.FogExp2).color.setHex(0x98a8ba);
      (this.scene.fog as THREE.FogExp2).density = 0.0033;
      this.renderer.toneMappingExposure = 0.96;
      this.scene.environmentIntensity = 0.44;

      this.hemiLight.color.setHex(0xc4d0de);
      this.hemiLight.groundColor.setHex(0x3a4452);
      this.hemiLight.intensity = 1.06;
      this.sunLight.color.setHex(0xd5dfe9);
      this.sunLight.intensity = 0.98;
      this.sunOffset.set(16, 46, 12);
      this.rimLight.color.setHex(0x94a3b8);
      this.rimLight.intensity = 0.42;
      this.rickshaw.headlightSpot.intensity = 0.48;
      this.roadGrip = 0.9;

      if (this.skyUniforms) {
        this.skyUniforms.uZenithColor.value.setHex(0x475569);
        this.skyUniforms.uMidColor.value.setHex(0x76889c);
        this.skyUniforms.uHorizonColor.value.setHex(0x9aa8b8);
        this.skyUniforms.uSunDir.value.set(16, 46, 12).normalize();
        this.skyUniforms.uSunGlow.value = 0.12;
        this.skyUniforms.uNightAmount.value = 0.0;
      }

      if (this.ambientMotesMat) {
        this.ambientMotesMat.color.setHex(0xdbeafe);
        this.ambientMotesMat.opacity = 0.34;
      }
      if (this.rainLines) this.rainLines.visible = false;

      if (this.cloudMat) {
        this.cloudMat.color.setHex(0xb0bccb);
        this.cloudMat.opacity = 0.92;
      }
      for (const c of this.clouds) {
        c.mesh.visible = true;
      }
      if (this.roadShaderUniforms) {
        this.roadShaderUniforms.uWetness.value = 0.25;
      }
      (this.rickshaw.headlightBulb.material as THREE.MeshStandardMaterial).color.setHex(0xcbd5e1);
      (this.rickshaw.tailLampBulb.material as THREE.MeshStandardMaterial).color.setHex(0x7f1d1d);

      for (const cell of this.cells) {
        for (const am of cell.asphaltMats) {
          am.color.setHex(am.map ? 0x8e96a0 : 0x191d24);
          am.roughness = 0.88;
          am.metalness = 0.02;
          am.envMapIntensity = 0.05;
        }
      }
    }

    this.rickshaw.headlightSpot.visible = this.rickshaw.headlightSpot.intensity > 0;

    if (this.skylineMat) {
      const skylineHex =
        weather === 'NIGHT'
          ? 0x0e172a
          : weather === 'RAINY'
            ? 0x3b4858
            : weather === 'GOLDEN'
              ? 0x9c6e63
              : weather === 'CLOUDY'
                ? 0x627386
                : 0x7b95b0;
      this.skylineMat.color.setHex(skylineHex);
    }

    const bulbHex =
      weather === 'NIGHT'
        ? 0xe8d084
        : weather === 'SUNNY'
          ? 0x64748b
          : weather === 'RAINY'
            ? 0xd9a84e
            : 0xc8b578;
    for (const cell of this.cells) {
      for (const bulb of cell.lampBulbs) {
        (bulb.material as THREE.MeshStandardMaterial).color.setHex(bulbHex);
      }
    }

    if (announce) {
      const meta = WEATHER_LABELS_BN[weather];
      const emoji =
        weather === 'NIGHT'
          ? '🌙'
          : weather === 'RAINY'
            ? '🌧️'
            : weather === 'GOLDEN'
              ? '🌇'
              : weather === 'CLOUDY'
                ? '☁️'
                : '☀️';
      this.emitPopup(`${emoji} ঢাকার আবহাওয়া: ${meta.nameBn}`, meta.descBn, 'turbo');
    }

    this.emitHudSnapshot();
  }

  public startGame(): void {
    soundEngine.init();
    soundEngine.playGameStartVoice();
    soundEngine.startAmbience();
    window.setTimeout(() => {
      if (this.phase === GamePhase.PLAYING) {
        soundEngine.playDipjolVoice();
      }
    }, 1800);
    this.resetWorldForRun();
    this.phase = GamePhase.PLAYING;
    if (this.autoWeather) {
      this.rollRandomWeather(false);
    } else if (this.weather === 'RAINY') {
      soundEngine.startRainSound();
    }
    this.callbacks.onPhaseChange(GamePhase.PLAYING);
    this.emitHudSnapshot();
  }

  public togglePause(): void {
    if (this.phase === GamePhase.PLAYING) {
      this.phase = GamePhase.PAUSED;
      soundEngine.stopRainSound();
      this.callbacks.onPhaseChange(GamePhase.PAUSED);
    } else if (this.phase === GamePhase.PAUSED) {
      this.phase = GamePhase.PLAYING;
      if (this.weather === 'RAINY') {
        soundEngine.startRainSound();
      }
      this.clock.getDelta();
      this.callbacks.onPhaseChange(GamePhase.PLAYING);
    }
  }

  public returnToMenu(): void {
    soundEngine.stopAmbience();
    soundEngine.stopRainSound();
    this.resetWorldForRun();
    this.phase = GamePhase.MENU;
    this.callbacks.onPhaseChange(GamePhase.MENU);
    this.emitHudSnapshot();
  }

  private resetWorldForRun(): void {
    soundEngine.stopCaughtVoice();
    this.speed = 0;
    this.lateralVel = 0;
    this.angularVel = 0;
    this.steerAngle = 0;
    this.yaw = 0;
    this.pitchAngle = 0;
    this.bounceHeight = 0;
    this.bounceVel = 0;
    this.cameraShake = 0;
    this.curbHitCooldown = 0;
    this.money = 0;
    this.health = 100;
    this.wantedLevel = 0;
    this.combo = 0;
    this.comboTimer = 0;
    this.stallsSmashed = 0;
    this.pedHits = 0;
    this.distanceMeters = 0;
    this.bellCooldown = 0;
    this.turboTimer = 0;
    this.invincibleTimer = 0;
    this.jhalMuriTimer = 0;
    this.speedBumpCooldown = 0;
    this.lastPlayerGridX = 0;
    this.lastPlayerGridZ = 0;
    this.accidentCamTimer = 0;
    this.accidentRollTarget = 0;
    this.mobChaseCamBlend = 0;
    this.closestMobDist = Infinity;
    this.currentCamRoll = 0;
    this.activeNews = undefined;
    this.activeNewsTimer = 0;
    this.newsCooldown = 0;
    this.lastChaseNewsAt = 0;
    this.gridlockActive = false;
    this.gridlockCooldown = 16;
    this.gridlockTimer = 0;
    this.gridlockHitCount = 0;

    this.replayActive = false;
    this.stallHighlights = [];
    this.topReplayClips = [];
    this.replayClipIdx = 0;
    this.replayClipTime = 0;
    this.replayImpactTriggered = false;
    this.replaySavedState = null;
    if (this.camera && Math.abs(this.camera.fov - 60) > 0.1) {
      this.camera.fov = 60;
      this.camera.updateProjectionMatrix();
    }
    for (const tr of this.traffic) {
      tr.mesh.visible = true;
    }
    for (const p of this.pedestrians) {
      p.rig.root.visible = true;
    }

    for (const slot of this.speechPool) {
      slot.active = false;
      slot.targetObj = null;
      slot.sprite.visible = false;
    }

    this.reassembleRickshaw();
    this.rickshaw.root.position.set(0, 0, 0);
    this.rickshaw.root.rotation.set(0, 0, 0);
    this.rickshaw.chassisTilt.rotation.set(0, 0, 0);
    this.rickshaw.chassisTilt.position.y = 0;
    this.rickshaw.steeringColumn.rotation.set(0, 0, 0);
    this.rickshaw.turboFlameL.visible = false;
    this.rickshaw.turboFlameR.visible = false;
    this.rickshaw.invincibleAura.visible = false;
    this.cityGround.position.set(0, -0.02, 0);
    if (this.skyDome) {
      this.skyDome.position.set(0, 0, 0);
    }
    this.metroTrainZ = -58;
    if (this.metroTrain) {
      this.metroTrain.position.set(2.0, 10.42, this.metroTrainZ);
      this.metroTrain.visible = true;
    }
    this.metroTrainBZ = 74;
    if (this.metroTrainB) {
      this.metroTrainB.position.set(-2.0, 10.42, this.metroTrainBZ);
      this.metroTrainB.visible = true;
    }

    for (const m of this.mobs) {
      this.scene.remove(m.rig.root);
    }
    this.mobs.length = 0;
    this.clearActiveChainSnatch();
    this.chainSnatchCooldown = 7 + Math.random() * 5;
    this.clearActiveProtest();
    this.protestCooldown = 13 + Math.random() * 6;

    for (let i = 0; i < this.pedestrians.length; i++) {
      const p = this.pedestrians[i];
      p.fallenTimer = 0;
      p.hitCooldown = 0;
      p.knockVelX = 0;
      p.knockVelZ = 0;
      p.knockVelY = 0;
      p.fallTiltX = 0;
      p.medianWaitTimer = 0;
      p.aiState = 'WALK_SIDEWALK';
      p.stateTimer = 0;
      p.decisionCooldown = 1.0 + (i % 6) * 0.5;
      p.jaywalkLatPos = p.side * p.laneLateral;
      p.jaywalkTargetLat = -p.jaywalkLatPos;
      p.posY = p.baseY;
      p.rig.root.position.y = p.baseY;
      p.currentYaw = p.fallYaw;
      p.targetYaw = p.fallYaw;
      p.rig.root.rotation.set(0, p.fallYaw, 0);
      if (p.rig.head) p.rig.head.rotation.set(0, 0, 0);
    }

    // Reset 5x5 cell grid back around (0, 0)
    let idx = 0;
    for (let gz = -2; gz <= 2; gz++) {
      for (let gx = -2; gx <= 2; gx++) {
        const cell = this.cells[idx++];
        cell.gridX = gx;
        cell.gridZ = gz;
        cell.xCenter = gx * CELL_SIZE;
        cell.zCenter = gz * CELL_SIZE;
        cell.group.position.set(cell.xCenter, 0, cell.zCenter);
        this.syncCellLayout(cell);
        cell.crossingNameBn = this.getCrossingName(gx, gz);
        cell.playerViolated = false;
        cell.playerRewarded = false;
        for (const st of cell.stalls) {
          st.active = true;
          st.mesh.visible = true;
        }
        for (const os of cell.openShops) {
          os.cooldown = 0;
        }
        for (const vk of cell.vendorKiosks) {
          vk.cooldown = 0;
          vk.beaconGroup.visible = true;
        }
      }
    }

    // Reset traffic properly per lane/axis, well spaced out and clear of (0,0) spawn intersection
    let zNeg = 0;
    let zPos = 0;
    let xNeg = 0;
    let xPos = 0;
    for (const tr of this.traffic) {
      tr.aveBase = 0;
      tr.laneOffset = tr.baseLaneOffset;
      tr.targetLaneOffset = tr.baseLaneOffset;
      tr.avoidTimer = 0;
      tr.currentSpeed = tr.baseSpeed;
      tr.nearMissAwarded = false;
      tr.hitCooldown = 0;
      tr.stoppedAtLight = false;
      tr.hp = tr.maxHp;
      tr.wrecked = false;
      tr.wreckTimer = 0;
      tr.impactVelX = 0;
      tr.impactVelZ = 0;
      tr.spinVel = 0;
      tr.tiltRoll = 0;
      tr.tiltPitch = 0;
      tr.damageSmokeAcc = 0;
      tr.isGridlocked = false;
      tr.mesh.visible = true;
      tr.mesh.scale.setScalar(1);

      if (tr.axis === 'Z') {
        const idxDir = tr.direction === -1 ? zNeg++ : zPos++;
        const sign = idxDir % 2 === 0 ? -1 : 1;
        const zOff = sign * (22 + Math.floor(idxDir / 2) * 20);
        tr.mesh.position.set(tr.laneOffset, 0, zOff);
        tr.mesh.rotation.set(0, tr.direction === -1 ? 0 : Math.PI, 0);
      } else {
        const idxDir = tr.direction === -1 ? xNeg++ : xPos++;
        const sign = idxDir % 2 === 0 ? -1 : 1;
        const xOff = sign * (24 + Math.floor(idxDir / 2) * 24);
        tr.mesh.position.set(xOff, 0, tr.laneOffset);
        tr.mesh.rotation.set(0, tr.direction === 1 ? -Math.PI / 2 : Math.PI / 2, 0);
      }
    }

    this.activeCrossingHudInfo = undefined;

    const pickupStarts: Array<[number, number]> = [
      [-3.5, -36],
      [3.5, -82],
      [-36, 3.2],
      [48, -3.2],
      [-3.2, 54],
      [3.2, -124],
    ];
    for (let i = 0; i < this.pickups.length; i++) {
      const p = this.pickups[i];
      const [px, pz] = pickupStarts[i % pickupStarts.length];
      p.active = true;
      p.mesh.visible = true;
      p.mesh.position.set(px, 0, pz);
    }

    this.hazardDynamicSpawnTimer = 9.5;
    for (let i = 0; i < this.roadHazards.length; i++) {
      this.placeHazardAtInitialSlot(this.roadHazards[i], i);
    }
    for (let i = 0; i < this.animatedVendors.length; i++) {
      this.placeVendorCartAtInitialSlot(this.animatedVendors[i], i);
    }
  }

  public setTouchInput(partial: Partial<InputState>): void {
    Object.assign(this.input, partial);
  }

  public triggerBell(): void {
    soundEngine.playBell();
    this.bellJiggleTimer = 0.4;

    if (this.phase !== GamePhase.PLAYING) return;
    if (this.bellCooldown > 0) return;

    this.bellCooldown = BELL_COOLDOWN_SEC;
    const profile = DRIVER_PROFILES[this.selectedDriverId];
    this.shockwaveMaxRadius = 9.0 * profile.bellRadiusBonus;
    this.shockwaveTimer = 0.5;
    this.shockwaveRing.visible = true;
    this.shockwaveRing.position.set(
      this.rickshaw.root.position.x,
      0.14,
      this.rickshaw.root.position.z
    );

    let stunnedCount = 0;
    const rx = this.rickshaw.root.position.x;
    const rz = this.rickshaw.root.position.z;

    for (const mob of this.mobs) {
      if (mob.injuredLeaving || mob.chaseExpiredLeaving) continue;
      const dx = mob.rig.root.position.x - rx;
      const dz = mob.rig.root.position.z - rz;
      const dist = Math.hypot(dx, dz);
      if (dist < this.shockwaveMaxRadius && dist > 0.001) {
        const pushStrength = (1 - dist / this.shockwaveMaxRadius) * 15 + 6;
        mob.knockVelX = (dx / dist) * pushStrength;
        mob.knockVelZ = (dz / dist) * pushStrength;
        mob.stunTimer = 2.0;
        mob.fallenTimer = 1.9;
        mob.velY = 3.2;
        if (stunnedCount < 2) {
          this.spawnScoldBubble(mob.rig.root, false, 1.55);
        }
        stunnedCount++;
      }
    }

    let pedScoldCount = 0;
    for (const ped of this.pedestrians) {
      const dx = ped.rig.root.position.x - rx;
      const dz = ped.rig.root.position.z - rz;
      const dist = Math.hypot(dx, dz);
      if (dist < this.shockwaveMaxRadius && ped.fallenTimer <= 0) {
        const inv = 1 / Math.max(dist, 0.2);
        ped.aiState = 'PANIC_SCATTER';
        ped.stateTimer = 1.55;
        ped.scatterX = dx * inv;
        ped.scatterZ = dz * inv;
        ped.rig.direction = Math.sign((ped.axis === 'Z' ? dz : dx) || 1);
        if (pedScoldCount < 2) {
          this.spawnScoldBubble(ped.rig.root, false, 2.05);
          pedScoldCount++;
        }
      }
    }

    // Startle nearby footpath pigeons into fluttering flight on bell ring!
    for (const p of this.pigeons) {
      const dx = p.x - rx;
      const dz = p.z - rz;
      const dist = Math.hypot(dx, dz);
      if (dist < 14.0 && p.flightTimer <= 0.25) {
        const inv = 1 / Math.max(dist, 0.25);
        p.flightTimer = 2.6 + (p.phase % 1.2);
        p.velX = dx * inv * 6.5 + Math.cos(p.phase) * 2.2;
        p.velZ = dz * inv * 6.5 + Math.sin(p.phase) * 2.2;
        p.velY = 4.6 + (p.phase % 1.5);
      }
    }

    // Bell Shockwave can also stun/stop fleeing Chain-Snatcher Thieves!
    for (const ev of this.activeChainSnatches) {
      if (ev.thiefCaught) continue;
      const dx = ev.thiefRig.root.position.x - rx;
      const dz = ev.thiefRig.root.position.z - rz;
      const dist = Math.hypot(dx, dz);
      if (dist < this.shockwaveMaxRadius && dist > 0.001) {
        ev.thiefCaught = true;
        ev.thiefFallTimer = 2.6;
        ev.thiefKnockVelX = (dx / dist) * 11.5;
        ev.thiefKnockVelZ = (dz / dist) * 11.5;
        ev.thiefKnockVelY = 4.2;
        this.addMoney(8000);
        soundEngine.playTrafficComplianceChime();
        this.spawnDebrisBurst(ev.thiefRig.root.position.x, 1.0, ev.thiefRig.root.position.z, 12);
        this.spawnScoldBubble(ev.victimRig.root, false, 2.25, 4, this.textures.chainSnatchBubbles[4]);
        this.emitPopup(
          '🏆 বেল শকওয়েভে চোর কুপোকাত! +৳৮,০০০',
          'চেইন উদ্ধার হয়েছে — ভদ্রমহিলা আপনাকে ধন্যবাদ জানাচ্ছেন!',
          'cash'
        );
        this.triggerBreakingNews(
          'CHAOS',
          'ব্রেকিং: রিকশার বেল শকওয়েভে ছিনতাইকারী আটক!',
          'চেইন উদ্ধার করে +৳৮,০০০ বীরত্বের পুরস্কার জিতলেন রিকশাচালক!',
          true
        );
        this.emitHudSnapshot();
      }
    }

    // Bell Shockwave near an active Protest Rally fires up both rival sides and speeds up the clash!
    if (this.activeProtest && this.protestRig) {
      const ev = this.activeProtest;
      const dSq = (ev.centerX - rx) ** 2 + (ev.centerZ - rz) ** 2;
      if (dSq < 30 * 30) {
        ev.exciteTimer = 2.8;
        if (ev.stage === 'standoff') {
          ev.stageTimer = Math.min(ev.stageTimer, 1.5);
        } else {
          soundEngine.playProtestClashSound(1.0);
        }
        soundEngine.playProtestChant(ev.bubbleStep++, 1.0, ev.stage);
        const pBubA = this.textures.protestBubbles;
        const pBubB = this.textures.protestBubblesB;
        if (pBubA.length > 0 && pBubB.length > 0 && this.protestRig.bubbleAnchors.length >= 4) {
          this.spawnScoldBubble(this.protestRig.bubbleAnchors[0], false, 2.2, 0, pBubA[0]);
          this.spawnScoldBubble(this.protestRig.bubbleAnchors[2], false, 2.2, 1, pBubB[0]);
        }
      }
    }

    // Clear stuck traffic / gridlocked vehicles out toward curbs with Bell Shockwave!
    let clearedVehCount = 0;
    const vehBellRadius = this.shockwaveMaxRadius * 1.55;
    for (const tr of this.traffic) {
      if (tr.wrecked) continue;
      const dx = tr.mesh.position.x - rx;
      const dz = tr.mesh.position.z - rz;
      const dist = Math.hypot(dx, dz);
      if (dist < vehBellRadius) {
        if (tr.isGridlocked || tr.currentSpeed < 4.5 || tr.stoppedAtLight) {
          const relToPlayer = tr.axis === 'Z' ? tr.mesh.position.x - rx : tr.mesh.position.z - rz;
          const awaySign = relToPlayer >= 0 ? 1 : -1;
          const pushOffset =
            awaySign > 0
              ? Math.max(tr.laneOffset + 2.5, 5.2)
              : Math.min(tr.laneOffset - 2.5, -5.2);
          tr.targetLaneOffset = THREE.MathUtils.clamp(pushOffset, -5.45, 5.45);
          tr.avoidTimer = 6.0;
          if (tr.vehicleType !== 'rickshaw' && clearedVehCount < 2) {
            this.spawnScoldBubble(
              tr.mesh,
              true,
              tr.isBus || tr.isTruck ? 3.5 : 2.3,
              tr.isGridlocked ? 6 : 1
            );
          }
          clearedVehCount++;
        }
      }
    }

    if (clearedVehCount > 0 && this.gridlockActive) {
      soundEngine.playTrafficHorn(true);
      this.emitPopup(
        '🔔 বেল শকওয়েভ! গাড়ি সাইড দিচ্ছে!',
        `${clearedVehCount}টি গাড়ি রাস্তা ছেড়ে সরে যাচ্ছে — ফাঁকা গলি দিয়ে টানুন!`,
        'bell'
      );
    }

    if (stunnedCount > 0) {
      soundEngine.playDipjolVoice();
      const bonus = stunnedCount * 1500;
      this.addMoney(bonus);
      this.emitPopup(
        `ক্রিং ক্রিং শকওয়েভ! +৳${bonus.toLocaleString('en-IN')}`,
        `${stunnedCount} জন জনতা ছত্রভঙ্গ`,
        'bell'
      );
    }
  }

  private addMoney(amount: number): void {
    this.money += amount;
    if (this.money > this.highScore) {
      this.highScore = this.money;
      this.saveHighScore(this.highScore);
    }
    this.checkWantedProgression();
  }

  private escalateWantedLevel(targetLevel: number, showPopup = true): void {
    const clamped = Math.min(5, Math.max(0, targetLevel));
    if (clamped <= this.wantedLevel) return;
    this.wantedLevel = clamped;
    soundEngine.playWantedUp(this.wantedLevel);
    if (!showPopup) return;

    const behaviorHintBn =
      clamped >= 5
        ? 'সর্বোচ্চ সতর্কতা! ট্রাক-বাস ঘেরাও করছে ও গাড়িগুলো ব্রেক ধরছে না!'
        : clamped >= 3
          ? 'বাস-লেগুনা সিগন্যাল ভেঙে রাস্তা চেপে ধরছে ও লেন কাটছে!'
          : 'মোটরসাইকেল ও সিএনজি এলোমেলো ওভারটেক করে গতি বাড়িয়েছে!';

    this.emitPopup(`ওয়ান্টেড লেভেল ${this.wantedLevel} ★`, behaviorHintBn, 'warning');
  }

  private checkWantedProgression(): void {
    const thresholds = [10000, 35000, 75000, 130000, 200000];
    let targetLevel = 0;
    for (let i = 0; i < thresholds.length; i++) {
      if (this.money >= thresholds[i]) targetLevel = i + 1;
    }

    if (targetLevel > this.wantedLevel) {
      this.escalateWantedLevel(targetLevel, true);
    }
  }

  private triggerBreakingNews(
    category: BreakingNewsItem['category'],
    headlineBn: string,
    tickerBn: string,
    force = false
  ): void {
    if (!force && this.newsCooldown > 0) return;
    const rx = this.rickshaw.root.position.x;
    const rz = this.rickshaw.root.position.z;
    const gx = Math.round(rx / CELL_SIZE);
    const gz = Math.round(rz / CELL_SIZE);
    const locationBn = this.getDistrictName(gx, gz);

    this.activeNews = {
      id: this.newsCounter++,
      category,
      headlineBn,
      tickerBn,
      locationBn,
    };
    this.activeNewsTimer = 5.6;
    this.newsCooldown = force ? 1.8 : 4.2;
    this.emitHudSnapshot();
  }

  /**
   * Exclusively spawns ONLY the single owner of the smashed stall (in randomized dress) to chase!
   * No unrelated bystanders or random crowds are spawned.
   */
  private spawnStallAngryMobs(sx: number, sz: number, _isVeggie: boolean): void {
    const rx = this.rickshaw.root.position.x;
    const rz = this.rickshaw.root.position.z;
    const relX = wrapCellLocal(sx);
    const relZ = wrapCellLocal(sz);
    const roadNudgeX = Math.abs(relX) < 12 ? -Math.sign(relX || 1) * 1.5 : 0;
    const roadNudgeZ = Math.abs(relZ) < 12 ? -Math.sign(relZ || 1) * 1.5 : 0;

    const spawnX = sx + roadNudgeX;
    const spawnZ = sz + roadNudgeZ;

    // Keep active mob list tidy by removing the farthest one if > 10 accumulate
    if (this.mobs.length >= 10) {
      let farthestIdx = 0;
      let maxDist = -1;
      for (let i = 0; i < this.mobs.length; i++) {
        const p = this.mobs[i].rig.root.position;
        const d = (p.x - rx) * (p.x - rx) + (p.z - rz) * (p.z - rz);
        if (d > maxDist) {
          maxDist = d;
          farthestIdx = i;
        }
      }
      this.scene.remove(this.mobs[farthestIdx].rig.root);
      this.mobs.splice(farthestIdx, 1);
    }

    const randomDressSeed = Math.floor(Math.random() * 100000) + this.stallsSmashed * 97;
    const rig = createMobModel(randomDressSeed, this.textures);
    rig.root.position.set(spawnX, 0, spawnZ);
    rig.root.lookAt(rx, 0, rz);
    this.scene.add(rig.root);
    this.mobs.push({
      rig,
      stunTimer: 0,
      fallenTimer: 0,
      posY: 0,
      velY: 0,
      fallTiltX: 0,
      knockVelX: 0,
      knockVelZ: 0,
      injuredLeaving: false,
      leaveTimer: 0,
      leaveDirX: 0,
      leaveDirZ: 0,
    });
    this.spawnScoldBubble(rig.root, false, 1.55);

    const driverName = DRIVER_PROFILES[this.selectedDriverId].nameBn;
    this.triggerBreakingNews(
      'MOB_CHASE',
      `দোকান ভেঙে দেওয়ায় ক্ষিপ্ত দোকানদার পিছু ধাওয়া করছে!`,
      `দোকানের মালিক লাঠি হাতে ${driverName}-কে তাড়া করেছেন · ধাক্কা দিয়ে বা স্পিড বাড়িয়ে পালান!`,
      false
    );
  }

  /**
   * Spawns furious armed protesters from the attacked rally who sprint after the player
   * to beat them with bamboo sticks for a strict maximum of 10 seconds.
   */
  private spawnProtestChasers(ev: ActiveProtestEvent, impactSpeed: number): void {
    const rx = this.rickshaw.root.position.x;
    const rz = this.rickshaw.root.position.z;

    let activeProtesterCount = 0;
    for (let i = 0; i < this.mobs.length; i++) {
      const m = this.mobs[i];
      if (m.isProtester && !m.injuredLeaving && !m.chaseExpiredLeaving) {
        activeProtesterCount++;
      }
    }

    const desiredTotal = 5;
    const toSpawn = Math.max(0, desiredTotal - activeProtesterCount);
    if (toSpawn === 0 && impactSpeed <= 4.5) return;

    // Make room in mob array if needed
    while (this.mobs.length + toSpawn + (impactSpeed > 4.5 ? 1 : 0) > 10 && this.mobs.length > 0) {
      let removeIdx = 0;
      let maxDist = -1;
      for (let i = 0; i < this.mobs.length; i++) {
        const p = this.mobs[i].rig.root.position;
        const d = (p.x - rx) * (p.x - rx) + (p.z - rz) * (p.z - rz);
        if (d > maxDist) {
          maxDist = d;
          removeIdx = i;
        }
      }
      this.scene.remove(this.mobs[removeIdx].rig.root);
      this.mobs.splice(removeIdx, 1);
    }

    const fwdDir = ev.axis === 'Z' ? (rz - ev.centerZ >= 0 ? 1 : -1) : (rx - ev.centerX >= 0 ? 1 : -1);
    const hitFaction: 0 | 1 = fwdDir < 0 ? 0 : 1;

    // If the player rammed at decent speed, visibly send 1 struck protester flying onto the asphalt!
    if (impactSpeed > 4.2) {
      const hitSeed = Math.floor(Math.random() * 90000) + 77;
      const hitRig = createMobModel(hitSeed, this.textures, hitFaction);
      const sx = ev.centerX + (Math.random() - 0.5) * 1.6;
      const sz = ev.centerZ + (Math.random() - 0.5) * 1.6;
      hitRig.root.position.set(sx, 0, sz);
      this.scene.add(hitRig.root);

      const awayX = sx - rx;
      const awayZ = sz - rz;
      const aLen = Math.hypot(awayX, awayZ) || 1;
      const nx = awayX / aLen;
      const nz = awayZ / aLen;
      const launch = Math.max(8.5, Math.min(16, impactSpeed * 0.72));
      this.mobs.push({
        rig: hitRig,
        stunTimer: 0,
        fallenTimer: 1.45,
        posY: 0,
        velY: 3.9,
        fallTiltX: 0,
        knockVelX: nx * launch,
        knockVelZ: nz * launch,
        injuredLeaving: true,
        leaveTimer: 4.5,
        leaveDirX: nx,
        leaveDirZ: nz,
        isProtester: true,
        protesterFaction: hitFaction,
      });
    }

    const chaseBubbles = this.textures.protestChaseBubbles;
    for (let k = 0; k < toSpawn; k++) {
      const faction: 0 | 1 = k < 3 ? hitFaction : hitFaction === 0 ? 1 : 0;
      const seed = Math.floor(Math.random() * 90000) + k * 131 + Math.floor(this.clock.elapsedTime * 10);
      const rig = createMobModel(seed, this.textures, faction);

      const spreadAlong = (k - (toSpawn - 1) * 0.5) * 1.55 + (Math.random() - 0.5) * 0.8;
      const spreadLat = (Math.random() - 0.5) * 2.4;
      const spawnX = ev.axis === 'Z' ? ev.centerX + spreadLat : ev.centerX + spreadAlong;
      const spawnZ = ev.axis === 'Z' ? ev.centerZ + spreadAlong : ev.centerZ + spreadLat;
      rig.root.position.set(spawnX, 0, spawnZ);
      rig.root.lookAt(rx, 0, rz);
      this.scene.add(rig.root);

      const flankAngle = ((k % 5) - 2) * 0.36; // Organic pack spread behind rickshaw
      this.mobs.push({
        rig,
        stunTimer: 0,
        fallenTimer: 0,
        posY: 0,
        velY: 0,
        fallTiltX: 0,
        knockVelX: 0,
        knockVelZ: 0,
        injuredLeaving: false,
        leaveTimer: 0,
        leaveDirX: 0,
        leaveDirZ: 0,
        isProtester: true,
        protesterFaction: faction,
        chaseTimeLeft: 10.0, // Strictly 10 seconds maximum pursuit
        chaseExpiredLeaving: false,
        attackCooldown: 0.2 + k * 0.08,
        flankAngle,
        shoutTimer: 0.4 + k * 0.65,
      });

      if (k < 3 && chaseBubbles.length > 0) {
        this.spawnScoldBubble(
          rig.root,
          false,
          1.75,
          k,
          chaseBubbles[(k + Math.floor(Math.random() * chaseBubbles.length)) % chaseBubbles.length]
        );
      }
    }

    if (toSpawn > 0) {
      soundEngine.playProtestClashSound(1.0);
      soundEngine.playDangerDewVoice();
      this.emitPopup(
        '🚨 আন্দোলনকারীদের ওপর হামলা!',
        'ক্ষিপ্ত কর্মীরা লাঠি হাতে পিছু ছুটেছে (সর্বোচ্চ ১০ সেকেন্ড) — দ্রুত পালান!',
        'warning'
      );
      this.triggerBreakingNews(
        'CHAOS',
        'ব্রেকিং: মিছিলে রিকশার হামলা — লাঠি হাতে ক্ষিপ্ত কর্মীদের পাল্টা ধাওয়া!',
        'আন্দোলনকারীরা রিকশাচালককে ধরতে ১০ সেকেন্ড ধরে সড়কে ধাওয়া করছে!',
        true
      );
    }
  }

  private spawnDebrisBurst(worldX: number, worldY: number, worldZ: number, count: number): void {
    let spawned = 0;
    for (let i = 0; i < this.maxDebris && spawned < count; i++) {
      const p = this.debrisPool[i];
      if (!p.active) {
        p.active = true;
        p.pos.set(
          worldX + (Math.random() - 0.5) * 1.5,
          worldY + Math.random() * 1.2,
          worldZ + (Math.random() - 0.5) * 1.5
        );
        p.vel.set(
          (Math.random() - 0.5) * 12,
          5.0 + Math.random() * 7.0,
          (Math.random() - 0.5) * 12
        );
        p.rot.set(Math.random() * 6, Math.random() * 6, Math.random() * 6);
        p.rotVel.set(
          (Math.random() - 0.5) * 14,
          (Math.random() - 0.5) * 14,
          (Math.random() - 0.5) * 14
        );
        p.scale = 0.65 + Math.random() * 0.9;
        p.life = 0;
        p.maxLife = 0.8 + Math.random() * 0.6;
        spawned++;
      }
    }
  }

  private emitPopup(
    text: string,
    subtext: string | undefined,
    tone: ScreenPopup['tone']
  ): void {
    this.callbacks.onPopup({
      id: this.popupCounter++,
      text,
      subtext,
      tone,
      xPercent: 46 + (Math.random() - 0.5) * 14,
      yPercent: 34 + (Math.random() - 0.5) * 10,
    });
  }

  private bindEvents(): void {
    window.addEventListener('resize', this.handleResize);
    window.addEventListener('keydown', this.handleKeyDown);
    window.addEventListener('keyup', this.handleKeyUp);
    this.renderer.domElement.addEventListener('webglcontextlost', this.handleContextLost, false);
    this.renderer.domElement.addEventListener(
      'webglcontextrestored',
      this.handleContextRestored,
      false
    );
  }

  private handleContextLost = (e: Event): void => {
    e.preventDefault();
    cancelAnimationFrame(this.frameId);
    window.clearTimeout(this.frameId);
  };

  private handleContextRestored = (): void => {
    if (!this.disposed) {
      this.clock.getDelta();
      this.scheduleNextFrame();
    }
  };

  private handleResize = (): void => {
    if (this.disposed) return;
    const width = this.container.clientWidth || window.innerWidth;
    const height = this.container.clientHeight || window.innerHeight;
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  };

  private handleKeyDown = (e: KeyboardEvent): void => {
    const k = e.key.toLowerCase();
    if (k === 'w' || e.key === 'ArrowUp') this.input.forward = true;
    if (k === 's' || e.key === 'ArrowDown') this.input.backward = true;
    if (k === 'a' || e.key === 'ArrowLeft') this.input.left = true;
    if (k === 'd' || e.key === 'ArrowRight') this.input.right = true;
    if (e.code === 'Space') {
      this.input.brake = true;
    }
    if (k === 'b' && !e.repeat) {
      this.triggerBell();
    }
    if ((k === 'p' || e.key === 'Escape') && !e.repeat) {
      if (this.phase === GamePhase.PLAYING || this.phase === GamePhase.PAUSED) {
        this.togglePause();
      } else if (this.phase === GamePhase.GAME_OVER && this.replayActive && e.key === 'Escape') {
        this.skipCinematicReplay();
      }
    }
    if (this.phase === GamePhase.GAME_OVER && this.replayActive && !e.repeat) {
      if (e.code === 'Space' || e.key === 'Enter') {
        this.skipCinematicReplay();
        return;
      }
      if (e.key === 'ArrowRight' || k === 'd') {
        this.nextReplayClip();
        return;
      }
      if (e.key === 'ArrowLeft' || k === 'a') {
        this.prevReplayClip();
        return;
      }
    }
    if (k === 'c' && !e.repeat && this.phase === GamePhase.PLAYING) {
      const order = [CameraMode.CHASE, CameraMode.ACTION, CameraMode.DRIVER];
      const next = order[(order.indexOf(this.cameraMode) + 1) % order.length];
      this.cameraMode = next;
    }
    if (k === 'r' && !e.repeat && this.phase === GamePhase.PLAYING) {
      const nextStation = soundEngine.toggleRadio();
      const label = soundEngine.getRadioStationLabel();
      this.emitPopup(
        nextStation === 'OFF' ? '📻 রেডিও বন্ধ' : `📻 ${label}`,
        nextStation === '88.8'
          ? 'বাংলা ক্লাসিক ও মাটির গান'
          : nextStation === '98.4'
            ? 'লাইভ ঢাকা টক-শো ও ট্রাফিক'
            : nextStation === '101.6'
              ? 'রিকশা-বিট ফিউশন'
              : 'আবার চালু করতে [R] চাপুন',
        'turbo'
      );
    }
  };

  private handleKeyUp = (e: KeyboardEvent): void => {
    const k = e.key.toLowerCase();
    if (k === 'w' || e.key === 'ArrowUp') this.input.forward = false;
    if (k === 's' || e.key === 'ArrowDown') this.input.backward = false;
    if (k === 'a' || e.key === 'ArrowLeft') this.input.left = false;
    if (k === 'd' || e.key === 'ArrowRight') this.input.right = false;
    if (e.code === 'Space') this.input.brake = false;
  };

  private afterDraw(cb: () => void): void {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    if (gl && typeof gl.fenceSync === 'function') {
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (this.disposed) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          this.frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          this.frameId = window.setTimeout(cb, 80);
        }
      };
      this.frameId = window.setTimeout(poll, 5);
    } else {
      this.frameId = window.setTimeout(cb, 80);
    }
  }

  private scheduleNextFrame(): void {
    if (this.disposed) return;
    if (this.isSoftwareGl) {
      this.afterDraw(this.tick);
    } else {
      this.frameId = requestAnimationFrame(this.tick);
    }
  }

  private tick = (): void => {
    if (this.disposed) return;

    const rawDt = this.clock.getDelta();
    const dt = Math.min(rawDt, 0.05);
    const elapsed = this.clock.elapsedTime;

    if (this.phase === GamePhase.MENU) {
      this.updateMenuShowcase(dt, elapsed);
    } else if (this.phase === GamePhase.PLAYING) {
      this.updatePlaying(dt, elapsed);
    } else if (this.phase === GamePhase.GAME_OVER) {
      if (this.replayActive) {
        this.updateCinematicReplay(dt, elapsed);
      } else {
        this.updateBrokenRickshawParts(dt);
        this.updateDebris(dt);
        this.menuOrbitAngle += dt * 0.28;
        const rx = this.rickshaw.root.position.x;
        const rz = this.rickshaw.root.position.z;
        _camDesired.set(
          rx + Math.sin(this.menuOrbitAngle) * 6.8,
          3.6,
          rz + Math.cos(this.menuOrbitAngle) * 6.8
        );
        this.camera.position.lerp(_camDesired, 1 - Math.exp(-3 * dt));
        this.camera.lookAt(rx, 1.2, rz);
      }
    }

    const px = this.rickshaw.root.position.x;
    const pz = this.rickshaw.root.position.z;
    if (this.skyDome) {
      this.skyDome.position.set(px, 0, pz);
    }
    if (this.skylineRing) {
      this.skylineRing.position.set(px, 0, pz);
    }

    if ((this.shadowFrameParity++ & 1) === 0) {
      const snapX = Math.round(px * 2) * 0.5;
      const snapZ = Math.round(pz * 2) * 0.5;
      this.sunLight.target.position.set(snapX, 0, snapZ);
      this.sunLight.position.set(
        snapX + this.sunOffset.x,
        this.sunOffset.y,
        snapZ + this.sunOffset.z
      );
      if (this.renderer.shadowMap.enabled) {
        this.renderer.shadowMap.needsUpdate = true;
      }
    }

    if (this.skyUniforms) {
      this.skyUniforms.uTime.value = elapsed;
    }
    if (this.roadShaderUniforms) {
      this.roadShaderUniforms.uTime.value = elapsed;
    }

    if (this.phase !== GamePhase.PAUSED) {
      this.updateClouds(dt, px, pz);
      this.updateAmbientMotes(dt, px, pz);
      this.updateRain(dt, px, pz);
    }

    // Fast horizontal camera-frustum & fog-horizon cell culling
    this.camera.getWorldDirection(_v1);
    const camX = this.camera.position.x;
    const camZ = this.camera.position.z;
    for (let i = 0; i < this.cells.length; i++) {
      const cell = this.cells[i];
      const dx = cell.xCenter - camX;
      const dz = cell.zCenter - camZ;
      const dotFwd = dx * _v1.x + dz * _v1.z;
      cell.group.visible = dotFwd >= -74 && dx * dx + dz * dz <= 215 * 215;
    }

    this.renderer.render(this.scene, this.camera);
    this.scheduleNextFrame();
  };

  private updateClouds(dt: number, rx: number, rz: number): void {
    this.cloudGroup.position.y = 0;
    for (const c of this.clouds) {
      c.mesh.position.x += c.speed * dt;
      if (c.mesh.position.x - rx > 240) c.mesh.position.x -= 480;
      else if (c.mesh.position.x - rx < -240) c.mesh.position.x += 480;

      if (c.mesh.position.z - rz > 240) c.mesh.position.z -= 480;
      else if (c.mesh.position.z - rz < -240) c.mesh.position.z += 480;
    }
  }

  private updateAmbientMotes(dt: number, rx: number, rz: number): void {
    if (!this.ambientMotes) return;
    this.ambientMotes.position.set(rx, 0, rz);
    const arr = this.ambientMotesPos;
    const breezeX =
      this.weather === 'RAINY'
        ? 3.2
        : this.weather === 'CLOUDY'
          ? 1.8
          : this.weather === 'NIGHT'
            ? 0.45
            : 0.65;
    const fallY =
      this.weather === 'RAINY'
        ? -3.4
        : this.weather === 'CLOUDY'
          ? -0.9
          : this.weather === 'NIGHT'
            ? 0.18
            : -0.22;
    for (let i = 0; i < this.moteCount; i++) {
      const idx = i * 3;
      arr[idx] += breezeX * dt;
      arr[idx + 1] += fallY * dt;
      if (arr[idx] > 28) arr[idx] -= 56;
      if (arr[idx + 1] < 0.4) arr[idx + 1] = 14.5;
      else if (arr[idx + 1] > 14.5) arr[idx + 1] = 0.6;
    }
    (this.ambientMotes.geometry.attributes.position as THREE.BufferAttribute).needsUpdate = true;
  }

  private updateRain(dt: number, rx: number, rz: number): void {
    if (!this.rainLines || !this.rainLines.visible) return;
    this.rainLines.position.set(rx, 0, rz);
    const arr = this.rainPos;
    const fallStep = -31.0 * dt;
    const windStep = -5.2 * dt;
    for (let i = 0; i < this.rainCount; i++) {
      const b = i * 6;
      arr[b] += windStep;
      arr[b + 1] += fallStep;
      arr[b + 3] += windStep;
      arr[b + 4] += fallStep;
      if (arr[b + 1] < 0.2) {
        const nx = (Math.random() - 0.5) * 56;
        const ny = 15.0 + Math.random() * 4.0;
        arr[b] = nx;
        arr[b + 1] = ny;
        arr[b + 3] = nx - 0.22;
        arr[b + 4] = ny - 1.25;
      }
    }
    (this.rainLines.geometry.attributes.position as THREE.BufferAttribute).needsUpdate = true;

    // Realistic Dhaka Monsoon lightning double-flash & rolling thunder
    if (this.phase === GamePhase.PLAYING) {
      this.nextThunderTimer -= dt;
      if (this.nextThunderTimer <= 0) {
        this.lightningFlashTimer = 0.44;
        this.nextThunderTimer = 11.5 + Math.random() * 14.0;
        soundEngine.playThunder();
      }
      if (Math.abs(this.speed) > 9.5) {
        this.rainSplashAcc += dt;
        if (this.rainSplashAcc >= 0.14) {
          this.rainSplashAcc = 0;
          const sinY = Math.sin(this.yaw);
          const cosY = Math.cos(this.yaw);
          this.spawnDebrisBurst(rx + sinY * 1.1, 0.08, rz + cosY * 1.1, 1);
        }
      }
    }

    if (this.lightningFlashTimer > 0) {
      this.lightningFlashTimer = Math.max(0, this.lightningFlashTimer - dt);
      const t = this.lightningFlashTimer;
      const doublePulse =
        (t > 0.32 ? 1.0 : t > 0.22 ? 0.15 : t > 0.11 ? 0.72 : t * 2.5);
      this.hemiLight.intensity = 0.96 + doublePulse * 1.05;
      this.sunLight.intensity = 0.72 + doublePulse * 1.55;
      if (this.skyUniforms) {
        this.skyUniforms.uHorizonColor.value.setHex(
          doublePulse > 0.45 ? 0x94a3b8 : 0x5f7186
        );
      }
    } else if (this.weather === 'RAINY') {
      this.hemiLight.intensity = 0.96;
      this.sunLight.intensity = 0.72;
      if (this.skyUniforms) {
        this.skyUniforms.uHorizonColor.value.setHex(0x5f7186);
      }
    }
  }

  private updateMenuShowcase(dt: number, elapsed: number): void {
    const swing = Math.sin(elapsed * 0.42) * 0.65;
    const radius = 4.1;
    const camX = Math.sin(swing) * radius;
    const camZ = -Math.cos(swing) * radius - 0.35;
    const camY = 1.9 + Math.sin(elapsed * 0.75) * 0.12;

    this.camera.position.set(camX, camY, camZ);
    this.camera.lookAt(0, 1.25, -0.2);

    if (this.bellJiggleTimer > 0) {
      this.bellJiggleTimer = Math.max(0, this.bellJiggleTimer - dt);
      this.rickshaw.bellMesh.rotation.z = Math.sin(elapsed * 55) * 0.32;
    } else {
      this.rickshaw.bellMesh.rotation.z = 0;
    }

    this.updateMetroTrain(dt);
    this.updateIntersections(dt, false);
    this.updateTraffic(dt, false);
    this.updatePedestrians(dt, elapsed, false);
    this.updateAnimatedVendors(dt, elapsed, false);
    this.updateCrows(elapsed);
    this.updatePigeons(dt, elapsed, false);
  }

  private updateMetroTrain(dt: number): void {
    const rx = this.rickshaw.root.position.x;
    const rz = this.rickshaw.root.position.z;
    const nearMetroCorridor = Math.abs(rx) < 220;

    if (this.metroTrain) {
      this.metroTrain.visible = nearMetroCorridor;
      if (nearMetroCorridor) {
        this.metroTrainZ -= 24.5 * dt;
        if (this.metroTrainZ - rz < -230) {
          this.metroTrainZ = rz + 230;
        } else if (this.metroTrainZ - rz > 235) {
          this.metroTrainZ = rz - 230;
        }
        this.metroTrain.position.set(2.0, 10.42, this.metroTrainZ);
      }
    }

    if (this.metroTrainB) {
      this.metroTrainB.visible = nearMetroCorridor;
      if (nearMetroCorridor) {
        this.metroTrainBZ += 24.5 * dt;
        if (this.metroTrainBZ - rz > 230) {
          this.metroTrainBZ = rz - 230;
        } else if (this.metroTrainBZ - rz < -235) {
          this.metroTrainBZ = rz + 230;
        }
        this.metroTrainB.position.set(-2.0, 10.42, this.metroTrainBZ);
      }
    }
  }

  private updatePlaying(dt: number, elapsed: number): void {
    const profile = DRIVER_PROFILES[this.selectedDriverId];

    if (this.bellCooldown > 0) {
      this.bellCooldown = Math.max(0, this.bellCooldown - dt);
    }
    if (this.curbHitCooldown > 0) {
      this.curbHitCooldown = Math.max(0, this.curbHitCooldown - dt);
    }
    if (this.speedBumpCooldown > 0) {
      this.speedBumpCooldown = Math.max(0, this.speedBumpCooldown - dt);
    }
    if (this.accidentCamTimer > 0) {
      this.accidentCamTimer = Math.max(0, this.accidentCamTimer - dt);
    }
    if (this.newsCooldown > 0) {
      this.newsCooldown = Math.max(0, this.newsCooldown - dt);
    }
    if (this.activeNewsTimer > 0) {
      this.activeNewsTimer -= dt;
      if (this.activeNewsTimer <= 0) {
        this.activeNews = undefined;
      }
    }
    if (this.turboTimer > 0) {
      this.turboTimer = Math.max(0, this.turboTimer - dt);
    }
    if (this.invincibleTimer > 0) {
      this.invincibleTimer = Math.max(0, this.invincibleTimer - dt);
    }
    if (this.jhalMuriTimer > 0) {
      this.jhalMuriTimer = Math.max(0, this.jhalMuriTimer - dt);
    }
    if (this.comboTimer > 0) {
      this.comboTimer -= dt;
      if (this.comboTimer <= 0) {
        this.combo = 0;
        this.comboTimer = 0;
      }
    }
    if (this.autoWeather) {
      this.weatherChangeTimer -= dt;
      if (this.weatherChangeTimer <= 0) {
        this.rollRandomWeather(true);
      }
    }
    if (this.bellJiggleTimer > 0) {
      this.bellJiggleTimer = Math.max(0, this.bellJiggleTimer - dt);
      this.rickshaw.bellMesh.rotation.z = Math.sin(elapsed * 60) * 0.35;
    } else {
      this.rickshaw.bellMesh.rotation.z = 0;
    }

    const isTurbo = this.turboTimer > 0;
    const isJhalMuri = this.jhalMuriTimer > 0;
    const isInvincible = this.invincibleTimer > 0;
    const hasFlameBoost = isTurbo || isJhalMuri;
    this.rickshaw.turboFlameL.visible = hasFlameBoost;
    this.rickshaw.turboFlameR.visible = hasFlameBoost;
    if (hasFlameBoost) {
      const flicker = 0.8 + Math.sin(elapsed * 45) * 0.28;
      this.rickshaw.turboFlameL.scale.set(1, 1, flicker);
      this.rickshaw.turboFlameR.scale.set(1, 1, flicker);
    }

    this.rickshaw.invincibleAura.visible = isInvincible;
    if (isInvincible) {
      this.rickshaw.invincibleAura.rotation.z = elapsed * 2.2;
      const auraMat = this.rickshaw.invincibleAura.material as THREE.MeshBasicMaterial;
      auraMat.opacity = 0.68 + Math.sin(elapsed * 8.0) * 0.22;
    }

    // Upgraded 2D Driving & Grip Physics (torque taper, aerodynamic drag, tire slip, weight transfer & suspension bounce)
    const maxForwardSpeed = (isTurbo ? 33.5 : isJhalMuri ? 31.8 : 24.5) * profile.topSpeedBonus;
    const maxReverseSpeed = -7.8;
    const speedRatio = Math.min(Math.abs(this.speed) / maxForwardSpeed, 1.0);
    const launchTorque = (isTurbo ? 34 : isJhalMuri ? 31.5 : 21.5) * (1.18 - speedRatio * 0.48);

    let targetPitch = 0;
    if (this.input.forward) {
      this.speed = Math.min(this.speed + launchTorque * this.roadGrip * dt, maxForwardSpeed);
      targetPitch = 0.045 * (1.1 - speedRatio * 0.5); // Rearward squat under throttle
    } else if (this.input.backward) {
      this.speed = Math.max(this.speed - 17.5 * this.roadGrip * dt, maxReverseSpeed);
      targetPitch = this.speed > 0.5 ? -0.065 : -0.025; // Forward brake dive
    } else {
      const coastDrag = 1.65 + 0.022 * this.speed * this.speed * 0.1;
      this.speed = THREE.MathUtils.damp(this.speed, 0, coastDrag, dt);
    }

    if (this.input.brake) {
      this.speed = THREE.MathUtils.damp(this.speed, 0, 5.4 * this.roadGrip, dt);
      if (Math.abs(this.speed) > 1.5) {
        targetPitch = -0.08;
      }
    }

    // Progressive steering curve + smooth angular velocity + handbrake drift slip
    const steerInput = (this.input.left ? 1 : 0) - (this.input.right ? 1 : 0);
    const highSpeedTaper = 1.0 - Math.min(Math.abs(this.speed) / 36, 0.32);
    const steerMax = (this.input.brake ? 0.62 : 0.46) * highSpeedTaper * profile.steerResponseBonus;
    this.steerAngle = THREE.MathUtils.damp(this.steerAngle, steerInput * steerMax, 12.5, dt);

    const speedFactor = Math.min(Math.abs(this.speed) / 5.5, 1.0);
    const dirSign = this.speed >= -0.05 ? 1 : -1;
    const isDrifting = this.input.brake && Math.abs(this.speed) > 7.5 && Math.abs(this.steerAngle) > 0.06;
    const turnAuthority = isDrifting ? 3.25 : 2.35;
    const targetAngVel = this.steerAngle * speedFactor * dirSign * turnAuthority;
    this.angularVel = THREE.MathUtils.damp(this.angularVel, targetAngVel, 14, dt);
    this.yaw += this.angularVel * dt;

    // Centrifugal lateral slip transfer (stronger drift tail-out on SPACE brake or cloudy wet tarmac)
    const centrifugalForce = this.angularVel * this.speed * 0.38;
    const gripDecay = isDrifting ? 3.2 : 9.8 * this.roadGrip;
    this.lateralVel += (centrifugalForce - this.lateralVel * gripDecay) * dt;
    this.lateralVel = THREE.MathUtils.clamp(this.lateralVel, -10.5, 10.5);

    const sinY = Math.sin(this.yaw);
    const cosY = Math.cos(this.yaw);
    const fwdStep = this.speed * dt;
    const latStep = this.lateralVel * dt;

    this.rickshaw.root.position.x -= sinY * fwdStep - cosY * latStep;
    this.rickshaw.root.position.z -= cosY * fwdStep + sinY * latStep;
    this.rickshaw.root.rotation.y = this.yaw;

    this.distanceMeters += Math.hypot(fwdStep, latStep);
    if (this.distanceMeters > 75 && this.speed > 8) {
      soundEngine.playDrivingMilonVoice();
    }

    // Seamless Infinite 2D City Grid Curb & Building Boundary Check with elastic glance
    const rx = this.rickshaw.root.position.x;
    const rz = this.rickshaw.root.position.z;

    if (this.cityGround) {
      this.cityGround.position.set(rx, -0.02, rz);
    }

    const relX = wrapCellLocal(rx);
    const relZ = wrapCellLocal(rz);
    const cellCenterX = rx - relX;
    const cellCenterZ = rz - relZ;

    if (Math.abs(relX) > ROAD_HALF_DRIVABLE && Math.abs(relZ) > ROAD_HALF_DRIVABLE) {
      const penX = Math.abs(relX) - ROAD_HALF_DRIVABLE;
      const penZ = Math.abs(relZ) - ROAD_HALF_DRIVABLE;

      if (penX < penZ) {
        this.rickshaw.root.position.x = cellCenterX + Math.sign(relX) * ROAD_HALF_DRIVABLE;
        this.lateralVel *= -0.45;
      } else {
        this.rickshaw.root.position.z = cellCenterZ + Math.sign(relZ) * ROAD_HALF_DRIVABLE;
        this.lateralVel *= -0.45;
      }

      if (Math.abs(this.speed) > 7 && this.curbHitCooldown <= 0) {
        this.curbHitCooldown = 0.42;
        this.speed *= 0.76;
        this.bounceVel += 1.6;
        this.cameraShake = Math.max(this.cameraShake, 0.22);
        this.spawnDebrisBurst(
          this.rickshaw.root.position.x,
          0.5,
          this.rickshaw.root.position.z,
          5
        );
        soundEngine.playHit();
        soundEngine.playCrashVoice();
      }
    }

    // Physical Center Concrete Road Divider & Real MRT-6 Pier Plinth Deflection (Sparse U-Turn Bays open ONLY when active on +28.3m arm!)
    const absRelX = Math.abs(relX);
    const absRelZ = Math.abs(relZ);
    const gridX = Math.round(rx / CELL_SIZE);
    const gridZ = Math.round(rz / CELL_SIZE);

    const onNsArmHasUTurn = relZ > 0 && hasNsUTurnBay(gridX, gridZ);
    const onEwArmHasUTurn = relX > 0 && hasEwUTurnBay(gridX, gridZ);
    const onNsDividerSpan = onNsArmHasUTurn
      ? (absRelZ >= 13.8 && absRelZ <= 23.9) || (absRelZ >= 32.7 && absRelZ <= 46.7)
      : absRelZ >= 13.8 && absRelZ <= 46.7;
    const onEwDividerSpan = onEwArmHasUTurn
      ? (absRelX >= 13.8 && absRelX <= 23.9) || (absRelX >= 32.7 && absRelX <= 46.7)
      : absRelX >= 13.8 && absRelX <= 46.7;
    const onMetroPierPlinth =
      gridX === 0 && (Math.abs(absRelZ - 19.0) < 1.25 || Math.abs(absRelZ - 40.5) < 1.25);

    const nsBarrierHalf = onMetroPierPlinth ? 1.04 : 0.64;
    const ewBarrierHalf = 0.64;

    let hitCenterMedian = false;
    if (onNsDividerSpan && absRelX < nsBarrierHalf) {
      hitCenterMedian = true;
      this.rickshaw.root.position.x = cellCenterX + (relX >= 0 ? nsBarrierHalf : -nsBarrierHalf);
      this.lateralVel *= -0.42;
    } else if (onEwDividerSpan && absRelZ < ewBarrierHalf) {
      hitCenterMedian = true;
      this.rickshaw.root.position.z = cellCenterZ + (relZ >= 0 ? ewBarrierHalf : -ewBarrierHalf);
      this.lateralVel *= -0.42;
    }

    if (hitCenterMedian && Math.abs(this.speed) > 4.5 && this.speedBumpCooldown <= 0) {
      this.speedBumpCooldown = 0.36;
      this.speed *= 0.86;
      this.bounceVel += 1.65;
      this.cameraShake = Math.max(this.cameraShake, 0.16);
      if (Math.abs(this.speed) > 8.5) {
        soundEngine.playHit();
        this.spawnDebrisBurst(this.rickshaw.root.position.x, 0.45, this.rickshaw.root.position.z, 4);
      }
    } else if (
      this.speedBumpCooldown <= 0 &&
      Math.abs(this.speed) > 4.0 &&
      ((absRelX < ROAD_HALF_DRIVABLE && Math.abs(absRelZ - 16.8) < 0.7) ||
        (absRelZ < ROAD_HALF_DRIVABLE && Math.abs(absRelX - 16.8) < 0.7))
    ) {
      this.speedBumpCooldown = 0.55;
      this.bounceVel += Math.min(2.6, Math.abs(this.speed) * 0.14);
      this.cameraShake = Math.max(this.cameraShake, 0.08);
    }

    // District Transition Banner when entering a new 96m super-cell
    if (gridX !== this.lastPlayerGridX || gridZ !== this.lastPlayerGridZ) {
      this.lastPlayerGridX = gridX;
      this.lastPlayerGridZ = gridZ;
      const areaName = this.getDistrictName(gridX, gridZ);
      this.emitPopup(`📍 ${areaName}`, 'অসীম ঢাকা শহর — সব দিকে রাস্তা ও ট্রাফিক!', 'turbo');
    }

    // Suspension Spring-Damper, Body Roll & Pitch Weight Transfer
    const springK = 140;
    const damperC = 15;
    const springAccel = -springK * this.bounceHeight - damperC * this.bounceVel;
    this.bounceVel += springAccel * dt;
    this.bounceHeight = THREE.MathUtils.clamp(this.bounceHeight + this.bounceVel * dt, -0.08, 0.26);

    this.rickshaw.steeringColumn.rotation.y = this.steerAngle * 0.95;
    const lateralRoll = THREE.MathUtils.clamp(
      -this.angularVel * (Math.abs(this.speed) / 26) * 0.085 - this.lateralVel * 0.025,
      -0.28,
      0.28
    );
    this.pitchAngle = THREE.MathUtils.damp(this.pitchAngle, targetPitch, 9.5, dt);
    const roadBump =
      Math.sin(this.distanceMeters * 2.8) * Math.min(Math.abs(this.speed) / 25, 1) * 0.015;

    this.rickshaw.chassisTilt.rotation.z = THREE.MathUtils.damp(
      this.rickshaw.chassisTilt.rotation.z,
      lateralRoll,
      11,
      dt
    );
    this.rickshaw.chassisTilt.rotation.x = this.pitchAngle;
    this.rickshaw.chassisTilt.position.y = Math.max(0, roadBump + this.bounceHeight);

    const wheelDelta = fwdStep / 0.334;
    this.wheelSpin -= wheelDelta;
    this.rickshaw.frontWheel.rotation.x = this.wheelSpin;
    this.rickshaw.rearWheelL.rotation.x = this.wheelSpin;
    this.rickshaw.rearWheelR.rotation.x = this.wheelSpin;
    this.rickshaw.pedalCrank.rotation.x = this.wheelSpin * 0.65;

    if (this.driver) {
      const pedalPhase = -this.wheelSpin * 0.65;
      this.driver.legL.rotation.x = Math.sin(pedalPhase) * 0.42;
      this.driver.legR.rotation.x = Math.sin(pedalPhase + Math.PI) * 0.42;
      this.driver.headGroup.rotation.y = this.steerAngle * 0.55;
    }

    this.recycleWorldCells();
    this.updateMetroTrain(dt);
    this.updateIntersections(dt, true);
    this.updateGridlockEvent(dt);
    this.checkStallCollisions();
    this.updateOpenShops(dt);
    this.updateVendorKiosks(dt, elapsed);
    this.updateAnimatedVendors(dt, elapsed, true);
    this.updatePickups(dt, elapsed);
    this.updateRoadHazards(dt);
    this.updateTraffic(dt, true);
    this.updatePedestrians(dt, elapsed, true);
    this.updateChainSnatchEvent(dt, elapsed);
    this.updateProtestRallyEvent(dt, elapsed);
    this.updateCrows(elapsed);
    this.updatePigeons(dt, elapsed, true);
    this.updateCrowdMobs(dt, elapsed);
    this.updateSpeechBubbles(dt);
    this.updateShockwave(dt);
    this.updateDebris(dt);
    this.updateGameplayCamera(dt);

    this.hudEmitAccumulator += dt;
    if (this.hudEmitAccumulator >= 0.11) {
      this.hudEmitAccumulator = 0;
      this.emitHudSnapshot();
    }
  }

  private syncCellLayout(cell: CityCell): void {
    const hasSignal = isSignalIntersection(cell.gridX, cell.gridZ);
    const hasNsUTurn = hasNsUTurnBay(cell.gridX, cell.gridZ);
    const hasEwUTurn = hasEwUTurnBay(cell.gridX, cell.gridZ);
    cell.hasSignal = hasSignal;
    cell.hasNsUTurn = hasNsUTurn;
    cell.hasEwUTurn = hasEwUTurn;
    cell.metroGroup.visible = cell.gridX === 0;
    cell.signalGroup.visible = hasSignal;
    cell.nsMedianSolid.visible = !hasNsUTurn;
    cell.nsMedianUTurn.visible = hasNsUTurn;
    cell.ewMedianSolid.visible = !hasEwUTurn;
    cell.ewMedianUTurn.visible = hasEwUTurn;
    if (cell.firstBldgBanner) {
      cell.firstBldgBanner.visible = cell.gridX === 0 && cell.gridZ === 0;
    }
  }

  private recycleWorldCells(): void {
    const rx = this.rickshaw.root.position.x;
    const rz = this.rickshaw.root.position.z;

    for (const cell of this.cells) {
      let moved = false;

      if (cell.xCenter - rx > HALF_GRID_SPAN) {
        cell.gridX -= GRID_SIZE;
        cell.xCenter -= GRID_SIZE * CELL_SIZE;
        moved = true;
      } else if (cell.xCenter - rx < -HALF_GRID_SPAN) {
        cell.gridX += GRID_SIZE;
        cell.xCenter += GRID_SIZE * CELL_SIZE;
        moved = true;
      }

      if (cell.zCenter - rz > HALF_GRID_SPAN) {
        cell.gridZ -= GRID_SIZE;
        cell.zCenter -= GRID_SIZE * CELL_SIZE;
        moved = true;
      } else if (cell.zCenter - rz < -HALF_GRID_SPAN) {
        cell.gridZ += GRID_SIZE;
        cell.zCenter += GRID_SIZE * CELL_SIZE;
        moved = true;
      }

      if (moved) {
        cell.group.position.set(cell.xCenter, 0, cell.zCenter);
        this.syncCellLayout(cell);
        cell.crossingNameBn = this.getCrossingName(cell.gridX, cell.gridZ);
        cell.playerViolated = false;
        cell.playerRewarded = false;
        for (const st of cell.stalls) {
          st.active = true;
          st.mesh.visible = true;
        }
        for (const os of cell.openShops) {
          os.cooldown = 0;
        }
        for (const vk of cell.vendorKiosks) {
          vk.cooldown = 0;
          vk.beaconGroup.visible = true;
        }
      }
    }
  }

  private updateIntersections(dt: number, checkRules: boolean): void {
    const rx = this.rickshaw.root.position.x;
    const rz = this.rickshaw.root.position.z;
    const fwdX = -Math.sin(this.yaw);
    const fwdZ = -Math.cos(this.yaw);
    const headingXDominant = Math.abs(fwdX) > Math.abs(fwdZ);

    let closestUpcomingDist = Infinity;
    let activeHudInfo: TrafficSignalHudInfo | undefined;

    for (const cell of this.cells) {
      if (!cell.hasSignal) continue;
      cell.timer -= dt;
      if (cell.timer <= 0) {
        if (cell.state === 'RED') {
          cell.state = 'GREEN';
          cell.timer = 8.5;
        } else if (cell.state === 'GREEN') {
          cell.state = 'YELLOW';
          cell.timer = 2.5;
        } else {
          cell.state = 'RED';
          cell.timer = 8.0;
          cell.playerViolated = false;
          cell.playerRewarded = false;
        }
        cell.lightRig.setSignal(cell.state);
      }

      if (!checkRules) continue;

      const onThisCorridor = headingXDominant
        ? Math.abs(rz - cell.zCenter) < 9.0
        : Math.abs(rx - cell.xCenter) < 9.0;
      if (!onThisCorridor) continue;

      const ahead = (cell.xCenter - rx) * fwdX + (cell.zCenter - rz) * fwdZ;
      const distToStop = ahead - 11.8;

      // Cross-street gets opposite signal to main N-S gantry
      const effectiveState: SignalColor = headingXDominant
        ? cell.state === 'RED'
          ? 'GREEN'
          : 'RED'
        : cell.state;

      if (distToStop > -8 && distToStop < 45 && distToStop < closestUpcomingDist) {
        closestUpcomingDist = distToStop;
        activeHudInfo = {
          state: effectiveState,
          secondsRemaining: Math.max(1, Math.ceil(cell.timer)),
          distanceToStopLine: Math.max(0, Math.round(distToStop)),
          crossingNameBn: cell.crossingNameBn,
        };
      }

      // Signal Obedience Reward
      if (effectiveState === 'RED' && distToStop >= 0.5 && distToStop <= 13) {
        if (Math.abs(this.speed) < 1.5 && !cell.playerRewarded && cell.timer <= 0.8) {
          cell.playerRewarded = true;
          this.addMoney(1500);
          this.wantedLevel = Math.max(0, this.wantedLevel - 1);
          soundEngine.playTrafficComplianceChime();
          this.emitPopup(
            '🏆 ট্রাফিক নিয়ম মানার পুরস্কার! +৳১,৫০০',
            'সিগন্যালে দাঁড়ানোয় জ্যাম কমেছে!',
            'cash'
          );
        }
      }

      // Red Light Running Violation
      if (effectiveState === 'RED' && distToStop < 0 && distToStop > -8.0) {
        if (this.speed > 4.2 && !cell.playerViolated) {
          cell.playerViolated = true;
          soundEngine.playTrafficWhistle();
          this.escalateWantedLevel(this.wantedLevel + 1, false);
          const fine = Math.min(this.money, 1000);
          this.money -= fine;
          this.emitPopup(
            '🚨 সিগন্যাল অমান্য! ট্রাফিক পুলিশের মামলা!',
            `-৳১,০০০ জরিমানা | ওয়ান্টেড ${this.wantedLevel}★ (ট্রাফিক ক্ষিপ্ত!)`,
            'warning'
          );
          soundEngine.playCrashVoice();
        }
      }
    }

    this.activeCrossingHudInfo = activeHudInfo;
  }

  private checkStallCollisions(): void {
    const rx = this.rickshaw.root.position.x;
    const rz = this.rickshaw.root.position.z;

    for (const cell of this.cells) {
      if (Math.abs(cell.xCenter - rx) > 58 || Math.abs(cell.zCenter - rz) > 58) continue;

      for (const st of cell.stalls) {
        if (!st.active) continue;
        const sx = cell.xCenter + st.localX;
        const sz = cell.zCenter + st.localZ;
        const dx = rx - sx;
        const dz = rz - sz;

        if (dx * dx + dz * dz < 6.8) {
          st.active = false;
          st.mesh.visible = false;

          this.combo = Math.min(this.combo + 1, 10);
          this.comboTimer = COMBO_WINDOW_SEC;
          this.stallsSmashed++;

          const cat = st.category ?? (st.isVeggie ? 'veggie' : 'chai');
          const baseEarned = cat === 'veggie' || cat === 'flower' ? 15000 : 10000;
          const earned = baseEarned * this.combo;
          this.addMoney(earned);

          const clipRank =
            earned + this.combo * 4500 + (Math.abs(this.speed) > 19 ? 5000 : 0);
          this.stallHighlights.push({
            stallX: sx,
            stallZ: sz,
            impactX: rx,
            impactZ: rz,
            yaw: this.yaw,
            speed: Math.max(15.5, Math.abs(this.speed)),
            steerAngle: this.steerAngle,
            category: cat,
            isVeggie: st.isVeggie,
            combo: this.combo,
            earned,
            districtNameBn: this.getDistrictName(cell.gridX, cell.gridZ),
            cellRef: cell,
            stallRef: st,
            scoreRank: clipRank,
          });
          if (this.stallHighlights.length > 32) {
            this.stallHighlights.sort((a, b) => b.scoreRank - a.scoreRank);
            this.stallHighlights.length = 32;
          }

          if (cat === 'veggie') {
            soundEngine.playVeggieSmash();
            this.emitPopup(
              `+৳${earned.toLocaleString('en-IN')}`,
              this.combo > 1 ? `${this.combo}x কম্বো! তাজা সবজি সাফ!` : 'সবজির আড়ৎ সাফ!',
              'veggie'
            );
          } else if (cat === 'flower') {
            soundEngine.playVeggieSmash();
            this.emitPopup(
              `+৳${earned.toLocaleString('en-IN')}`,
              this.combo > 1 ? `${this.combo}x কম্বো! ফুলের দোকান সাফ!` : '🌸 ফুলের দোকান সাফ!',
              'veggie'
            );
          } else if (cat === 'chai') {
            soundEngine.playSmash(this.combo);
            this.emitPopup(
              `+৳${earned.toLocaleString('en-IN')}`,
              this.combo > 1 ? `${this.combo}x কম্বো! চায়ের টং সাফ!` : '☕ চায়ের টং সাফ!',
              'cash'
            );
          } else {
            soundEngine.playSmash(this.combo);
            this.emitPopup(
              `+৳${earned.toLocaleString('en-IN')}`,
              this.combo > 1 ? `${this.combo}x কম্বো! হকার ভ্যান সাফ!` : '🛒 হকার ভ্যান সাফ!',
              'cash'
            );
          }

          this.cameraShake = Math.max(this.cameraShake, 0.34);
          this.bounceVel += 2.4;
          this.spawnDebrisBurst(sx, 0.9, sz, st.isVeggie ? 22 : 15);
          this.spawnStallAngryMobs(sx, sz, st.isVeggie);
          const stallWanted = Math.min(5, Math.ceil(this.stallsSmashed / 3));
          if (stallWanted > this.wantedLevel) {
            this.escalateWantedLevel(stallWanted, true);
          }
          soundEngine.playCrashVoice();
          this.emitHudSnapshot();
        }
      }
    }
  }

  private updateOpenShops(dt: number): void {
    const rx = this.rickshaw.root.position.x;
    const rz = this.rickshaw.root.position.z;
    const playerSlowOrStopped = Math.abs(this.speed) < 7.2;

    for (const cell of this.cells) {
      for (const os of cell.openShops) {
        if (os.cooldown > 0) {
          os.cooldown = Math.max(0, os.cooldown - dt);
        }
        if (!playerSlowOrStopped || os.cooldown > 0) continue;

        const sx = cell.xCenter + os.localX;
        const sz = cell.zCenter + os.localZ;
        const dx = rx - sx;
        const dz = rz - sz;
        // Road shoulder passes ~6.0-7.5m in front of the open shop doorway
        if (dx * dx + dz * dz < 76) {
          os.cooldown = 18.0;
          if (os.kind === 'pharmacy') {
            this.health = Math.min(100, this.health + 25);
            soundEngine.playPickup('heal');
            this.emitPopup(
              '💊 খোলা ফার্মেসি সার্ভিস! +২৫ হেলথ',
              'লাজ ফার্মা থেকে ফার্স্ট-এইড নেওয়া হলো',
              'heal'
            );
          } else if (os.kind === 'mudi') {
            this.health = Math.min(100, this.health + 15);
            this.addMoney(3000);
            soundEngine.playPickup('heal');
            this.emitPopup(
              '🏪 খোলা মুদি দোকান! +৳৩,০০০ ও +১৫ হেলথ',
              'মায়ের দোয়া কনফেকশনারি থেকে নাস্তা ও টিপস!',
              'cash'
            );
          } else if (os.kind === 'recharge') {
            this.addMoney(4500);
            soundEngine.playTrafficComplianceChime();
            this.emitPopup(
              '📱 খোলা বিকাশ পয়েন্ট! +৳৪,৫০০ ক্যাশ',
              'মোবাইল রিচার্জ ও বিকাশ ক্যাশব্যাক পাওয়া গেছে!',
              'turbo'
            );
          } else {
            this.addMoney(2500);
            this.turboTimer = Math.max(this.turboTimer, 2.5);
            soundEngine.playPickup('turbo');
            this.emitPopup(
              '🫖 খোলা হোটেলের মালাই চা! +৳২,৫০০ ও বুস্ট',
              'গরম চা-পরোটা খেয়ে ২.৫ সেকেন্ড রকেট গতি!',
              'turbo'
            );
          }
          this.emitHudSnapshot();
        }
      }
    }
  }

  private updateVendorKiosks(dt: number, elapsed: number): void {
    const rx = this.rickshaw.root.position.x;
    const rz = this.rickshaw.root.position.z;

    for (const cell of this.cells) {
      const cellNear =
        Math.abs(cell.xCenter - rx) <= 135 && Math.abs(cell.zCenter - rz) <= 135;

      for (const vk of cell.vendorKiosks) {
        if (vk.cooldown > 0) {
          vk.cooldown = Math.max(0, vk.cooldown - dt);
        }

        const isReady = vk.cooldown <= 0;
        vk.beaconGroup.visible = isReady && cellNear;

        if (!isReady || !cellNear) continue;

        vk.floatingGem.rotation.y = elapsed * 1.4;

        const kx = cell.xCenter + vk.localX;
        const kz = cell.zCenter + vk.localZ;
        const dx = rx - kx;
        const dz = rz - kz;

        // Close-pass trigger along curb shoulder (~6.9m from booth center, triggers seamlessly at any speed!)
        if (dx * dx + dz * dz < 48) {
          vk.cooldown = 18.0;
          vk.beaconGroup.visible = false;

          if (vk.kind === 'chai_break') {
            this.invincibleTimer = INVINCIBLE_DURATION_SEC;
            this.health = Math.min(100, this.health + 10);
            soundEngine.playPickup('heal');
            this.emitPopup(
              '☕ চা-ব্রেক! ইনভিন্সিবল শিল্ড অন!',
              '৬ সেকেন্ড কোনো ধাক্কায় ড্যামেজ হবে না (+১০ হেলথ)',
              'heal'
            );
          } else {
            this.jhalMuriTimer = JHAL_MURI_DURATION_SEC;
            if (this.speed >= 0) {
              this.speed = Math.max(this.speed, 27.5);
            }
            soundEngine.playPickup('turbo');
            this.emitPopup(
              '🌶️ মামার ঝালমুড়ি স্পিড বুস্ট!',
              '৪.৫ সেকেন্ড সুপার স্পিড — রাস্তা কাঁপিয়ে দিন!',
              'turbo'
            );
          }
          this.emitHudSnapshot();
        }
      }
    }
  }

  private updatePickups(dt: number, elapsed: number): void {
    const rx = this.rickshaw.root.position.x;
    const rz = this.rickshaw.root.position.z;
    const aveX = Math.round(rx / CELL_SIZE) * CELL_SIZE;
    const aveZ = Math.round(rz / CELL_SIZE) * CELL_SIZE;

    for (let i = 0; i < this.pickups.length; i++) {
      const p = this.pickups[i];
      const dist = Math.hypot(p.mesh.position.x - rx, p.mesh.position.z - rz);

      if (dist > 175) {
        const useNS = i % 2 === 0;
        const laneOff = (Math.random() - 0.5) * 9.0;
        const aheadSign = Math.random() < 0.7 ? -1 : 1;
        if (useNS) {
          p.mesh.position.set(
            aveX + laneOff,
            0,
            rz + aheadSign * (85 + Math.random() * 75)
          );
        } else {
          p.mesh.position.set(
            rx + aheadSign * (85 + Math.random() * 75),
            0,
            aveZ + laneOff
          );
        }
        p.active = true;
        p.mesh.visible = true;
      }

      if (!p.active) continue;

      p.mesh.rotation.y = elapsed * 2.4;
      p.mesh.position.y = Math.sin(elapsed * 4) * 0.08;

      const dx = rx - p.mesh.position.x;
      const dz = rz - p.mesh.position.z;
      if (dx * dx + dz * dz < 3.4) {
        p.active = false;
        p.mesh.visible = false;

        if (p.kind === 'biryani') {
          this.health = Math.min(100, this.health + 30);
          soundEngine.playPickup('heal');
          this.emitPopup('কাচ্চি বিরিয়ানি! +৩০ হেলথ', 'পুরান ঢাকার আসল শক্তি', 'heal');
        } else {
          this.turboTimer = TURBO_DURATION_SEC;
          this.speed = Math.max(this.speed, 26);
          soundEngine.playPickup('turbo');
          this.emitPopup('মালাই চা টার্বো বুস্ট!', '৪.৫ সেকেন্ড রকেট গতি ও শিল্ড', 'turbo');
        }
        this.emitHudSnapshot();
      }
    }
  }

  private clampVendorAlongAwayFromIntersection(along: number): number {
    const local = wrapCellLocal(along);
    const absLocal = Math.abs(local);
    const sign = local >= 0 ? 1 : -1;
    // Keep animated carts clear of intersections (<20.5), bus shelters (23.2..27.6), and overbridge/tong (31.8..41.8)
    if (absLocal < 20.5) {
      return along + sign * (21.2 - absLocal);
    }
    if (absLocal >= 23.2 && absLocal <= 27.6) {
      return along + sign * (28.5 - absLocal);
    }
    if (absLocal >= 31.8 && absLocal <= 41.8) {
      return along + sign * (42.6 - absLocal);
    }
    return along;
  }

  private placeVendorCartAtInitialSlot(v: AnimatedVendorEntry, index: number): void {
    const initialSlots: Array<{ axis: 'Z' | 'X'; ave: number; along: number; side: -1 | 1 }> = [
      { axis: 'Z', ave: 0, along: -29.5, side: -1 },
      { axis: 'Z', ave: 0, along: -43.2, side: 1 },
      { axis: 'Z', ave: 0, along: -67.0, side: -1 },
      { axis: 'Z', ave: 0, along: 29.5, side: 1 },
      { axis: 'Z', ave: 0, along: 66.8, side: -1 },
      { axis: 'X', ave: 0, along: -29.5, side: -1 },
      { axis: 'X', ave: 0, along: 43.2, side: 1 },
      { axis: 'Z', ave: -CELL_SIZE, along: -29.5, side: 1 },
      { axis: 'Z', ave: CELL_SIZE, along: -52.8, side: -1 },
      { axis: 'X', ave: -CELL_SIZE, along: 29.5, side: -1 },
      { axis: 'X', ave: CELL_SIZE, along: -43.2, side: 1 },
      { axis: 'Z', ave: 0, along: -125.5, side: 1 },
    ];
    const slot = initialSlots[index % initialSlots.length];
    const along = this.clampVendorAlongAwayFromIntersection(slot.along);
    v.axis = slot.axis;
    v.aveBase = slot.ave;
    v.side = slot.side;
    v.along = along;
    v.reactTimer = 0;
    v.reactCooldown = 0;

    if (v.axis === 'Z') {
      v.rig.root.position.set(v.aveBase + v.side * 9.85, 0.26, along);
      v.rig.root.rotation.y = v.side > 0 ? -Math.PI / 2 : Math.PI / 2;
    } else {
      v.rig.root.position.set(along, 0.26, v.aveBase + v.side * 9.85);
      v.rig.root.rotation.y = v.side > 0 ? Math.PI : 0;
    }
  }

  private placeVendorCartAhead(v: AnimatedVendorEntry, rx: number, rz: number): void {
    const fwdX = -Math.sin(this.yaw);
    const fwdZ = -Math.cos(this.yaw);
    const aveX = Math.round(rx / CELL_SIZE) * CELL_SIZE;
    const aveZ = Math.round(rz / CELL_SIZE) * CELL_SIZE;
    const primaryAxis: 'Z' | 'X' = Math.abs(fwdZ) >= Math.abs(fwdX) ? 'Z' : 'X';
    const axis: 'Z' | 'X' = Math.random() < 0.72 ? primaryAxis : primaryAxis === 'Z' ? 'X' : 'Z';
    const side: -1 | 1 = Math.random() < 0.5 ? -1 : 1;

    let aveBase: number;
    let along: number;
    if (axis === 'Z') {
      aveBase = aveX;
      const dir = fwdZ >= 0 ? 1 : -1;
      along = rz + dir * (95 + Math.random() * 68);
    } else {
      aveBase = aveZ;
      const dir = fwdX >= 0 ? 1 : -1;
      along = rx + dir * (95 + Math.random() * 68);
    }
    along = this.clampVendorAlongAwayFromIntersection(along);
    v.axis = axis;
    v.aveBase = aveBase;
    v.side = side;
    v.along = along;
    v.reactCooldown = 0;
    v.reactTimer = 0;

    if (axis === 'Z') {
      v.rig.root.position.set(aveBase + side * 9.85, 0.26, along);
      v.rig.root.rotation.y = side > 0 ? -Math.PI / 2 : Math.PI / 2;
    } else {
      v.rig.root.position.set(along, 0.26, aveBase + side * 9.85);
      v.rig.root.rotation.y = side > 0 ? Math.PI : 0;
    }
  }

  private updateAnimatedVendors(dt: number, elapsed: number, checkTriggers: boolean): void {
    const rx = this.rickshaw.root.position.x;
    const rz = this.rickshaw.root.position.z;
    const isNight = this.weather === 'NIGHT';

    for (let i = 0; i < this.animatedVendors.length; i++) {
      const v = this.animatedVendors[i];
      if (v.reactCooldown > 0) v.reactCooldown = Math.max(0, v.reactCooldown - dt);
      if (v.reactTimer > 0) v.reactTimer = Math.max(0, v.reactTimer - dt);

      const vx = v.rig.root.position.x;
      const vz = v.rig.root.position.z;
      const dx = rx - vx;
      const dz = rz - vz;
      const distSq = dx * dx + dz * dz;

      if (checkTriggers && distSq > 175 * 175) {
        this.placeVendorCartAhead(v, rx, rz);
        v.rig.root.visible = false;
        continue;
      }

      v.rig.root.visible = distSq <= 115 * 115;
      if (!v.rig.root.visible) continue;

      if (distSq < 1296) {
        const ringMat = v.rig.reactionRing.material as THREE.MeshStandardMaterial;
        const pulsePhase = elapsed * 14 + v.phase;

        if (v.reactTimer > 0) {
          v.rig.armR.rotation.x = -1.95 + Math.sin(pulsePhase) * 0.65;
          v.rig.headGroup.rotation.y = Math.sin(elapsed * 9 + v.phase) * 0.32;
          v.rig.propAnim.rotation.y += dt * 4.2;
          v.rig.propAnim.position.y = Math.abs(Math.sin(pulsePhase * 0.5)) * 0.08;
          v.rig.lanternMat.color.setHex(0xe5c97b);
          ringMat.opacity = 0.42;
          const rScale = 1.08 + Math.sin(pulsePhase) * 0.1;
          v.rig.reactionRing.scale.set(rScale, rScale, 1);
        } else {
          v.rig.armR.rotation.x = -0.38 + Math.sin(elapsed * 3.6 + v.phase) * 0.28;
          v.rig.headGroup.rotation.y = Math.sin(elapsed * 1.4 + v.phase) * 0.16;
          v.rig.propAnim.rotation.y += dt * (v.kind === 'chanachur' ? 1.8 : 0.7);
          v.rig.propAnim.position.y = Math.sin(elapsed * 4.2 + v.phase) * 0.03;
          v.rig.lanternMat.color.setHex(isNight ? 0xd9c27e : 0xbdb7a5);
          ringMat.opacity = 0.16;
          v.rig.reactionRing.scale.set(1, 1, 1);
        }
      }

      if (checkTriggers && v.reactCooldown <= 0 && distSq < 46) {
        v.reactCooldown = 14.0;
        v.reactTimer = 2.6;
        soundEngine.playVendorCall(v.kind);
        this.spawnDebrisBurst(vx, 1.35, vz, 6);

        const bubbleIdx =
          v.kind === 'fuchka' ? 13 : v.kind === 'chanachur' ? 14 : v.kind === 'singara' ? 15 : 16;
        this.spawnScoldBubble(v.rig.root, false, 2.35, bubbleIdx);

        if (v.kind === 'fuchka') {
          this.addMoney(600);
          this.emitPopup('🥣 মামার ফুচকা-টক! +৳৬০০', 'চলমান ফুচকা ভ্যান পাস করায় বোনাস!', 'cash');
        } else if (v.kind === 'chanachur') {
          this.addMoney(550);
          this.emitPopup('🥜 মিক্স ঝাল-চানাচুর! +৳৫৫০', 'গরম মচমচে ঝালমুড়ি ওয়ালা খুশি!', 'cash');
        } else if (v.kind === 'singara') {
          this.addMoney(650);
          this.health = Math.min(100, this.health + 5);
          this.emitPopup('🥟 গরম সিঙ্গারা-পেঁয়াজু! +৳৬৫০ ও +৫ হেলথ', 'তাওয়া থেকে নামা নাস্তায় শক্তি ফিরলো!', 'heal');
        } else {
          this.addMoney(700);
          this.health = Math.min(100, this.health + 5);
          this.emitPopup('🫖 কেতলি স্পেশাল আদা চা! +৳৭০০ ও +৫ হেলথ', 'ধোঁয়া ওঠা চায়ের ঘ্রাণে মন ফুরফুরে!', 'heal');
        }
        this.emitHudSnapshot();
      }
    }
  }

  private clampHazardAlongAwayFromIntersection(along: number): number {
    const local = wrapCellLocal(along);
    if (Math.abs(local) < 15.4) {
      const sign = local >= 0 ? 1 : -1;
      return along + sign * (15.6 - Math.abs(local));
    }
    return along;
  }

  private placeHazardAtInitialSlot(h: RoadHazardEntry, index: number): void {
    const initialSlots: Array<{ axis: 'Z' | 'X'; ave: number; along: number; lane: number }> = [
      { axis: 'Z', ave: 0, along: -48, lane: -2.4 },
      { axis: 'Z', ave: 0, along: -138, lane: 4.15 },
      { axis: 'Z', ave: 0, along: 64, lane: -4.45 },
      { axis: 'X', ave: 0, along: -58, lane: -2.45 },
      { axis: 'X', ave: 0, along: 68, lane: 2.5 },
      { axis: 'Z', ave: -CELL_SIZE, along: -52, lane: 2.4 },
      { axis: 'X', ave: -CELL_SIZE, along: 56, lane: -4.2 },
    ];
    const slot = initialSlots[index % initialSlots.length];
    const along = this.clampHazardAlongAwayFromIntersection(slot.along);
    h.axis = slot.axis;
    h.aveBase = slot.ave;
    h.laneOffset = slot.lane;
    h.hitCooldown = 0;
    h.dodged = false;
    h.active = true;
    h.mesh.visible = true;

    if (h.axis === 'Z') {
      h.mesh.position.set(h.aveBase + h.laneOffset, 0, along);
      h.mesh.rotation.y = h.kind === 'pothole' ? (index % 5) * 0.7 : 0;
    } else {
      h.mesh.position.set(along, 0, h.aveBase + h.laneOffset);
      h.mesh.rotation.y = h.kind === 'pothole' ? (index % 5) * 0.7 : Math.PI / 2;
    }
  }

  private placeHazardAhead(
    h: RoadHazardEntry,
    rx: number,
    rz: number,
    preferPlayerCorridor = false
  ): void {
    const fwdX = -Math.sin(this.yaw);
    const fwdZ = -Math.cos(this.yaw);
    const aveX = Math.round(rx / CELL_SIZE) * CELL_SIZE;
    const aveZ = Math.round(rz / CELL_SIZE) * CELL_SIZE;

    const lanePool = [-5.85, -4.15, -2.35, 2.35, 4.15, 5.85];
    const primaryAxis: 'Z' | 'X' = Math.abs(fwdZ) >= Math.abs(fwdX) ? 'Z' : 'X';
    const usePrimary = preferPlayerCorridor || Math.random() < 0.7;
    const axis: 'Z' | 'X' = usePrimary ? primaryAxis : primaryAxis === 'Z' ? 'X' : 'Z';

    let along: number;
    let aveBase: number;
    if (axis === 'Z') {
      aveBase = aveX;
      const dir = fwdZ >= 0 ? 1 : -1;
      const forwardDist = preferPlayerCorridor ? 84 + Math.random() * 52 : 98 + Math.random() * 72;
      along = rz + dir * forwardDist;
    } else {
      aveBase = aveZ;
      const dir = fwdX >= 0 ? 1 : -1;
      const forwardDist = preferPlayerCorridor ? 84 + Math.random() * 52 : 98 + Math.random() * 72;
      along = rx + dir * forwardDist;
    }
    along = this.clampHazardAlongAwayFromIntersection(along);

    let laneOffset: number;
    if (preferPlayerCorridor) {
      const playerLateral = axis === 'Z' ? rx - aveBase : rz - aveBase;
      const clampedLat = THREE.MathUtils.clamp(playerLateral + (Math.random() - 0.5) * 2.1, -5.85, 5.85);
      laneOffset =
        Math.abs(clampedLat) < 1.9 ? (clampedLat >= 0 ? 2.35 : -2.35) : clampedLat;
    } else {
      laneOffset = lanePool[Math.floor(Math.random() * lanePool.length)];
    }

    h.axis = axis;
    h.aveBase = aveBase;
    h.laneOffset = laneOffset;
    h.hitCooldown = 0;
    h.dodged = false;
    h.active = true;
    h.mesh.visible = true;

    if (axis === 'Z') {
      h.mesh.position.set(aveBase + laneOffset, 0, along);
      h.mesh.rotation.y = h.kind === 'pothole' ? Math.random() * Math.PI * 2 : (Math.random() - 0.5) * 0.25;
    } else {
      h.mesh.position.set(along, 0, aveBase + laneOffset);
      h.mesh.rotation.y =
        h.kind === 'pothole' ? Math.random() * Math.PI * 2 : Math.PI / 2 + (Math.random() - 0.5) * 0.25;
    }
  }

  private updateRoadHazards(dt: number): void {
    const rx = this.rickshaw.root.position.x;
    const rz = this.rickshaw.root.position.z;
    const sinY = Math.sin(this.yaw);
    const cosY = Math.cos(this.yaw);
    const fwdX = -sinY;
    const fwdZ = -cosY;
    const rightX = cosY;
    const rightZ = -sinY;

    let aheadCorridorCount = 0;
    let farthestBehindIdx = -1;
    let farthestBehindScore = -1;

    for (let i = 0; i < this.roadHazards.length; i++) {
      const h = this.roadHazards[i];
      if (h.hitCooldown > 0) {
        h.hitCooldown = Math.max(0, h.hitCooldown - dt);
      }

      const hx = h.mesh.position.x;
      const hz = h.mesh.position.z;
      const dx = rx - hx;
      const dz = rz - hz;
      const distSq = dx * dx + dz * dz;

      // Forward projection along player heading (positive = ahead of player)
      const fwdDot = -dx * fwdX - dz * fwdZ;
      if (h.active && fwdDot > 18 && fwdDot < 130) {
        const latOff = Math.abs(-dx * rightX - dz * rightZ);
        if (latOff < 8.5) {
          aheadCorridorCount++;
        }
      }

      if (fwdDot < -32 && distSq > farthestBehindScore) {
        farthestBehindScore = distSq;
        farthestBehindIdx = i;
      }

      if (distSq > 185 * 185) {
        this.placeHazardAhead(h, rx, rz, aheadCorridorCount < 1);
        continue;
      }

      if (!h.active || distSq > 120) continue;

      if (h.hitCooldown <= 0 && distSq < h.hitRadiusSq) {
        h.hitCooldown = 1.65;
        h.dodged = true;

        // Lateral kick away from obstacle center relative to rickshaw right vector
        const rightProj = dx * rightX + dz * rightZ;
        const kickSign = rightProj >= 0 ? 1 : -1;
        const impactSpeed = Math.abs(this.speed);

        if (this.turboTimer > 0 || this.invincibleTimer > 0) {
          if (h.kind === 'debris') {
            h.active = false;
            h.mesh.visible = false;
            this.spawnDebrisBurst(hx, 0.5, hz, 14);
            this.addMoney(800);
            soundEngine.playHit();
            this.emitPopup(
              '💥 শিল্ড পাওয়ার! নির্মাণ সামগ্রী উড়ে গেল!',
              '+৳৮০০ বোনাস',
              'turbo'
            );
          } else {
            this.bounceVel += 1.7;
            this.emitPopup(
              '☕ শিল্ড অ্যাক্টিভ! গর্তেও কোনো ক্ষতি হয়নি',
              undefined,
              'heal'
            );
          }
          this.emitHudSnapshot();
          continue;
        }

        const wetFactor = this.weather === 'RAINY' ? 1.2 : 1.0;

        if (h.kind === 'pothole') {
          this.speed *= 0.64;
          this.bounceVel += 3.9 + Math.min(2.2, impactSpeed * 0.09);
          this.lateralVel += kickSign * (3.8 + impactSpeed * 0.14) * wetFactor;
          this.angularVel += kickSign * (1.55 + Math.random() * 0.75);
          this.cameraShake = Math.max(this.cameraShake, 0.34);
          this.spawnDebrisBurst(hx, 0.25, hz, 9);
          this.lastDamageMeta = {
            causeBn: 'ভাঙা গর্তে পড়ে রিকশার এক্সেল ও চাকা ভেঙে গেছে!',
            dirX: kickSign * rightX,
            dirZ: kickSign * rightZ,
          };
          this.applyDamage(10);
          soundEngine.playHit();
          this.emitPopup(
            '🕳️ ভাঙা গর্তে জোরে ঝাঁকুনি! -১০ হেলথ',
            'হঠাৎ গর্ত এড়াতে স্টিয়ারিং কাটিয়ে চালান!',
            'warning'
          );
        } else if (h.kind === 'excavation') {
          this.speed *= 0.56;
          this.bounceVel += 4.3 + Math.min(2.4, impactSpeed * 0.1);
          this.lateralVel += kickSign * (4.4 + impactSpeed * 0.16) * wetFactor;
          this.angularVel += kickSign * (1.85 + Math.random() * 0.8);
          this.cameraShake = Math.max(this.cameraShake, 0.38);
          this.spawnDebrisBurst(hx, 0.35, hz, 11);
          this.lastDamageMeta = {
            causeBn: 'ওয়াসার খোলা ম্যানহোল গর্তে পড়ে রিকশা দুমড়েমুচড়ে গেছে!',
            dirX: kickSign * rightX,
            dirZ: kickSign * rightZ,
          };
          this.applyDamage(13);
          soundEngine.playHit();
          soundEngine.playCrashVoice();
          this.emitPopup(
            '⚠️ ওয়াসার খোলা গর্তে ধাক্কা! -১৩ হেলথ',
            'রাস্তায় খোঁড়াখুঁড়ি — সাবধানে কাটিয়ে যান!',
            'warning'
          );
        } else {
          this.speed *= 0.5;
          this.bounceVel += 3.4 + Math.min(2.0, impactSpeed * 0.08);
          this.lateralVel += kickSign * (4.8 + impactSpeed * 0.18);
          this.angularVel += kickSign * (2.0 + Math.random() * 0.85);
          this.cameraShake = Math.max(this.cameraShake, 0.4);
          this.spawnDebrisBurst(hx, 0.45, hz, 13);
          this.lastDamageMeta = {
            causeBn: 'রাস্তার ইট-বালুর স্তূপে ধাক্কা খেয়ে রিকশা ভেঙে চুরমার!',
            dirX: kickSign * rightX,
            dirZ: kickSign * rightZ,
          };
          this.applyDamage(14);
          soundEngine.playHit();
          soundEngine.playCrashVoice();
          this.emitPopup(
            '🚧 ইট-বালুর স্তূপে ধাক্কা! -১৪ হেলথ',
            'নির্মাণ সামগ্রী এড়িয়ে রিকশা কাটান!',
            'warning'
          );
        }
        this.emitHudSnapshot();
      } else if (
        !h.dodged &&
        h.hitCooldown <= 0 &&
        distSq >= h.hitRadiusSq &&
        distSq < h.nearMissRadiusSq &&
        Math.abs(this.speed) > 11.0 &&
        (Math.abs(this.steerAngle) > 0.09 || Math.abs(this.angularVel) > 0.35) &&
        dx * fwdX + dz * fwdZ >= -0.45
      ) {
        h.dodged = true;
        this.addMoney(1200);
        soundEngine.playTrafficComplianceChime();
        this.emitPopup(
          '⚡ দারুণ কাটিং! +৳১,২০০',
          'হঠাৎ গর্ত ও বাঁধা এড়িয়ে ওস্তাদি ড্রাইভিং!',
          'cash'
        );
        this.emitHudSnapshot();
      }
    }

    // Dynamic ahead-spawn pulse when cruising at speed so occasional spaced hazards keep appearing
    this.hazardDynamicSpawnTimer -= dt;
    if (this.hazardDynamicSpawnTimer <= 0) {
      this.hazardDynamicSpawnTimer = 9.5 + Math.random() * 5.0;
      if (Math.abs(this.speed) > 7.5 && aheadCorridorCount < 1 && farthestBehindIdx !== -1) {
        this.placeHazardAhead(this.roadHazards[farthestBehindIdx], rx, rz, true);
      }
    }
  }

  private respawnTrafficVehicle(tr: TrafficVehicle, rx: number, rz: number): void {
    const spec = VEHICLE_COMBAT_SPECS[tr.vehicleType];
    tr.hp = spec.maxHp;
    tr.wrecked = false;
    tr.wreckTimer = 0;
    tr.impactVelX = 0;
    tr.impactVelZ = 0;
    tr.spinVel = 0;
    tr.tiltRoll = 0;
    tr.tiltPitch = 0;
    tr.damageSmokeAcc = 0;
    tr.isGridlocked = false;
    tr.nearMissAwarded = false;
    tr.hitCooldown = 0;
    tr.avoidTimer = 0;
    tr.laneOffset = tr.baseLaneOffset;
    tr.targetLaneOffset = tr.baseLaneOffset;
    tr.behaviorTimer = 1.2 + Math.random() * 2.5;
    tr.currentSpeed = tr.baseSpeed;
    tr.mesh.visible = true;
    tr.mesh.scale.setScalar(1);

    const nearestAveX = Math.round(rx / CELL_SIZE) * CELL_SIZE;
    const nearestAveZ = Math.round(rz / CELL_SIZE) * CELL_SIZE;
    if (tr.axis === 'Z') {
      tr.aveBase = nearestAveX;
      tr.mesh.position.set(tr.aveBase + tr.laneOffset, 0, rz + (tr.direction === -1 ? 165 : -165));
      tr.mesh.rotation.set(0, tr.direction === -1 ? 0 : Math.PI, 0);
    } else {
      tr.aveBase = nearestAveZ;
      tr.mesh.position.set(rx + (tr.direction === 1 ? -165 : 165), 0, tr.aveBase + tr.laneOffset);
      tr.mesh.rotation.set(0, tr.direction === 1 ? -Math.PI / 2 : Math.PI / 2, 0);
    }
  }

  private spawnScoldBubble(
    targetObj: THREE.Object3D,
    isVehicle: boolean,
    yOffset: number,
    forcedIndex?: number,
    customTex?: THREE.CanvasTexture
  ): void {
    // Never show floating speech bubbles over player rickshaw or any traffic rickshaw
    if (targetObj === this.rickshaw.root || targetObj === this.rickshaw.chassisTilt) return;
    if (isVehicle) {
      for (let i = 0; i < this.traffic.length; i++) {
        if (this.traffic[i].mesh === targetObj && this.traffic[i].vehicleType === 'rickshaw') {
          return;
        }
      }
    }
    const texList = isVehicle ? this.textures.vehicleScoldBubbles : this.textures.npcScoldBubbles;
    if ((!customTex && (!texList || texList.length === 0)) || this.speechPool.length === 0) return;

    const defaultPoolLimit = isVehicle ? 8 : 10;
    const texIdx =
      forcedIndex !== undefined
        ? Math.abs(forcedIndex) % Math.max(1, texList.length)
        : Math.floor(Math.random() * Math.min(texList.length, defaultPoolLimit));
    const chosenTex = customTex ?? texList[texIdx];

    // If this exact NPC or vehicle already has a bubble showing, avoid interrupting pop-in animation
    for (const slot of this.speechPool) {
      if (slot.active && slot.targetObj === targetObj) {
        if (slot.life > 0.65) {
          const mat = slot.sprite.material as THREE.SpriteMaterial;
          mat.map = chosenTex;
          mat.opacity = 1;
          slot.life = 0.2;
          slot.yOffset = yOffset;
        }
        return;
      }
    }

    let picked = this.speechPool.find((s) => !s.active);
    if (!picked) {
      // Recycle oldest active bubble slot
      picked = this.speechPool.reduce((oldest, cur) => (cur.life > oldest.life ? cur : oldest));
    }

    const mat = picked.sprite.material as THREE.SpriteMaterial;
    mat.map = chosenTex;
    mat.opacity = 1;
    picked.active = true;
    picked.targetObj = targetObj;
    picked.yOffset = yOffset;
    picked.life = 0;
    picked.maxLife = isVehicle ? 3.2 : 2.9;
    picked.baseScaleX = isVehicle ? 3.35 : 2.75;
    picked.baseScaleY = isVehicle ? 1.15 : 0.94;
    picked.sprite.visible = true;
    targetObj.getWorldPosition(_v1);
    picked.sprite.position.set(_v1.x, _v1.y + yOffset, _v1.z);
  }

  private updateSpeechBubbles(dt: number): void {
    for (let i = 0; i < this.speechPool.length; i++) {
      const slot = this.speechPool[i];
      if (!slot.active || !slot.targetObj) continue;

      slot.life += dt;
      if (slot.life >= slot.maxLife) {
        slot.active = false;
        slot.targetObj = null;
        slot.sprite.visible = false;
        continue;
      }

      const t = slot.life / slot.maxLife;
      const popIn = slot.life < 0.18 ? 0.55 + (slot.life / 0.18) * 0.52 : 1.0;
      const spring = slot.life < 0.32 ? 1 + Math.sin((slot.life / 0.32) * Math.PI) * 0.08 : 1.0;
      const fadeOut = t > 0.72 ? Math.max(0, 1 - (t - 0.72) / 0.28) : 1.0;
      const floatUp = t * 0.38;

      slot.targetObj.getWorldPosition(_v1);
      slot.sprite.position.set(_v1.x, _v1.y + slot.yOffset + floatUp, _v1.z);
      slot.sprite.scale.set(
        slot.baseScaleX * popIn * spring,
        slot.baseScaleY * popIn * spring,
        1
      );
      (slot.sprite.material as THREE.SpriteMaterial).opacity = fadeOut;
    }
  }

  private clearGridlock(awarded: boolean): void {
    for (const tr of this.traffic) {
      if (tr.isGridlocked) {
        tr.isGridlocked = false;
        tr.avoidTimer = 0;
        tr.targetLaneOffset = tr.baseLaneOffset;
      }
    }
    this.gridlockActive = false;
    this.gridlockCooldown = 34 + Math.random() * 14;
    this.gridlockTimer = 0;

    if (awarded) {
      const bonus = this.gridlockHitCount === 0 ? 4500 : 3000;
      this.addMoney(bonus);
      soundEngine.playTrafficComplianceChime();
      this.emitPopup(
        `🛣️ জ্যাম কাটিয়ে ওস্তাদ! +৳${bonus.toLocaleString('en-IN')}`,
        this.gridlockHitCount === 0
          ? 'নিখুঁত বেল ও কাটিং স্কিলে নো-ড্যামেজ বোনাস!'
          : 'যানজট ভেদ করে এগিয়ে গেছেন!',
        'cash'
      );
    }
    this.emitHudSnapshot();
  }

  private triggerProceduralGridlock(): void {
    const rx = this.rickshaw.root.position.x;
    const rz = this.rickshaw.root.position.z;
    const sinY = Math.sin(this.yaw);
    const cosY = Math.cos(this.yaw);

    // Determine player's active road corridor & heading direction
    const onZAxis = Math.abs(cosY) >= Math.abs(sinY);
    const axis: 'Z' | 'X' = onZAxis ? 'Z' : 'X';
    const dir: -1 | 1 = onZAxis ? (cosY >= 0 ? -1 : 1) : sinY >= 0 ? -1 : 1;
    const aveBase = onZAxis
      ? Math.round(rx / CELL_SIZE) * CELL_SIZE
      : Math.round(rz / CELL_SIZE) * CELL_SIZE;

    // Must be on an avenue within ~8m to spawn ahead cleanly
    const distFromAve = onZAxis ? Math.abs(rx - aveBase) : Math.abs(rz - aveBase);
    if (distFromAve > 8.5) {
      this.gridlockCooldown = 5.0;
      return;
    }

    const candidates = this.traffic.filter((tr) => !tr.wrecked && tr.axis === axis);
    if (candidates.length < 4) {
      this.gridlockCooldown = 10.0;
      return;
    }

    // Prefer wider buses/trucks/cars mixed with CNGs for tight Dhaka jam silhouettes
    candidates.sort((a, b) => b.halfLen - a.halfLen);
    const picked = candidates.slice(0, Math.min(5, candidates.length));

    const playerAlong = onZAxis ? rz : rx;
    // Staggered lanes inside the 4 divided lanes with narrow ~1.75m–2.1m slalom gaps between jammed vehicles
    const jamSlots: Array<{ distAhead: number; lane: number }> = [
      { distAhead: 25, lane: -5.55 },
      { distAhead: 29, lane: -2.25 },
      { distAhead: 33, lane: 2.25 },
      { distAhead: 38, lane: 5.55 },
      { distAhead: 43, lane: -3.85 },
    ];

    let maxAlong = -Infinity;
    let minAlong = Infinity;

    picked.forEach((tr, i) => {
      const slot = jamSlots[i % jamSlots.length];
      const alongPos = playerAlong + dir * slot.distAhead;
      tr.isGridlocked = true;
      tr.aveBase = aveBase;
      tr.laneOffset = slot.lane;
      tr.targetLaneOffset = slot.lane;
      tr.avoidTimer = 0;
      tr.currentSpeed = 0.75;
      tr.stoppedAtLight = false;
      tr.nearMissAwarded = false;

      if (axis === 'Z') {
        tr.mesh.position.set(aveBase + slot.lane, 0, alongPos);
        tr.mesh.rotation.set(0, tr.direction === -1 ? 0 : Math.PI, 0);
      } else {
        tr.mesh.position.set(alongPos, 0, aveBase + slot.lane);
        tr.mesh.rotation.set(0, tr.direction === 1 ? -Math.PI / 2 : Math.PI / 2, 0);
      }

      if (alongPos > maxAlong) maxAlong = alongPos;
      if (alongPos < minAlong) minAlong = alongPos;

      if ((i === 0 || i === 2) && tr.vehicleType !== 'rickshaw') {
        this.spawnScoldBubble(
          tr.mesh,
          true,
          tr.isBus || tr.isTruck ? 3.5 : 2.3,
          i === 0 ? 1 : 5
        );
      }
    });

    this.gridlockActive = true;
    this.gridlockTimer = 0;
    this.gridlockAxis = axis;
    this.gridlockDir = dir;
    this.gridlockAveBase = aveBase;
    this.gridlockEndAlong = dir === 1 ? maxAlong : minAlong;
    this.gridlockHitCount = 0;

    soundEngine.playTrafficHorn(true);
    this.emitPopup(
      '🚧 ভয়াবহ ঢাকা যানজট!',
      'চিপা গলি দিয়ে কাটান অথবা [B] বেল দিয়ে রাস্তা ফাঁকা করুন!',
      'warning'
    );
    this.triggerBreakingNews(
      'CHAOS',
      'সড়কে হঠাৎ তীব্র যানজট: গাড়ির সারি আটকে আছে!',
      'চিপা গলি দিয়ে কাটিয়ে যান অথবা বেল বাজিয়ে গাড়ি সরান',
      false
    );
    this.emitHudSnapshot();
  }

  private updateGridlockEvent(dt: number): void {
    if (!this.gridlockActive) {
      if (Math.abs(this.speed) > 4.5) {
        this.gridlockCooldown -= dt;
        if (this.gridlockCooldown <= 0) {
          this.triggerProceduralGridlock();
        }
      }
      return;
    }

    this.gridlockTimer += dt;
    const rx = this.rickshaw.root.position.x;
    const rz = this.rickshaw.root.position.z;
    const playerAlong = this.gridlockAxis === 'Z' ? rz : rx;
    const playerLatDist =
      this.gridlockAxis === 'Z' ? Math.abs(rx - this.gridlockAveBase) : Math.abs(rz - this.gridlockAveBase);

    const passedAhead = (playerAlong - this.gridlockEndAlong) * this.gridlockDir > 8.5;
    if (passedAhead) {
      this.clearGridlock(true);
      return;
    }

    if (playerLatDist > 36 || this.gridlockTimer > 22) {
      this.clearGridlock(false);
    }
  }

  private updateTraffic(dt: number, checkCollision: boolean): void {
    const rx = this.rickshaw.root.position.x;
    const rz = this.rickshaw.root.position.z;
    const nearestAveX = Math.round(rx / CELL_SIZE) * CELL_SIZE;
    const nearestAveZ = Math.round(rz / CELL_SIZE) * CELL_SIZE;
    const playerVx = -Math.sin(this.yaw) * this.speed;
    const playerVz = -Math.cos(this.yaw) * this.speed;
    const playerSpeedAbs = Math.abs(this.speed);
    const wl = checkCollision ? this.wantedLevel : 0;
    const wantedSpeedMult = 1 + wl * 0.08;

    for (const tr of this.traffic) {
      // Handle actively wrecked / broken vehicles tumbling & smoking before fresh respawn
      if (tr.wrecked) {
        tr.wreckTimer -= dt;
        tr.mesh.position.x += tr.impactVelX * dt;
        tr.mesh.position.z += tr.impactVelZ * dt;
        tr.impactVelX = THREE.MathUtils.damp(tr.impactVelX, 0, 2.8, dt);
        tr.impactVelZ = THREE.MathUtils.damp(tr.impactVelZ, 0, 2.8, dt);
        tr.mesh.rotation.y += tr.spinVel * dt;
        tr.spinVel = THREE.MathUtils.damp(tr.spinVel, 0, 2.4, dt);
        tr.mesh.rotation.z = THREE.MathUtils.damp(tr.mesh.rotation.z, tr.tiltRoll, 6.5, dt);
        tr.mesh.rotation.x = THREE.MathUtils.damp(tr.mesh.rotation.x, tr.tiltPitch, 6.5, dt);

        tr.damageSmokeAcc += dt;
        if (tr.damageSmokeAcc > 0.16) {
          tr.damageSmokeAcc = 0;
          this.spawnDebrisBurst(tr.mesh.position.x, 0.65, tr.mesh.position.z, 2);
        }

        const d2d = Math.hypot(tr.mesh.position.x - rx, tr.mesh.position.z - rz);
        if (tr.wreckTimer <= 0 || d2d > 170) {
          this.respawnTrafficVehicle(tr, rx, rz);
        }
        continue;
      }

      // Apply decaying post-impact momentum and suspension wobble for damaged-but-intact vehicles
      if (Math.abs(tr.impactVelX) > 0.05 || Math.abs(tr.impactVelZ) > 0.05) {
        tr.mesh.position.x += tr.impactVelX * dt;
        tr.mesh.position.z += tr.impactVelZ * dt;
        tr.impactVelX = THREE.MathUtils.damp(tr.impactVelX, 0, 4.5, dt);
        tr.impactVelZ = THREE.MathUtils.damp(tr.impactVelZ, 0, 4.5, dt);
      }
      const damageRatio = 1 - tr.hp / tr.maxHp;
      if (damageRatio > 0.35) {
        tr.damageSmokeAcc += dt;
        if (tr.damageSmokeAcc > 0.36 - damageRatio * 0.2) {
          tr.damageSmokeAcc = 0;
          this.spawnDebrisBurst(tr.mesh.position.x, 0.85, tr.mesh.position.z, 1);
        }
      }

      const personalSpeedMult =
        wantedSpeedMult +
        (wl > 0 && tr.personality === 'weaver' ? wl * 0.025 : 0) +
        (wl >= 4 && tr.personality === 'interceptor' ? 0.1 : 0);
      let targetSpeed = tr.baseSpeed * personalSpeedMult * (damageRatio > 0.5 ? 0.68 : 1.0);
      let shouldStop = false;

      if (tr.axis === 'Z') {
        const relX = rx - tr.mesh.position.x;
        const relZ = rz - tr.mesh.position.z;
        const distPlayerSq = relX * relX + relZ * relZ;
        const isNearTraffic = distPlayerSq < 8100;

        // Check active signalized intersection cells (at high wantedLevel, impatient drivers run YELLOW & late RED!)
        for (const cell of this.cells) {
          if (!cell.hasSignal || Math.abs(cell.xCenter - tr.aveBase) > 10) continue;
          const jumpLight =
            tr.signalRunner &&
            ((wl >= 2 && cell.state === 'YELLOW') ||
              (wl >= 3 && cell.state === 'RED' && cell.timer < (wl - 1.5) * 0.9));
          if (!jumpLight && (cell.state === 'RED' || cell.state === 'YELLOW')) {
            if (tr.direction === -1) {
              const distToStop = tr.mesh.position.z - tr.halfLen - (cell.zCenter + 11.8);
              if (distToStop > 0.3 && distToStop < 14.0) {
                shouldStop = true;
                break;
              }
            } else {
              const distToStop = cell.zCenter - 11.8 - (tr.mesh.position.z + tr.halfLen);
              if (distToStop > 0.3 && distToStop < 14.0) {
                shouldStop = true;
                break;
              }
            }
          }
        }

        // Bumper-to-bumper Queueing & Overtaking along Z (wantedLevel makes overtaking & weaving more aggressive)
        if (tr.overtakeCooldown > 0) tr.overtakeCooldown -= dt;
        if (tr.behaviorTimer > 0) tr.behaviorTimer -= dt;
        let blockedAhead = false;
        let leadingGap = Infinity;

        if (isNearTraffic) {
          for (const other of this.traffic) {
            if (other === tr || other.wrecked || other.axis !== 'Z') continue;
            if (
              Math.abs(other.aveBase - tr.aveBase) < 10 &&
              other.direction === tr.direction &&
              Math.abs(other.laneOffset - tr.laneOffset) < 1.5
            ) {
              const centerDist = (other.mesh.position.z - tr.mesh.position.z) * tr.direction;
              const bumperGap = centerDist - (tr.halfLen + other.halfLen);
              if (bumperGap > -1.0 && bumperGap < 12.0) {
                if (bumperGap < leadingGap) leadingGap = bumperGap;
                if (other.currentSpeed < tr.baseSpeed - 1.2 || bumperGap < 7.0) {
                  blockedAhead = true;
                }
              }
            }
          }

          // At wantedLevel >= 1, motorcycles/CNGs/weavers proactively cut across lanes!
          const proactiveWeave =
            wl >= 1 &&
            !shouldStop &&
            tr.behaviorTimer <= 0 &&
            (tr.personality === 'weaver' || (wl >= 3 && tr.personality === 'interceptor'));

          if ((blockedAhead || proactiveWeave) && tr.overtakeCooldown <= 0 && tr.vehicleType !== 'rickshaw') {
            const lanes = tr.direction === -1 ? [-2.1, -3.9, -5.7] : [2.1, 3.9, 5.7];
            const startIdx = proactiveWeave ? Math.floor(Math.random() * lanes.length) : 0;
            for (let li = 0; li < lanes.length; li++) {
              const cand = lanes[(startIdx + li) % lanes.length];
              if (Math.abs(cand - tr.targetLaneOffset) > 0.5) {
                let occupied = false;
                for (const other of this.traffic) {
                  if (other === tr || other.wrecked || other.axis !== 'Z') continue;
                  if (
                    Math.abs(other.aveBase - tr.aveBase) < 10 &&
                    other.direction === tr.direction &&
                    Math.abs(other.laneOffset - cand) < 1.4 &&
                    Math.abs(other.mesh.position.z - tr.mesh.position.z) < tr.halfLen + other.halfLen + 3.5
                  ) {
                    occupied = true;
                    break;
                  }
                }
                if (!occupied) {
                  tr.targetLaneOffset = cand;
                  tr.overtakeCooldown = Math.max(1.4, 4.5 - wl * 0.55) + Math.random() * 2.5;
                  tr.behaviorTimer = Math.max(2.0, 5.6 - wl * 0.7);
                  break;
                }
              }
            }
          }
        }

        // Wanted-Scaled Player Traffic AI:
        // Level 0-1: Courteous evasive yielding | Level 2: Impatient/tight | Level 3-5: Aggressive cut-offs & zero-brake interceptors!
        if (tr.avoidTimer > 0) tr.avoidTimer = Math.max(0, tr.avoidTimer - dt);
        let yieldFactor = 1.0;
        let emergencyYieldStop = false;

        if (checkCollision && !shouldStop && tr.currentSpeed > 1.2 && distPlayerSq < 676) {
          const alongZ = relZ * tr.direction;
          const trVz = tr.direction * tr.currentSpeed;
          const relVx = playerVx;
          const relVz = playerVz - trVz;
          const relSpeedSq = relVx * relVx + relVz * relVz;
          const tca =
            relSpeedSq > 0.8
              ? Math.max(0, Math.min(1.5, -(relX * relVx + relZ * relVz) / relSpeedSq))
              : 0;
          const projX = relX + relVx * tca;
          const projZ = relZ + relVz * tca;
          const closestSq = projX * projX + projZ * projZ;

          const isAggressiveBlocker = wl >= 3 && tr.personality === 'blocker' && !tr.isGridlocked;
          const isAggressiveInterceptor =
            (wl >= 4 && tr.personality === 'interceptor') ||
            (wl === 5 && tr.personality === 'weaver');

          const directAhead = alongZ > 1.5 && alongZ < 24.0 && Math.abs(relX) < 2.85;
          const closingTrajectory =
            alongZ > 0.5 && tca > 0.08 && closestSq < 7.8 && relSpeedSq > 4.5 && playerSpeedAbs > 1.5;

          if (directAhead || closingTrajectory) {
            if (tr.avoidTimer <= 0) {
              const halfMin = tr.direction === -1 ? -6.35 : 1.55;
              const halfMax = tr.direction === -1 ? -1.55 : 6.35;

              if (isAggressiveInterceptor || isAggressiveBlocker) {
                // Deliberately squeeze/block into the player's projected carriageway lane!
                const playerLocalX = THREE.MathUtils.clamp(rx + playerVx * tca * 0.45 - tr.aveBase, halfMin, halfMax);
                let laneFree = true;
                for (const other of this.traffic) {
                  if (other === tr || other.wrecked || other.axis !== 'Z') continue;
                  if (
                    Math.abs(other.aveBase - tr.aveBase) < 10 &&
                    other.direction === tr.direction &&
                    Math.abs(other.laneOffset - playerLocalX) < 1.35 &&
                    Math.abs(other.mesh.position.z - tr.mesh.position.z) < tr.halfLen + other.halfLen + 2.8
                  ) {
                    laneFree = false;
                    break;
                  }
                }
                if (laneFree) {
                  tr.targetLaneOffset = playerLocalX;
                  tr.avoidTimer = isAggressiveInterceptor ? 1.15 : 1.55;
                }
              } else {
                const awayDir = projX >= 0 ? -1 : 1;
                const candA = THREE.MathUtils.clamp(tr.baseLaneOffset + awayDir * 1.65, halfMin, halfMax);
                const candB = THREE.MathUtils.clamp(tr.baseLaneOffset + awayDir * 0.95, halfMin, halfMax);
                const candC = THREE.MathUtils.clamp(tr.baseLaneOffset - awayDir * 1.15, halfMin, halfMax);
                const nudgeCandidates = [candA, candB, candC];

                let chosenLane = tr.targetLaneOffset;
                let bestScore = -Infinity;
                for (const cand of nudgeCandidates) {
                  if (Math.abs(cand - tr.baseLaneOffset) < 0.35) continue;
                  let occupied = false;
                  for (const other of this.traffic) {
                    if (other === tr || other.wrecked || other.axis !== 'Z') continue;
                    if (
                      Math.abs(other.aveBase - tr.aveBase) < 10 &&
                      other.direction === tr.direction &&
                      Math.abs(other.laneOffset - cand) < 1.35 &&
                      Math.abs(other.mesh.position.z - tr.mesh.position.z) < tr.halfLen + other.halfLen + 3.2
                    ) {
                      occupied = true;
                      break;
                    }
                  }
                  if (!occupied) {
                    const clearance = Math.abs(tr.aveBase + cand - (rx + playerVx * tca * 0.5));
                    if (clearance > bestScore) {
                      bestScore = clearance;
                      chosenLane = cand;
                    }
                  }
                }

                if (bestScore > 0.9) {
                  tr.targetLaneOffset = chosenLane;
                  tr.avoidTimer = 1.6;
                }
              }
            }

            if (isAggressiveInterceptor) {
              // Refuses to brake — charges through!
              yieldFactor = 1.05;
            } else if (isAggressiveBlocker) {
              // Stubborn heavy bus/truck only slightly slows, zero emergency stop
              yieldFactor = 0.85;
            } else if (alongZ > 0 && alongZ < 5.5 && Math.abs(relX) < 1.85) {
              if (wl <= 2) emergencyYieldStop = true;
              else yieldFactor = 0.72;
            } else if (alongZ > 0 && alongZ < 10.5 && Math.abs(relX) < 2.15) {
              yieldFactor = wl >= 2 ? 0.72 : 0.45;
            } else if (alongZ > 0 && alongZ < 22.0 && Math.abs(relX) < 2.65) {
              yieldFactor = wl >= 2 ? 0.88 : 0.76;
            }

            if (distPlayerSq < 400 && distPlayerSq > 20 && tr.hornCooldown <= 0) {
              if (tr.isTruck) soundEngine.playTruckAirHorn();
              else if (tr.vehicleType === 'rickshaw') soundEngine.playBell();
              else soundEngine.playTrafficHorn(tr.isBus);
              tr.hornCooldown = Math.max(1.4, 3.2 - wl * 0.35) + Math.random() * 2.0;
              if (wl >= 3 && tr.vehicleType !== 'rickshaw' && Math.random() < 0.35) {
                this.spawnScoldBubble(tr.mesh, true, tr.isBus || tr.isTruck ? 3.1 : 2.0);
              }
            }
          }
        }

        // Gently return toward preferred home lane once well clear
        if (isNearTraffic && !tr.isGridlocked && tr.avoidTimer <= 0 && Math.abs(tr.targetLaneOffset - tr.baseLaneOffset) > 0.3) {
          let homeBlocked = false;
          for (const other of this.traffic) {
            if (other === tr || other.wrecked || other.axis !== 'Z') continue;
            if (
              Math.abs(other.aveBase - tr.aveBase) < 10 &&
              other.direction === tr.direction &&
              Math.abs(other.laneOffset - tr.baseLaneOffset) < 1.35 &&
              Math.abs(other.mesh.position.z - tr.mesh.position.z) < tr.halfLen + other.halfLen + 4.0
            ) {
              homeBlocked = true;
              break;
            }
          }
          if (!homeBlocked && (!checkCollision || distPlayerSq > 260)) {
            tr.targetLaneOffset = tr.baseLaneOffset;
          }
        }

        // Road Hazard (open manhole / sand pile / pothole) trouble for traffic along Z
        let hazardSlowCapZ = Infinity;
        if (isNearTraffic) {
          for (let hIdx = 0; hIdx < this.roadHazards.length; hIdx++) {
            const h = this.roadHazards[hIdx];
            if (!h.active) continue;
            const alongH = (h.mesh.position.z - tr.mesh.position.z) * tr.direction;
            const perpDist = Math.abs(h.mesh.position.x - tr.mesh.position.x);
            if (Math.abs(alongH) < 1.85 && perpDist < 1.65) {
              hazardSlowCapZ = Math.min(hazardSlowCapZ, 3.2);
              tr.tiltPitch = Math.max(tr.tiltPitch, 0.14);
              tr.tiltRoll += tr.direction * 0.11;
              if (tr.hitCooldown <= 0 && distPlayerSq < 900) {
                tr.hitCooldown = 0.85;
                this.spawnDebrisBurst(h.mesh.position.x, 0.22, h.mesh.position.z, 2);
              }
            } else if (alongH > 0.5 && alongH < 24.0 && perpDist < 2.2) {
              yieldFactor = Math.min(yieldFactor, alongH < 9.5 ? 0.36 : 0.64);
              if (tr.avoidTimer <= 0 && !tr.isGridlocked) {
                const halfMin = tr.direction === -1 ? -6.35 : 1.55;
                const halfMax = tr.direction === -1 ? -1.55 : 6.35;
                const awayDir = tr.mesh.position.x >= h.mesh.position.x ? 1 : -1;
                const altA = THREE.MathUtils.clamp(h.mesh.position.x - tr.aveBase + awayDir * 2.45, halfMin, halfMax);
                const altB = THREE.MathUtils.clamp(h.mesh.position.x - tr.aveBase - awayDir * 2.45, halfMin, halfMax);
                const targetCand = Math.abs(altA - (h.mesh.position.x - tr.aveBase)) > 1.7 ? altA : altB;
                tr.targetLaneOffset = targetCand;
                tr.avoidTimer = 1.9;
              }
              if (distPlayerSq < 676 && tr.hornCooldown <= 0) {
                if (tr.isTruck) soundEngine.playTruckAirHorn();
                else if (tr.vehicleType === 'rickshaw') soundEngine.playBell();
                else soundEngine.playTrafficHorn(tr.isBus);
                tr.hornCooldown = 3.6 + Math.random() * 2.4;
                if (tr.vehicleType !== 'rickshaw') {
                  this.spawnScoldBubble(
                    tr.mesh,
                    true,
                    tr.isBus || tr.isTruck ? 3.2 : 2.1,
                    8 + (hIdx % 3)
                  );
                }
              }
            }
          }
        }

        // Slow & steer politely around active Street Protest / Andolon crowd on Z
        if (this.activeProtest && this.activeProtest.axis === 'Z' && isNearTraffic) {
          const ev = this.activeProtest;
          const alongP = (ev.centerZ - tr.mesh.position.z) * tr.direction;
          const latDiff = Math.abs(tr.mesh.position.x - ev.centerX);
          if (alongP > -8 && alongP < 24 && latDiff < 3.7) {
            yieldFactor = Math.min(yieldFactor, alongP < 10 ? 0.15 : 0.45);
            if (tr.avoidTimer <= 0 && !tr.isGridlocked) {
              tr.targetLaneOffset = ev.side === -1 ? -1.85 : 1.85;
              tr.avoidTimer = 2.2;
            }
          }
        }

        shouldStop = shouldStop || (blockedAhead && leadingGap < 2.2) || emergencyYieldStop;
        tr.stoppedAtLight = shouldStop || tr.isGridlocked;
        targetSpeed = tr.isGridlocked
          ? tr.avoidTimer > 0
            ? 2.2
            : 0.7
          : shouldStop
          ? 0
          : blockedAhead
          ? Math.min(targetSpeed * 0.65, 5.0) * yieldFactor
          : Math.max(2.6, (targetSpeed + Math.sin(tr.swayPhase) * 0.6) * yieldFactor);
        if (hazardSlowCapZ < targetSpeed) {
          targetSpeed = hazardSlowCapZ;
        }

        const brakeRate = emergencyYieldStop ? 13.5 : yieldFactor < 1.0 ? 8.5 : 14.0;
        if (tr.currentSpeed > targetSpeed) {
          tr.currentSpeed = Math.max(targetSpeed, tr.currentSpeed - brakeRate * dt);
        } else if (tr.currentSpeed < targetSpeed) {
          tr.currentSpeed = Math.min(targetSpeed, tr.currentSpeed + 5.5 * dt);
        }

        const laneDamp = tr.avoidTimer > 0 ? 2.1 : 1.75;
        tr.laneOffset = THREE.MathUtils.damp(tr.laneOffset, tr.targetLaneOffset, laneDamp, dt);
        tr.mesh.position.x = THREE.MathUtils.damp(tr.mesh.position.x, tr.aveBase + tr.laneOffset, 3.6, dt);
        tr.mesh.position.z += tr.direction * tr.currentSpeed * dt;
        const deltaLane = tr.targetLaneOffset - tr.laneOffset;
        tr.tiltRoll = THREE.MathUtils.damp(
          tr.tiltRoll,
          damageRatio * 0.16 * (tr.direction === -1 ? 1 : -1),
          4.0,
          dt
        );
        tr.tiltPitch = THREE.MathUtils.damp(tr.tiltPitch, 0, 4.0, dt);
        tr.mesh.rotation.z = tr.tiltRoll;
        tr.mesh.rotation.x = tr.tiltPitch;
        tr.mesh.rotation.y =
          tr.direction === -1 ? deltaLane * 0.08 : Math.PI - deltaLane * 0.08;

        // Migrate onto nearest N-S avenue when outside extended 5x5 horizon (>145m or ±185m longitudinal)
        const dzPlayer = tr.mesh.position.z - rz;
        const d2d = Math.hypot(tr.mesh.position.x - rx, dzPlayer);
        if (Math.abs(tr.aveBase - nearestAveX) > 10 && d2d > 145) {
          tr.aveBase = nearestAveX;
          tr.laneOffset = tr.baseLaneOffset;
          tr.targetLaneOffset = tr.baseLaneOffset;
          tr.mesh.position.x = tr.aveBase + tr.laneOffset;
          tr.mesh.position.z = rz + (tr.direction === -1 ? 165 : -165);
          tr.nearMissAwarded = false;
        } else if (dzPlayer > 185) {
          tr.aveBase = nearestAveX;
          tr.laneOffset = tr.baseLaneOffset;
          tr.targetLaneOffset = tr.baseLaneOffset;
          tr.mesh.position.x = tr.aveBase + tr.laneOffset;
          tr.mesh.position.z = rz - 175 - Math.random() * 25;
          tr.nearMissAwarded = false;
        } else if (dzPlayer < -185) {
          tr.aveBase = nearestAveX;
          tr.laneOffset = tr.baseLaneOffset;
          tr.targetLaneOffset = tr.baseLaneOffset;
          tr.mesh.position.x = tr.aveBase + tr.laneOffset;
          tr.mesh.position.z = rz + 175 + Math.random() * 25;
          tr.nearMissAwarded = false;
        }
      } else {
        const relX = rx - tr.mesh.position.x;
        const relZ = rz - tr.mesh.position.z;
        const distPlayerSq = relX * relX + relZ * relZ;
        const isNearTraffic = distPlayerSq < 8100;

        // East-West Avenue Traffic (axis === 'X') with wantedLevel-reactive signals, weaving & blocking
        for (const cell of this.cells) {
          if (!cell.hasSignal || Math.abs(cell.zCenter - tr.aveBase) > 10) continue;
          const jumpLight =
            tr.signalRunner &&
            ((wl >= 2 && cell.state === 'RED') ||
              (wl >= 3 && cell.state === 'GREEN' && cell.timer < (wl - 1.5) * 0.9));
          if (!jumpLight && (cell.state === 'GREEN' || cell.state === 'YELLOW')) {
            if (tr.direction === 1) {
              const distToStop = cell.xCenter - 11.8 - (tr.mesh.position.x + tr.halfLen);
              if (distToStop > 0.3 && distToStop < 14.0) {
                shouldStop = true;
                break;
              }
            } else {
              const distToStop = tr.mesh.position.x - tr.halfLen - (cell.xCenter + 11.8);
              if (distToStop > 0.3 && distToStop < 14.0) {
                shouldStop = true;
                break;
              }
            }
          }
        }

        if (tr.overtakeCooldown > 0) tr.overtakeCooldown -= dt;
        if (tr.behaviorTimer > 0) tr.behaviorTimer -= dt;
        let blockedAhead = false;
        let leadingGap = Infinity;

        if (isNearTraffic) {
          for (const other of this.traffic) {
            if (other === tr || other.wrecked || other.axis !== 'X') continue;
            if (
              Math.abs(other.aveBase - tr.aveBase) < 10 &&
              other.direction === tr.direction &&
              Math.abs(other.laneOffset - tr.laneOffset) < 1.5
            ) {
              const centerDist = (other.mesh.position.x - tr.mesh.position.x) * tr.direction;
              const bumperGap = centerDist - (tr.halfLen + other.halfLen);
              if (bumperGap > -1.0 && bumperGap < 12.0) {
                if (bumperGap < leadingGap) leadingGap = bumperGap;
                if (other.currentSpeed < tr.baseSpeed - 1.2 || bumperGap < 7.0) {
                  blockedAhead = true;
                }
              }
            }
          }

          const proactiveWeave =
            wl >= 1 &&
            !shouldStop &&
            tr.behaviorTimer <= 0 &&
            (tr.personality === 'weaver' || (wl >= 3 && tr.personality === 'interceptor'));

          if ((blockedAhead || proactiveWeave) && tr.overtakeCooldown <= 0 && tr.vehicleType !== 'rickshaw') {
            const lanes = tr.direction === 1 ? [-2.1, -3.9, -5.7] : [2.1, 3.9, 5.7];
            const startIdx = proactiveWeave ? Math.floor(Math.random() * lanes.length) : 0;
            for (let li = 0; li < lanes.length; li++) {
              const cand = lanes[(startIdx + li) % lanes.length];
              if (Math.abs(cand - tr.targetLaneOffset) > 0.5) {
                let occupied = false;
                for (const other of this.traffic) {
                  if (other === tr || other.wrecked || other.axis !== 'X') continue;
                  if (
                    Math.abs(other.aveBase - tr.aveBase) < 10 &&
                    other.direction === tr.direction &&
                    Math.abs(other.laneOffset - cand) < 1.4 &&
                    Math.abs(other.mesh.position.x - tr.mesh.position.x) < tr.halfLen + other.halfLen + 3.5
                  ) {
                    occupied = true;
                    break;
                  }
                }
                if (!occupied) {
                  tr.targetLaneOffset = cand;
                  tr.overtakeCooldown = Math.max(1.4, 4.5 - wl * 0.55) + Math.random() * 2.5;
                  tr.behaviorTimer = Math.max(2.0, 5.6 - wl * 0.7);
                  break;
                }
              }
            }
          }
        }

        // Wanted-Scaled Evasive / Blocking / Intercepting Vehicle AI along X
        if (tr.avoidTimer > 0) tr.avoidTimer = Math.max(0, tr.avoidTimer - dt);
        let yieldFactor = 1.0;
        let emergencyYieldStop = false;

        if (checkCollision && !shouldStop && tr.currentSpeed > 1.2 && distPlayerSq < 676) {
          const alongX = relX * tr.direction;
          const trVx = tr.direction * tr.currentSpeed;
          const relVx = playerVx - trVx;
          const relVz = playerVz;
          const relSpeedSq = relVx * relVx + relVz * relVz;
          const tca =
            relSpeedSq > 0.8
              ? Math.max(0, Math.min(1.5, -(relX * relVx + relZ * relVz) / relSpeedSq))
              : 0;
          const projX = relX + relVx * tca;
          const projZ = relZ + relVz * tca;
          const closestSq = projX * projX + projZ * projZ;

          const isAggressiveBlocker = wl >= 3 && tr.personality === 'blocker' && !tr.isGridlocked;
          const isAggressiveInterceptor =
            (wl >= 4 && tr.personality === 'interceptor') ||
            (wl === 5 && tr.personality === 'weaver');

          const directAhead = alongX > 1.5 && alongX < 24.0 && Math.abs(relZ) < 2.85;
          const closingTrajectory =
            alongX > 0.5 && tca > 0.08 && closestSq < 7.8 && relSpeedSq > 4.5 && playerSpeedAbs > 1.5;

          if (directAhead || closingTrajectory) {
            if (tr.avoidTimer <= 0) {
              const halfMin = tr.direction === 1 ? -6.35 : 1.55;
              const halfMax = tr.direction === 1 ? -1.55 : 6.35;

              if (isAggressiveInterceptor || isAggressiveBlocker) {
                const playerLocalZ = THREE.MathUtils.clamp(rz + playerVz * tca * 0.45 - tr.aveBase, halfMin, halfMax);
                let laneFree = true;
                for (const other of this.traffic) {
                  if (other === tr || other.wrecked || other.axis !== 'X') continue;
                  if (
                    Math.abs(other.aveBase - tr.aveBase) < 10 &&
                    other.direction === tr.direction &&
                    Math.abs(other.laneOffset - playerLocalZ) < 1.35 &&
                    Math.abs(other.mesh.position.x - tr.mesh.position.x) < tr.halfLen + other.halfLen + 2.8
                  ) {
                    laneFree = false;
                    break;
                  }
                }
                if (laneFree) {
                  tr.targetLaneOffset = playerLocalZ;
                  tr.avoidTimer = isAggressiveInterceptor ? 1.15 : 1.55;
                }
              } else {
                const awayDir = projZ >= 0 ? -1 : 1;
                const candA = THREE.MathUtils.clamp(tr.baseLaneOffset + awayDir * 1.65, halfMin, halfMax);
                const candB = THREE.MathUtils.clamp(tr.baseLaneOffset + awayDir * 0.95, halfMin, halfMax);
                const candC = THREE.MathUtils.clamp(tr.baseLaneOffset - awayDir * 1.15, halfMin, halfMax);
                const nudgeCandidates = [candA, candB, candC];

                let chosenLane = tr.targetLaneOffset;
                let bestScore = -Infinity;
                for (const cand of nudgeCandidates) {
                  if (Math.abs(cand - tr.baseLaneOffset) < 0.35) continue;
                  let occupied = false;
                  for (const other of this.traffic) {
                    if (other === tr || other.wrecked || other.axis !== 'X') continue;
                    if (
                      Math.abs(other.aveBase - tr.aveBase) < 10 &&
                      other.direction === tr.direction &&
                      Math.abs(other.laneOffset - cand) < 1.35 &&
                      Math.abs(other.mesh.position.x - tr.mesh.position.x) < tr.halfLen + other.halfLen + 3.2
                    ) {
                      occupied = true;
                      break;
                    }
                  }
                  if (!occupied) {
                    const clearance = Math.abs(tr.aveBase + cand - (rz + playerVz * tca * 0.5));
                    if (clearance > bestScore) {
                      bestScore = clearance;
                      chosenLane = cand;
                    }
                  }
                }

                if (bestScore > 0.9) {
                  tr.targetLaneOffset = chosenLane;
                  tr.avoidTimer = 1.6;
                }
              }
            }

            if (isAggressiveInterceptor) {
              yieldFactor = 1.05;
            } else if (isAggressiveBlocker) {
              yieldFactor = 0.85;
            } else if (alongX > 0 && alongX < 5.5 && Math.abs(relZ) < 1.85) {
              if (wl <= 2) emergencyYieldStop = true;
              else yieldFactor = 0.72;
            } else if (alongX > 0 && alongX < 10.5 && Math.abs(relZ) < 2.15) {
              yieldFactor = wl >= 2 ? 0.72 : 0.45;
            } else if (alongX > 0 && alongX < 22.0 && Math.abs(relZ) < 2.65) {
              yieldFactor = wl >= 2 ? 0.88 : 0.76;
            }

            if (distPlayerSq < 400 && distPlayerSq > 20 && tr.hornCooldown <= 0) {
              if (tr.isTruck) soundEngine.playTruckAirHorn();
              else if (tr.vehicleType === 'rickshaw') soundEngine.playBell();
              else soundEngine.playTrafficHorn(tr.isBus);
              tr.hornCooldown = Math.max(1.4, 3.2 - wl * 0.35) + Math.random() * 2.0;
              if (wl >= 3 && tr.vehicleType !== 'rickshaw' && Math.random() < 0.35) {
                this.spawnScoldBubble(tr.mesh, true, tr.isBus || tr.isTruck ? 3.1 : 2.0);
              }
            }
          }
        }

        if (isNearTraffic && !tr.isGridlocked && tr.avoidTimer <= 0 && Math.abs(tr.targetLaneOffset - tr.baseLaneOffset) > 0.3) {
          let homeBlocked = false;
          for (const other of this.traffic) {
            if (other === tr || other.wrecked || other.axis !== 'X') continue;
            if (
              Math.abs(other.aveBase - tr.aveBase) < 10 &&
              other.direction === tr.direction &&
              Math.abs(other.laneOffset - tr.baseLaneOffset) < 1.35 &&
              Math.abs(other.mesh.position.x - tr.mesh.position.x) < tr.halfLen + other.halfLen + 4.0
            ) {
              homeBlocked = true;
              break;
            }
          }
          if (!homeBlocked && (!checkCollision || distPlayerSq > 260)) {
            tr.targetLaneOffset = tr.baseLaneOffset;
          }
        }

        // Road Hazard (open manhole / sand pile / pothole) trouble for traffic along X
        let hazardSlowCapX = Infinity;
        if (isNearTraffic) {
          for (let hIdx = 0; hIdx < this.roadHazards.length; hIdx++) {
            const h = this.roadHazards[hIdx];
            if (!h.active) continue;
            const alongH = (h.mesh.position.x - tr.mesh.position.x) * tr.direction;
            const perpDist = Math.abs(h.mesh.position.z - tr.mesh.position.z);
            if (Math.abs(alongH) < 1.85 && perpDist < 1.65) {
              hazardSlowCapX = Math.min(hazardSlowCapX, 3.2);
              tr.tiltPitch = Math.max(tr.tiltPitch, 0.14);
              tr.tiltRoll += tr.direction * 0.11;
              if (tr.hitCooldown <= 0 && distPlayerSq < 900) {
                tr.hitCooldown = 0.85;
                this.spawnDebrisBurst(h.mesh.position.x, 0.22, h.mesh.position.z, 2);
              }
            } else if (alongH > 0.5 && alongH < 24.0 && perpDist < 2.2) {
              yieldFactor = Math.min(yieldFactor, alongH < 9.5 ? 0.36 : 0.64);
              if (tr.avoidTimer <= 0 && !tr.isGridlocked) {
                const halfMin = tr.direction === 1 ? -6.35 : 1.55;
                const halfMax = tr.direction === 1 ? -1.55 : 6.35;
                const awayDir = tr.mesh.position.z >= h.mesh.position.z ? 1 : -1;
                const altA = THREE.MathUtils.clamp(h.mesh.position.z - tr.aveBase + awayDir * 2.45, halfMin, halfMax);
                const altB = THREE.MathUtils.clamp(h.mesh.position.z - tr.aveBase - awayDir * 2.45, halfMin, halfMax);
                const targetCand = Math.abs(altA - (h.mesh.position.z - tr.aveBase)) > 1.7 ? altA : altB;
                tr.targetLaneOffset = targetCand;
                tr.avoidTimer = 1.9;
              }
              if (distPlayerSq < 676 && tr.hornCooldown <= 0) {
                if (tr.isTruck) soundEngine.playTruckAirHorn();
                else if (tr.vehicleType === 'rickshaw') soundEngine.playBell();
                else soundEngine.playTrafficHorn(tr.isBus);
                tr.hornCooldown = 3.6 + Math.random() * 2.4;
                if (tr.vehicleType !== 'rickshaw') {
                  this.spawnScoldBubble(
                    tr.mesh,
                    true,
                    tr.isBus || tr.isTruck ? 3.2 : 2.1,
                    8 + (hIdx % 3)
                  );
                }
              }
            }
          }
        }

        // Slow & steer politely around active Street Protest / Andolon crowd on X
        if (this.activeProtest && this.activeProtest.axis === 'X' && isNearTraffic) {
          const ev = this.activeProtest;
          const alongP = (ev.centerX - tr.mesh.position.x) * tr.direction;
          const latDiff = Math.abs(tr.mesh.position.z - ev.centerZ);
          if (alongP > -8 && alongP < 24 && latDiff < 3.7) {
            yieldFactor = Math.min(yieldFactor, alongP < 10 ? 0.15 : 0.45);
            if (tr.avoidTimer <= 0 && !tr.isGridlocked) {
              tr.targetLaneOffset = ev.side === -1 ? -1.85 : 1.85;
              tr.avoidTimer = 2.2;
            }
          }
        }

        shouldStop = shouldStop || (blockedAhead && leadingGap < 2.2) || emergencyYieldStop;
        tr.stoppedAtLight = shouldStop || tr.isGridlocked;
        targetSpeed = tr.isGridlocked
          ? tr.avoidTimer > 0
            ? 2.2
            : 0.7
          : shouldStop
          ? 0
          : blockedAhead
          ? Math.min(targetSpeed * 0.65, 5.0) * yieldFactor
          : Math.max(2.6, (targetSpeed + Math.sin(tr.swayPhase) * 0.6) * yieldFactor);
        if (hazardSlowCapX < targetSpeed) {
          targetSpeed = hazardSlowCapX;
        }

        const brakeRate = emergencyYieldStop ? 13.5 : yieldFactor < 1.0 ? 8.5 : 14.0;
        if (tr.currentSpeed > targetSpeed) {
          tr.currentSpeed = Math.max(targetSpeed, tr.currentSpeed - brakeRate * dt);
        } else if (tr.currentSpeed < targetSpeed) {
          tr.currentSpeed = Math.min(targetSpeed, tr.currentSpeed + 5.5 * dt);
        }

        const laneDamp = tr.avoidTimer > 0 ? 2.1 : 1.75;
        tr.laneOffset = THREE.MathUtils.damp(tr.laneOffset, tr.targetLaneOffset, laneDamp, dt);
        tr.mesh.position.z = THREE.MathUtils.damp(tr.mesh.position.z, tr.aveBase + tr.laneOffset, 3.6, dt);
        tr.mesh.position.x += tr.direction * tr.currentSpeed * dt;
        const deltaLane = tr.targetLaneOffset - tr.laneOffset;
        tr.tiltRoll = THREE.MathUtils.damp(
          tr.tiltRoll,
          damageRatio * 0.16 * tr.direction,
          4.0,
          dt
        );
        tr.tiltPitch = THREE.MathUtils.damp(tr.tiltPitch, 0, 4.0, dt);
        tr.mesh.rotation.z = tr.tiltRoll;
        tr.mesh.rotation.x = tr.tiltPitch;
        tr.mesh.rotation.y =
          tr.direction === 1 ? -Math.PI / 2 - deltaLane * 0.08 : Math.PI / 2 + deltaLane * 0.08;

        // Migrate onto nearest E-W avenue when outside extended 5x5 horizon (>145m or ±185m longitudinal)
        const dxPlayer = tr.mesh.position.x - rx;
        const d2d = Math.hypot(dxPlayer, tr.mesh.position.z - rz);
        if (Math.abs(tr.aveBase - nearestAveZ) > 10 && d2d > 145) {
          tr.aveBase = nearestAveZ;
          tr.laneOffset = tr.baseLaneOffset;
          tr.targetLaneOffset = tr.baseLaneOffset;
          tr.mesh.position.z = tr.aveBase + tr.laneOffset;
          tr.mesh.position.x = rx + (tr.direction === 1 ? -165 : 165);
          tr.nearMissAwarded = false;
        } else if (dxPlayer > 185) {
          tr.aveBase = nearestAveZ;
          tr.laneOffset = tr.baseLaneOffset;
          tr.targetLaneOffset = tr.baseLaneOffset;
          tr.mesh.position.z = tr.aveBase + tr.laneOffset;
          tr.mesh.position.x = rx - 175 - Math.random() * 25;
          tr.nearMissAwarded = false;
        } else if (dxPlayer < -185) {
          tr.aveBase = nearestAveZ;
          tr.laneOffset = tr.baseLaneOffset;
          tr.targetLaneOffset = tr.baseLaneOffset;
          tr.mesh.position.z = tr.aveBase + tr.laneOffset;
          tr.mesh.position.x = rx + 175 + Math.random() * 25;
          tr.nearMissAwarded = false;
        }
      }

      if (tr.hitCooldown > 0) tr.hitCooldown = Math.max(0, tr.hitCooldown - dt);

      const dxVis = tr.mesh.position.x - rx;
      const dzVis = tr.mesh.position.z - rz;
      const d2dSq = dxVis * dxVis + dzVis * dzVis;
      tr.mesh.visible = d2dSq <= 145 * 145;

      // 2D distance-gated horn audio (only when actually close in both X and Z!)
      if (tr.hornCooldown > 0) {
        tr.hornCooldown -= dt;
      } else if (d2dSq < 576 && d2dSq > 16) {
        if (tr.isTruck) {
          soundEngine.playTruckAirHorn();
        } else if (tr.vehicleType === 'rickshaw') {
          soundEngine.playBell();
        } else {
          soundEngine.playTrafficHorn(tr.isBus);
        }
        tr.hornCooldown = 4.0 + Math.random() * 5.0;
      }

      if (!checkCollision || !tr.mesh.visible) continue;

      const dx = rx - tr.mesh.position.x;
      const dz = rz - tr.mesh.position.z;
      const hitRadius = tr.isTruck
        ? 3.3
        : tr.isBus
        ? 3.0
        : tr.vehicleType === 'leguna'
        ? 2.4
        : tr.vehicleType === 'car'
        ? 2.3
        : tr.vehicleType === 'cng'
        ? 2.0
        : tr.vehicleType === 'motorcycle'
        ? 1.4
        : 1.5;
      const distSq = dx * dx + dz * dz;

      if (distSq < hitRadius && tr.hitCooldown <= 0) {
        tr.hitCooldown = 0.65;
        if (tr.isGridlocked) {
          this.gridlockHitCount++;
        }
        if (tr.vehicleType !== 'rickshaw') {
          this.spawnScoldBubble(tr.mesh, true, tr.isBus || tr.isTruck ? 3.0 : 1.95);
        }
        const distInv = 1 / Math.max(Math.sqrt(distSq), 0.35);
        const nx = dx * distInv;
        const nz = dz * distInv;

        const vName = tr.isTruck
          ? 'হেভি ট্রাক'
          : tr.isBus
          ? 'যাত্রীবাহী বাস'
          : tr.vehicleType === 'car'
          ? 'প্রাইভেট কার'
          : tr.vehicleType === 'leguna'
          ? 'লেগুনা'
          : tr.vehicleType === 'cng'
          ? 'সিএনজি'
          : tr.vehicleType === 'motorcycle'
          ? 'মোটরসাইকেল'
          : 'রিকশা';

        // Relative velocity kinetic damage calculation & mass-weighted vehicle physics
        const playerVx = -Math.sin(this.yaw) * this.speed;
        const playerVz = -Math.cos(this.yaw) * this.speed;
        const vehVx = tr.axis === 'X' ? tr.direction * tr.currentSpeed : 0;
        const vehVz = tr.axis === 'Z' ? tr.direction * tr.currentSpeed : 0;
        const relImpactSpeed = Math.hypot(playerVx - vehVx, playerVz - vehVz);

        const vehicleDealtDamage = Math.round(
          (this.turboTimer > 0 || this.invincibleTimer > 0 ? 95 : 18) +
            relImpactSpeed * (this.turboTimer > 0 || this.invincibleTimer > 0 ? 3.5 : 2.3)
        );
        tr.hp = Math.max(0, tr.hp - vehicleDealtDamage);

        // Apply mass-weighted physical knock & spin impulse to the struck vehicle
        const playerMass = this.turboTimer > 0 || this.invincibleTimer > 0 ? 4.2 : 1.5;
        const pushRatio = playerMass / (playerMass + tr.mass);
        const targetImpulse = Math.max(4.5, relImpactSpeed * 0.72) * pushRatio;
        tr.impactVelX += -nx * targetImpulse;
        tr.impactVelZ += -nz * targetImpulse;
        tr.tiltRoll = (nx > 0 ? -1 : 1) * (0.25 + pushRatio * 0.25);
        tr.tiltPitch = (nz > 0 ? 1 : -1) * 0.16;

        // Trigger Accident Camera Choreography pointing toward impact point
        this.accidentCamFocal.set(tr.mesh.position.x, 1.1, tr.mesh.position.z);
        this.accidentRollTarget = (nx * Math.cos(this.yaw) - nz * Math.sin(this.yaw)) * 0.085;
        this.accidentCamTimer = tr.hp <= 0 ? 1.65 : 0.95;

        this.cameraShake = Math.max(
          this.cameraShake,
          tr.hp <= 0 ? 0.85 : tr.isTruck ? 0.7 : tr.isBus ? 0.55 : 0.38
        );
        soundEngine.playHit();

        if (tr.hp <= 0) {
          // Vehicle Destroyed / Wrecked!
          tr.wrecked = true;
          tr.wreckTimer = 4.2;
          tr.currentSpeed = 0;
          tr.impactVelX = -nx * (11 + pushRatio * 8);
          tr.impactVelZ = -nz * (11 + pushRatio * 8);
          tr.spinVel = (Math.random() > 0.5 ? 1 : -1) * (4.5 + pushRatio * 5.0);
          tr.tiltRoll = (nx > 0 ? -1 : 1) * 0.62;
          tr.tiltPitch = 0.28;

          this.spawnDebrisBurst(tr.mesh.position.x, 1.0, tr.mesh.position.z, 26);

          const wreckReward = tr.isTruck
            ? 22000
            : tr.isBus
            ? 16000
            : tr.vehicleType === 'car'
            ? 12000
            : tr.vehicleType === 'leguna'
            ? 10000
            : tr.vehicleType === 'cng'
            ? 8000
            : tr.vehicleType === 'motorcycle'
            ? 6500
            : 5000;
          this.addMoney(wreckReward);
          this.emitPopup(
            `💥 ${vName} ভেঙে চুরমার! +৳${wreckReward.toLocaleString('en-IN')}`,
            'ভয়াবহ অ্যাক্সিডেন্ট! রাস্তায় জট লেগেছে!',
            'turbo'
          );
          soundEngine.playSmash(3);
          this.triggerBreakingNews(
            'ACCIDENT',
            `ভয়াবহ সড়ক দুর্ঘটনা: ${vName} দুমড়েমুচড়ে ভেঙে চুরমার!`,
            `নিউ মার্কেট — সায়েন্স ল্যাব সড়কে বেপরোয়া রিকশার ধাক্কায় ${vName} বিধ্বস্ত · এলাকায় তীব্র যানজট`,
            true
          );
        } else {
          // Damaged but intact (shows live vehicle HP!)
          this.spawnDebrisBurst(
            (rx + tr.mesh.position.x) * 0.5,
            0.9,
            (rz + tr.mesh.position.z) * 0.5,
            tr.isTruck ? 14 : tr.isBus ? 11 : 8
          );
        }

        if (this.turboTimer > 0 || this.invincibleTimer > 0) {
          if (tr.hp > 0) {
            if (this.turboTimer > 0) {
              const reward = tr.isTruck
                ? 12000
                : tr.isBus
                ? 8000
                : tr.vehicleType === 'car'
                ? 6500
                : tr.vehicleType === 'leguna'
                ? 6000
                : tr.vehicleType === 'cng'
                ? 5000
                : tr.vehicleType === 'motorcycle'
                ? 4000
                : 3500;
              this.addMoney(reward);
              this.emitPopup(
                `টার্বো ধাক্কা! +৳${reward.toLocaleString('en-IN')}`,
                `${vName} ক্ষতিগ্রস্ত (${tr.hp}/${tr.maxHp} HP)`,
                'turbo'
              );
            } else {
              this.emitPopup(
                '☕ চা-ব্রেক শিল্ড প্রোটেকশন!',
                `${vName}-এর ধাক্কায় কোনো ড্যামেজ হয়নি!`,
                'heal'
              );
            }
          }
        } else {
          // Momentum-conserving 2D impact deflection + suspension jolt
          const knock = Math.min(2.1, 0.9 + (tr.mass / playerMass) * 0.35);

          this.rickshaw.root.position.x += nx * knock;
          this.rickshaw.root.position.z += nz * knock;

          // Project outward impulse onto rickshaw's forward and lateral axes
          const sinY = Math.sin(this.yaw);
          const cosY = Math.cos(this.yaw);
          const impactMag = Math.max(5.0, Math.abs(this.speed) * 0.42 + 2.8) * Math.min(1.4, tr.mass / 2.2);
          const fwdBounce = -sinY * nx - cosY * nz;
          const latBounce = cosY * nx - sinY * nz;

          this.speed = THREE.MathUtils.clamp(
            this.speed * 0.32 + fwdBounce * impactMag,
            -9.0,
            10.0
          );
          this.lateralVel += latBounce * impactMag * 0.85;
          this.angularVel += latBounce * 2.2;
          this.bounceVel += tr.isTruck ? 3.4 : 2.5;

          const dmg = tr.isTruck
            ? 24
            : tr.isBus
            ? 18
            : tr.vehicleType === 'car'
            ? 15
            : tr.vehicleType === 'leguna'
            ? 14
            : tr.vehicleType === 'cng'
            ? 12
            : tr.vehicleType === 'motorcycle'
            ? 8
            : 7;
          this.lastDamageMeta = {
            causeBn: `${vName}-এর সাথে ভয়াবহ সংঘর্ষে রিকশা ভেঙে চুরমার!`,
            dirX: -nx,
            dirZ: -nz,
          };
          this.applyDamage(dmg);
          soundEngine.playCrashVoice();
          if (tr.hp > 0) {
            this.emitPopup(
              `${vName} সংঘর্ষ! -${dmg} হেলথ`,
              `${vName} হেলথ: ${tr.hp}/${tr.maxHp} · দেখে চালান ওস্তাদ!`,
              'warning'
            );
            this.triggerBreakingNews(
              'ACCIDENT',
              `সড়ক দুর্ঘটনা: ${vName}-এর সাথে মুখোমুখি সংঘর্ষ!`,
              `ধাক্কায় ${vName}-এর ব্যাপক ক্ষয়ক্ষতি (${tr.hp}/${tr.maxHp} HP বাকি) · সতর্ক থাকুন`,
              false
            );
          }
        }
      } else if (
        !tr.nearMissAwarded &&
        distSq >= hitRadius &&
        distSq <
          (tr.isTruck
            ? 11.0
            : tr.isBus
            ? 9.5
            : tr.vehicleType === 'car'
            ? 8.2
            : tr.vehicleType === 'cng'
            ? 7.5
            : tr.vehicleType === 'motorcycle'
            ? 6.4
            : 6.0) &&
        Math.abs(this.speed) > 12
      ) {
        tr.nearMissAwarded = true;
        const reward = tr.isTruck
          ? 4500
          : tr.isBus
          ? 3500
          : tr.vehicleType === 'car'
          ? 2800
          : tr.vehicleType === 'cng'
          ? 2500
          : tr.vehicleType === 'motorcycle'
          ? 2100
          : 1800;
        this.addMoney(reward);
        this.emitPopup(`নিয়ার মিস! +৳${reward.toLocaleString('en-IN')}`, 'একটুর জন্য বাঁচলেন!', 'cash');
      }
    }
  }

  private updatePedestrians(dt: number, elapsed: number, checkCollision: boolean): void {
    const rx = this.rickshaw.root.position.x;
    const rz = this.rickshaw.root.position.z;
    const nearestAveX = Math.round(rx / CELL_SIZE) * CELL_SIZE;
    const nearestAveZ = Math.round(rz / CELL_SIZE) * CELL_SIZE;

    for (let i = 0; i < this.pedestrians.length; i++) {
      const p = this.pedestrians[i];
      const ped = p.rig;

      if (p.hitCooldown > 0) {
        p.hitCooldown = Math.max(0, p.hitCooldown - dt);
      }

      // Knocked-down physics: tumble into air, splat flat onto ground ("রাস্তায় পড়ে যাওয়া"), then recover!
      if (p.fallenTimer > 0) {
        p.fallenTimer -= dt;
        ped.root.position.x += p.knockVelX * dt;
        ped.root.position.z += p.knockVelZ * dt;
        p.knockVelX = THREE.MathUtils.damp(p.knockVelX, 0, 4.2, dt);
        p.knockVelZ = THREE.MathUtils.damp(p.knockVelZ, 0, 4.2, dt);

        p.knockVelY -= 22 * dt;
        p.posY += p.knockVelY * dt;
        const floorY =
          Math.abs(wrapCellLocal(ped.root.position.x)) > 8.2 &&
          Math.abs(wrapCellLocal(ped.root.position.z)) > 8.2
            ? 0.26
            : 0.16;
        if (p.posY <= floorY) {
          p.posY = floorY;
          if (p.knockVelY < -2.2) {
            p.knockVelY = -p.knockVelY * 0.28;
          } else {
            p.knockVelY = 0;
          }
        }
        ped.root.position.y = p.posY;

        p.fallYaw += p.knockSpin * dt;
        p.knockSpin = THREE.MathUtils.damp(p.knockSpin, 0, 5.5, dt);
        p.fallTiltX = THREE.MathUtils.damp(p.fallTiltX, Math.PI / 2, 12, dt);
        ped.root.rotation.order = 'YXZ';
        ped.root.rotation.set(p.fallTiltX, p.fallYaw, 0);

        // Splayed limbs while knocked flat on road
        ped.legL.rotation.x = 0.25;
        ped.legR.rotation.x = -0.25;
        ped.armL.rotation.x = -0.9;
        ped.armR.rotation.x = 0.8;

        if (p.fallenTimer <= 0) {
          ped.root.rotation.set(0, p.fallYaw, 0);
          ped.root.position.y = p.baseY;
          p.posY = p.baseY;
          p.fallTiltX = 0;
          p.aiState = 'WALK_SIDEWALK';
          p.stateTimer = 0;
          p.decisionCooldown = 1.5;
        }
        continue;
      }

      // Smoothly stand back up after getting knocked down
      if (p.fallTiltX > 0.01) {
        p.fallTiltX = THREE.MathUtils.damp(p.fallTiltX, 0, 10, dt);
        ped.root.rotation.x = p.fallTiltX;
      } else {
        ped.root.rotation.x = 0;
      }

      const dx = ped.root.position.x - rx;
      const dz = ped.root.position.z - rz;
      const distSq = dx * dx + dz * dz;
      const laneLateral = p.laneLateral;
      let moveRate = ped.walkingSpeed;
      let isMoving = true;

      if (p.isCrosser) {
        // Intersection Zebra Crossing commuters + shockwave reaction
        if (p.aiState === 'PANIC_SCATTER') {
          p.stateTimer -= dt;
          moveRate = 3.8;
          ped.root.position.x += p.scatterX * moveRate * dt;
          ped.root.position.z += p.scatterZ * moveRate * dt;
          p.targetYaw = Math.atan2(-p.scatterX, -p.scatterZ);
          if (p.stateTimer <= 0) p.aiState = 'WALK_SIDEWALK';
        } else if (p.axis === 'X') {
          ped.root.position.x += ped.direction * ped.walkingSpeed * dt;
          const localX = ped.root.position.x - p.aveBase;
          if (localX > 9.4) ped.direction = -1;
          else if (localX < -9.4) ped.direction = 1;
          p.targetYaw = ped.direction === 1 ? -Math.PI / 2 : Math.PI / 2;

          if (Math.hypot(ped.root.position.x - rx, ped.root.position.z - rz) > 175) {
            p.aveBase = nearestAveX;
            const zCross = nearestAveZ + p.side * 9.5;
            ped.root.position.set(p.aveBase + ((i % 5) - 2) * 3.0, 0.02, zCross);
          }
        } else {
          ped.root.position.z += ped.direction * ped.walkingSpeed * dt;
          const localZ = ped.root.position.z - p.aveBase;
          if (localZ > 9.4) ped.direction = -1;
          else if (localZ < -9.4) ped.direction = 1;
          p.targetYaw = ped.direction === 1 ? Math.PI : 0;

          if (Math.hypot(ped.root.position.x - rx, ped.root.position.z - rz) > 175) {
            p.aveBase = nearestAveZ;
            const xCross = nearestAveX + p.side * 9.5;
            ped.root.position.set(xCross, 0.02, p.aveBase + ((i % 5) - 2) * 3.0);
          }
        }
      } else {
        // Rich Multi-State Dhaka NPC AI (Smooth Footpath Walk, Stall Chat, Rickshaw Hail, Phone Idle, Median-Check Jaywalk, Scatter)
        p.decisionCooldown -= dt;

        // Hazard detection while jaywalking across active asphalt
        if (
          p.aiState === 'JAYWALK' &&
          distSq < 68 &&
          Math.abs(this.speed) > 6.5 &&
          Math.abs(p.jaywalkLatPos) < 7.8
        ) {
          const inv = 1 / Math.max(Math.sqrt(distSq), 0.25);
          p.aiState = 'PANIC_SCATTER';
          p.stateTimer = 1.35;
          p.medianWaitTimer = 0;
          p.scatterX = dx * inv;
          p.scatterZ = dz * inv;
        }

        if (p.aiState === 'WALK_SIDEWALK') {
          if (p.decisionCooldown <= 0 && distSq < 6400) {
            p.decisionCooldown = 2.8 + ((i * 3 + Math.floor(elapsed)) % 5) * 0.75;
            const alongVal = p.axis === 'Z' ? ped.root.position.z : ped.root.position.x;
            const localAlong = Math.abs(wrapCellLocal(alongVal));
            const roll = ((i * 19 + Math.floor(elapsed * 7)) % 100) / 100;

            // Mid-block away from intersections & center median planters -> JAYWALK across road!
            if (localAlong > 14.5 && localAlong < 44.0 && roll < 0.32) {
              p.aiState = 'JAYWALK';
              p.jaywalkLatPos = p.side * laneLateral;
              p.jaywalkTargetLat = -p.side * laneLateral;
              p.medianWaitTimer = 0;
              p.jaywalkDistracted =
                (ped.archetype === 'smart' || ped.archetype === 'city_style') && roll < 0.16;
              p.jaywalkSpeed = p.jaywalkDistracted ? 1.95 : 2.65 + (i % 3) * 0.3;
              p.stateTimer = 8.5;
            } else if (distSq < 280 && Math.abs(this.speed) < 11.5 && roll < 0.58) {
              p.aiState = 'WAVE_RICKSHAW';
              p.stateTimer = 2.2 + (i % 3) * 0.45;
            } else if (
              (ped.archetype === 'smart' || ped.archetype === 'city_style') &&
              roll < 0.76
            ) {
              p.aiState = 'PHONE_IDLE';
              p.stateTimer = 2.1 + (i % 4) * 0.45;
            } else if (roll < 0.90) {
              p.aiState = 'STOP_STALL_CHAT';
              p.stateTimer = 2.2 + (i % 3) * 0.55;
            }
          }

          if (p.axis === 'Z') {
            ped.root.position.z += ped.direction * ped.walkingSpeed * dt;
            ped.root.position.x = THREE.MathUtils.damp(
              ped.root.position.x,
              p.aveBase + p.side * laneLateral,
              6.5,
              dt
            );
            p.targetYaw = ped.direction === 1 ? Math.PI : 0;
            if (
              Math.abs(ped.root.position.z - rz) > 178 ||
              Math.abs(p.aveBase - nearestAveX) > 110
            ) {
              p.aveBase = nearestAveX;
              ped.root.position.x = p.aveBase + p.side * laneLateral;
              ped.root.position.z = rz + (Math.random() > 0.5 ? 1 : -1) * (120 + Math.random() * 45);
            }
          } else {
            ped.root.position.x += ped.direction * ped.walkingSpeed * dt;
            ped.root.position.z = THREE.MathUtils.damp(
              ped.root.position.z,
              p.aveBase + p.side * laneLateral,
              6.5,
              dt
            );
            p.targetYaw = ped.direction === 1 ? -Math.PI / 2 : Math.PI / 2;
            if (
              Math.abs(ped.root.position.x - rx) > 178 ||
              Math.abs(p.aveBase - nearestAveZ) > 110
            ) {
              p.aveBase = nearestAveZ;
              ped.root.position.z = p.aveBase + p.side * laneLateral;
              ped.root.position.x = rx + (Math.random() > 0.5 ? 1 : -1) * (120 + Math.random() * 45);
            }
          }
        } else if (p.aiState === 'JAYWALK') {
          p.stateTimer -= dt;
          const prevLat = p.jaywalkLatPos;
          const stepDir = Math.sign(p.jaywalkTargetLat - p.jaywalkLatPos) || -p.side;

          // Realistic Dhaka center-median pause ("মধ্য রাস্তায় দাঁড়িয়ে গাড়ি দেখা")
          if (p.medianWaitTimer > 0) {
            p.medianWaitTimer -= dt;
            isMoving = false;
          } else {
            p.jaywalkLatPos += stepDir * p.jaywalkSpeed * dt;
            // Just reached center median? Pause briefly if approaching traffic or player is close!
            if (Math.sign(prevLat) !== Math.sign(p.jaywalkLatPos) && !p.jaywalkDistracted && distSq < 900) {
              p.medianWaitTimer = 0.42;
            }
            const slightDrift = ped.direction * 0.45 * dt;
            if (p.axis === 'Z') {
              ped.root.position.x = p.aveBase + p.jaywalkLatPos;
              ped.root.position.z += slightDrift;
              p.targetYaw = Math.atan2(-(stepDir * p.jaywalkSpeed), -ped.direction * 0.45);
            } else {
              ped.root.position.z = p.aveBase + p.jaywalkLatPos;
              ped.root.position.x += slightDrift;
              p.targetYaw = Math.atan2(-ped.direction * 0.45, -(stepDir * p.jaywalkSpeed));
            }
            moveRate = p.jaywalkSpeed;
          }

          if (
            Math.abs(p.jaywalkLatPos - p.jaywalkTargetLat) < 0.35 ||
            p.stateTimer <= 0
          ) {
            p.side = p.jaywalkTargetLat > 0 ? 1 : -1;
            p.jaywalkTargetLat = -p.side * laneLateral;
            p.aiState = 'WALK_SIDEWALK';
            p.decisionCooldown = 3.2;
          }
        } else if (p.aiState === 'STOP_STALL_CHAT') {
          isMoving = false;
          p.stateTimer -= dt;
          if (p.axis === 'Z') {
            p.targetYaw = Math.atan2(-p.side, 0);
          } else {
            p.targetYaw = Math.atan2(0, -p.side);
          }
          if (p.stateTimer <= 0) {
            p.aiState = 'WALK_SIDEWALK';
          }
        } else if (p.aiState === 'WAVE_RICKSHAW') {
          isMoving = false;
          p.stateTimer -= dt;
          const toPlayerLen = Math.max(Math.sqrt(distSq), 0.1);
          p.targetYaw = Math.atan2(dx / toPlayerLen, dz / toPlayerLen);
          if (p.stateTimer <= 0) {
            p.aiState = 'WALK_SIDEWALK';
          }
        } else if (p.aiState === 'PHONE_IDLE') {
          isMoving = false;
          p.stateTimer -= dt;
          if (p.stateTimer <= 0) {
            p.aiState = 'WALK_SIDEWALK';
          }
        } else if (p.aiState === 'PANIC_SCATTER') {
          p.stateTimer -= dt;
          moveRate = 3.9;
          ped.root.position.x += p.scatterX * moveRate * dt;
          ped.root.position.z += p.scatterZ * moveRate * dt;
          p.targetYaw = Math.atan2(-p.scatterX, -p.scatterZ);
          if (p.stateTimer <= 0) {
            p.aiState = 'WALK_SIDEWALK';
            p.decisionCooldown = 2.8;
            if (p.axis === 'Z') {
              p.aveBase = nearestAveX;
              p.side = ped.root.position.x - p.aveBase >= 0 ? 1 : -1;
            } else {
              p.aveBase = nearestAveZ;
              p.side = ped.root.position.z - p.aveBase >= 0 ? 1 : -1;
            }
          }
        }
      }

      // Road Hazard (open manhole / sand pile / pothole) trouble for nearby pedestrians!
      if (distSq < 1024) {
        for (let hIdx = 0; hIdx < this.roadHazards.length; hIdx++) {
          const h = this.roadHazards[hIdx];
          if (!h.active) continue;
          const hdx = ped.root.position.x - h.mesh.position.x;
          const hdz = ped.root.position.z - h.mesh.position.z;
          const hDistSq = hdx * hdx + hdz * hdz;
          if (hDistSq < 7.8) {
            moveRate *= 0.48;
            const hInv = 1 / Math.max(Math.sqrt(hDistSq), 0.18);
            ped.root.position.x += hdx * hInv * 1.45 * dt;
            ped.root.position.z += hdz * hInv * 1.45 * dt;
            if (hDistSq < 2.4) {
              ped.root.position.x = h.mesh.position.x + hdx * hInv * 1.62;
              ped.root.position.z = h.mesh.position.z + hdz * hInv * 1.62;
              if (p.hitCooldown <= 0) {
                p.hitCooldown = 3.5;
                p.knockVelY = 2.4;
                p.fallTiltX = 0.38;
                if (distSq < 784) {
                  this.spawnScoldBubble(ped.root, false, 1.9, 10 + (hIdx % 3));
                }
              }
            }
          }
        }
      }

      // Soft pairwise crowd separation only for nearby walking NPCs
      if (isMoving && distSq < 441) {
        for (let j = i + 1; j < this.pedestrians.length; j++) {
          const other = this.pedestrians[j];
          if (other.fallenTimer > 0) continue;
          const sx = ped.root.position.x - other.rig.root.position.x;
          const sz = ped.root.position.z - other.rig.root.position.z;
          const sDistSq = sx * sx + sz * sz;
          if (sDistSq < 0.72 && sDistSq > 0.0004) {
            const push = (0.85 - Math.sqrt(sDistSq)) * 1.1 * dt;
            const inv = 1 / Math.sqrt(sDistSq);
            ped.root.position.x += sx * inv * push;
            ped.root.position.z += sz * inv * push;
          }
        }
      }

      const pedVisible = distSq <= 105 * 105;
      ped.root.visible = pedVisible;
      if (!pedVisible) continue;

      // Ground-hugging curb elevation + natural step bob + silky smooth facing turn
      const groundY =
        distSq < 1024
          ? Math.abs(wrapCellLocal(ped.root.position.x)) > 8.08 &&
            Math.abs(wrapCellLocal(ped.root.position.z)) > 8.08
            ? 0.26
            : 0.02
          : p.baseY;
      if (isMoving) {
        p.stridePhase += dt * (moveRate * 3.85);
      }
      const walkBob = isMoving && distSq < 676 ? Math.abs(Math.sin(p.stridePhase)) * 0.026 : 0;
      ped.root.position.y = THREE.MathUtils.damp(ped.root.position.y, groundY + walkBob, 16, dt);

      p.currentYaw = dampAngle(p.currentYaw, p.targetYaw, 9.5, dt);
      ped.root.rotation.y = p.currentYaw;
      ped.root.rotation.z = THREE.MathUtils.damp(
        ped.root.rotation.z,
        isMoving ? Math.sin(p.stridePhase) * 0.026 : 0,
        12,
        dt
      );

      // Pedestrian Knockdown Collision ("মানুষকে ধাক্কা দিলে তারা পড়ে যায়")
      if (
        checkCollision &&
        p.hitCooldown <= 0 &&
        distSq < 1.55 &&
        (Math.abs(this.speed) > 1.5 || Math.abs(this.lateralVel) > 1.5)
      ) {
        const wasJaywalking = p.aiState === 'JAYWALK' || p.aiState === 'PANIC_SCATTER';
        const distInv = 1 / Math.max(Math.sqrt(distSq), 0.25);
        const nx = dx * distInv;
        const nz = dz * distInv;
        const launch = Math.max(5.5, Math.abs(this.speed) * 0.65);

        p.fallenTimer = 4.2;
        p.hitCooldown = 4.8;
        p.knockVelX = nx * launch;
        p.knockVelZ = nz * launch;
        p.knockVelY = 3.6 + Math.min(3.4, Math.abs(this.speed) * 0.2);
        p.knockSpin = (Math.random() > 0.5 ? 1 : -1) * 5.2;
        p.fallYaw = Math.atan2(-nx, -nz);
        p.posY = ped.root.position.y;

        this.spawnScoldBubble(ped.root, false, 1.85);
        this.speed *= 0.9;
        this.bounceVel += 1.15;
        this.cameraShake = Math.max(this.cameraShake, 0.22);
        this.pedHits++;
        this.spawnDebrisBurst(ped.root.position.x, 0.7, ped.root.position.z, 5);
        soundEngine.playHit();
        soundEngine.playCrashVoice();

        this.emitPopup(
          wasJaywalking
            ? '🚶 হুট করে রাস্তা পার! পথচারী ছিটকে পড়েছে!'
            : '🚶 ধাক্কা! পথচারী রাস্তায় ছিটকে পড়েছে!',
          wasJaywalking
            ? 'জেব্রা ক্রসিং না মেনেই রাস্তায় নেমে পড়েছিল!'
            : 'সাবধানে চালান ওস্তাদ · ফুটপাত ও ক্রসিংয়ে সতর্ক থাকুন',
          'warning'
        );

        if (this.pedHits % 2 === 1 && this.wantedLevel < 5) {
          this.escalateWantedLevel(this.wantedLevel + 1, true);
        }

        const driverName = DRIVER_PROFILES[this.selectedDriverId].nameBn;
        this.triggerBreakingNews(
          'ACCIDENT',
          wasJaywalking
            ? 'জেব্রা ক্রসিং ছাড়াই রাস্তা পার হতে গিয়ে রিকশার ধাক্কায় পথচারী আহত!'
            : 'বেপরোয়া রিকশার ধাক্কায় পথচারী রাস্তায় ছিটকে পড়ে আহত!',
          `${driverName}-এর সাথে সংঘর্ষ · রাস্তায় লোকজন জড়ো হচ্ছে`,
          false
        );
        continue;
      }

      // Close-call speeding buzz makes nearby pedestrian curse above their head!
      if (
        checkCollision &&
        distSq >= 1.55 &&
        distSq < 3.4 &&
        Math.abs(this.speed) > 9.5 &&
        p.hitCooldown <= 0
      ) {
        this.spawnScoldBubble(ped.root, false, 2.0);
      }

      // Expressive Smoothly-Damped Limb & Head Animation (tight distance cutoff for lag-free FPS)
      if (distSq < 676) {
        let tgtLegL = 0;
        let tgtLegR = 0;
        let tgtArmL = 0;
        let tgtArmR = 0;
        let tgtHeadX = 0;
        let tgtHeadY = 0;

        if (p.aiState === 'PANIC_SCATTER') {
          tgtLegL = Math.sin(p.stridePhase * 1.35) * 0.68;
          tgtLegR = -tgtLegL;
          tgtArmL = -2.25 + Math.sin(elapsed * 16 + ped.phase) * 0.22;
          tgtArmR = -2.25 - Math.sin(elapsed * 16 + ped.phase) * 0.22;
        } else if (p.aiState === 'WAVE_RICKSHAW') {
          tgtArmL = 0.08;
          tgtArmR = -2.35 + Math.sin(elapsed * 10 + ped.phase) * 0.38;
        } else if (p.aiState === 'PHONE_IDLE') {
          tgtArmL = 0.06;
          tgtArmR = -1.25;
          tgtHeadX = 0.28;
        } else if (p.aiState === 'STOP_STALL_CHAT') {
          tgtArmL = -0.35 + Math.sin(elapsed * 4.5 + ped.phase) * 0.2;
          tgtArmR = -0.45 - Math.cos(elapsed * 4.0 + ped.phase) * 0.24;
          tgtHeadX = Math.sin(elapsed * 3.8 + ped.phase) * 0.14;
        } else if (p.medianWaitTimer > 0) {
          // Looking left-right at approaching traffic on center median!
          tgtArmL = -1.25;
          tgtHeadY = Math.sin(elapsed * 7.5 + ped.phase) * 0.55;
        } else if (isMoving) {
          const swingAmp = Math.min(0.56, 0.34 + moveRate * 0.08);
          tgtLegL = Math.sin(p.stridePhase) * swingAmp;
          tgtLegR = -tgtLegL;
          if (p.aiState === 'JAYWALK') {
            if (p.jaywalkDistracted) {
              tgtArmL = -Math.sin(p.stridePhase) * 0.32;
              tgtArmR = -1.24;
              tgtHeadX = 0.26;
            } else {
              tgtArmL = -1.32;
              tgtArmR = Math.sin(p.stridePhase) * 0.42;
            }
          } else {
            tgtArmL = -Math.sin(p.stridePhase) * 0.4;
            tgtArmR = Math.sin(p.stridePhase) * 0.4;
          }
        }

        if (ped.hasHeadBasket) {
          tgtArmL = -2.34;
        }

        const dampRate = 13;
        ped.legL.rotation.x = THREE.MathUtils.damp(ped.legL.rotation.x, tgtLegL, dampRate, dt);
        ped.legR.rotation.x = THREE.MathUtils.damp(ped.legR.rotation.x, tgtLegR, dampRate, dt);
        ped.armL.rotation.x = THREE.MathUtils.damp(ped.armL.rotation.x, tgtArmL, dampRate, dt);
        ped.armR.rotation.x = THREE.MathUtils.damp(ped.armR.rotation.x, tgtArmR, dampRate, dt);
        if (ped.head) {
          ped.head.rotation.x = THREE.MathUtils.damp(ped.head.rotation.x, tgtHeadX, dampRate, dt);
          ped.head.rotation.y = THREE.MathUtils.damp(ped.head.rotation.y, tgtHeadY, dampRate, dt);
        }
      }
    }
  }

  private updateCrows(elapsed: number): void {
    const rx = this.rickshaw.root.position.x;
    const rz = this.rickshaw.root.position.z;
    const anchorX = Math.round(rx / CELL_SIZE) * CELL_SIZE;
    const anchorZ = Math.round(rz / CELL_SIZE) * CELL_SIZE;

    for (let i = 0; i < this.crows.length; i++) {
      const c = this.crows[i];
      const angle = elapsed * c.orbitSpeed + c.phase;
      const cx = anchorX + c.centerX + Math.cos(angle) * c.orbitRadius;
      const cz = anchorZ + c.centerZ + Math.sin(angle) * c.orbitRadius;
      const cy = c.baseY + Math.sin(elapsed * 1.4 + c.phase) * 0.6;

      c.root.position.set(cx, cy, cz);
      const tx = -Math.sin(angle) * c.orbitSpeed;
      const tz = Math.cos(angle) * c.orbitSpeed;
      c.root.rotation.y = Math.atan2(tx, tz);

      const flap = Math.sin(elapsed * 8.8 + c.phase) * 0.42;
      c.wingL.rotation.z = flap;
      c.wingR.rotation.z = -flap;
    }

    for (let i = 0; i < this.kites.length; i++) {
      const k = this.kites[i];
      const swayX = Math.sin(elapsed * 0.95 + k.phase) * 2.2;
      const swayZ = Math.cos(elapsed * 0.75 + k.phase) * 1.8;
      const bobY = Math.sin(elapsed * 1.65 + k.phase) * 0.85;
      k.root.position.set(anchorX + k.centerX + swayX, k.baseY + bobY, anchorZ + k.centerZ + swayZ);
      k.root.rotation.z = Math.sin(elapsed * 1.8 + k.phase) * 0.24;
      k.tail.rotation.z = Math.sin(elapsed * 6.2 + k.phase) * 0.35;
    }
  }

  private updatePigeons(dt: number, elapsed: number, startleNear: boolean): void {
    const rx = this.rickshaw.root.position.x;
    const rz = this.rickshaw.root.position.z;
    const anchorX = Math.round(rx / CELL_SIZE) * CELL_SIZE;
    const anchorZ = Math.round(rz / CELL_SIZE) * CELL_SIZE;

    for (let i = 0; i < this.pigeons.length; i++) {
      const p = this.pigeons[i];
      const targetHomeX = anchorX + p.homeX;
      const targetHomeZ = anchorZ + p.homeZ;

      // Re-anchor cleanly if player drove far into a new cell
      if (Math.hypot(p.x - targetHomeX, p.z - targetHomeZ) > 58 && p.flightTimer <= 0) {
        p.x = targetHomeX;
        p.z = targetHomeZ;
        p.y = 0.26;
      }

      const dx = p.x - rx;
      const dz = p.z - rz;
      const distSq = dx * dx + dz * dz;

      if (startleNear && p.flightTimer <= 0 && distSq < 8.5 * 8.5) {
        const dist = Math.sqrt(distSq);
        const inv = 1 / Math.max(dist, 0.25);
        p.flightTimer = 2.4 + (i % 4) * 0.35;
        p.velX = dx * inv * 6.2 + Math.cos(elapsed * 2 + p.phase) * 2.0;
        p.velZ = dz * inv * 6.2 + Math.sin(elapsed * 2 + p.phase) * 2.0;
        p.velY = 4.4 + (i % 3) * 0.85;
      }

      if (p.flightTimer > 0) {
        p.flightTimer -= dt;
        // Gently circle back toward sidewalk roost during second half of flight
        if (p.flightTimer < 1.35) {
          const toHomeX = targetHomeX - p.x;
          const toHomeZ = targetHomeZ - p.z;
          p.velX = THREE.MathUtils.lerp(p.velX, toHomeX * 1.4, dt * 2.6);
          p.velZ = THREE.MathUtils.lerp(p.velZ, toHomeZ * 1.4, dt * 2.6);
          p.velY = (0.26 - p.y) * 2.2;
        } else {
          p.velY -= 3.6 * dt;
          if (p.y > 6.5) p.velY = Math.min(p.velY, 0.2);
        }

        p.x += p.velX * dt;
        p.z += p.velZ * dt;
        p.y = Math.max(0.26, p.y + p.velY * dt);

        if (p.flightTimer <= 0 || (p.flightTimer < 0.4 && p.y <= 0.28)) {
          p.flightTimer = 0;
          p.y = 0.26;
          p.velX = 0;
          p.velY = 0;
          p.velZ = 0;
        }

        const speedSq = p.velX * p.velX + p.velZ * p.velZ;
        if (speedSq > 0.15) {
          p.yaw = Math.atan2(p.velX, p.velZ);
        }
        const flap = Math.sin(elapsed * 26.0 + p.phase) * 0.72;
        p.wingL.rotation.z = flap;
        p.wingR.rotation.z = -flap;
        p.root.rotation.set(0, p.yaw, 0);
        p.root.position.set(p.x, p.y, p.z);
      } else {
        // Gentle sidewalk pecking bob & idle hopping
        const hopPhase = elapsed * 2.6 + p.phase;
        const peckTilt = Math.max(0, Math.sin(elapsed * 5.2 + p.phase * 2.0)) * 0.36;
        p.wingL.rotation.z = 0.08;
        p.wingR.rotation.z = -0.08;
        p.root.rotation.set(peckTilt, p.yaw + Math.sin(hopPhase * 0.35) * 0.28, 0);
        p.root.position.set(p.x, 0.26 + Math.max(0, Math.sin(hopPhase * 2.0)) * 0.025, p.z);
      }
    }
  }

  private updateCrowdMobs(dt: number, elapsed: number): void {
    const rx = this.rickshaw.root.position.x;
    const rz = this.rickshaw.root.position.z;
    let nearestDist = Infinity;
    let activeChasers = 0;
    let hasActiveProtesterChaser = false;
    const chaseBubbles = this.textures.protestChaseBubbles;

    for (let i = this.mobs.length - 1; i >= 0; i--) {
      const m = this.mobs[i];
      const pos = m.rig.root.position;
      const distToPlayer = Math.hypot(pos.x - rx, pos.z - rz);

      // Despawn mob cleanly once player escapes far away
      if (distToPlayer > (m.injuredLeaving || m.chaseExpiredLeaving ? 44 : 68)) {
        this.scene.remove(m.rig.root);
        this.mobs.splice(i, 1);
        continue;
      }

      // Enforce strict 10-second maximum pursuit timer for angry protesters
      if (
        m.isProtester &&
        !m.injuredLeaving &&
        !m.chaseExpiredLeaving &&
        m.chaseTimeLeft !== undefined
      ) {
        m.chaseTimeLeft -= dt;
        if (m.chaseTimeLeft <= 0) {
          m.chaseTimeLeft = 0;
          m.chaseExpiredLeaving = true;
          m.leaveTimer = 2.8;
          const awayX = pos.x - rx;
          const awayZ = pos.z - rz;
          const sideSign = i % 2 === 0 ? 1 : -1;
          const lx = awayX - awayZ * 0.42 * sideSign;
          const lz = awayZ + awayX * 0.42 * sideSign;
          const lLen = Math.hypot(lx, lz) || 1;
          m.leaveDirX = lx / lLen;
          m.leaveDirZ = lz / lLen;

          let remainingProtesters = 0;
          for (let j = 0; j < this.mobs.length; j++) {
            const other = this.mobs[j];
            if (
              other !== m &&
              other.isProtester &&
              !other.injuredLeaving &&
              !other.chaseExpiredLeaving
            ) {
              remainingProtesters++;
            }
          }
          if (remainingProtesters === 0) {
            this.emitPopup(
              '😮‍💨 আন্দোলনকারীরা থেমে গেছে!',
              'সর্বোচ্চ ১০ সেকেন্ড ধাওয়ার পর তারা পিছু ছেড়ে মিছিলে ফিরে যাচ্ছে।',
              'bell'
            );
          }
        }
      }

      if (m.fallenTimer > 0) {
        m.fallenTimer -= dt;
        pos.x += m.knockVelX * dt;
        pos.z += m.knockVelZ * dt;
        m.knockVelX = THREE.MathUtils.damp(m.knockVelX, 0, 4.5, dt);
        m.knockVelZ = THREE.MathUtils.damp(m.knockVelZ, 0, 4.5, dt);

        m.velY -= 22 * dt;
        m.posY += m.velY * dt;
        if (m.posY <= 0.14) {
          m.posY = 0.14;
          m.velY = m.velY < -2 ? -m.velY * 0.25 : 0;
        }
        pos.y = m.posY;
        m.fallTiltX = THREE.MathUtils.damp(m.fallTiltX, Math.PI / 2, 12, dt);
        m.rig.root.rotation.x = m.fallTiltX;

        if (m.fallenTimer <= 0) {
          m.rig.root.rotation.x = 0;
          m.fallTiltX = 0;
          pos.y = 0;
          m.posY = 0;
        }
        continue;
      }

      if (m.stunTimer > 0 && !m.injuredLeaving && !m.chaseExpiredLeaving) {
        m.stunTimer -= dt;
        pos.x += m.knockVelX * dt;
        pos.z += m.knockVelZ * dt;
        m.knockVelX = THREE.MathUtils.damp(m.knockVelX, 0, 5, dt);
        m.knockVelZ = THREE.MathUtils.damp(m.knockVelZ, 0, 5, dt);
        m.rig.root.rotation.y += dt * 9;
        continue;
      }

      // Injured mob limps away OR 10-second-expired protester stops chasing and walks back
      if (m.injuredLeaving || m.chaseExpiredLeaving) {
        m.leaveTimer -= dt;
        if (m.leaveTimer <= 0) {
          this.scene.remove(m.rig.root);
          this.mobs.splice(i, 1);
          continue;
        }

        const leaveSpeed = m.injuredLeaving ? 2.35 : 2.85;
        pos.x += m.leaveDirX * leaveSpeed * dt;
        pos.z += m.leaveDirZ * leaveSpeed * dt;
        m.rig.root.rotation.y = Math.atan2(m.leaveDirX, m.leaveDirZ);
        m.rig.root.rotation.z = m.injuredLeaving ? 0.14 : 0;

        const strideRate = m.injuredLeaving ? 5.8 : 7.8;
        const leaveStride = elapsed * strideRate + m.rig.phase;
        pos.y = m.injuredLeaving ? Math.abs(Math.sin(leaveStride)) * 0.05 : 0;
        m.rig.legL.rotation.x = Math.sin(leaveStride) * (m.injuredLeaving ? 0.42 : 0.5);
        m.rig.legR.rotation.x = -Math.sin(leaveStride) * (m.injuredLeaving ? 0.18 : 0.5);
        m.rig.armL.rotation.x = m.injuredLeaving ? -0.35 : -Math.sin(leaveStride) * 0.25;
        m.rig.armR.rotation.x = 0.42; // Lowered lathi arm while leaving
        continue;
      }

      activeChasers++;
      if (m.isProtester) hasActiveProtesterChaser = true;

      _v1.set(rx - pos.x, 0, rz - pos.z);
      const dist = _v1.length();
      if (dist < nearestDist) nearestDist = dist;
      if (dist > 0.001) {
        _v1.divideScalar(dist);
      }

      // Organic lateral pack spread for protester chasers when > 3.6m away so they swarm nicely
      let moveDirX = _v1.x;
      let moveDirZ = _v1.z;
      if (m.isProtester && m.flankAngle && dist > 3.6) {
        const ca = Math.cos(m.flankAngle);
        const sa = Math.sin(m.flankAngle);
        moveDirX = _v1.x * ca - _v1.z * sa;
        moveDirZ = _v1.x * sa + _v1.z * ca;
      }

      const burstBonus =
        m.isProtester && m.chaseTimeLeft !== undefined && m.chaseTimeLeft > 7.2 ? 1.45 : 0;
      const baseChaseSpeed = m.isProtester
        ? 10.6 + this.wantedLevel * 0.9 + burstBonus
        : 8.8 + this.wantedLevel * 1.1;
      const mobSpeed = baseChaseSpeed * m.rig.speedFactor;
      pos.x += moveDirX * mobSpeed * dt;
      pos.z += moveDirZ * mobSpeed * dt;

      m.rig.root.rotation.z = 0;
      m.rig.root.lookAt(rx, 0, rz);

      const strideFreq = m.isProtester ? 14.5 : 13;
      const stride = elapsed * strideFreq * m.rig.speedFactor + m.rig.phase;
      m.rig.legL.rotation.x = Math.sin(stride) * 0.68;
      m.rig.legR.rotation.x = -Math.sin(stride) * 0.68;

      if (m.isProtester && dist < 3.6) {
        // Furious close-range lathi & fist beating swing!
        m.rig.armL.rotation.x = -1.75 + Math.cos(elapsed * 17 + m.rig.phase) * 0.9;
        m.rig.armR.rotation.x = -2.25 + Math.sin(elapsed * 19 + m.rig.phase) * 0.98;
      } else if (m.isProtester) {
        // Raising bamboo lathi overhead while sprinting after the player
        m.rig.armL.rotation.x = -Math.sin(stride) * 0.68;
        m.rig.armR.rotation.x = -1.55 + Math.sin(stride * 1.15) * 0.48;
      } else {
        m.rig.armL.rotation.x = -Math.sin(stride) * 0.55;
        m.rig.armR.rotation.x = Math.sin(stride * 1.2) * 0.55;
      }

      // Periodic angry shout bubbles while protesters chase
      if (m.isProtester && chaseBubbles.length > 0 && m.shoutTimer !== undefined) {
        m.shoutTimer -= dt;
        if (m.shoutTimer <= 0) {
          m.shoutTimer = 2.4 + Math.random() * 1.6;
          if (dist < 28) {
            this.spawnScoldBubble(
              m.rig.root,
              false,
              1.75,
              i,
              chaseBubbles[(i + Math.floor(elapsed)) % chaseBubbles.length]
            );
          }
        }
      }

      if (dist < 4.8 && this.phase === GamePhase.PLAYING) {
        soundEngine.playDangerDewVoice();
      }

      // Ramming threshold: protesters require real speed (>= 7.2 m/s) or turbo to knock down,
      // otherwise they surround & beat the rickshaw!
      const ramThreshold = m.isProtester ? 7.2 : 3.2;
      if (dist < 2.25 && (this.turboTimer > 0 || Math.abs(this.speed) > ramThreshold)) {
        const launchSpeed = Math.max(9.5, Math.abs(this.speed) * 0.8);
        m.knockVelX = -_v1.x * launchSpeed;
        m.knockVelZ = -_v1.z * launchSpeed;
        m.velY = 3.4;
        m.fallenTimer = 1.35;
        m.stunTimer = 0;
        m.injuredLeaving = true;
        m.leaveTimer = 5.2;

        const awayX = -_v1.x;
        const awayZ = -_v1.z;
        const sideSign = i % 2 === 0 ? 1 : -1;
        const fx = awayX - awayZ * 0.45 * sideSign;
        const fz = awayZ + awayX * 0.45 * sideSign;
        const fLen = Math.hypot(fx, fz) || 1;
        m.leaveDirX = fx / fLen;
        m.leaveDirZ = fz / fLen;

        this.spawnScoldBubble(m.rig.root, false, 1.55);
        this.emitPopup(
          m.isProtester ? '🤕 আন্দোলনকারী ছিটকে পড়েছে!' : '🤕 দোকানদার আহত!',
          m.isProtester
            ? 'রিকশার ধাক্কা খেয়ে হামলাকারী খুঁড়িয়ে সরে যাচ্ছে!'
            : 'রিকশার ধাক্কা খেয়ে দোকানদার খুঁড়িয়ে সরে যাচ্ছে!',
          'warning'
        );
        soundEngine.playHit();
        soundEngine.playDipjolVoice();
        this.cameraShake = Math.max(this.cameraShake, 0.18);
      } else if (m.isProtester && dist < 2.55 && this.turboTimer <= 0 && this.invincibleTimer <= 0) {
        // Protester catches up and beats the player's rickshaw with sticks & fists!
        m.attackCooldown = (m.attackCooldown ?? 0) - dt;
        if (m.attackCooldown <= 0) {
          m.attackCooldown = 0.55;
          soundEngine.playHit();
          this.spawnDebrisBurst(rx, 0.9, rz, 4);
          this.bounceVel += 0.85;
          this.lateralVel += (Math.random() - 0.5) * 1.4;
          this.cameraShake = Math.max(this.cameraShake, 0.16);
          this.lastDamageMeta = {
            causeBn: 'ক্ষিপ্ত আন্দোলনকারীদের লাঠি ও গণপিটুনিতে রিকশা চুরমার!',
            dirX: _v1.x,
            dirZ: _v1.z,
          };
          this.applyDamage(6.5);
        }
      } else if (!m.isProtester && dist < 1.85 && this.turboTimer <= 0 && this.invincibleTimer <= 0) {
        this.lastDamageMeta = {
          causeBn: 'ক্ষিপ্ত দোকানদারের লাঠির আঘাতে রিকশা ভেঙে চুরমার!',
          dirX: _v1.x,
          dirZ: _v1.z,
        };
        this.applyDamage(18 * dt);
        this.cameraShake = Math.max(this.cameraShake, 0.14);
      }
    }

    this.closestMobDist = nearestDist;
    const isClosePursuit = this.phase === GamePhase.PLAYING && activeChasers > 0 && nearestDist < 19.0;
    if (isClosePursuit && elapsed - this.lastChaseNewsAt > 11.0 && this.newsCooldown <= 0) {
      this.lastChaseNewsAt = elapsed;
      const driverName = DRIVER_PROFILES[this.selectedDriverId].nameBn;
      this.triggerBreakingNews(
        'MOB_CHASE',
        hasActiveProtesterChaser
          ? 'লাইভ ধাওয়া: ক্ষিপ্ত আন্দোলনকারীরা লাঠি হাতে পিছু নিয়েছে!'
          : 'লাইভ ধাওয়া: ক্ষিপ্ত দোকানদার পিছু নিয়েছেন!',
        hasActiveProtesterChaser
          ? `মিছিলে হামলার পর ${driverName}-কে ধরতে কর্মীদের ধাওয়া · দ্রুত গতিতে পালান!`
          : `দ্রুত গতিতে রিকশা টানছেন ${driverName} · ধাক্কা দিয়ে দোকানদারকে কাবু করুন!`,
        false
      );
    }
  }

  private removeChainSnatchFromScene(ev: ActiveChainSnatchEvent): void {
    this.scene.remove(ev.victimRig.root);
    this.scene.remove(ev.thiefRig.root);
    for (const c of ev.chasers) {
      this.scene.remove(c.rig.root);
    }
  }

  private clearActiveChainSnatch(): void {
    for (const ev of this.activeChainSnatches) {
      this.removeChainSnatchFromScene(ev);
    }
    this.activeChainSnatches.length = 0;
  }

  private tryTriggerChainSnatchEvent(): void {
    if (this.activeChainSnatches.length >= 2) return;
    const rx = this.rickshaw.root.position.x;
    const rz = this.rickshaw.root.position.z;
    const fwdX = -Math.sin(this.yaw);
    const fwdZ = -Math.cos(this.yaw);
    const axis: 'Z' | 'X' = Math.abs(fwdZ) >= Math.abs(fwdX) ? 'Z' : 'X';
    const aveBase =
      axis === 'Z' ? Math.round(rx / CELL_SIZE) * CELL_SIZE : Math.round(rz / CELL_SIZE) * CELL_SIZE;

    // Pick a sidewalk ahead of the player (32m–50m ahead), pushed away from intersections
    const playerAlong = axis === 'Z' ? rz : rx;
    const fwdSign: -1 | 1 = (axis === 'Z' ? fwdZ : fwdX) >= 0 ? 1 : -1;
    let spawnAlong = playerAlong + fwdSign * (32 + Math.random() * 18);
    const localAlong = wrapCellLocal(spawnAlong);
    if (Math.abs(localAlong) < 18.0) {
      const pushDir = localAlong >= 0 ? 1 : -1;
      spawnAlong += pushDir * (20.0 - Math.abs(localAlong));
    }

    const side: -1 | 1 = Math.random() < 0.5 ? -1 : 1;
    const dir: -1 | 1 = fwdSign;
    const footpathX = 9.45;
    const candX = axis === 'Z' ? aveBase + side * footpathX : spawnAlong;
    const candZ = axis === 'Z' ? spawnAlong : aveBase + side * footpathX;
    for (const existing of this.activeChainSnatches) {
      const exX = existing.victimRig.root.position.x;
      const exZ = existing.victimRig.root.position.z;
      if ((candX - exX) ** 2 + (candZ - exZ) ** 2 < 32 * 32) {
        return;
      }
    }

    const setEntityPos = (obj: THREE.Object3D, alongPos: number, latJitter = 0, yPos = 0.26) => {
      if (axis === 'Z') {
        obj.position.set(aveBase + side * (footpathX + latJitter), yPos, alongPos);
        obj.rotation.set(0, dir > 0 ? Math.PI : 0, 0);
      } else {
        obj.position.set(alongPos, yPos, aveBase + side * (footpathX + latJitter));
        obj.rotation.set(0, dir > 0 ? -Math.PI / 2 : Math.PI / 2, 0);
      }
    };

    const seedBase = Math.floor(Math.random() * 90000) + 1000;
    // 1. Screaming Victim Woman stationary on footpath waving arms
    const victimRig = createBorkaWomanModel(seedBase, this.textures);
    setEntityPos(victimRig.root, spawnAlong, 0.22, 0.26);
    this.scene.add(victimRig.root);

    // 2. Thief ("চোর") already 2.4m ahead clutching her gold chain
    const thiefRig = createChainThiefModel(seedBase + 7, this.textures);
    setEntityPos(thiefRig.root, spawnAlong + dir * 2.4, -0.35, 0.26);
    this.scene.add(thiefRig.root);

    // 3. 2 or 3 Citizen Chasers randomly sprinting behind the thief
    const chaserCount = Math.random() < 0.45 ? 3 : 2;
    const styles: Array<'city_style' | 'gramin' | 'smart' | 'feriwala'> = [
      'city_style',
      'gramin',
      'smart',
      'feriwala',
    ];
    const chasers: Array<{ rig: PedestrianRig; speed: number; trailGap: number }> = [];
    for (let i = 0; i < chaserCount; i++) {
      const style = styles[(seedBase + i) % styles.length];
      const rig = createDiverseDhakaNpcModel(seedBase + 19 + i * 11, this.textures, style);
      const trailGap = 1.85 + i * 1.45;
      setEntityPos(
        rig.root,
        spawnAlong + dir * (2.4 - trailGap),
        (i - 0.5) * 0.32,
        0.26
      );
      this.scene.add(rig.root);
      chasers.push({
        rig,
        speed: 4.55 + Math.random() * 0.45,
        trailGap,
      });
    }

    this.activeChainSnatches.push({
      axis,
      aveBase,
      side,
      dir,
      victimRig,
      victimStateTimer: 0,
      thiefRig,
      thiefSpeed: 5.55,
      thiefCaught: false,
      thiefKnockVelX: 0,
      thiefKnockVelZ: 0,
      thiefKnockVelY: 0,
      thiefPosY: 0.26,
      thiefTiltX: 0,
      thiefFallTimer: 0,
      chasers,
      lifeTimer: 22.0,
      chaserShoutTimer: 0.9,
    });

    soundEngine.playChainSnatchScream();
    if (this.textures.chainSnatchBubbles.length >= 5) {
      this.spawnScoldBubble(victimRig.root, false, 2.25, 0, this.textures.chainSnatchBubbles[0]);
      this.spawnScoldBubble(thiefRig.root, false, 2.2, 3, this.textures.chainSnatchBubbles[3]);
    }
    this.emitPopup(
      '😱 ছিনতাই! চোর মহিলার চেইন নিয়ে পালাচ্ছে!',
      `${chaserCount} জন ধাওয়া করছে — ধাক্কা বা [B] বেল দিয়ে চোর ধরলে +৳৮,০০০!`,
      'warning'
    );
    this.triggerBreakingNews(
      'MOB_CHASE',
      'রাস্তার পাশে মহিলার গলার চেইন ছিনতাই!',
      `"চোর চোর! ধর!" — ২-৩ জন পথচারী ধাওয়া করছে · চোরকে আটকালে +৳৮,০০০ বোনাস!`,
      true
    );
  }

  private updateChainSnatchEvent(dt: number, elapsed: number): void {
    if (
      this.distanceMeters > 25 &&
      Math.abs(this.speed) > 2.5 &&
      this.activeChainSnatches.length < 2
    ) {
      this.chainSnatchCooldown -= dt;
      if (this.chainSnatchCooldown <= 0) {
        if (Math.random() < 0.88) {
          this.tryTriggerChainSnatchEvent();
          this.chainSnatchCooldown = 11 + Math.random() * 9;
        } else {
          this.chainSnatchCooldown = 3.5 + Math.random() * 2;
        }
      }
    }

    if (this.activeChainSnatches.length === 0) return;

    const rx = this.rickshaw.root.position.x;
    const rz = this.rickshaw.root.position.z;

    for (let idx = this.activeChainSnatches.length - 1; idx >= 0; idx--) {
      const ev = this.activeChainSnatches[idx];
      ev.lifeTimer -= dt;
      const tx = ev.thiefRig.root.position.x;
      const tz = ev.thiefRig.root.position.z;
      const distToPlayerSq = (rx - tx) * (rx - tx) + (rz - tz) * (rz - tz);

      if (ev.lifeTimer <= 0 || distToPlayerSq > 165 * 165) {
        this.removeChainSnatchFromScene(ev);
        this.activeChainSnatches.splice(idx, 1);
        continue;
      }

      // 1. Animate Victim Woman (frantic arm waving + periodic scream bubble)
      ev.victimStateTimer += dt;
      const wave = elapsed * 14.0;
      ev.victimRig.armL.rotation.x = -2.2 + Math.sin(wave) * 0.72;
      ev.victimRig.armR.rotation.x = -2.2 + Math.cos(wave) * 0.72;
      if (ev.victimRig.head) {
        ev.victimRig.head.rotation.y = Math.sin(elapsed * 8.0) * 0.42;
      }
      if (
        !ev.thiefCaught &&
        Math.floor(ev.victimStateTimer / 4.2) !== Math.floor((ev.victimStateTimer - dt) / 4.2)
      ) {
        if (this.textures.chainSnatchBubbles.length > 0) {
          this.spawnScoldBubble(ev.victimRig.root, false, 2.25, 0, this.textures.chainSnatchBubbles[0]);
        }
      }

      // 2. Check direct Rickshaw Ram / Knockdown against Thief
      if (!ev.thiefCaught && distToPlayerSq < 2.35 && Math.abs(this.speed) > 2.5) {
        ev.thiefCaught = true;
        ev.thiefFallTimer = 2.8;
        const dist = Math.max(0.25, Math.sqrt(distToPlayerSq));
        ev.thiefKnockVelX = ((tx - rx) / dist) * Math.max(7.5, Math.abs(this.speed) * 0.65);
        ev.thiefKnockVelZ = ((tz - rz) / dist) * Math.max(7.5, Math.abs(this.speed) * 0.65);
        ev.thiefKnockVelY = 4.6;
        this.cameraShake = Math.max(this.cameraShake, 0.25);
        this.bounceVel += 1.6;
        this.addMoney(8000);
        soundEngine.playHit();
        soundEngine.playTrafficComplianceChime();
        this.spawnDebrisBurst(tx, 1.0, tz, 14);
        if (this.textures.chainSnatchBubbles.length > 4) {
          this.spawnScoldBubble(ev.victimRig.root, false, 2.25, 4, this.textures.chainSnatchBubbles[4]);
        }
        this.emitPopup(
          '🏆 চোর ধরে ফেলেছেন! চেইন উদ্ধার! +৳৮,০০০',
          'ছিনতাইকারীকে ধাক্কা দিয়ে কাবু করায় মহা পুরস্কার!',
          'cash'
        );
        this.triggerBreakingNews(
          'CHAOS',
          'ব্রেকিং: রিকশার ধাক্কায় ছিনতাইকারী আটক!',
          'ভদ্রমহিলার হারানো সোনার চেইন উদ্ধার · রিকশাচালকের +৳৮,০০০ বীরত্বের পুরস্কার!',
          true
        );
        this.emitHudSnapshot();
      }

      // 3. Animate Thief (Sprinting or Knocked Down)
      if (ev.thiefCaught) {
        ev.thiefFallTimer = Math.max(0, ev.thiefFallTimer - dt);
        ev.thiefKnockVelY -= 21 * dt;
        ev.thiefRig.root.position.x += ev.thiefKnockVelX * dt;
        ev.thiefRig.root.position.z += ev.thiefKnockVelZ * dt;
        ev.thiefPosY = Math.max(0.26, ev.thiefPosY + ev.thiefKnockVelY * dt);
        if (ev.thiefPosY <= 0.26) {
          ev.thiefKnockVelY = 0;
          ev.thiefKnockVelX *= Math.exp(-8.5 * dt);
          ev.thiefKnockVelZ *= Math.exp(-8.5 * dt);
        }
        ev.thiefTiltX = THREE.MathUtils.damp(ev.thiefTiltX, Math.PI / 2, 12, dt);
        ev.thiefRig.root.position.y = ev.thiefPosY;
        ev.thiefRig.root.rotation.x = ev.thiefTiltX;
      } else {
        const thiefStep = ev.dir * ev.thiefSpeed * dt;
        if (ev.axis === 'Z') {
          ev.thiefRig.root.position.z += thiefStep;
        } else {
          ev.thiefRig.root.position.x += thiefStep;
        }
        const stride = elapsed * 13.5;
        ev.thiefRig.legL.rotation.x = Math.sin(stride) * 0.92;
        ev.thiefRig.legR.rotation.x = -Math.sin(stride) * 0.92;
        ev.thiefRig.armL.rotation.x = -Math.sin(stride) * 0.85;
        // Right arm holds the stolen gold chain out forward while sprinting
        ev.thiefRig.armR.rotation.x = -0.85 + Math.sin(stride) * 0.28;
      }

      // 4. Animate 2–3 Citizen Chasers Sprinting After Thief
      ev.chaserShoutTimer -= dt;
      const shoutNow = !ev.thiefCaught && ev.chaserShoutTimer <= 0;
      if (shoutNow) {
        ev.chaserShoutTimer = 2.6 + Math.random() * 1.4;
      }

      const thiefAlong = ev.axis === 'Z' ? ev.thiefRig.root.position.z : ev.thiefRig.root.position.x;
      for (let i = 0; i < ev.chasers.length; i++) {
        const ch = ev.chasers[i];
        if (ev.thiefCaught) {
          ch.rig.legL.rotation.x = THREE.MathUtils.damp(ch.rig.legL.rotation.x, 0, 10, dt);
          ch.rig.legR.rotation.x = THREE.MathUtils.damp(ch.rig.legR.rotation.x, 0, 10, dt);
          ch.rig.armL.rotation.x = -1.6 + Math.sin(elapsed * 8 + i) * 0.35;
          ch.rig.armR.rotation.x = -1.6 + Math.cos(elapsed * 8 + i) * 0.35;
        } else {
          const chAlong = ev.axis === 'Z' ? ch.rig.root.position.z : ch.rig.root.position.x;
          const targetAlong = thiefAlong - ev.dir * ch.trailGap;
          const gap = (targetAlong - chAlong) * ev.dir;
          const moveStep = ev.dir * (ch.speed + THREE.MathUtils.clamp(gap * 0.65, -1.0, 2.2)) * dt;
          if (ev.axis === 'Z') {
            ch.rig.root.position.z += moveStep;
          } else {
            ch.rig.root.position.x += moveStep;
          }
          const cStride = elapsed * 12.2 + i * 1.3;
          ch.rig.legL.rotation.x = Math.sin(cStride) * 0.84;
          ch.rig.legR.rotation.x = -Math.sin(cStride) * 0.84;
          ch.rig.armL.rotation.x = -Math.sin(cStride) * 0.72;
          ch.rig.armR.rotation.x = -1.45 + Math.sin(cStride) * 0.42;

          if (
            shoutNow &&
            i === Math.floor(elapsed) % ev.chasers.length &&
            this.textures.chainSnatchBubbles.length >= 3
          ) {
            const bIdx = i % 2 === 0 ? 1 : 2;
            this.spawnScoldBubble(
              ch.rig.root,
              false,
              2.15,
              bIdx,
              this.textures.chainSnatchBubbles[bIdx]
            );
          }
        }
      }
    }
  }

  private clearActiveProtest(): void {
    this.activeProtest = null;
    if (this.protestRig) {
      this.protestRig.root.visible = false;
    }
  }

  private tryTriggerProtestRallyEvent(): void {
    if (this.activeProtest || !this.protestRig) return;
    const rx = this.rickshaw.root.position.x;
    const rz = this.rickshaw.root.position.z;
    const fwdX = -Math.sin(this.yaw);
    const fwdZ = -Math.cos(this.yaw);
    const axis: 'Z' | 'X' = Math.abs(fwdZ) >= Math.abs(fwdX) ? 'Z' : 'X';
    const aveBase =
      axis === 'Z' ? Math.round(rx / CELL_SIZE) * CELL_SIZE : Math.round(rz / CELL_SIZE) * CELL_SIZE;

    const playerAlong = axis === 'Z' ? rz : rx;
    const fwdSign: -1 | 1 = (axis === 'Z' ? fwdZ : fwdX) >= 0 ? 1 : -1;
    let spawnAlong = playerAlong + fwdSign * (54 + Math.random() * 18);

    // Keep rally safely inside mid-block clear of intersections & zebra crossings
    const localAlong = wrapCellLocal(spawnAlong);
    if (Math.abs(localAlong) < 22.0) {
      const pushDir = localAlong >= 0 ? 1 : -1;
      spawnAlong += pushDir * (24.0 - Math.abs(localAlong));
    }

    const side: -1 | 1 = Math.random() < 0.5 ? -1 : 1;
    const marchDir: -1 | 1 = fwdSign > 0 ? -1 : 1;
    const latOffset = side * 4.85;
    const centerX = axis === 'Z' ? aveBase + latOffset : spawnAlong;
    const centerZ = axis === 'Z' ? spawnAlong : aveBase + latOffset;

    this.protestRig.root.position.set(centerX, 0.02, centerZ);
    // Orient front megaphone leaders & banner facing toward oncoming player (-marchDir)
    if (axis === 'Z') {
      this.protestRig.root.rotation.set(0, fwdSign > 0 ? 0 : Math.PI, 0);
    } else {
      this.protestRig.root.rotation.set(0, fwdSign > 0 ? Math.PI / 2 : -Math.PI / 2, 0);
    }
    this.protestRig.root.visible = true;

    this.activeProtest = {
      axis,
      aveBase,
      side,
      marchDir,
      centerX,
      centerZ,
      stage: 'standoff',
      stageTimer: 8.5, // Opposing slogans standoff (~8.5s) before breaking into full street clash!
      clashBlend: 0,
      clashFxTimer: 0.4,
      lifeTimer: 40.0,
      bubbleTimer: 0.25,
      bubbleStep: 0,
      chantTimer: 2.8,
      exciteTimer: 3.0,
      hitCooldown: 0,
      chaseSpawnCooldown: 0,
      wantedEscalated: false,
    };

    const initDist = Math.hypot(centerX - rx, centerZ - rz);
    const initVol = Math.max(0.32, Math.min(1.0, 1.0 - (initDist - 14) / 72));
    soundEngine.playProtestChant(0, initVol, 'standoff');

    const pBubA = this.textures.protestBubbles;
    const pBubB = this.textures.protestBubblesB;
    if (pBubA.length > 0 && pBubB.length > 0 && this.protestRig.bubbleAnchors.length >= 4) {
      this.spawnScoldBubble(this.protestRig.bubbleAnchors[0], false, 2.25, 0, pBubA[0]);
      this.spawnScoldBubble(this.protestRig.bubbleAnchors[2], false, 2.25, 1, pBubB[0]);
    }

    this.emitPopup(
      '✊ সামনে দুই দলের মুখোমুখি অবস্থান!',
      'একদল: "শেখ হাসিনা আসবে!" — অন্যদল: "শেখ হাসিনা আসবে না!" · উত্তেজনা বাড়ছে!',
      'warning'
    );
    this.triggerBreakingNews(
      'CHAOS',
      'ব্রেকিং: ঢাকার রাজপথে দুই পক্ষের মুখোমুখি মিছিল ও পাল্টাপাল্টি স্লোগান!',
      'একদল বলছে "শেখ হাসিনা আসবে" আর বিপক্ষ বলছে "আসবে না!" — যেকোনো মুহূর্তে সংঘর্ষ বাধতে পারে!',
      true
    );
  }

  private updateProtestRallyEvent(dt: number, elapsed: number): void {
    if (!this.activeProtest) {
      if (this.distanceMeters > 16 && Math.abs(this.speed) > 2.2) {
        this.protestCooldown -= dt;
        if (this.protestCooldown <= 0) {
          this.tryTriggerProtestRallyEvent();
          this.protestCooldown = 22 + Math.random() * 12;
        }
      }
      return;
    }

    if (!this.protestRig) return;
    const ev = this.activeProtest;
    ev.lifeTimer -= dt;
    if (ev.exciteTimer > 0) ev.exciteTimer = Math.max(0, ev.exciteTimer - dt);
    if (ev.hitCooldown > 0) ev.hitCooldown = Math.max(0, ev.hitCooldown - dt);
    if (ev.chaseSpawnCooldown > 0) ev.chaseSpawnCooldown = Math.max(0, ev.chaseSpawnCooldown - dt);

    const rx = this.rickshaw.root.position.x;
    const rz = this.rickshaw.root.position.z;
    const dx = rx - ev.centerX;
    const dz = rz - ev.centerZ;
    const distSq = dx * dx + dz * dz;

    if (ev.lifeTimer <= 0 || distSq > 165 * 165) {
      this.clearActiveProtest();
      return;
    }

    // Transition from tense opposing slogan standoff -> chaotic street clash ("মারামারি")!
    if (ev.stage === 'standoff') {
      ev.stageTimer -= dt;
      if (ev.stageTimer <= 0) {
        ev.stage = 'clash';
        ev.exciteTimer = 5.0;
        ev.bubbleTimer = 0.05;
        ev.chantTimer = 1.6;
        const dist = Math.sqrt(distSq);
        const vol = Math.max(0.3, Math.min(1.0, 1.0 - (dist - 12) / 68));
        soundEngine.playProtestClashSound(vol);
        soundEngine.playProtestChant(ev.bubbleStep++, vol, 'clash');
        this.spawnDebrisBurst(ev.centerX, 0.85, ev.centerZ, 6);
        if (distSq < 48 * 48) {
          this.cameraShake = Math.max(this.cameraShake, 0.16);
        }
        this.emitPopup(
          '⚔️ দুই দলের মধ্যে মারামারি শুরু হয়েছে!',
          'ধর ধর! মার শালাদের! — পাশ দিয়ে সাবধানে রিকশা বের করে নিন!',
          'warning'
        );
        this.triggerBreakingNews(
          'CHAOS',
          'ব্রেকিং: রাজপথে দুই পক্ষের মধ্যে তুমুল সংঘর্ষ ও ধাওয়া-পাল্টা ধাওয়া শুরু!',
          'শুরুতে "আসবে" বনাম "আসবে না" স্লোগান থেকে এবার হাতাহাতি ও মারামারি — দ্রুত নিরাপদ লেন ধরুন!',
          true
        );
      }
    } else {
      ev.clashBlend = Math.min(1, ev.clashBlend + dt * 1.1);
      ev.clashFxTimer -= dt;
      if (ev.clashFxTimer <= 0 && distSq < 84 * 84) {
        ev.clashFxTimer = 0.95 + Math.random() * 0.45;
        const dist = Math.sqrt(distSq);
        const vol = Math.max(0.32, Math.min(1.0, 1.0 - (dist - 10) / 68));
        soundEngine.playProtestClashSound(vol);
        this.spawnDebrisBurst(
          ev.centerX + (Math.random() - 0.5) * 3.8,
          0.9,
          ev.centerZ + (Math.random() - 0.5) * 3.8,
          5
        );
        if (distSq < 34 * 34) {
          this.cameraShake = Math.max(this.cameraShake, 0.11);
        }
      }
    }

    this.protestRig.root.visible = distSq <= 150 * 150;
    if (!this.protestRig.root.visible) return;

    this.protestRig.update(elapsed, ev.exciteTimer > 0 ? 1 : 0, ev.stage, ev.clashBlend);

    // Alternating faction slogan bubbles ("আসবে!" vs "আসবে না!") -> Clash battle cries
    if (distSq < 92 * 92) {
      ev.bubbleTimer -= dt;
      if (ev.bubbleTimer <= 0) {
        ev.bubbleTimer = ev.stage === 'clash' ? 0.78 : 0.95;
        const anchors = this.protestRig.bubbleAnchors;
        const pBubA = this.textures.protestBubbles;
        const pBubB = this.textures.protestBubblesB;
        const pClash = this.textures.protestClashBubbles;
        if (anchors.length >= 6 && pBubA.length > 0 && pBubB.length > 0) {
          if (ev.stage === 'clash' && pClash.length > 0) {
            const pick = ev.bubbleStep % 4;
            if (pick === 0 || pick === 2) {
              const anc = anchors[pick === 0 ? 4 : 5];
              this.spawnScoldBubble(
                anc,
                true,
                2.32,
                ev.bubbleStep,
                pClash[ev.bubbleStep % pClash.length]
              );
            } else if (pick === 1) {
              this.spawnScoldBubble(
                anchors[0],
                false,
                2.25,
                ev.bubbleStep,
                pBubA[ev.bubbleStep % pBubA.length]
              );
            } else {
              this.spawnScoldBubble(
                anchors[2],
                false,
                2.25,
                ev.bubbleStep,
                pBubB[ev.bubbleStep % pBubB.length]
              );
            }
          } else {
            // Standoff duel: alternate Faction A ("শেখ হাসিনা আসবে!") and Faction B ("শেখ হাসিনা আসবে না!")
            const isB = ev.bubbleStep % 2 === 1;
            const anchor = anchors[isB ? (ev.bubbleStep % 4 === 1 ? 2 : 3) : (ev.bubbleStep % 4 === 0 ? 0 : 1)];
            const texList = isB ? pBubB : pBubA;
            this.spawnScoldBubble(
              anchor,
              false,
              2.26,
              ev.bubbleStep,
              texList[Math.floor(ev.bubbleStep / 2) % texList.length]
            );
          }
          ev.bubbleStep++;
        }
      }

      if (distSq < 72 * 72) {
        ev.chantTimer -= dt;
        if (ev.chantTimer <= 0) {
          ev.chantTimer = ev.stage === 'clash' ? 2.8 : 3.2;
          const dist = Math.sqrt(distSq);
          const vol = Math.max(0.26, Math.min(1.0, 1.0 - (dist - 12) / 65));
          soundEngine.playProtestChant(ev.bubbleStep, vol, ev.stage);
        }
      }
    }

    // Crowd attack / perimeter deflection: attacking protesters makes furious stick-wielding protesters chase you for up to 10s!
    const alongOffset = ev.axis === 'Z' ? dz : dx;
    const latOffset = ev.axis === 'Z' ? dx : dz;
    const clashLatLimit = ev.stage === 'clash' ? 3.85 : 3.4;
    if (Math.abs(alongOffset) < 9.5 && Math.abs(latOffset) < clashLatLimit) {
      const impactSpeed = Math.abs(this.speed);
      const pushDir = latOffset >= 0 ? 1 : -1;
      const pushOut = clashLatLimit + 0.28;
      if (ev.axis === 'Z') {
        this.rickshaw.root.position.x = ev.centerX + pushDir * pushOut;
      } else {
        this.rickshaw.root.position.z = ev.centerZ + pushDir * pushOut;
      }
      this.lateralVel *= -0.45;
      this.speed *= 0.62;

      if (ev.hitCooldown <= 0) {
        ev.hitCooldown = 1.05;
        ev.stage = 'clash';
        ev.exciteTimer = 4.5;
        ev.clashBlend = Math.max(ev.clashBlend, 0.55);
        this.bounceVel += 1.65;
        this.cameraShake = Math.max(this.cameraShake, 0.28);
        this.spawnDebrisBurst(rx, 0.9, rz, 12);
        soundEngine.playHit();
        soundEngine.playProtestClashSound(1.0);
        soundEngine.playProtestChant(ev.bubbleStep + 1, 1.0, 'clash');

        if (ev.chaseSpawnCooldown <= 0) {
          ev.chaseSpawnCooldown = 3.5;
          this.spawnProtestChasers(ev, impactSpeed);
          if (!ev.wantedEscalated && this.wantedLevel < 5) {
            ev.wantedEscalated = true;
            this.escalateWantedLevel(this.wantedLevel + 1, true);
          }
        } else {
          this.emitPopup(
            '⚔️ মিছিলের ভিড়ে ধাক্কা!',
            'ক্ষিপ্ত কর্মীরা পিছু ছুটেছে — দ্রুত সরে যান!',
            'warning'
          );
        }

        if (impactSpeed > 6.5 && this.invincibleTimer <= 0) {
          this.lastDamageMeta = {
            causeBn: 'মিছিলের ওপর রিকশা তুলে দেওয়ায় সংঘর্ষে রিকশা ভেঙে গেছে!',
            dirX: ev.axis === 'Z' ? -pushDir : 0,
            dirZ: ev.axis === 'Z' ? 0 : -pushDir,
          };
          this.applyDamage(5);
        }
      }
    }
  }

  private breakRickshaw(dirX: number, dirZ: number, yawAngle = this.yaw): void {
    if (this.rickshawBroken) return;
    this.rickshawBroken = true;
    soundEngine.playRickshawShatter();

    const rx = this.rickshaw.root.position.x;
    const rz = this.rickshaw.root.position.z;
    this.spawnDebrisBurst(rx, 0.9, rz, 30);

    const sinY = Math.sin(yawAngle);
    const cosY = Math.cos(yawAngle);
    const localRight = dirX * cosY - dirZ * sinY;
    const localFwd = -dirX * sinY - dirZ * cosY;

    this.rickshaw.chassisTilt.rotation.set(0.22, 0, localRight >= 0 ? -0.24 : 0.24);
    this.rickshaw.chassisTilt.position.y = -0.06;

    for (let i = 0; i < this.brokenParts.length; i++) {
      const bp = this.brokenParts[i];
      if (bp.mesh === this.rickshaw.hoodGroup) {
        bp.vx = localRight * 4.4 - 1.2;
        bp.vy = 8.4;
        bp.vz = localFwd * 3.6 + 1.8;
        bp.rvx = -2.6;
        bp.rvy = 2.4;
        bp.rvz = 3.5;
      } else if (bp.mesh === this.rickshaw.steeringColumn) {
        bp.vx = -localRight * 3.2 + 1.4;
        bp.vy = 6.2;
        bp.vz = -4.2 + localFwd * 2.2;
        bp.rvx = 1.4;
        bp.rvy = -2.1;
        bp.rvz = 2.6;
      } else if (bp.mesh === this.rickshaw.frontWheel) {
        bp.vx = localRight * 2.8 - 1.5;
        bp.vy = 4.5;
        bp.vz = -4.8;
        bp.rvx = -11.5;
        bp.rvy = 1.2;
        bp.rvz = 2.2;
      } else if (bp.mesh === this.rickshaw.rearWheelL) {
        bp.vx = -5.6 + localRight * 1.8;
        bp.vy = 5.4;
        bp.vz = 1.6 + localFwd * 2.4;
        bp.rvx = -8.0;
        bp.rvy = -2.8;
        bp.rvz = -4.4;
      } else {
        bp.vx = 5.6 + localRight * 1.8;
        bp.vy = 5.6;
        bp.vz = -1.2 + localFwd * 2.4;
        bp.rvx = -8.0;
        bp.rvy = 2.8;
        bp.rvz = 4.4;
      }
    }
  }

  private reassembleRickshaw(): void {
    this.rickshawBroken = false;
    for (const bp of this.brokenParts) {
      bp.mesh.position.copy(bp.restPos);
      bp.mesh.rotation.copy(bp.restRot);
      bp.vx = 0;
      bp.vy = 0;
      bp.vz = 0;
      bp.rvx = 0;
      bp.rvy = 0;
      bp.rvz = 0;
    }
    this.rickshaw.chassisTilt.rotation.set(0, 0, 0);
    this.rickshaw.chassisTilt.position.y = 0;
  }

  private updateBrokenRickshawParts(dt: number): void {
    if (!this.rickshawBroken) return;
    for (const bp of this.brokenParts) {
      bp.vy -= 21 * dt;
      bp.mesh.position.x += bp.vx * dt;
      bp.mesh.position.y += bp.vy * dt;
      bp.mesh.position.z += bp.vz * dt;

      bp.mesh.rotation.x += bp.rvx * dt;
      bp.mesh.rotation.y += bp.rvy * dt;
      bp.mesh.rotation.z += bp.rvz * dt;

      const localFloorY =
        bp.mesh === this.rickshaw.hoodGroup
          ? -0.32
          : bp.mesh === this.rickshaw.steeringColumn
            ? 0.12
            : 0.44;
      if (bp.mesh.position.y <= localFloorY) {
        bp.mesh.position.y = localFloorY;
        bp.vy = bp.vy < -1.8 ? -bp.vy * 0.34 : 0;
        bp.vx *= 0.84;
        bp.vz *= 0.84;
        bp.rvx *= 0.8;
        bp.rvy *= 0.8;
        bp.rvz *= 0.8;
      }
    }
  }

  private applyDamage(amount: number): void {
    if (this.phase !== GamePhase.PLAYING || this.invincibleTimer > 0) return;
    this.health = Math.max(0, this.health - amount);
    if (this.health <= 0) {
      this.health = 0;
      this.phase = GamePhase.GAME_OVER;
      soundEngine.stopRainSound();
      soundEngine.playGameOver();
      soundEngine.playCaughtVoice();

      const rx = this.rickshaw.root.position.x;
      const rz = this.rickshaw.root.position.z;
      this.breakRickshaw(this.lastDamageMeta.dirX, this.lastDamageMeta.dirZ);

      const gx = Math.round(rx / CELL_SIZE);
      const gz = Math.round(rz / CELL_SIZE);
      this.stallHighlights.push({
        stallX: rx,
        stallZ: rz,
        impactX: rx,
        impactZ: rz,
        yaw: this.yaw,
        speed: Math.max(12, Math.abs(this.speed)),
        steerAngle: this.steerAngle,
        category: 'chai',
        isVeggie: false,
        combo: Math.max(1, this.combo),
        earned: 0,
        districtNameBn: this.getDistrictName(gx, gz),
        cellRef: this.cells[0],
        isFatalCrash: true,
        crashCauseBn: this.lastDamageMeta.causeBn,
        hitDirX: this.lastDamageMeta.dirX,
        hitDirZ: this.lastDamageMeta.dirZ,
        scoreRank: 99999999,
      });

      this.startCinematicReplay();
      this.emitHudSnapshot();
      this.callbacks.onPhaseChange(GamePhase.GAME_OVER);
    }
  }

  private recenterGridAround(targetX: number, targetZ: number): void {
    const stepSpan = GRID_SIZE * CELL_SIZE;
    for (const cell of this.cells) {
      const dxSteps = Math.round((targetX - cell.xCenter) / stepSpan);
      const dzSteps = Math.round((targetZ - cell.zCenter) / stepSpan);
      if (dxSteps !== 0 || dzSteps !== 0) {
        cell.gridX += dxSteps * GRID_SIZE;
        cell.xCenter += dxSteps * stepSpan;
        cell.gridZ += dzSteps * GRID_SIZE;
        cell.zCenter += dzSteps * stepSpan;
        cell.group.position.set(cell.xCenter, 0, cell.zCenter);
        this.syncCellLayout(cell);
        cell.crossingNameBn = this.getCrossingName(cell.gridX, cell.gridZ);
      }
      for (const st of cell.stalls) {
        st.mesh.visible = st.active;
      }
    }
    if (this.cityGround) {
      this.cityGround.position.set(targetX, -0.02, targetZ);
    }
  }

  public startCinematicReplay(): boolean {
    if (this.phase !== GamePhase.GAME_OVER || this.stallHighlights.length === 0) {
      return false;
    }

    // Select top up to 4 best highlights (Fatal Rickshaw Breakup always #1), avoiding duplicate identical stalls
    const sorted = [...this.stallHighlights].sort((a, b) => b.scoreRank - a.scoreRank);
    const chosen: StallHighlightClip[] = [];
    for (const clip of sorted) {
      const duplicate =
        !clip.isFatalCrash &&
        chosen.some(
          (c) =>
            !c.isFatalCrash &&
            Math.abs(c.stallX - clip.stallX) < 4 &&
            Math.abs(c.stallZ - clip.stallZ) < 4
        );
      if (!duplicate) {
        chosen.push(clip);
        if (chosen.length >= 4) break;
      }
    }
    this.topReplayClips = chosen.length > 0 ? chosen : sorted.slice(0, 4);
    if (this.topReplayClips.length === 0) return false;

    if (!this.replaySavedState) {
      this.replaySavedState = {
        rx: this.rickshaw.root.position.x,
        rz: this.rickshaw.root.position.z,
        yaw: this.yaw,
        fov: this.camera.fov,
        wheelSpin: this.wheelSpin,
      };
    }

    this.replayActive = true;
    for (const m of this.mobs) m.rig.root.visible = false;
    for (const tr of this.traffic) tr.mesh.visible = false;
    for (const p of this.pedestrians) p.rig.root.visible = false;
    for (const ev of this.activeChainSnatches) {
      ev.victimRig.root.visible = false;
      ev.thiefRig.root.visible = false;
      for (const ch of ev.chasers) ch.rig.root.visible = false;
    }
    if (this.protestRig) {
      this.protestRig.root.visible = false;
    }
    for (const slot of this.speechPool) {
      slot.active = false;
      slot.sprite.visible = false;
    }
    this.shockwaveRing.visible = false;

    this.prepareReplayClip(0);
    return true;
  }

  public skipCinematicReplay(): void {
    if (!this.replayActive) return;
    this.replayActive = false;

    for (let i = 0; i < this.debrisPool.length; i++) {
      this.debrisPool[i].active = false;
      _dummyObj.position.set(0, -50, 0);
      _dummyObj.scale.setScalar(0);
      _dummyObj.updateMatrix();
      this.debrisInstanced.setMatrixAt(i, _dummyObj.matrix);
    }
    this.debrisInstanced.instanceMatrix.needsUpdate = true;

    this.reassembleRickshaw();
    if (this.replaySavedState) {
      const s = this.replaySavedState;
      this.recenterGridAround(s.rx, s.rz);
      this.rickshaw.root.position.set(s.rx, 0, s.rz);
      this.rickshaw.root.rotation.set(0, s.yaw, 0);
      this.rickshaw.steeringColumn.rotation.y = 0;
      this.rickshaw.turboFlameL.visible = false;
      this.rickshaw.turboFlameR.visible = false;
      this.yaw = s.yaw;
      this.wheelSpin = s.wheelSpin;
      this.camera.fov = s.fov || 60;
      this.camera.updateProjectionMatrix();
      this.replaySavedState = null;
    }
    const fatalClip = this.topReplayClips.find((c) => c.isFatalCrash);
    if (fatalClip) {
      this.breakRickshaw(
        fatalClip.hitDirX ?? this.lastDamageMeta.dirX,
        fatalClip.hitDirZ ?? this.lastDamageMeta.dirZ
      );
    }

    for (const m of this.mobs) m.rig.root.visible = true;
    for (const tr of this.traffic) tr.mesh.visible = true;
    for (const p of this.pedestrians) p.rig.root.visible = true;
    for (const ev of this.activeChainSnatches) {
      ev.victimRig.root.visible = true;
      ev.thiefRig.root.visible = true;
      for (const ch of ev.chasers) ch.rig.root.visible = true;
    }
    if (this.protestRig) {
      this.protestRig.root.visible = this.activeProtest !== null;
    }

    this.emitHudSnapshot();
  }

  public nextReplayClip(): void {
    if (!this.replayActive) return;
    if (this.replayClipIdx + 1 < this.topReplayClips.length) {
      this.prepareReplayClip(this.replayClipIdx + 1);
    } else {
      this.skipCinematicReplay();
    }
  }

  public prevReplayClip(): void {
    if (!this.replayActive) return;
    if (this.replayClipIdx > 0) {
      this.prepareReplayClip(this.replayClipIdx - 1);
    }
  }

  private prepareReplayClip(index: number): void {
    this.replayClipIdx = THREE.MathUtils.clamp(index, 0, this.topReplayClips.length - 1);
    this.replayClipTime = 0;
    this.replayImpactTriggered = false;
    this.replayHudEmitAcc = 0;
    this.bounceHeight = 0;
    this.bounceVel = 0;
    this.cameraShake = 0;
    this.reassembleRickshaw();

    for (let i = 0; i < this.debrisPool.length; i++) {
      this.debrisPool[i].active = false;
      _dummyObj.position.set(0, -50, 0);
      _dummyObj.scale.setScalar(0);
      _dummyObj.updateMatrix();
      this.debrisInstanced.setMatrixAt(i, _dummyObj.matrix);
    }
    this.debrisInstanced.instanceMatrix.needsUpdate = true;

    const clip = this.topReplayClips[this.replayClipIdx];
    this.recenterGridAround(clip.stallX, clip.stallZ);
    if (clip.stallRef) {
      clip.stallRef.mesh.visible = true;
      clip.stallRef.mesh.scale.setScalar(1);
    }

    this.rickshaw.invincibleAura.visible = false;
    const showFlames = clip.speed > 23;
    this.rickshaw.turboFlameL.visible = showFlames;
    this.rickshaw.turboFlameR.visible = showFlames;

    this.applyReplayPoseAndCamera(clip, 0, 0.016, true);
    this.emitHudSnapshot();
  }

  private applyReplayPoseAndCamera(
    clip: StallHighlightClip,
    t: number,
    dt: number,
    snapCamera: boolean
  ): void {
    const fwdX = -Math.sin(clip.yaw);
    const fwdZ = -Math.cos(clip.yaw);
    const approachDist = clip.speed * 1.18;

    let rx: number;
    let rz: number;
    if (t <= this.replayImpactTime) {
      const u = t / this.replayImpactTime;
      const distBack = (1 - u) * approachDist;
      rx = clip.impactX - fwdX * distBack;
      rz = clip.impactZ - fwdZ * distBack;
      this.wheelSpin -= (clip.speed * dt) / 0.334;
    } else {
      const postT = (t - this.replayImpactTime) / (this.replayClipDuration - this.replayImpactTime);
      const easedSlide = postT - 0.38 * postT * postT;
      const postDist = easedSlide * clip.speed * (clip.isFatalCrash ? 0.38 : 0.92);
      rx = clip.impactX + fwdX * postDist;
      rz = clip.impactZ + fwdZ * postDist;
      if (!this.rickshawBroken) {
        this.wheelSpin -= (clip.speed * 0.42 * dt) / 0.334;
      }
    }

    // Suspension bounce spring-damper during impact highlight
    const springAccel = -140 * this.bounceHeight - 15 * this.bounceVel;
    this.bounceVel += springAccel * dt;
    this.bounceHeight = THREE.MathUtils.clamp(this.bounceHeight + this.bounceVel * dt, -0.06, 0.28);

    this.rickshaw.root.position.set(rx, 0, rz);
    this.rickshaw.root.rotation.set(0, clip.yaw, 0);
    if (!this.rickshawBroken) {
      this.rickshaw.steeringColumn.rotation.y = clip.steerAngle * 0.9;
      this.rickshaw.chassisTilt.rotation.z = THREE.MathUtils.clamp(-clip.steerAngle * 0.14, -0.2, 0.2);
      this.rickshaw.chassisTilt.rotation.x = t <= this.replayImpactTime ? 0.035 : -0.025;
      this.rickshaw.chassisTilt.position.y = Math.max(0, this.bounceHeight);
      this.rickshaw.frontWheel.rotation.x = this.wheelSpin;
      this.rickshaw.rearWheelL.rotation.x = this.wheelSpin;
      this.rickshaw.rearWheelR.rotation.x = this.wheelSpin;
    }
    this.rickshaw.pedalCrank.rotation.x = this.wheelSpin * 0.65;
    if (this.driver) {
      const pedalPhase = -this.wheelSpin * 0.65;
      this.driver.legL.rotation.x = Math.sin(pedalPhase) * 0.42;
      this.driver.legR.rotation.x = Math.sin(pedalPhase + Math.PI) * 0.42;
    }

    // Sweeping Cinematic Camera Panning across a 135-degree crane arc
    const progress = THREE.MathUtils.clamp(t / this.replayClipDuration, 0, 1);
    const panDir = this.replayClipIdx % 2 === 0 ? 1 : -1;
    const azimuthStart = clip.yaw + panDir * 0.62;
    const azimuthEnd = clip.yaw + panDir * (0.62 + 2.25);
    const azimuth = THREE.MathUtils.lerp(azimuthStart, azimuthEnd, progress);

    // Distance tightens subtly toward the smash impact, then widens for flying debris vista
    const impactProximity = Math.exp(-Math.pow((t - this.replayImpactTime) / 1.15, 2));
    const camRadius = 6.2 - impactProximity * 1.45 + progress * 1.35;
    const camHeight = 1.55 + Math.pow(progress, 1.35) * 2.15;

    // Focal point smoothly pans from approaching rickshaw onto the crash/stall focal center
    const focusBlend = THREE.MathUtils.smoothstep(t, 0.55, 2.05);
    const focusX = THREE.MathUtils.lerp(rx, clip.stallX, focusBlend * 0.72);
    const focusZ = THREE.MathUtils.lerp(rz, clip.stallZ, focusBlend * 0.72);
    const focusY = THREE.MathUtils.lerp(1.05, 1.18, focusBlend);

    _camDesired.set(
      focusX - Math.sin(azimuth) * camRadius,
      camHeight,
      focusZ - Math.cos(azimuth) * camRadius
    );
    _camLookTarget.set(focusX, focusY, focusZ);

    if (snapCamera) {
      this.camera.position.copy(_camDesired);
      this.currentLookAt.copy(_camLookTarget);
    } else {
      const panSmooth = 1 - Math.exp(-10 * dt);
      this.camera.position.lerp(_camDesired, panSmooth);
      this.currentLookAt.lerp(_camLookTarget, panSmooth);
    }

    if (this.cameraShake > 0.005) {
      this.camera.position.x += (Math.random() - 0.5) * this.cameraShake;
      this.camera.position.y += (Math.random() - 0.5) * this.cameraShake * 0.7;
      this.cameraShake = THREE.MathUtils.damp(this.cameraShake, 0, 8.5, dt);
    }

    const desiredFov = 58 - impactProximity * 8.5 + (progress > 0.45 ? (progress - 0.45) * 9 : 0);
    if (Math.abs(this.camera.fov - desiredFov) > 0.08) {
      this.camera.fov = snapCamera ? desiredFov : THREE.MathUtils.damp(this.camera.fov, desiredFov, 7, dt);
      this.camera.updateProjectionMatrix();
    }

    this.camera.lookAt(this.currentLookAt);
    this.camera.rotateZ(panDir * 0.042 * impactProximity);
  }

  private updateCinematicReplay(dt: number, elapsed: number): void {
    const clip = this.topReplayClips[this.replayClipIdx];
    if (!clip) {
      this.skipCinematicReplay();
      return;
    }

    this.replayClipTime += dt;
    if (this.replayClipTime >= this.replayClipDuration) {
      this.nextReplayClip();
      return;
    }

    if (!this.replayImpactTriggered && this.replayClipTime >= this.replayImpactTime) {
      this.replayImpactTriggered = true;
      if (clip.isFatalCrash) {
        this.breakRickshaw(
          clip.hitDirX ?? this.lastDamageMeta.dirX,
          clip.hitDirZ ?? this.lastDamageMeta.dirZ,
          clip.yaw
        );
        this.cameraShake = 0.45;
        this.bounceVel = 3.6;
      } else {
        if (clip.stallRef) {
          clip.stallRef.mesh.visible = false;
        }
        this.spawnDebrisBurst(clip.stallX, 0.95, clip.stallZ, clip.isVeggie ? 28 : 20);
        this.cameraShake = 0.28;
        this.bounceVel = 3.2;
        if (clip.isVeggie) {
          soundEngine.playVeggieSmash();
        } else {
          soundEngine.playSmash(clip.combo);
        }
      }
      this.emitHudSnapshot();
    }

    const debrisTimeScale = this.replayClipTime >= this.replayImpactTime ? 0.65 : 1.0;
    this.updateBrokenRickshawParts(dt * debrisTimeScale);
    this.updateDebris(dt * debrisTimeScale);
    this.updateCrows(elapsed);
    this.updatePigeons(dt, elapsed, false);
    this.applyReplayPoseAndCamera(clip, this.replayClipTime, dt, false);

    this.replayHudEmitAcc += dt;
    if (this.replayHudEmitAcc >= 0.06) {
      this.replayHudEmitAcc = 0;
      this.emitHudSnapshot();
    }
  }

  private updateShockwave(dt: number): void {
    if (this.shockwaveTimer <= 0) {
      this.shockwaveRing.visible = false;
      return;
    }
    this.shockwaveTimer -= dt;
    const progress = 1 - Math.max(0, this.shockwaveTimer) / 0.5;
    const radius = THREE.MathUtils.lerp(0.8, this.shockwaveMaxRadius, progress);
    this.shockwaveRing.scale.setScalar(radius);
    const mat = this.shockwaveRing.material as THREE.MeshBasicMaterial;
    mat.opacity = (1 - progress) * 0.85;
  }

  private updateDebris(dt: number): void {
    let anyUpdated = false;
    for (let i = 0; i < this.maxDebris; i++) {
      const p = this.debrisPool[i];
      if (!p.active) continue;
      anyUpdated = true;

      p.life += dt;
      if (p.life >= p.maxLife) {
        p.active = false;
        _dummyObj.position.set(0, -50, 0);
        _dummyObj.scale.setScalar(0);
        _dummyObj.updateMatrix();
        this.debrisInstanced.setMatrixAt(i, _dummyObj.matrix);
        continue;
      }

      p.vel.y -= 22 * dt;
      p.pos.addScaledVector(p.vel, dt);
      if (p.pos.y < 0.08) {
        p.pos.y = 0.08;
        p.vel.y *= -0.45;
        p.vel.x *= 0.78;
        p.vel.z *= 0.78;
      }
      p.rot.x += p.rotVel.x * dt;
      p.rot.y += p.rotVel.y * dt;
      p.rot.z += p.rotVel.z * dt;

      const fadeScale = p.scale * (1 - (p.life / p.maxLife) * 0.45);
      _dummyObj.position.copy(p.pos);
      _dummyObj.rotation.copy(p.rot);
      _dummyObj.scale.setScalar(fadeScale);
      _dummyObj.updateMatrix();
      this.debrisInstanced.setMatrixAt(i, _dummyObj.matrix);
    }

    if (anyUpdated) {
      this.debrisInstanced.instanceMatrix.needsUpdate = true;
    }
  }

  private updateGameplayCamera(dt: number): void {
    const rx = this.rickshaw.root.position.x;
    const ry = this.rickshaw.root.position.y;
    const rz = this.rickshaw.root.position.z;

    const sinY = Math.sin(this.yaw);
    const cosY = Math.cos(this.yaw);
    const rightX = cosY;
    const rightZ = -sinY;

    // 1. Mob Chase Camera Blend (frames angry chasing mob behind & rickshaw weaving ahead)
    const mobThreatTarget =
      this.closestMobDist < 19
        ? THREE.MathUtils.clamp((19 - this.closestMobDist) / 14, 0, 1)
        : 0;
    this.mobChaseCamBlend = THREE.MathUtils.damp(this.mobChaseCamBlend, mobThreatTarget, 3.6, dt);

    // 2. Accident Camera Blend (Dutch-angle low side swing framing collision/wreck focal point)
    const accidentBlend =
      this.accidentCamTimer > 0 ? THREE.MathUtils.clamp(this.accidentCamTimer / 0.65, 0, 1) : 0;

    let desiredRoll = 0;

    if (this.cameraMode === CameraMode.DRIVER) {
      _camDesired.set(rx - sinY * 0.44, ry + 1.46, rz - cosY * 0.44);
      _camLookTarget.set(rx - sinY * 14, ry + 1.15, rz - cosY * 14);
      this.camera.position.lerp(_camDesired, 1 - Math.exp(-18 * dt));
      this.currentLookAt.lerp(_camLookTarget, 1 - Math.exp(-18 * dt));
      desiredRoll = this.accidentRollTarget * accidentBlend * 0.45;
    } else if (this.cameraMode === CameraMode.FRONT) {
      const distFront = 2.95 + this.mobChaseCamBlend * 0.7;
      _camDesired.set(
        rx - sinY * distFront - this.steerAngle * 0.5,
        ry + 1.52 + this.mobChaseCamBlend * 0.25,
        rz - cosY * distFront
      );
      _camLookTarget.set(rx, ry + 1.05, rz);
      this.camera.position.lerp(_camDesired, 1 - Math.exp(-14 * dt));
      this.currentLookAt.lerp(_camLookTarget, 1 - Math.exp(-16 * dt));
      desiredRoll = this.accidentRollTarget * accidentBlend * 0.6;
    } else {
      const baseDist = this.cameraMode === CameraMode.ACTION ? 4.5 : 6.2;
      const baseHeight = this.cameraMode === CameraMode.ACTION ? 2.15 : 3.05;

      // Pursuit Camera dynamically widens, pulls back, and adds subtle shoulder sweep when mobs chase
      const mobSway = Math.sin(this.clock.elapsedTime * 2.1) * 0.85 * this.mobChaseCamBlend;
      const accidentSideOffset = accidentBlend * Math.sign(this.accidentRollTarget || 1) * 2.35;
      const distBack = baseDist + this.mobChaseCamBlend * 1.9 + accidentBlend * 0.9;
      const heightUp = baseHeight + this.mobChaseCamBlend * 0.65 - accidentBlend * 0.65;

      const lateralOff = -this.steerAngle * 1.1 + mobSway + accidentSideOffset;

      _camDesired.set(
        rx + sinY * distBack + rightX * lateralOff,
        ry + Math.max(1.75, heightUp),
        rz + cosY * distBack + rightZ * lateralOff
      );

      // Look between road ahead and either chasing crowd tension or accident focal point
      _camLookTarget.set(
        rx - sinY * (4.5 - this.mobChaseCamBlend * 1.8),
        ry + 1.22,
        rz - cosY * (4.5 - this.mobChaseCamBlend * 1.8)
      );
      if (accidentBlend > 0.02) {
        _camLookTarget.lerp(this.accidentCamFocal, accidentBlend * 0.35);
      }

      const camFollowRate = 9.5 + accidentBlend * 3.5;
      this.camera.position.lerp(_camDesired, 1 - Math.exp(-camFollowRate * dt));
      this.currentLookAt.lerp(_camLookTarget, 1 - Math.exp(-12 * dt));

      desiredRoll =
        this.accidentRollTarget * accidentBlend +
        Math.sin(this.clock.elapsedTime * 3.6) * 0.024 * this.mobChaseCamBlend;
    }

    if (this.cameraShake > 0.005 || (this.mobChaseCamBlend > 0.65 && this.closestMobDist < 7.5)) {
      const tensionShake = this.closestMobDist < 7.5 ? 0.035 * this.mobChaseCamBlend : 0;
      const amp = this.cameraShake + tensionShake;
      this.camera.position.x += (Math.random() - 0.5) * amp;
      this.camera.position.y += (Math.random() - 0.5) * amp * 0.7;
      this.cameraShake = THREE.MathUtils.damp(this.cameraShake, 0, 9, dt);
    } else {
      this.cameraShake = 0;
    }

    const targetFov =
      60 +
      Math.min(Math.abs(this.speed) / 28, 1) * 11 +
      (this.turboTimer > 0 ? 7 : 0) +
      (this.jhalMuriTimer > 0 ? 4.5 : 0) +
      this.mobChaseCamBlend * 5.0 +
      accidentBlend * 6.5;
    if (Math.abs(this.camera.fov - targetFov) > 0.05) {
      this.camera.fov = THREE.MathUtils.damp(this.camera.fov, targetFov, 7, dt);
      this.camera.updateProjectionMatrix();
    }

    this.camera.lookAt(this.currentLookAt);
    this.currentCamRoll = THREE.MathUtils.damp(this.currentCamRoll, desiredRoll, 9.5, dt);
    if (Math.abs(this.currentCamRoll) > 0.0005) {
      this.camera.rotateZ(this.currentCamRoll);
    }
  }

  public emitHudSnapshot(): void {
    const clip = this.replayActive ? this.topReplayClips[this.replayClipIdx] : undefined;
    const replayHud: ReplayHighlightHudInfo | undefined =
      this.replayActive && clip
        ? {
            active: true,
            clipIndex: this.replayClipIdx,
            totalClips: this.topReplayClips.length,
            stallCategory: clip.category,
            combo: clip.combo,
            earned: clip.earned,
            districtNameBn: clip.districtNameBn,
            progressRatio: THREE.MathUtils.clamp(
              this.replayClipTime / this.replayClipDuration,
              0,
              1
            ),
            impactReached: this.replayImpactTriggered,
            isFatalCrash: clip.isFatalCrash,
            crashCauseBn: clip.crashCauseBn,
          }
        : undefined;

    this.callbacks.onHudUpdate({
      money: this.money,
      highScore: this.highScore,
      health: Math.ceil(this.health),
      wantedLevel: this.wantedLevel,
      speedKmh: Math.round(Math.abs(this.speed) * 3.6),
      combo: this.combo,
      comboTimerRatio: this.combo > 0 ? Math.max(0, this.comboTimer / COMBO_WINDOW_SEC) : 0,
      stallsSmashed: this.stallsSmashed,
      distanceMeters: Math.floor(this.distanceMeters),
      bellCooldownRatio: 1 - this.bellCooldown / BELL_COOLDOWN_SEC,
      turboRemainingRatio: this.turboTimer / TURBO_DURATION_SEC,
      invincibleRemainingRatio: this.invincibleTimer / INVINCIBLE_DURATION_SEC,
      jhalMuriRemainingRatio: this.jhalMuriTimer / JHAL_MURI_DURATION_SEC,
      activeMobCount: this.mobs.reduce(
        (cnt, m) => cnt + (m.injuredLeaving || m.chaseExpiredLeaving ? 0 : 1),
        0
      ),
      trafficCount: this.traffic.length,
      trafficSignal: this.activeCrossingHudInfo,
      weather: this.weather,
      autoWeather: this.autoWeather,
      roadGrip: this.roadGrip,
      breakingNews: this.activeNews,
      gridlockActive: this.gridlockActive,
      replayHighlightsCount:
        this.topReplayClips.length > 0
          ? this.topReplayClips.length
          : Math.min(4, this.stallHighlights.length),
      replay: replayHud,
    });
  }

  public dispose(): void {
    this.disposed = true;
    soundEngine.stopRainSound();
    cancelAnimationFrame(this.frameId);
    window.clearTimeout(this.frameId);

    window.removeEventListener('resize', this.handleResize);
    window.removeEventListener('keydown', this.handleKeyDown);
    window.removeEventListener('keyup', this.handleKeyUp);
    this.renderer.domElement.removeEventListener('webglcontextlost', this.handleContextLost);
    this.renderer.domElement.removeEventListener(
      'webglcontextrestored',
      this.handleContextRestored
    );

    this.textures.disposeAll();
    if (this.envMapTexture) {
      this.envMapTexture.dispose();
    }

    for (const slot of this.speechPool) {
      slot.sprite.material.dispose();
    }
    this.speechPool.length = 0;

    if (this.protestRig) {
      this.scene.remove(this.protestRig.root);
      this.protestRig.dispose();
      this.protestRig = null;
    }

    const disposedGeos = new Set<THREE.BufferGeometry>();
    const disposedMats = new Set<THREE.Material>();
    this.scene.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        if (mesh.geometry && !disposedGeos.has(mesh.geometry)) {
          disposedGeos.add(mesh.geometry);
          mesh.geometry.dispose();
        }
        if (Array.isArray(mesh.material)) {
          mesh.material.forEach((m) => {
            if (m && !disposedMats.has(m)) {
              disposedMats.add(m);
              m.dispose();
            }
          });
        } else if (mesh.material && !disposedMats.has(mesh.material)) {
          disposedMats.add(mesh.material);
          mesh.material.dispose();
        }
      }
    });

    this.renderer.dispose();
    if (this.renderer.domElement.parentNode === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
