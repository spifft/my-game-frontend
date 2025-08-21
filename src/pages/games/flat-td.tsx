// src/pages/games/flat-td.tsx
import { useEffect, useRef } from 'react';
import Script from 'next/script';
import styles from './flat-td.module.css';
import { supabase } from '@/lib/supabaseClient';

const FlatTDPage = () => {
    const moneyRef = useRef<HTMLDivElement>(null);
    const waveRef = useRef<HTMLDivElement>(null);
    const livesRef = useRef<HTMLDivElement>(null);

    // ✅ ADDED THE MISSING REF HERE
    const gameContainerRef = useRef<HTMLDivElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const startWaveBtnRef = useRef<HTMLButtonElement>(null);
    const restartBtnRef = useRef<HTMLButtonElement>(null);
    const sellTowerBtnRef = useRef<HTMLButtonElement>(null);
    const upgradeTowerBtnRef = useRef<HTMLButtonElement>(null);
    const pauseBtnRef = useRef<HTMLButtonElement>(null);
    const towerStatsPanelRef = useRef<HTMLDivElement>(null);
    const statsTowerNameRef = useRef<HTMLHeadingElement>(null);
    const statsDpsRef = useRef<HTMLSpanElement>(null);
    const statsKillsRef = useRef<HTMLSpanElement>(null);
    const statsSellRef = useRef<HTMLSpanElement>(null);
    const guideBtnRef = useRef<SVGSVGElement>(null);
    const guideModalRef = useRef<HTMLDivElement>(null);
    const closeGuideBtnRef = useRef<HTMLSpanElement>(null);
    const speedToggleBtnRef = useRef<SVGSVGElement>(null);
    const speedToggleKnobRef = useRef<SVGGElement>(null);
    const speedText1xRef = useRef<SVGTextElement>(null);
    const speedText2xRef = useRef<SVGTextElement>(null);
    const towerGuideTabRef = useRef<HTMLDivElement>(null);
    const enemyGuideTabRef = useRef<HTMLDivElement>(null);
    const guideTabsContainerRef = useRef<HTMLDivElement>(null);
    const towerCardContainerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        // This is a placeholder for your full game logic
        const canvas = canvasRef.current;
        const moneyEl = moneyRef.current;
        const waveEl = waveRef.current;
        const livesEl = livesRef.current;
        const startWaveBtn = startWaveBtnRef.current;
        const restartBtn = restartBtnRef.current;
        const sellTowerBtn = sellTowerBtnRef.current;
        const upgradeTowerBtn = upgradeTowerBtnRef.current;
        const pauseBtn = pauseBtnRef.current;
        const towerCardContainer = towerCardContainerRef.current;
        const towerStatsPanel = towerStatsPanelRef.current;
        const statsTowerName = statsTowerNameRef.current;
        const statsDps = statsDpsRef.current;
        const statsKills = statsKillsRef.current;
        const statsSell = statsSellRef.current;
        const guideBtn = guideBtnRef.current;
        const guideModal = guideModalRef.current;
        const closeGuideBtn = closeGuideBtnRef.current;
        const speedToggleBtn = speedToggleBtnRef.current;
        const speedToggleKnob = speedToggleKnobRef.current;
        const speedText1x = speedText1xRef.current;
        const speedText2x = speedText2xRef.current;
        const towerGuideTab = towerGuideTabRef.current;
        const enemyGuideTab = enemyGuideTabRef.current;

        // Guard clause to ensure all DOM elements are available before running the game logic.
        // This prevents errors if the component unmounts or renders unexpectedly.
        if (!canvas || !moneyEl || !waveEl || !livesEl || !startWaveBtn || !restartBtn || !sellTowerBtn || !upgradeTowerBtn || !pauseBtn || !towerCardContainer || !towerStatsPanel || !statsTowerName || !statsDps || !statsKills || !statsSell || !guideBtn || !guideModal || !closeGuideBtn || !speedToggleBtn || !speedToggleKnob || !speedText1x || !speedText2x || !towerGuideTab || !enemyGuideTab) {
            return;
        }

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        // Set a base resolution
        const baseWidth = 1200;
        const baseHeight = 900;
        canvas.width = baseWidth;
        canvas.height = baseHeight;

        let wave = 0;
        let money = 100;
        let lives = 20;
        let gameIsOver = false;
        let gameStarted = false;
        let isWaveInProgress = false;
        let placingTowerType = null;
        let placingTowerCost = 0;
        let mouseX = 0;
        let mouseY = 0;
        let battlefieldBackground = null;
        let lastTime = 0; // For delta time calculation
        let isPaused = false; // For auto-pause functionality

        // SPEED CHANGE: Added variables for game speed and the game's internal clock
        let gameSpeed = 1; 
        let gameTime = 0; // Our new internal clock, in milliseconds.

        // --- Sound Effects ---
        let polySynth;
        let chaChingSynth;
        let audioStarted = false;

        // --- Spawner Object ---
        let waveSpawner = { queue: [], timer: 0, active: false };

        function initAudio() {
            if (!audioStarted) {
                Tone.start();
                // CHANGE: Increased maxPolyphony to 128 to prevent note dropping.
                polySynth = new Tone.PolySynth(Tone.Synth, {
                    maxPolyphony: 128,
                    oscillator: { type: 'square' },
                    envelope: { attack: 0.005, decay: 0.05, sustain: 0, release: 0.05 },
                    volume: -20
                }).toDestination();
                chaChingSynth = new Tone.PolySynth(Tone.Synth, {
                    maxPolyphony: 16, // Cha-ching sound doesn't need as many voices
                    oscillator: { type: 'sine' },
                    envelope: { attack: 0.01, decay: 0.2, sustain: 0.1, release: 0.2 },
                    volume: -10
                }).toDestination();
                audioStarted = true;
            }
        }
        // --- End Sound Effects ---

        const towers = [];
        const enemies = [];
        const projectiles = [];
        const effects = [];

        let selectedTower = null;

        const towerAssets = {};
        const TOWER_SPECS = {
            Marine: { cost: 50, desc: 'Standard all-rounder.', svg: '<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 40 40"><g stroke="#000" stroke-width="0.5"><path fill="#4A69BD" d="M12,38 V22 h-2 v-2 h2 v-2 h-2 v-2 h2 v-2 h16 v2 h2 v2 h-2 v2 h2 v2 h-2 v16 z"/><path fill="#6A89CC" d="M14,38 V22 h12 v16 z"/><path fill="#3B528E" d="M12,14 h16 v2 h-16 z"/><circle cx="20" cy="9" r="8" fill="#4A69BD"/><path fill="#6A89CC" d="M20,1 a8,8 0 0,1 8,8 v4 h-16 v-4 a8,8 0 0,1 8,-8 z"/><rect x="15" y="6" width="10" height="4" fill="#1E90FF"/><rect x="28" y="18" width="10" height="4" fill="#535C68"/><rect x="30" y="17" width="4" height="6" fill="#444"/></g></svg>' },
            MachineGun: { cost: 75, desc: 'High fire rate, low damage.', svg: '<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 40 40"><g stroke="#000" stroke-width="0.5"><rect x="8" y="12" width="24" height="16" fill="#333" rx="2"/><rect x="10" y="14" width="20" height="12" fill="#444"/><path fill="#222" d="M10,28 h20 v2 h-20 z"/><path fill="#555" d="M18,10 h4 v2 h-4 z M18,30 h4 v2 h-4 z"/><rect x="25" y="18" width="15" height="4" fill="#535C68"/><circle cx="20" cy="20" r="5" fill="#222"/><circle cx="20" cy="20" r="3" fill="#111"/></g></svg>' },
            Cryo: { cost: 80, desc: 'Slows enemies with frost.', svg: '<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 40 40"><defs><radialGradient id="gradCryo" cx="50%" cy="50%" r="50%" fx="50%" fy="50%"><stop offset="0%" style="stop-color:#A9DFFF;stop-opacity:1" /><stop offset="100%" style="stop-color:#3498DB;stop-opacity:1" /></radialGradient></defs><circle cx="20" cy="20" r="16" fill="url(#gradCryo)" stroke="#2C3E50" stroke-width="1.5"/><path fill="none" stroke="#FFF" stroke-width="1.5" d="M20,4 L20,36 M4,20 L36,20 M9,9 L31,31 M9,31 L31,9"/></svg>' },
            Poison: { cost: 90, desc: 'DOT and slow effect.', svg: '<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 40 40"><defs><radialGradient id="gradPoison" cx="50%" cy="50%" r="50%" fx="50%" fy="50%"><stop offset="0%" style="stop-color:#58D68D;stop-opacity:1" /><stop offset="100%" style="stop-color:#1E8449;stop-opacity:1" /></radialGradient></defs><circle cx="20" cy="20" r="14" fill="#145A32"/><circle cx="20" cy="20" r="12" fill="url(#gradPoison)"/><circle cx="16" cy="16" r="2" fill="#145A32"/><circle cx="24" cy="18" r="1.5" fill="#145A32"/><circle cx="20" cy="25" r="2.5" fill="#145A32"/></svg>' },
            Flame: { cost: 100, desc: 'Short range cone, burns enemies.', svg: '<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 40 40"><rect x="10" y="15" width="12" height="18" fill="#D35400" rx="2"/><rect x="12" y="17" width="8" height="14" fill="#E67E22"/><rect x="10" y="33" width="12" height="2" fill="#A04000"/><path d="M22 18 H 35 L 30 21 L 35 24 H 22 Z" fill="#F39C12"/><path d="M22 21 H 30 L 26 22.5 L 30 24 H 22 Z" fill="#E67E22"/></svg>' },
            // CHANGE: Increased Support tower cost.
            Support: { cost: 600, desc: 'Boosts damage of nearby towers.', svg: '<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 40 40"><path d="M20,3 L2,37 L38,37 Z" fill="#2C3E50"/><path d="M20,8 L5,35 L35,35 Z" fill="#34495E"/><circle cx="20" cy="12" r="3" fill="#F1C40F"/><path d="M20,15 L20,22" stroke="#F1C40F" stroke-width="2"/><path d="M10,35 L20,22 L30,35" fill="none" stroke="#F1C40F" stroke-width="2" stroke-linecap="round"/></svg>' },
            Stun: { cost: 120, desc: 'Chance to stun enemies.', svg: '<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 40 40"><path d="M15,38 L15,25 L10,25 L20,2 L30,25 L25,25 L25,38 Z" fill="#34495E"/><circle cx="20" cy="8" r="4" fill="#F1C40F"/><circle cx="20" cy="8" r="2" fill="#F39C12"/><path d="M20,12 V 20" stroke="#F1C40F" stroke-width="1.5"/><path d="M15,25 L25,25" stroke="#F1C40F" stroke-width="1.5"/><path d="M18 25 L15 30 L18 30 L15 35" fill="none" stroke="#F1C40F" stroke-width="1.5"/><path d="M22 25 L25 30 L22 30 L25 35" fill="none" stroke="#F1C40F" stroke-width="1.5"/></svg>' },
            // CHANGE: Increased Sniper cost.
            Sniper: { cost: 180, desc: 'High damage, long range, slow.', svg: '<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 40 40"><g stroke="#000" stroke-width="0.5"><path fill="#2C3A47" d="M5,18 h25 v4 h-25 z"/><path fill="#34495E" d="M5,19 h25 v2 h-25 z"/><rect x="12" y="15" width="6" height="10" fill="#2C3A47"/><rect x="28" y="17" width="12" height="6" fill="#535C68"/><rect x="20" y="12" width="8" height="3" fill="#34495E"/><rect x="21" y="10" width="6" height="2" fill="#1C2833"/></g></svg>' },
            Laser: { cost: 400, desc: 'Has a 8% chance to blind targets for 0.75s.', svg: '<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 40 40"><defs><radialGradient id="gradLaser" cx="50%" cy="50%" r="50%" fx="25%" fy="25%"><stop offset="0%" style="stop-color:#F1948A;"/><stop offset="100%" style="stop-color:#C0392B;"/></radialGradient></defs><path d="M10,35 L5,20 L20,5 L35,20 L30,35 Z" fill="#2C3E50"/><path d="M12,33 L8,20 L20,8 L32,20 L28,33 Z" fill="#34495E"/><circle cx="20" cy="20" r="10" fill="#E74C3C"/><circle cx="20" cy="20" r="8" fill="url(#gradLaser)"/><circle cx="20" cy="20" r="3" fill="#FADBD8"/></svg>' },
            Lightning: { cost: 200, desc: 'Damage chains to multiple targets.', svg: '<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 40 40"><defs><radialGradient id="gradLightning" cx="50%" cy="50%" r="50%" fx="50%" fy="50%"><stop offset="0%" style="stop-color:#D7BDE2;"/><stop offset="100%" style="stop-color:#8E44AD;"/></radialGradient></defs><circle cx="20" cy="20" r="18" fill="#34495E"/><circle cx="20" cy="20" r="15" fill="url(#gradLightning)"/><path d="M20,5 L18,15 L22,15 L20,25 L22,25 L18,35" fill="none" stroke="#F4D03F" stroke-width="2" stroke-linecap="round"/></svg>' },
            SuperMarine: { cost: 500, desc: 'Elite long-range, rapid-fire unit.', svg: '<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 40 40"><g stroke="#000" stroke-width="0.5"><path fill="#B7950B" d="M10,38 V20 h-2 v-2 h2 v-2 h-2 v-2 h2 v-2 h20 v2 h2 v2 h-2 v2 h2 v2 h-2 v18 z"/><path fill="#F1C40F" d="M12,38 V20 h16 v18 z"/><path fill="#917208" d="M10,12 h20 v2 h-20 z"/><circle cx="20" cy="8" r="8" fill="#B7950B"/><path fill="#F1C40F" d="M20,0 a8,8 0 0,1 8,8 v4 h-16 v-4 a8,8 0 0,1 8,-8 z"/><rect x="15" y="5" width="10" height="4" fill="#E67E22"/><rect x="30" y="17" width="10" height="6" fill="#535C68"/><rect x="32" y="16" width="4" height="8" fill="#444"/></g></svg>' },
            VortexTrap: { cost: 1200, desc: 'Triggers a vortex that confuses enemies, causing them to rapidly backtrack. Limit: 2', svg: '<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 40 40"><circle cx="20" cy="20" r="18" fill="#000"/><path d="M 20 5 C 30 10 10 30 20 35" fill="none" stroke="#9B59B6" stroke-width="2"/><path d="M 5 20 C 10 10 30 30 35 20" fill="none" stroke="#8E44AD" stroke-width="2"/></svg>'},
            Crippling: { cost: 800, desc: 'Aura: Reveals stealth, slows enemies by 25%, and makes them take 25% more damage. Max of 4.', svg: '<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 40 40"><circle cx="20" cy="20" r="18" fill="#222"/><path d="M20,10 C25,10 28,15 28,20 C28,25 25,30 20,30 C15,30 12,25 12,20 C12,15 15,10 20,10 Z" fill="#D35400"/><circle cx="20" cy="20" r="4" fill="#F39C12"/></svg>'},
            // CHANGE: Reduced A10 cost.
            A10: { cost: 2800, desc: 'Air superiority gunship.', svg: '<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 40 40"><g transform="translate(0, 5) scale(0.8)"><path fill="#666" d="M25,2 L20,15 L10,15 L15,2 Z"/><path fill="#888" d="M25,2 L30,15 L48,15 L45,10 Z"/><path fill="#888" d="M15,2 L10,15 L2,15 L5,10 Z"/><path fill="#AAA" d="M18,15 H32 V25 H18z"/><path fill="#666" d="M15,25 L10,38 L20,25 Z"/><path fill="#666" d="M25,25 L30,38 L20,25 Z"/><path fill="#444" d="M20,12 L18,25 H22z"/><rect x="18" y="25" width="4" height="8" fill="#555"/><path fill="#333" d="M23,13 H27 V26 H23z"/><path fill="#333" d="M13,13 H17 V26 H13z"/></g></svg>' },
        };

        const NINJA_SPAWN_WAVES = {
            30: 1, 33: 2, 35: 3, 40: 4, 42: 5, 45: 6, 47: 7, 48: 8, 49: 9, 50: 10
        };

        let assetsLoaded = 0;
        const totalAssets = Object.keys(TOWER_SPECS).length;

        function assetLoaded() {
            assetsLoaded++;
            if (assetsLoaded === totalAssets) {
                // All assets are loaded, now create the static background
                battlefieldBackground = createBattlefieldBackground();
                populateGuideData();
                requestAnimationFrame(update); // Start the game loop
            }
        }

        /**
         * Creates a pre-rendered canvas with a battlefield theme.
         * This is done once at the start to improve performance.
         * @returns {HTMLCanvasElement} A canvas element with the background drawn on it.
         */
        function createBattlefieldBackground() {
            const bgCanvas = document.createElement('canvas');
            bgCanvas.width = canvas.width;
            bgCanvas.height = canvas.height;
            const bgCtx = bgCanvas.getContext('2d');

            // --- Draw Background Elements ---
            bgCtx.fillStyle = '#5D4037'; // A muddy brown
            bgCtx.fillRect(0, 0, bgCanvas.width, bgCanvas.height);
            for (let i = 0; i < 20000; i++) {
                const x = Math.random() * bgCanvas.width;
                const y = Math.random() * bgCanvas.height;
                const radius = Math.random() * 2;
                const color = Math.random() > 0.5 ? '#6D4C41' : '#4E342E';
                bgCtx.fillStyle = color;
                bgCtx.globalAlpha = 0.5;
                bgCtx.beginPath();
                bgCtx.arc(x, y, radius, 0, Math.PI * 2);
                bgCtx.fill();
            }
            bgCtx.globalAlpha = 1.0;
            for (let i = 0; i < 5; i++) {
                const x = Math.random() * bgCanvas.width;
                const y = Math.random() * bgCanvas.height;
                const radius = 30 + Math.random() * 40;
                bgCtx.fillStyle = 'rgba(0, 0, 0, 0.3)';
                bgCtx.beginPath();
                bgCtx.arc(x, y, radius, 0, Math.PI * 2);
                bgCtx.fill();
                bgCtx.strokeStyle = 'rgba(0, 0, 0, 0.4)';
                bgCtx.lineWidth = 3;
                bgCtx.beginPath();
                bgCtx.arc(x, y, radius, 0, Math.PI * 2);
                bgCtx.stroke();
            }
            for (let i = 0; i < 15; i++) {
                const x = Math.random() * bgCanvas.width;
                const y = Math.random() * bgCanvas.height;
                drawRandomRock(bgCtx, x, y);
            }
            
            // --- Erase the Path ---
            bgCtx.globalCompositeOperation = 'destination-out';
            bgCtx.strokeStyle = 'black'; 
            bgCtx.lineWidth = pathWidth + 4; // Erase slightly wider for a clean edge
            bgCtx.lineCap = 'round';
            bgCtx.lineJoin = 'round';
            bgCtx.beginPath();
            bgCtx.moveTo(path[0].x, path[0].y);
            for (let i = 1; i < path.length; i++) {
                bgCtx.lineTo(path[i].x, path[i].y);
            }
            bgCtx.stroke(); 

            // Return the finished background canvas
            return bgCanvas;
        }

        function drawRandomRock(targetCtx, x, y) {
            const radius = 10 + Math.random() * 15;
            const points = 5 + Math.floor(Math.random() * 4);
            const vertices = [];
            for (let i = 0; i < points; i++) {
                const angle = (i / points) * Math.PI * 2;
                const randomRadius = radius * (0.8 + Math.random() * 0.4);
                vertices.push({
                    x: x + Math.cos(angle) * randomRadius,
                    y: y + Math.sin(angle) * randomRadius
                });
            }
            targetCtx.fillStyle = '#757575';
            targetCtx.beginPath();
            targetCtx.moveTo(vertices[0].x, vertices[0].y);
            for (let i = 1; i < vertices.length; i++) {
                targetCtx.lineTo(vertices[i].x, vertices[i].y);
            }
            targetCtx.closePath();
            targetCtx.fill();
        }

        function populateShop() {
            const sortedTowers = Object.keys(TOWER_SPECS).sort((a, b) => TOWER_SPECS[a].cost - TOWER_SPECS[b].cost);
            const svgNS = "http://www.w3.org/2000/svg";

            sortedTowers.forEach(type => {
                const spec = TOWER_SPECS[type];
                
                const svg = document.createElementNS(svgNS, 'svg');
                svg.setAttribute('class', 'tower-svg-card');
                svg.setAttribute('data-type', type);
                svg.setAttribute('width', '100%');
                svg.setAttribute('height', '60');
                svg.setAttribute('viewBox', '0 0 230 60');

                const title = document.createElementNS(svgNS, 'title');
                title.textContent = spec.desc;
                svg.appendChild(title);

                const bgRect = document.createElementNS(svgNS, 'rect');
                bgRect.setAttribute('class', 'button-bg');
                bgRect.setAttribute('x', '1');
                bgRect.setAttribute('y', '1');
                bgRect.setAttribute('width', '228');
                bgRect.setAttribute('height', '58');
                bgRect.setAttribute('rx', '5');
                bgRect.setAttribute('fill', '#444');
                bgRect.setAttribute('stroke', '#666');
                bgRect.setAttribute('stroke-width', '2');
                svg.appendChild(bgRect);

                const iconImage = document.createElementNS(svgNS, 'image');
                iconImage.setAttributeNS(null, 'x', '10');
                iconImage.setAttributeNS(null, 'y', '10');
                iconImage.setAttributeNS(null, 'width', '40');
                iconImage.setAttributeNS(null, 'height', '40');
                iconImage.setAttributeNS('http://www.w3.org/1999/xlink', 'href', `data:image/svg+xml;base64,${btoa(spec.svg)}`);
                svg.appendChild(iconImage);
                
                const nameText = document.createElementNS(svgNS, 'text');
                nameText.setAttribute('x', '65');
                nameText.setAttribute('y', '28');
                nameText.setAttribute('fill', '#FFFFFF');
                nameText.setAttribute('font-size', '16px');
                nameText.setAttribute('font-family', "'Courier New', monospace");
                nameText.textContent = type;
                svg.appendChild(nameText);

                const costText = document.createElementNS(svgNS, 'text');
                costText.setAttribute('x', '65');
                costText.setAttribute('y', '48');
                costText.setAttribute('fill', '#4CAF50');
                costText.setAttribute('font-size', '14px');
                costText.setAttribute('font-weight', 'bold');
                costText.setAttribute('font-family', "'Courier New', monospace");
                costText.textContent = `$${spec.cost}`;
                svg.appendChild(costText);

                svg.addEventListener('click', () => {
                    if (money >= spec.cost) {
                        selectTowerToPlace(type, spec.cost);
                    }
                });

                towerCardContainer.appendChild(svg);

                const img = new Image();
                img.src = `data:image/svg+xml;base64,${btoa(spec.svg)}`;
                img.onload = assetLoaded;
                towerAssets[type] = img;
            });
        }
        
        function selectTowerToPlace(type, cost) {
            if (money >= cost) {
                placingTowerType = type;
                placingTowerCost = cost;
                selectedTower = null; 
                updateControlButtons();
            }
        }
        
        const path = [
            { x: 0, y: 75 }, { x: 300, y: 75 }, { x: 300, y: 250 }, { x: 100, y: 250 }, { x: 100, y: 450 }, { x: 500, y: 450 }, { x: 500, y: 150 }, { x: 700, y: 150 }, { x: 700, y: 550 }, { x: 900, y: 550 }, { x: 900, y: 100 }, { x: 1100, y: 100 }, { x: 1100, y: 800 }, { x: 200, y: 800 }, { x: 200, y: 650 }, { x: 1000, y: 650 }, { x: 1000, y: 850 }, { x: 1200, y: 850 }
        ];
        const pathWidth = 40;

        function getBaseEnemyHealthForWave(wave) {
            if (wave < 30) {
                // Original 12% compound increase for waves 1-29
                return 170 * Math.pow(1.12, wave - 1);
            } else {
                // New 11% compound increase starting from wave 30
                const healthAtWave29 = 170 * Math.pow(1.12, 28);
                return healthAtWave29 * Math.pow(1.11, wave - 29);
            }
        }

        class Tower {
             constructor(x, y) { 
                 this.x = x; this.y = y; this.target = null; this.lastShot = 0; 
                 this.buffs = { damageMultiplier: 1, rangeMultiplier: 1, fireRateMultiplier: 1 };
                 this.level = 1;
                 this.totalInvestedCost = TOWER_SPECS[this.constructor.name].cost;
                 this.killCount = 0;
                 this.purchasedOnWave = wave;
             }
             draw() {
                 const img = towerAssets[this.constructor.name];
                 if (!img) return;
                 ctx.save();
                 ctx.translate(this.x, this.y);
                 if (this.target) { const angle = Math.atan2(this.target.y - this.y, this.target.x - this.x); ctx.rotate(angle); }
                 ctx.drawImage(img, -20, -20, 40, 40);
                 ctx.restore();

                 if (this.level > 1) {
                     ctx.fillStyle = 'white';
                     ctx.strokeStyle = 'black';
                     ctx.lineWidth = 2;
                     ctx.font = '16px "Courier New"';
                     ctx.textAlign = 'center';
                     ctx.strokeText(this.level, this.x, this.y + 6);
                     ctx.fillText(this.level, this.x, this.y + 6);
                 }

                 if (selectedTower === this) this.drawRange();
             }
             drawRange() { 
                 const currentRange = this.range * this.buffs.rangeMultiplier;
                 ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)'; ctx.fillStyle = 'rgba(255, 255, 255, 0.1)'; ctx.beginPath(); ctx.arc(this.x, this.y, currentRange, 0, Math.PI * 2); ctx.stroke(); ctx.fill(); 
             }
             update(deltaTime) {
                 const currentRange = this.range * this.buffs.rangeMultiplier;
                 if (this.target && (this.target.health <= 0 || Math.hypot(this.x - this.target.x, this.y - this.target.y) > currentRange || (this.target.isStealthed && !this.target.isRevealed))) {
                     this.target = null;
                 }
                 if (!this.target) this.findTarget(enemies, currentRange);
             }
             
             // MEDIC TARGETING CHANGE: Updated findTarget logic
             findTarget(enemies, currentRange) {
                let potentialMedicTarget = null;

                // First pass: Prioritize any non-medic enemy
                for (const enemy of enemies) {
                    if (enemy.isStealthed && !enemy.isRevealed) continue;

                    const dist = Math.hypot(this.x - enemy.x, this.y - enemy.y);
                    if (dist < currentRange) {
                        if (!(enemy instanceof Medic)) {
                            this.target = enemy;
                            return; // Found a high-priority target, lock on and exit
                        }
                        // If it's a Medic, save it as a potential target just in case
                        if (!potentialMedicTarget) {
                            potentialMedicTarget = enemy;
                        }
                    }
                }

                // If we finished the loop and didn't find a non-medic,
                // target the first medic we found (if any).
                if (potentialMedicTarget) {
                    this.target = potentialMedicTarget;
                }
             }
             
             getNextUpgradeCost() {
                 if (this.level >= 5) return Infinity;
                 const baseCost = TOWER_SPECS[this.constructor.name].cost;
                 // BALANCE CHANGE: Increased all upgrade costs by 20%
                 return ((baseCost * Math.pow(2, this.level)) * 0.175) * 1.2;
             }
             upgrade() {
                 const cost = this.getNextUpgradeCost();
                 if (money >= cost && this.level < 5) {
                     money -= cost;
                     this.totalInvestedCost += cost;
                     this.level++;
                     this.boostStats();
                 }
             }
             boostStats() { /* Implemented in subclasses */ }
             calculateDPS() { 
                 const currentFireRate = this.fireRate * this.buffs.fireRateMultiplier;
                 return (this.damage * currentFireRate * this.buffs.damageMultiplier).toFixed(1); 
             }
        }
        
         class Marine extends Tower {
             constructor(x, y) { super(x, y); this.range = 150; this.damage = 36; this.fireRate = 3; }
             // SPEED CHANGE: Replaced Date.now() with gameTime for cooldown check
             update(deltaTime) { super.update(deltaTime); if (this.target && gameTime - this.lastShot > 1000 / (this.fireRate * this.buffs.fireRateMultiplier)) { this.shoot(); this.lastShot = gameTime; } }
             shoot() { 
                 if (polySynth) {
                     polySynth.triggerAttackRelease("C2", "32n");
                 }
                 const a = Math.atan2(this.target.y - this.y, this.target.x - this.x); 
                 projectiles.push(new Projectile(this.x + 20 * Math.cos(a), this.y + 20 * Math.sin(a), this.target, this.damage * this.buffs.damageMultiplier, this)); 
             }
             boostStats() { this.damage *= 1.3; this.fireRate *= 1.15; }
        }
         class MachineGun extends Tower {
             constructor(x, y) { super(x, y); this.range = 120; this.damage = 12; this.fireRate = 10; }
             // SPEED CHANGE: Replaced Date.now() with gameTime for cooldown check
             update(deltaTime) { super.update(deltaTime); if (this.target && gameTime - this.lastShot > 1000 / (this.fireRate * this.buffs.fireRateMultiplier)) { this.shoot(); this.lastShot = gameTime; } }
             shoot() {
                 if (polySynth) {
                     polySynth.triggerAttackRelease("G2", "16n");
                 }
                 const a = Math.atan2(this.target.y - this.y, this.target.x - this.x); 
                 projectiles.push(new Projectile(this.x + 20 * Math.cos(a), this.y + 20 * Math.sin(a), this.target, this.damage * this.buffs.damageMultiplier, this));
             }
             boostStats() { this.fireRate *= 1.3; }
        }
         class Sniper extends Tower {
             // CHANGE: Tripled base damage.
             constructor(x, y) { super(x, y); this.range = 300; this.damage = 480; this.fireRate = 0.5; }
             // SPEED CHANGE: Replaced Date.now() with gameTime for cooldown check
             update(deltaTime) { super.update(deltaTime); if (this.target && gameTime - this.lastShot > 1000 / (this.fireRate * this.buffs.fireRateMultiplier)) { this.shoot(); this.lastShot = gameTime; } }
             shoot() {
                 if (polySynth) {
                     polySynth.triggerAttackRelease("G1", "4n");
                 }
                 const a = Math.atan2(this.target.y - this.y, this.target.x - this.x); 
                 projectiles.push(new Projectile(this.x + 20 * Math.cos(a), this.y + 20 * Math.sin(a), this.target, this.damage * this.buffs.damageMultiplier, this)); 
             }
             boostStats() { this.damage *= 1.375; this.range += 30; }
        }
         class SuperMarine extends Tower {
             // CHANGE: Reduced base range by 30% (from 300 to 210).
             // CHANGE: Reduced base damage by 10% (from 43.2 to 38.88).
             constructor(x, y) { super(x, y); this.range = 210; this.damage = 38.88; this.fireRate = 12; }
             // SPEED CHANGE: Replaced Date.now() with gameTime for cooldown check
             update(deltaTime) { super.update(deltaTime); if (this.target && gameTime - this.lastShot > 1000 / (this.fireRate * this.buffs.fireRateMultiplier)) { this.shoot(); this.lastShot = gameTime; } }
             shoot() {
                 if (polySynth) {
                     polySynth.triggerAttackRelease("C3", "16n");
                 }
                 const a = Math.atan2(this.target.y - this.y, this.target.x - this.x); 
                 projectiles.push(new Projectile(this.x + 20 * Math.cos(a), this.y + 20 * Math.sin(a), this.target, this.damage * this.buffs.damageMultiplier, this)); 
             }
             // CHANGE: Reduced damage upgrade multiplier by 10% (from 1.3 to 1.27)
             boostStats() { this.damage *= 1.27; this.fireRate *= 1.15; }
        }
         class A10 extends Tower {
             // CHANGE: Reduced range by 30% (from 600 to 420).
             constructor(x, y) { super(x, y); this.range = 420; this.damage = 43.2; this.fireRate = 24; }
             // SPEED CHANGE: Replaced Date.now() with gameTime for cooldown check
             update(deltaTime) { super.update(deltaTime); if (this.target && gameTime - this.lastShot > 1000 / (this.fireRate * this.buffs.fireRateMultiplier)) { this.shoot(); this.lastShot = gameTime; } }
             shoot() {
                 if (polySynth) {
                     polySynth.triggerAttackRelease("A2", "32n");
                 }
                 const a = Math.atan2(this.target.y - this.y, this.target.x - this.x); 
                 projectiles.push(new Projectile(this.x + 20 * Math.cos(a), this.y + 20 * Math.sin(a), this.target, this.damage * this.buffs.damageMultiplier, this)); 
             }
             boostStats() { this.damage *= 1.3; this.fireRate *= 1.15; }
        }
         class Flame extends Tower {
             constructor(x, y) { super(x, y); this.range = 80; this.damage = 12; this.fireRate = 5; }
             // SPEED CHANGE: Replaced Date.now() with gameTime for cooldown check
             update(deltaTime) { super.update(deltaTime); if (this.target && gameTime - this.lastShot > 1000 / (this.fireRate * this.buffs.fireRateMultiplier)) { this.shoot(); this.lastShot = gameTime; } }
             shoot() { const angleToTarget = Math.atan2(this.target.y - this.y, this.target.x - this.x); for (const en of enemies) { const dist = Math.hypot(this.x - en.x, this.y - en.y); const angleToEnemy = Math.atan2(en.y - this.y, en.x - this.x); if (dist < this.range * this.buffs.rangeMultiplier && Math.abs(angleToTarget - angleToEnemy) < Math.PI / 8) { en.takeDamage(this.damage * this.buffs.damageMultiplier, this); en.applyStatus('burn', 3000, 10 + this.level * 2); } } }
             boostStats() { this.damage *= 1.15; this.range += 7.5; }
        }
         class Cryo extends Tower {
             constructor(x, y) { super(x, y); this.range = 100; this.damage = 12; this.fireRate = 2; }
             // SPEED CHANGE: Replaced Date.now() with gameTime for cooldown check
             update(deltaTime) { super.update(deltaTime); if (this.target && gameTime - this.lastShot > 1000 / (this.fireRate * this.buffs.fireRateMultiplier)) { this.shoot(); this.lastShot = gameTime; } }
             shoot() { const a = Math.atan2(this.target.y - this.y, this.target.x - this.x); projectiles.push(new SlowProjectile(this.x + 20 * Math.cos(a), this.y + 20 * Math.sin(a), this.target, this.damage * this.buffs.damageMultiplier, this, this.level)); }
             boostStats() { this.range += 15; }
        }
         class Poison extends Tower {
             constructor(x, y) { super(x, y); this.range = 130; this.damage = 24; this.fireRate = 1.5; }
             // SPEED CHANGE: Replaced Date.now() with gameTime for cooldown check
             update(deltaTime) { super.update(deltaTime); if (this.target && gameTime - this.lastShot > 1000 / (this.fireRate * this.buffs.fireRateMultiplier)) { this.shoot(); this.lastShot = gameTime; } }
             shoot() { const a = Math.atan2(this.target.y - this.y, this.target.x - this.x); projectiles.push(new PoisonProjectile(this.x + 20 * Math.cos(a), this.y + 20 * Math.sin(a), this.target, this.damage * this.buffs.damageMultiplier, this, this.level)); }
             boostStats() { this.damage *= 1.3; }
        }
         class Stun extends Tower {
             constructor(x, y) { super(x, y); this.range = 130; this.damage = 8; this.fireRate = 1; }
             // SPEED CHANGE: Replaced Date.now() with gameTime for cooldown check
             update(deltaTime) { super.update(deltaTime); if (this.target && gameTime - this.lastShot > 1000 / (this.fireRate * this.buffs.fireRateMultiplier)) { this.shoot(); this.lastShot = gameTime; } }
             shoot() { if (Math.random() < 0.25 + (this.level * 0.02)) { this.target.applyStatus('stun', 1000); } this.target.takeDamage(this.damage * this.buffs.damageMultiplier, this); }
             boostStats() { this.damage *= 1.3; this.fireRate *= 1.15; }
        }
         class Lightning extends Tower {
             constructor(x, y) { super(x, y); this.range = 150; this.damage = 64; this.fireRate = 1.5; }
             // SPEED CHANGE: Replaced Date.now() with gameTime for cooldown check
             update(deltaTime) { super.update(deltaTime); if (this.target && gameTime - this.lastShot > 1000 / (this.fireRate * this.buffs.fireRateMultiplier)) { this.shoot(); this.lastShot = gameTime; } }
             shoot() { let chainTarget = this.target; let chained = 0; let damage = this.damage * this.buffs.damageMultiplier; const alreadyHit = [chainTarget]; while (chainTarget && chained < 4 + this.level) { chainTarget.takeDamage(damage, this); effects.push(new LightningEffect(this.x, this.y, chainTarget)); damage *= 0.7; chained++; let nextTarget = null; let closestDist = Infinity; for (const en of enemies) { if (alreadyHit.includes(en)) continue; const dist = Math.hypot(chainTarget.x - en.x, chainTarget.y - en.y); if (dist < 100 * this.buffs.rangeMultiplier && dist < closestDist) { closestDist = dist; nextTarget = en; } } chainTarget = nextTarget; if (chainTarget) alreadyHit.push(chainTarget); } }
             boostStats() { this.damage *= 1.225; }
        }
         class Laser extends Tower {
             constructor(x, y) {
                 super(x, y);
                 this.range = 207;
                 this.damagePerSecond = 101.25;
                 this.fireRate = 4; // How many times per second it can TRY to blind
                 this.lastShot = 0; // Tracks the last time it tried to blind
             }
             update(deltaTime) {
                 super.update(deltaTime);
                 if (this.target) {
                     this.shoot(deltaTime);
                 }
             }
             shoot(deltaTime) {
                 // --- Blind Logic ---
                 if (gameTime - this.lastShot > 1000 / this.fireRate) {
                     // BALANCE CHANGE: Reduced blind chance from 0.25 to 0.08
                     if (Math.random() < 0.08) {
                         // BALANCE CHANGE: Reduced blind duration by 25% (1000ms -> 750ms)
                         this.target.applyStatus('blind', 750);
                     }
                     this.lastShot = gameTime;
                 }

                 // --- Damage Logic ---
                 const damageThisFrame = this.damagePerSecond * deltaTime;
                 this.target.takeDamage(damageThisFrame * this.buffs.damageMultiplier, this);
                 effects.push(new LaserEffect(this.x, this.y, this.target));
             }
             boostStats() { this.damagePerSecond *= 1.3; }
             calculateDPS() {
                 return (this.damagePerSecond * this.buffs.damageMultiplier).toFixed(1);
             }
        }
         class Support extends Tower {
             constructor(x, y) { super(x, y); this.range = 120; this.damageBuff = 1.2; this.rangeBuff = 1.1; this.speedBuff = 1.05; }
             applyBuffs(allTowers) { for (const t of allTowers) { if (t === this) continue; const dist = Math.hypot(this.x - t.x, this.y - t.y); if (dist < this.range) { t.buffs.damageMultiplier = Math.max(t.buffs.damageMultiplier, this.damageBuff); t.buffs.rangeMultiplier = Math.max(t.buffs.rangeMultiplier, this.rangeBuff); t.buffs.fireRateMultiplier = Math.max(t.buffs.fireRateMultiplier, this.speedBuff); } } }
             update(deltaTime) {}
             draw() { super.draw(); this.drawRange(); }
             boostStats() { this.range += 15; this.damageBuff += 0.075; this.rangeBuff += 0.015; this.speedBuff += 0.015; }
             calculateDPS() { return "N/A"; }
        }
         class Crippling extends Tower {
             constructor(x, y) {
                 super(x, y);
                 this.range = 180;
                 this.slowDebuff = 0.75; // 25% slow
                 this.damageDebuff = 1.25; // 25% increased damage
             }
             applyDebuffs(allEnemies) {
                 for (const enemy of enemies) {
                     const dist = Math.hypot(this.x - enemy.x, this.y - enemy.y);
                     if (dist < this.range) {
                         enemy.isRevealed = true;
                         enemy.debuffs.speedMultiplier = Math.min(enemy.debuffs.speedMultiplier, this.slowDebuff);
                         enemy.debuffs.damageMultiplier = Math.max(enemy.debuffs.damageMultiplier, this.damageDebuff);
                     }
                 }
             }
             update(deltaTime) { /* This tower's logic is handled in the main update loop */ }
             draw() { super.draw(); this.drawRange(); }
             boostStats() { this.range += 22.5; }
             calculateDPS() { return "N/A"; }
        }
         class VortexTrap extends Tower {
             constructor(x, y) {
                 super(x, y);
                 this.range = 130;
                 this.cooldown = 19000; // 15s cooldown + 4s duration
                 this.vortexDuration = 4000;
                 // BALANCE CHANGE: Reduced base confusion duration from 4000ms to 2000ms
                 this.confusionDuration = 2000;
                 this.enemiesPassed = new Set();
                 this.lastVortexTime = -this.cooldown; // Ready to fire at the start
             }

             update(deltaTime) {
                 if (gameTime - this.lastVortexTime < this.cooldown) {
                     return; // On cooldown
                 }

                 let triggerEnemy = null;
                 for (const enemy of enemies) {
                     if (this.enemiesPassed.has(enemy)) continue;

                     const dist = Math.hypot(this.x - enemy.x, this.y - enemy.y);
                     if (dist < this.range) {
                         this.enemiesPassed.add(enemy);
                         if (this.enemiesPassed.size >= 3) {
                             triggerEnemy = enemy;
                             break;
                         }
                     }
                 }

                 if (triggerEnemy) {
                     effects.push(new VortexEffect(triggerEnemy.x, triggerEnemy.y, this.vortexDuration, this.confusionDuration));
                     this.lastVortexTime = gameTime;
                     this.enemiesPassed.clear();
                 }
             }

             boostStats() {
                 this.confusionDuration += 100; // 0.1 seconds
                 this.range += 2;
             }

             draw() {
                 super.draw(); // Draws the base tower
                 if (gameTime - this.lastVortexTime < this.cooldown) {
                     ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
                     ctx.beginPath();
                     const progress = (gameTime - this.lastVortexTime) / this.cooldown;
                     ctx.moveTo(this.x, this.y);
                     ctx.arc(this.x, this.y, 20, -Math.PI / 2, -Math.PI / 2 + (Math.PI * 2 * progress), false);
                     ctx.closePath();
                     ctx.fill();
                 }
             }

             calculateDPS() { return "N/A"; }
        }

        const TOWER_CLASSES = { Marine, MachineGun, Sniper, SuperMarine, A10, Flame, Cryo, Poison, Stun, Lightning, Laser, Support, Crippling, VortexTrap };

        class Enemy {
             constructor() {
                 this.x = path[0].x; this.y = path[0].y;
                 this.speed = 165 * Math.pow(1.024, wave - 1);
                 this.health = getBaseEnemyHealthForWave(wave);
                 this.maxHealth = this.health; this.pathIndex = 0; this.statusEffects = {};
                 this.debuffs = { speedMultiplier: 1, damageMultiplier: 1 };
                 this.isStealthed = false;
                 this.isRevealed = false;
                 this.rotation = 0; // For blind animation
             }
             applyStatus(type, duration, value) { this.statusEffects[type] = { expiry: gameTime + duration, value: value }; }
             update(deltaTime) {
                 if (this.statusEffects.confusion && gameTime < this.statusEffects.confusion.expiry) {
                     this.moveBackwards(deltaTime);
                     return; // Skip normal movement
                 }

                 let currentSpeed = this.speed * this.debuffs.speedMultiplier;
                 
                 if (this.statusEffects.blind && gameTime < this.statusEffects.blind.expiry) {
                     currentSpeed = 0;
                     this.rotation += 12 * deltaTime; // Spin speed (rads per second)
                 } else if (this.statusEffects.stun && gameTime < this.statusEffects.stun.expiry) {
                     currentSpeed = 0;
                 } else if (this.statusEffects.slow && gameTime < this.statusEffects.slow.expiry) {
                     currentSpeed *= this.statusEffects.slow.value;
                 }

                 if (this.statusEffects.burn && gameTime < this.statusEffects.burn.expiry) { this.takeDamage(this.statusEffects.burn.value * deltaTime, null); }
                 if (this.statusEffects.poison && gameTime < this.statusEffects.poison.expiry) { this.takeDamage(this.statusEffects.poison.value * deltaTime, null); }
                 
                 // Movement logic
                 const target = path[this.pathIndex + 1];
                 if (!target) { this.destroy(true); return; }
                 const dx = target.x - this.x; const dy = target.y - this.y;
                 const dist = Math.hypot(dx, dy);
                 const moveDistance = currentSpeed * deltaTime;
                 if (dist < moveDistance) { this.pathIndex++; } 
                 else { this.x += (dx / dist) * moveDistance; this.y += (dy / dist) * moveDistance; }
             }

             moveBackwards(deltaTime) {
                 let currentSpeed = (this.speed * this.debuffs.speedMultiplier) * 2.5; 
                 const target = path[this.pathIndex];
                 
                 if (!target || this.pathIndex === 0) {
                     return;
                 }

                 const dx = target.x - this.x;
                 const dy = target.y - this.y;
                 const dist = Math.hypot(dx, dy);
                 const moveDistance = currentSpeed * deltaTime;

                 if (dist < moveDistance) {
                     this.x = target.x;
                     this.y = target.y;
                     this.pathIndex--;
                 } else {
                     this.x += (dx / dist) * moveDistance;
                     this.y += (dy / dist) * moveDistance;
                 }
             }

             draw() {
                 if (this.isStealthed && !this.isRevealed) return;

                 ctx.save();
                 ctx.translate(this.x, this.y);
                 if (this.statusEffects.blind && gameTime < this.statusEffects.blind.expiry) {
                     ctx.rotate(this.rotation);
                 }
                 ctx.fillStyle = 'red';
                 ctx.fillRect(-10, -10, 20, 20);
                 if (this.statusEffects.slow && gameTime < this.statusEffects.slow.expiry) {
                     ctx.fillStyle = 'rgba(0,150,255,0.5)';
                     ctx.fillRect(-10, -10, 20, 20);
                 }
                 ctx.restore();

                 ctx.font = '16px "Courier New"';
                 ctx.textAlign = 'center';

                 if (this.statusEffects.confusion && gameTime < this.statusEffects.confusion.expiry) {
                     ctx.fillStyle = '#9B59B6'; ctx.fillText('???', this.x, this.y - 25);
                 } else if (this.statusEffects.blind && gameTime < this.statusEffects.blind.expiry) {
                     ctx.fillStyle = 'white'; ctx.fillText('BLIND', this.x, this.y - 25);
                 } else if (this.statusEffects.stun && gameTime < this.statusEffects.stun.expiry) {
                     ctx.fillStyle = 'yellow'; ctx.fillText('STUN', this.x, this.y - 25);
                 }
                 if (this.statusEffects.burn && gameTime < this.statusEffects.burn.expiry) {
                     ctx.fillStyle = 'orange'; ctx.fillText('BURN', this.x, this.y - 25);
                 }
                 if (this.statusEffects.poison && gameTime < this.statusEffects.poison.expiry) {
                     ctx.fillStyle = 'green'; ctx.fillText('POISON', this.x, this.y - 25);
                 }

                 ctx.fillStyle = 'darkred'; ctx.fillRect(this.x - 15, this.y - 20, 30, 5);
                 ctx.fillStyle = 'lime'; ctx.fillRect(this.x - 15, this.y - 20, 30 * (this.health / this.maxHealth), 5);
             }
             takeDamage(amount, source) { 
                 this.health -= amount * this.debuffs.damageMultiplier; 
                 if (this.health <= 0) { this.destroy(false, source); } 
             }
             destroy(reachedEnd, source) {
                 if (reachedEnd) {
                     lives--;
                 } else {
                     let moneyPerKill = 12.25 + Math.floor((wave - 1) / 5) * 1.5;
                     if (wave >= 25) {
                         moneyPerKill *= Math.pow(1.05, wave - 24);
                     }

                     money += moneyPerKill;
                     if (source) {
                         source.killCount++;
                     }
                 }
                 const index = enemies.indexOf(this);
                 if (index > -1) {
                     enemies.splice(index, 1);
                 }
             }
        }

        class BossEnemy extends Enemy {
             constructor(totalWaveHealth) {
                 super();
                 this.health = totalWaveHealth * 0.20;
                 this.maxHealth = totalWaveHealth * 0.20;
                 this.speed *= 0.50;
             }
             draw() {
                 if (this.isStealthed && !this.isRevealed) return;
                 ctx.save();
                 ctx.translate(this.x, this.y);
                 if (this.statusEffects.blind && gameTime < this.statusEffects.blind.expiry) {
                     ctx.rotate(this.rotation);
                 }
                 ctx.fillStyle = '#8E44AD';
                 ctx.strokeStyle = '#F1C40F';
                 ctx.lineWidth = 3;
                 ctx.fillRect(-20, -20, 40, 40);
                 ctx.strokeRect(-20, -20, 40, 40);
                 ctx.lineWidth = 1;
                 ctx.restore();

                 ctx.fillStyle = 'darkred'; ctx.fillRect(this.x - 25, this.y - 30, 50, 8);
                 ctx.fillStyle = 'lime'; ctx.fillRect(this.x - 25, this.y - 30, 50 * (this.health / this.maxHealth), 8);
             }
             destroy(reachedEnd, source) {
                 if (reachedEnd) {
                     lives -= 5;
                 } else {
                     const bossReward = (wave / 10) * 50;
                     money += bossReward;
                     if (source) {
                         source.killCount++;
                     }
                 }
                 const index = enemies.indexOf(this);
                 if (index > -1) {
                     enemies.splice(index, 1);
                 }
             }
        }

        class Ninja extends Enemy {
             constructor() {
                 super(); 
                 this.isStealthed = true;
             }
             draw() {
                 if (this.isStealthed && !this.isRevealed) return;

                 ctx.save();
                 ctx.translate(this.x, this.y);
                 if (this.statusEffects.blind && gameTime < this.statusEffects.blind.expiry) {
                     ctx.rotate(this.rotation);
                 }
                 
                 ctx.fillStyle = '#2C3E50'; // Dark ninja color
                 ctx.beginPath();
                 ctx.moveTo(0, -12);
                 ctx.lineTo(8, 0);
                 ctx.lineTo(5, 12);
                 ctx.lineTo(-5, 12);
                 ctx.lineTo(-8, 0);
                 ctx.closePath();
                 ctx.fill();

                 ctx.fillStyle = '#BDC3C7'; // Silver
                 ctx.fillRect(5, -15, 3, 15);
                 ctx.fillRect(2, -2, 9, 3);
                 
                 ctx.restore();

                 ctx.fillStyle = 'darkred'; ctx.fillRect(this.x - 15, this.y - 20, 30, 5);
                 ctx.fillStyle = 'lime'; ctx.fillRect(this.x - 15, this.y - 20, 30 * (this.health / this.maxHealth), 5);
             }
        }
        
        class Medic extends Enemy {
            constructor() {
                super();
                this.speed *= 0.5; // 50% of normal speed
                this.healRadius = 100;
                this.healCooldown = 2000; // 2 seconds
                this.lastHealTime = 0;
            }

            update(deltaTime) {
                super.update(deltaTime); // Handle movement

                if (gameTime - this.lastHealTime > this.healCooldown) {
                    this.lastHealTime = gameTime;
                    let healedSomeone = false;

                    for (const enemy of enemies) {
                        if (enemy === this || enemy instanceof BossEnemy || enemy instanceof Ninja) {
                            continue;
                        }

                        const dist = Math.hypot(this.x - enemy.x, this.y - enemy.y);
                        if (dist < this.healRadius && enemy.health < enemy.maxHealth) {
                            enemy.health += enemy.maxHealth * 0.10;
                            if (enemy.health > enemy.maxHealth) {
                                enemy.health = enemy.maxHealth;
                            }
                            healedSomeone = true;
                            effects.push(new HealEffect(enemy.x, enemy.y, 10));
                        }
                    }
                    
                    if (healedSomeone) {
                        effects.push(new HealEffect(this.x, this.y, this.healRadius, true));
                    }
                }
            }

            draw() {
                if (this.isStealthed && !this.isRevealed) return;

                ctx.save();
                ctx.translate(this.x, this.y);
                
                ctx.fillStyle = '#2ECC71'; // green body
                ctx.fillRect(-10, -10, 20, 20);
                ctx.fillStyle = '#fff'; // white cross
                ctx.fillRect(-2, -15, 4, 30);
                ctx.fillRect(-15, -2, 30, 4);

                ctx.restore();

                ctx.fillStyle = 'darkred'; ctx.fillRect(this.x - 15, this.y - 20, 30, 5);
                ctx.fillStyle = 'lime'; ctx.fillRect(this.x - 15, this.y - 20, 30 * (this.health / this.maxHealth), 5);
            }
        }

        class Splitter extends Enemy {
            constructor() {
                super();
                this.speed *= 0.6; // 60% of normal speed
            }

            destroy(reachedEnd, source) {
                if (reachedEnd) {
                    lives--;
                } else {
                    for (let i = 0; i < 5; i++) {
                        enemies.push(new SplitterSpawn(this.x, this.y, this.maxHealth, this.speed / 0.6));
                    }
                    let moneyPerKill = 12.25 + Math.floor((wave - 1) / 5) * 1.5;
                    if (wave >= 25) {
                        moneyPerKill *= Math.pow(1.05, wave - 24);
                    }
                    money += moneyPerKill;
                    if (source) {
                        source.killCount++;
                    }
                }
                const index = enemies.indexOf(this);
                if (index > -1) {
                    enemies.splice(index, 1);
                }
            }

            draw() {
                ctx.save();
                ctx.translate(this.x, this.y);
                ctx.fillStyle = '#9B59B6';
                ctx.beginPath();
                ctx.arc(0, 0, 12, 0, Math.PI * 2);
                ctx.fill();
                ctx.fillStyle = '#8E44AD';
                ctx.beginPath();
                ctx.arc(-5, -5, 4, 0, Math.PI * 2);
                ctx.fill();
                ctx.beginPath();
                ctx.arc(5, 5, 3, 0, Math.PI * 2);
                ctx.fill();
                ctx.restore();

                ctx.fillStyle = 'darkred'; ctx.fillRect(this.x - 15, this.y - 20, 30, 5);
                ctx.fillStyle = 'lime'; ctx.fillRect(this.x - 15, this.y - 20, 30 * (this.health / this.maxHealth), 5);
            }
        }

        class SplitterSpawn extends Enemy {
            constructor(x, y, originalHealth, originalSpeed) {
                super();
                this.x = x + Math.random() * 120 - 60; // spawn nearby
                this.y = y + Math.random() * 120 - 60;
                this.health = originalHealth * 0.2;
                this.maxHealth = originalHealth * 0.2;
                this.speed = originalSpeed * 1.2;
            }

            destroy(reachedEnd, source) {
                if (reachedEnd) {
                    lives--;
                } else {
                        if (source) {
                            source.killCount++;
                        }
                }
                const index = enemies.indexOf(this);
                if (index > -1) {
                    enemies.splice(index, 1);
                }
            }

            draw() {
                ctx.fillStyle = '#8E44AD';
                ctx.beginPath();
                ctx.arc(this.x, this.y, 6, 0, Math.PI * 2);
                ctx.fill();
            }
        }


        class Projectile {
             constructor(x, y, target, damage, owner) { 
                 this.x = x; this.y = y; this.target = target; this.damage = damage; 
                 this.speed = 1320; 
                 this.owner = owner; 
             }
             update(deltaTime) {
                 if (!this.target || this.target.health <= 0) { this.destroy(); return; }
                 const dx = this.target.x - this.x; const dy = this.target.y - this.y;
                 const dist = Math.hypot(dx, dy);
                 const moveDistance = this.speed * deltaTime;
                 if (dist < moveDistance) { this.hitTarget(); } 
                 else { this.x += (dx / dist) * moveDistance; this.y += (dy / dist) * moveDistance; }
             }
             draw() { ctx.fillStyle = 'yellow'; ctx.beginPath(); ctx.arc(this.x, this.y, 5, 0, Math.PI * 2); ctx.fill(); }
             destroy() { const index = projectiles.indexOf(this); if (index > -1) { projectiles.splice(index, 1); } }
             hitTarget() { this.target.takeDamage(this.damage, this.owner); this.destroy(); }
        }
        class SlowProjectile extends Projectile { constructor(x, y, target, damage, owner, level){ super(x, y, target, damage, owner); this.level = level; } hitTarget() { this.target.applyStatus('slow', 2000, 0.45); this.target.takeDamage(this.damage, this.owner); this.destroy(); } }
        class PoisonProjectile extends Projectile { constructor(x, y, target, damage, owner, level){ super(x, y, target, damage, owner); this.level = level; } hitTarget() { this.target.applyStatus('poison', 3000, 15 + (this.level * 5)); this.target.applyStatus('slow', 3000, 0.8); this.target.takeDamage(this.damage, this.owner); this.destroy(); } }
        
        class GameEffect {
             constructor(duration) { 
                 this.duration = duration;
                 this.expiry = gameTime + duration; 
             }
             update(deltaTime) { if (gameTime > this.expiry) this.destroy(); }
             destroy() { const index = effects.indexOf(this); if (index > -1) effects.splice(index, 1); }
        }
        class LaserEffect extends GameEffect {
             constructor(startX, startY, target) { super(50); this.startX = startX; this.startY = startY; this.target = target; }
             draw() { if(!this.target) return; ctx.strokeStyle = 'red'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(this.startX, this.startY); ctx.lineTo(this.target.x, this.target.y); ctx.stroke(); }
        }
        class LightningEffect extends GameEffect {
             constructor(startX, startY, target) { super(100); this.startX = startX; this.startY = startY; this.target = target; }
             draw() { if(!this.target) return; ctx.strokeStyle = 'cyan'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(this.startX, this.startY); ctx.lineTo(this.target.x, this.target.y); ctx.stroke(); }
        }
        class HealEffect extends GameEffect {
            constructor(x, y, radius, isAura = false) {
                super(isAura ? 500 : 250); 
                this.x = x;
                this.y = y;
                this.radius = radius;
                this.isAura = isAura;
            }

            draw() {
                const progress = (this.expiry - gameTime) / this.duration;
                ctx.save();
                ctx.globalAlpha = progress;
                ctx.strokeStyle = 'lime';
                ctx.lineWidth = this.isAura ? 3 : 2;
                ctx.beginPath();
                ctx.arc(this.x, this.y, this.radius * (1 - progress), 0, Math.PI * 2);
                ctx.stroke();
                ctx.restore();
            }
        }
        class BonusTextEffect extends GameEffect {
             constructor(text, x, y, duration = 5000) { 
                 super(duration);
                 this.text = text;
                 this.x = x;
                 this.y = y;
                 this.opacity = 1.0;
             }
             update(deltaTime) {
                 super.update(deltaTime);
                 this.y -= 82.5 * deltaTime; 
                 this.opacity = (this.expiry - gameTime) / this.duration; 
             }
             draw() {
                 ctx.save();
                 ctx.globalAlpha = this.opacity;
                 ctx.fillStyle = '#39FF14'; 
                 ctx.font = 'bold 45px "Courier New"'; 
                 ctx.textAlign = 'center';
                 ctx.shadowColor = 'black';
                 ctx.shadowBlur = 5;
                 ctx.fillText(this.text, this.x, this.y);
                 ctx.restore();
             }
        }
        class VortexEffect extends GameEffect {
            constructor(x, y, duration, confusionDuration) {
                super(duration);
                this.x = x;
                this.y = y;
                this.radius = 40;
                this.rotation = 0;
                this.confusionDuration = confusionDuration;
                this.affectedEnemies = new Set();
            }

            update(deltaTime) {
                super.update(deltaTime);
                this.rotation += 4 * deltaTime;

                for (const enemy of enemies) {
                    if (this.affectedEnemies.has(enemy)) continue;

                    const dist = Math.hypot(this.x - enemy.x, this.y - enemy.y);
                    if (dist < this.radius) {
                        enemy.applyStatus('confusion', this.confusionDuration);
                        this.affectedEnemies.add(enemy);
                    }
                }
            }

            draw() {
                const progress = (this.expiry - gameTime) / this.duration;
                const currentRadius = Math.max(0, this.radius * (1 - Math.abs(0.5 - progress) * 2));

                ctx.save();
                ctx.translate(this.x, this.y);
                ctx.rotate(this.rotation);
                ctx.globalAlpha = 0.7 * progress;
                
                ctx.strokeStyle = '#9B59B6';
                ctx.lineWidth = 4;
                ctx.beginPath();
                ctx.arc(0, 0, currentRadius, 0, Math.PI * 1.5);
                ctx.stroke();
                
                ctx.strokeStyle = '#8E44AD';
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.arc(0, 0, currentRadius * 0.6, Math.PI, Math.PI * 2.5);
                ctx.stroke();

                ctx.restore();
            }
        }

        function calculateEnemiesForWave(currentWave) {
            if (currentWave <= 0) return 0;
            if (currentWave === 1) return 5;
            
            let enemies = 5;
            for (let i = 2; i <= currentWave; i++) {
                const increment = Math.floor((i - 1) / 20) + 1;
                enemies += increment;
            }
            return enemies;
        }

        function spawnWave() {
            if (gameIsOver) return;
            wave++;
            isWaveInProgress = true;
            startWaveBtn.disabled = true;

            waveSpawner.queue = []; 
            const numEnemies = calculateEnemiesForWave(wave);
            const isBossWave = wave % 10 === 0;
            let totalWaveHealthForBoss = 0;

            for (let i = 0; i < numEnemies; i++) {
                waveSpawner.queue.push({ type: 'Enemy', time: i * 0.5 });
                if (isBossWave) {
                    totalWaveHealthForBoss += getBaseEnemyHealthForWave(wave);
                }
            }

            let numNinjas = NINJA_SPAWN_WAVES[wave] || (wave >= 50 ? 10 : 0);
            for (let i = 0; i < numNinjas; i++) {
                waveSpawner.queue.push({ type: 'Ninja', time: (i * 0.75) + 2.0 });
            }

            if (wave >= 10) {
                const numMedics = Math.floor((wave - 6) / 4);
                for (let i = 0; i < numMedics; i++) {
                    const spawnTime = Math.random() * (numEnemies * 0.5);
                    waveSpawner.queue.push({ type: 'Medic', time: spawnTime });
                }
            }

            if (wave >= 15) {
                let numSplitters = Math.floor((wave - 11) / 4);
                if (wave > 30) {
                    numSplitters *= 2; 
                }
                 for (let i = 0; i < numSplitters; i++) {
                    const spawnTime = Math.random() * (numEnemies * 0.5);
                    waveSpawner.queue.push({ type: 'Splitter', time: spawnTime });
                }
            }

            if (isBossWave) {
                const minSpawnIndex = Math.floor(numEnemies * 0.25);
                const maxSpawnIndex = Math.floor(numEnemies * 0.75);
                const bossSpawnIndex = Math.floor(Math.random() * (maxSpawnIndex - minSpawnIndex + 1)) + minSpawnIndex;
                const bossSpawnTime = bossSpawnIndex * 0.5; 
                waveSpawner.queue.push({ type: 'Boss', health: totalWaveHealthForBoss, time: bossSpawnTime });
            }

            waveSpawner.queue.sort((a, b) => a.time - b.time);

            waveSpawner.timer = 0; 
            waveSpawner.active = true;
        }

        function updateSpawner(deltaTime) {
            if (!waveSpawner.active) return;

            waveSpawner.timer += deltaTime;

            while (waveSpawner.queue.length > 0 && waveSpawner.timer >= waveSpawner.queue[0].time) {
                const spawnInfo = waveSpawner.queue.shift(); 
                if (gameIsOver) continue;

                switch (spawnInfo.type) {
                    case 'Enemy': enemies.push(new Enemy()); break;
                    case 'Ninja': enemies.push(new Ninja()); break;
                    case 'Boss': enemies.push(new BossEnemy(spawnInfo.health)); break;
                    case 'Medic': enemies.push(new Medic()); break;
                    case 'Splitter': enemies.push(new Splitter()); break;
                    case 'SplitterSpawn': enemies.push(new SplitterSpawn()); break;
                }
            }

            if (waveSpawner.queue.length === 0) {
                waveSpawner.active = false;
            }
        }
        
        function gameOver() {
            gameIsOver = true;
            ctx.fillStyle = 'rgba(0, 0, 0, 0.7)'; ctx.fillRect(0, 0, canvas.width, canvas.height);
            ctx.fillStyle = 'white'; ctx.font = '50px "Courier New"'; ctx.textAlign = 'center';
            ctx.fillText('GAME OVER', canvas.width / 2, canvas.height / 2);
            ctx.font = '20px "Courier New"'; ctx.fillText(`You survived ${wave} waves!`, canvas.width / 2, canvas.height / 2 + 40);
            restartBtn.style.display = 'inline-block';
            startWaveBtn.style.display = 'none';
            sellTowerBtn.style.display = 'none';
            upgradeTowerBtn.style.display = 'none';
        }

        function drawPathAndLabels() {
            ctx.strokeStyle = '#444'; ctx.lineWidth = pathWidth;
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';
            ctx.beginPath(); ctx.moveTo(path[0].x, path[0].y);
            for (let i = 1; i < path.length; i++) { ctx.lineTo(path[i].x, path[i].y); }
            ctx.stroke(); ctx.lineWidth = 1;
            ctx.font = '30px "Courier New"'; ctx.fillStyle = 'rgba(0, 255, 0, 0.5)';
            ctx.textAlign = 'center'; ctx.fillText('START', path[0].x + 50, path[0].y);
            ctx.fillStyle = 'rgba(255, 0, 0, 0.5)';
            const finishPoint = path[path.length - 1];
            ctx.fillText('FINISH', finishPoint.x - 60, finishPoint.y);
        }

        function update(currentTime = 0) {
            let deltaTime = (currentTime - lastTime) / 1000; 
            lastTime = currentTime;
            
            if (isPaused) {
                requestAnimationFrame(update);
                return;
            }

            deltaTime *= gameSpeed;
            gameTime += deltaTime * 1000;

            if (lives <= 0 && !gameIsOver) gameOver();
            
            if (!gameIsOver) {
                updateSpawner(deltaTime);

                ctx.clearRect(0, 0, canvas.width, canvas.height);
                
                if (battlefieldBackground) {
                    ctx.drawImage(battlefieldBackground, 0, 0);
                }
                
                drawPathAndLabels();

                enemies.forEach(enemy => {
                    enemy.debuffs = { speedMultiplier: 1, damageMultiplier: 1 };
                    enemy.isRevealed = false;
                });

                towers.forEach(tower => {
                    if (tower instanceof Support) {
                        tower.applyBuffs(towers);
                    }
                    if (tower instanceof Crippling) {
                        tower.applyDebuffs(enemies);
                    }
                });

                // These objects always update and draw
                [...towers, ...projectiles, ...effects].forEach(o => {
                    if (o.update) o.update(deltaTime);
                    if (o.draw) o.draw();
                });

                // Enemies only update when the wave is active, but are always drawn
                enemies.forEach(enemy => {
                    if (gameStarted) {
                        if (enemy.update) enemy.update(deltaTime);
                    }
                    if (enemy.draw) enemy.draw();
                });

                if (gameStarted && isWaveInProgress && enemies.length === 0 && !waveSpawner.active) {
                    isWaveInProgress = false;
                    startWaveBtn.disabled = false;
                    
                    if (wave === 29) {
                        effects.push(new BonusTextEffect(`WARNING: Ninjas arrive on Wave 30!`, canvas.width / 2, canvas.height / 2 - 40));
                        effects.push(new BonusTextEffect(`Build Crippling Towers to reveal them!`, canvas.width / 2, canvas.height / 2));
                    }

                    money += 100;
                    effects.push(new BonusTextEffect(`+$100 Wave Clear!`, canvas.width / 2, canvas.height / 2 + 40));

                    let milestoneBonus = 0;
                    let bonusMessage = "";
                    if (wave === 50) { milestoneBonus = 20000; bonusMessage = `+$${milestoneBonus.toFixed(0)} WAVE 50 BONUS!`; } 
                    else if (wave === 40) { milestoneBonus = 10000; bonusMessage = `+$${milestoneBonus.toFixed(0)} WAVE 40 BONUS!`; } 
                    else if (wave === 35) { milestoneBonus = 5000; bonusMessage = `+$${milestoneBonus.toFixed(0)} WAVE 35 BONUS!`; } 
                    else if (wave > 35) { 
                        milestoneBonus = 1500 * Math.pow(1.05, wave - 36);
                        bonusMessage = `+$${milestoneBonus.toFixed(0)} High-Wave Bonus!`; 
                    }

                    if (milestoneBonus > 0) {
                        money += milestoneBonus;
                        effects.push(new BonusTextEffect(bonusMessage, canvas.width / 2, canvas.height / 2));
                        if (chaChingSynth) {
                            const now = Tone.now();
                            chaChingSynth.triggerAttackRelease('C5', '16n', now);
                            chaChingSynth.triggerAttackRelease('E5', '16n', now + 0.1);
                            chaChingSynth.triggerAttackRelease('G5', '16n', now + 0.2);
                            chaChingSynth.triggerAttackRelease('C6', '16n', now + 0.3);
                        }
                    }
                    
                    startWaveBtn.textContent = `Start Wave ${wave + 1}`;
                }
            }

            waveEl.textContent = `Wave: ${wave}`;
            moneyEl.textContent = `Money: $${money.toFixed(2)}`;
            livesEl.textContent = `Lives: ${lives}`;
            if (placingTowerType) {
                const img = towerAssets[placingTowerType];
                const towerProto = new TOWER_CLASSES[placingTowerType](0,0);
                if (img) {
                    ctx.globalAlpha = 0.5;
                    ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
                    ctx.beginPath();
                    ctx.arc(mouseX, mouseY, towerProto.range, 0, Math.PI * 2);
                    ctx.stroke();

                    // CHANGE: Use the new isPlacementInvalid function to determine if the red circle should be drawn.
                    if (isPlacementInvalid(mouseX, mouseY, placingTowerType)) {
                        ctx.fillStyle = 'rgba(255, 0, 0, 0.5)';
                        ctx.beginPath();
                        ctx.arc(mouseX, mouseY, 20, 0, Math.PI * 2);
                        ctx.fill();
                    }
                    ctx.drawImage(img, mouseX - 20, mouseY - 20, 40, 40);
                    ctx.globalAlpha = 1.0;

                    // CHANGE: Draw the placement distance line for the second VortexTrap.
                    if (placingTowerType === 'VortexTrap') {
                        const vortexTowers = towers.filter(t => t instanceof VortexTrap);
                        if (vortexTowers.length === 1) {
                            const firstTrap = vortexTowers[0];
                            const dist = Math.hypot(firstTrap.x - mouseX, firstTrap.y - mouseY);
                            // CHANGE: Increased max distance for VortexTrap.
                            const maxDist = 215;
                            const lineColor = dist <= maxDist ? 'rgba(0, 255, 0, 0.7)' : 'rgba(255, 0, 0, 0.7)';
                            
                            ctx.save();
                            ctx.beginPath();
                            ctx.moveTo(firstTrap.x, firstTrap.y);
                            ctx.lineTo(mouseX, mouseY);
                            ctx.strokeStyle = lineColor;
                            ctx.lineWidth = 2;
                            ctx.setLineDash([5, 5]); // Dashed line for style
                            ctx.stroke();
                            ctx.restore();
                        }
                    }
                }
            }
            
            updateControlButtons();

            requestAnimationFrame(update);
        }
        
        startWaveBtn.addEventListener('click', () => {
            initAudio(); 
            if (!isWaveInProgress) {
                if (!gameStarted) gameStarted = true;
                spawnWave();
            }
        });

        restartBtn.addEventListener('click', () => location.reload());
        
        sellTowerBtn.addEventListener('click', () => {
            if (selectedTower) {
                let sellValue = selectedTower.totalInvestedCost * 0.30;
                if (!isWaveInProgress && selectedTower.purchasedOnWave === wave) {
                    sellValue = selectedTower.totalInvestedCost;
                }
                money += sellValue;
                
                const index = towers.indexOf(selectedTower);
                if (index > -1) {
                    towers.splice(index, 1);
                }
                
                selectedTower = null;
                updateControlButtons();
            }
        });

        upgradeTowerBtn.addEventListener('click', () => {
            if (selectedTower) {
                selectedTower.upgrade();
                updateControlButtons();
            }
        });

        // CHANGE: Renamed function to isPlacementInvalid and added logic for VortexTrap distance.
        function isPlacementInvalid(x, y, type) {
            // Check for collision with the path
            for (let i = 0; i < path.length - 1; i++) {
                const p1 = path[i];
                const p2 = path[i+1];
                const dx = p2.x - p1.x;
                const dy = p2.y - p1.y;
                const lenSq = dx*dx + dy*dy;
                if (lenSq === 0) continue;
                const t = Math.max(0, Math.min(1, ((x - p1.x) * dx + (y - p1.y) * dy) / lenSq));
                const closestX = p1.x + t * dx;
                const closestY = p1.y + t * dy;
                const distSq = (x - closestX)**2 + (y - closestY)**2;
                if (distSq < (pathWidth/2 + 20)**2) { 
                    return true; // Invalid: too close to path
                }
            }

            // Check for collision with other towers
            for (const tower of towers) {
                const dist = Math.hypot(x - tower.x, y - tower.y);
                if (dist < 40) { 
                    return true; // Invalid: too close to another tower
                }
            }

            // CHANGE: Add specific placement rule for the second VortexTrap
            if (type === 'VortexTrap') {
                const vortexTowers = towers.filter(t => t instanceof VortexTrap);
                if (vortexTowers.length === 1) {
                    const firstTrap = vortexTowers[0];
                    const dist = Math.hypot(firstTrap.x - x, firstTrap.y - y);
                    // CHANGE: Increased max distance for VortexTrap.
                    if (dist > 215) {
                        return true; // Invalid: too far from the first trap
                    }
                }
            }

            return false; // Placement is valid
        }


        function updateControlButtons() {
            document.querySelectorAll('.tower-svg-card').forEach(card => {
                const type = card.dataset.type;
                const spec = TOWER_SPECS[type];
                if (money < spec.cost) {
                    card.classList.add('disabled');
                } else {
                    card.classList.remove('disabled');
                }

                if (placingTowerType === type) {
                    card.classList.add('selected');
                } else {
                    card.classList.remove('selected');
                }
            });
            
            if (selectedTower) {
                sellTowerBtn.disabled = false;
                const upgradeCost = selectedTower.getNextUpgradeCost();
                if (selectedTower.level >= 5) {
                    upgradeTowerBtn.disabled = true;
                    upgradeTowerBtn.textContent = 'Max Level';
                } else {
                    upgradeTowerBtn.textContent = `Upgrade ($${Math.floor(upgradeCost)})`;
                    upgradeTowerBtn.disabled = money < upgradeCost;
                }
                towerStatsPanel.style.display = 'block';
                statsTowerName.textContent = selectedTower.constructor.name;
                statsDps.textContent = selectedTower.calculateDPS();
                statsKills.textContent = selectedTower.killCount;
                
                let sellValue = selectedTower.totalInvestedCost * 0.30;
                if (!isWaveInProgress && selectedTower.purchasedOnWave === wave) {
                    sellValue = selectedTower.totalInvestedCost;
                }
                statsSell.textContent = sellValue.toFixed(2);

            } else {
                sellTowerBtn.disabled = true;
                upgradeTowerBtn.disabled = true;
                upgradeTowerBtn.textContent = 'Upgrade';
                statsTowerName.textContent = 'No Tower Selected';
                statsDps.textContent = '--';
                statsKills.textContent = '--';
                statsSell.textContent = '--';
            }
        }

        canvas.addEventListener('click', (e) => {
            if (gameIsOver) return;
            initAudio(); 

            const rect = canvas.getBoundingClientRect();
            const scaleX = canvas.width / rect.width;
            const scaleY = canvas.height / rect.height;
            const clickX = (e.clientX - rect.left) * scaleX;
            const clickY = (e.clientY - rect.top) * scaleY;

            if (placingTowerType) {
                if (placingTowerType === 'Crippling') {
                    const cripplingTowerCount = towers.filter(t => t instanceof Crippling).length;
                    if (cripplingTowerCount >= 4) {
                        effects.push(new BonusTextEffect('Max Crippling Towers (4) reached!'));
                        return;
                    }
                }

                if (placingTowerType === 'VortexTrap') {
                    const vortexTowerCount = towers.filter(t => t instanceof VortexTrap).length;
                    if (vortexTowerCount >= 2) {
                        effects.push(new BonusTextEffect('Max Vortex Traps (2) reached!'));
                        return;
                    }
                }

                // CHANGE: Use the new isPlacementInvalid function for the main check.
                if (isPlacementInvalid(clickX, clickY, placingTowerType)) { 
                    // Add specific user feedback for the VortexTrap distance rule
                    if (placingTowerType === 'VortexTrap') {
                        const vortexTowers = towers.filter(t => t instanceof VortexTrap);
                        if (vortexTowers.length === 1) {
                            const dist = Math.hypot(vortexTowers[0].x - clickX, vortexTowers[0].y - clickY);
                            // CHANGE: Increased max distance for VortexTrap.
                            if (dist > 215) {
                                effects.push(new BonusTextEffect('Too far from first trap!', clickX, clickY - 30, 2000));
                            }
                        }
                    }
                    return; 
                }
                money -= placingTowerCost;
                const TowerClass = TOWER_CLASSES[placingTowerType];
                if (TowerClass) {
                    towers.push(new TowerClass(clickX, clickY));
                }
                placingTowerType = null;
                placingTowerCost = 0;
                updateControlButtons(); 
                return;
            }

            let towerClicked = false;
            for (const tower of towers) {
                const dist = Math.hypot(clickX - tower.x, clickY - tower.y);
                if (dist < 20) {
                    selectedTower = tower;
                    towerClicked = true;
                    
                    placingTowerType = null; 
                    document.querySelectorAll('.tower-svg-card').forEach(c => c.classList.remove('selected'));

                    break;
                }
            }

            if (!towerClicked) {
                selectedTower = null;
            }
            updateControlButtons();
        });

        canvas.addEventListener('mousemove', (e) => {
            const rect = canvas.getBoundingClientRect();
            const scaleX = canvas.width / rect.width;
            const scaleY = canvas.height / rect.height;
            mouseX = (e.clientX - rect.left) * scaleX;
            mouseY = (e.clientY - rect.top) * scaleY;
        });

        // GUIDE REWORK: This function is now completely different.
        function populateGuideData() {
            let towerHTML = '<h3>Tower Specifications</h3>';
            let enemyHTML = '<h3>Enemy Intelligence</h3>';

            // Generate Tower Details
            Object.keys(TOWER_CLASSES).forEach(towerName => {
                const tower = new TOWER_CLASSES[towerName](-100, -100);
                const spec = TOWER_SPECS[towerName];
                towerHTML += `
                    <h4>${towerName} - Cost: $${spec.cost}</h4>
                    <p><em>${spec.desc}</em></p>
                    <ul>
                        <li><strong>Damage:</strong> ${tower.damage || 'N/A'}</li>
                        <li><strong>Fire Rate:</strong> ${tower.fireRate || 'N/A'}</li>
                        <li><strong>Range:</strong> ${tower.range || 'N/A'}</li>
                        <li><strong>DPS (Lvl 1):</strong> ${tower.calculateDPS()}</li>
                        <li><strong>Special:</strong> ${getTowerSpecial(towerName, tower)}</li>
                        <li><strong>Upgrade Path:</strong> ${getTowerUpgradePath(towerName)}</li>
                    </ul>
                    <hr>
                `;
            });

            // Generate Enemy Details
            enemyHTML += `
                <h4>Standard Enemy</h4>
                <p>The backbone of the invading force. They have no special abilities, but their health and speed increase with every wave. Don't underestimate them in large numbers.</p>
                <hr>
                <h4>Boss</h4>
                <p>Appears every 10 waves. A massive unit with significantly more health than standard enemies, but moves slower. Defeating one yields a large cash bonus. Letting one through costs 5 lives.</p>
                <hr>
                <h4>Medic</h4>
                <p>Appears from Wave 10. Moves slowly and periodically heals all non-Boss, non-Ninja enemies within its radius. They are high-priority targets; take them out before they can undo your damage.</p>
                <hr>
                <h4>Splitter</h4>
                <p>Appears from Wave 15. When defeated, it splits into 5 smaller, faster versions of itself with 20% of the original's health. Area-of-effect towers like the Flame or Lightning tower are effective at clearing the spawns.</p>
                <hr>
                <h4>Ninja</h4>
                <p>Appears from Wave 30. This dangerous enemy is permanently stealthed and cannot be targeted by most towers. It must be revealed by a <strong>Crippling Tower's</strong> aura to be attacked. They are a primary threat in the late game.</p>
            `;

            towerGuideTab.innerHTML = towerHTML;
            enemyGuideTab.innerHTML = enemyHTML;
        }

        function getTowerSpecial(name, tower) {
            switch(name) {
                case 'Flame': return 'Attacks in a cone, applying a burn that deals damage over time.';
                case 'Cryo': return 'Projectiles slow enemies by 55% for 2 seconds.';
                case 'Poison': return 'Projectiles apply a poison that deals damage over time and slows by 20%.';
                case 'Stun': return `Has a ${25 + (tower.level * 2)}% chance on hit to stun the target for 1 second.`;
                case 'Lightning': return `Attacks chain to ${4 + tower.level} additional targets, with each jump dealing 30% less damage.`;
                case 'Laser': return `Constant damage beam. Has an 8% chance per tick to blind the target for 0.75 seconds, stopping it completely.`;
                case 'Support': return `Provides an aura that buffs nearby towers' damage, range, and fire rate. Does not attack.`;
                case 'Crippling': return 'Provides a large aura that reveals stealthed Ninjas, slows all enemies by 25%, and makes them take 25% more damage. Does not attack.';
                // GUIDE REWORK: Added the strategic tip for the Vortex Trap.
                case 'VortexTrap': return 'Triggers after 3 enemies pass over it, creating a vortex that confuses enemies in an area, causing them to walk backwards for 2 seconds. Has a long cooldown. <strong>Pro Tip:</strong> A single trap will only cause enemies to briefly stutter. Placing a second trap further down the path will cause enemies caught by the second trap to fully backtrack towards the first one, creating a powerful defensive loop.';
                default: return 'Standard single-target damage.';
            }
        }

        function getTowerUpgradePath(name) {
             switch(name) {
                case 'Marine': return 'Increases Damage and Fire Rate.';
                case 'MachineGun': return 'Greatly increases Fire Rate.';
                case 'Sniper': return 'Greatly increases Damage and slightly increases Range.';
                case 'SuperMarine': return 'Increases Damage and Fire Rate.';
                case 'A10': return 'Increases Damage and Fire Rate.';
                case 'Flame': return 'Increases Damage and Range.';
                case 'Cryo': return 'Increases Range.';
                case 'Poison': return 'Increases Damage.';
                case 'Stun': return 'Increases Damage, Fire Rate, and Stun Chance.';
                case 'Lightning': return 'Increases Damage and number of chain targets.';
                case 'Laser': return 'Increases Damage per second.';
                case 'Support': return 'Increases aura Range and the power of its buffs.';
                case 'Crippling': return 'Increases aura Range.';
                case 'VortexTrap': return 'Slightly increases confusion duration and trigger range.';
                default: return 'N/A';
            }
        }

        guideBtn.addEventListener('click', () => {
            guideModal.style.display = 'block';
        });
        closeGuideBtn.addEventListener('click', () => {
            guideModal.style.display = 'none';
        });
        window.addEventListener('click', (event) => {
            if (event.target == guideModal) {
                guideModal.style.display = 'none';
            }
        });

        // GUIDE REWORK: Add event listeners for the new tabs
        document.querySelectorAll('.guide-tab-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('.guide-tab-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');

                // Hide all content tabs by directly manipulating their style.
                // This correctly overrides the inline styles set in the JSX.
                document.querySelectorAll('.guide-tab-content').forEach(content => {
                    if (content instanceof HTMLElement) {
                        content.style.display = 'none';
                    }
                });

                // Show the correct tab by its ID.
                const tabId = `guide-tab-${btn.dataset.tab}`;
                const activeTab = document.getElementById(tabId);
                if (activeTab) {
                    activeTab.style.display = 'block';
                }
            });
        });


        // --- Pause Logic ---
        function drawPauseScreen() {
            ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            ctx.fillStyle = 'white';
            ctx.font = '50px "Courier New"';
            ctx.textAlign = 'center';
            ctx.fillText('PAUSED', canvas.width / 2, canvas.height / 2);
        }

        function togglePause() {
            isPaused = !isPaused;
            if (isPaused) {
                pauseBtn.textContent = 'Resume';
                drawPauseScreen();
            } else {
                pauseBtn.textContent = 'Pause';
                lastTime = performance.now(); // Reset time to prevent jump
                requestAnimationFrame(update); // Restart the loop
            }
        }

        pauseBtn.addEventListener('click', togglePause);

        // --- Auto-Pause Logic ---
        document.addEventListener('visibilitychange', () => {
            if (document.hidden && !isPaused) {
                togglePause();
            }
        });

        speedToggleBtn.addEventListener('click', () => {
            if (gameSpeed === 1) {
                gameSpeed = 2;
                speedToggleKnob.setAttribute('transform', 'translate(54, 0)');
                speedText1x.setAttribute('fill', '#666');
                speedText2x.setAttribute('fill', '#F1C40F');
            } else {
                gameSpeed = 1;
                speedToggleKnob.setAttribute('transform', 'translate(4, 0)');
                speedText1x.setAttribute('fill', '#F1C40F');
                speedText2x.setAttribute('fill', '#666');
            }
        });
        
        // Initial population of the shop
        populateShop();
    }, []);

    return (
        <>
            <Script src="https://cdnjs.cloudflare.com/ajax/libs/tone/14.7.77/Tone.js" strategy="lazyOnload" />
            <div className={styles.appContainer}>
                <div className={styles.gameContainer} ref={gameContainerRef}>
                    <div className={styles.titleContainer}>
                        <h1>Flat Tower Defense</h1>
                        <svg ref={guideBtnRef} width="100" height="40" viewBox="0 0 100 40" className={styles.guideBtn}>
                            <rect x="1" y="1" width="98" height="38" rx={5} fill="#8D6E63" stroke="#6D4C41" strokeWidth="2" />
                            <text x="50" y="25" textAnchor="middle" fill="white" fontFamily="'Courier New', monospace" fontSize="16">Guide</text>
                        </svg>
                    </div>
                    <div className={styles.playerStatsContainer}>
                        <div ref={moneyRef} className={styles.moneyDisplay}>Money: $100.00</div>
                        <div ref={waveRef} className={styles.waveDisplay}>Wave: 0</div>
                        <div ref={livesRef} className={styles.livesDisplay}>Lives: 20</div>
                    </div>
                    <canvas ref={canvasRef} />
                    <div id="game-controls" className={styles.gameControls}>
                        <div id="tower-stats" className={styles.towerStats} ref={towerStatsPanelRef}>
                            <h4 ref={statsTowerNameRef}>No Tower Selected</h4>
                            <p>DPS: <span ref={statsDpsRef}>--</span></p>
                            <p>Kills: <span ref={statsKillsRef}>--</span></p>
                            <p>Sell Value: $<span ref={statsSellRef}>--</span></p>
                        </div>
                        <button ref={startWaveBtnRef}>Start Wave 1</button>
                        <button ref={pauseBtnRef} style={{ backgroundColor: '#8D6E63' }}>Pause</button>
                        <svg ref={speedToggleBtnRef} width="100" height="40" viewBox="0 0 100 40" style={{ cursor: 'pointer' }}>
                            <defs><linearGradient id="speed-bg-grad-10" x1="0%" y1="0%" x2="0%" y2="100%"><stop offset="0%" style={{ stopColor: '#333', stopOpacity: 1 }} /><stop offset="100%" style={{ stopColor: '#111', stopOpacity: 1 }} /></linearGradient></defs>
                            <rect x="1" y="1" width="98" height="38" rx={19} fill="url(#speed-bg-grad-10)" stroke="#555" strokeWidth="2" />
                            <text ref={speedText1xRef} x="25" y="26" textAnchor="middle" fontFamily="'Courier New', monospace" fontSize="16" fill="#F1C40F" style={{ transition: 'fill 0.2s' }}>1x</text>
                            <text ref={speedText2xRef} x="75" y="26" textAnchor="middle" fontFamily="'Courier New', monospace" fontSize="16" fill="#666" style={{ transition: 'fill 0.2s' }}>2x</text>
                            <g ref={speedToggleKnobRef} transform="translate(4, 0)" style={{ transition: 'transform 0.2s ease-in-out' }}><rect x="0" y="4" width="42" height="32" rx={16} fill="none" stroke="#F1C40F" strokeWidth="2" /></g>
                        </svg>
                        <button ref={sellTowerBtnRef} disabled style={{ backgroundColor: '#f44336' }}>Sell Tower</button>
                        <button ref={upgradeTowerBtnRef} disabled style={{ backgroundColor: '#3498DB' }}>Upgrade</button>
                        <button ref={restartBtnRef} style={{ display: 'none', backgroundColor: '#E67E22' }}>Restart Game</button>
                    </div>
                </div>
                <div className={styles.towerShop}>
                    <h2>Tower Shop</h2>
                    <div id="tower-card-container" ref={towerCardContainerRef} className={styles.towerCardContainer}></div>
                </div>
            </div>
            <div ref={guideModalRef} className={styles.guideModal}>
                <div className={styles.guideContent}>
                    <span ref={closeGuideBtnRef} className={styles.closeGuideBtn}>&times;</span>
                    <h2>Player Guide</h2>
                    <div ref={guideTabsContainerRef} style={{ display: 'flex', borderBottom: '2px solid #fff', marginBottom: '15px' }}>
                        <button className="guide-tab-btn active" data-tab="basics">The Basics</button>
                        <button className="guide-tab-btn" data-tab="towers">Tower Specs</button>
                        <button className="guide-tab-btn" data-tab="enemies">Enemy Intel</button>
                    </div>
                    <div id="guide-tab-basics" className="guide-tab-content" style={{display: 'block'}}>
                         {/* Full guide content from your original file goes here */}
                        <h3>The Basics</h3>
                        <p><strong>Goal:</strong> Stop the enemies from reaching the end of the path! Each enemy that gets through costs you a life. If you run out of lives, it's game over.</p>
                        <p><strong>Earning Money:</strong> You get money for every enemy you defeat and a bonus for clearing a wave. Use this money to build and upgrade towers.</p>
                        <p><strong>Building & Upgrading:</strong> Select a tower from the shop on the right. Click on any open battlefield area to build it. To upgrade or sell a tower, click on it on the battlefield and use the buttons at the bottom.</p>
                        <h3>Pro Tips for Victory</h3>
                        <p><strong>Create Kill Zones:</strong> Place your high-damage towers (like Snipers and Machine Guns) where they can cover long, straight sections of the path. This maximizes their firing time.</p>
                        <p><strong>Synergy is Key:</strong> Combine towers for powerful effects. A <strong>Cryo Tower</strong> slowing enemies down in front of a powerful <strong>SuperMarine</strong> is far more effective than either tower alone.</p>
                        <p><strong>The Ninja Menace:</strong> Starting on wave 30, invisible <strong>Ninja</strong> enemies will appear. They are tough and cannot be targeted unless they are within the range of a <strong>Crippling Tower</strong>. You MUST build these to survive the late game!</p>
                        <p><strong>Crippling Aura:</strong> The Crippling Tower is essential. Its aura not only reveals Ninjas but also slows all enemies and makes them take 25% more damage from your other towers. Place them strategically to cover key areas.</p>
                    </div>
                    <div id="guide-tab-towers" className="guide-tab-content" ref={towerGuideTabRef} style={{ display: 'none' }}></div>
                    <div id="guide-tab-enemies" className="guide-tab-content" ref={enemyGuideTabRef} style={{ display: 'none' }}></div>
                </div>
            </div>
        </>
    );
};

export default FlatTDPage;