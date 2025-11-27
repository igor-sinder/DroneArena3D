import React, { useState, useRef, forwardRef, useImperativeHandle } from 'react';
import { Canvas, useThree, useFrame } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera, Environment, ContactShadows } from '@react-three/drei';
import { Loader2, Wand2, RefreshCw, Camera, Video, Download } from 'lucide-react';
import * as THREE from 'three';

import { ArenaStructure } from './components/Environment';
import { ObstacleRenderer } from './components/Obstacles';
import { generateCourseLayout } from './services/geminiService';
import { ObstacleData, ObstacleType } from './types';

const INITIAL_OBSTACLES: ObstacleData[] = [
  { id: '1', type: ObstacleType.LANDING_PAD, position: [0, 0.1, 0], rotation: [0, 0, 0], description: "Start" },
  { id: '2', type: ObstacleType.GATE, position: [0, 0, -2], rotation: [0, 0, 0] },
  { id: '3', type: ObstacleType.HOOP, position: [0, 2, 2], rotation: [0, 0, 0] },
];

interface SceneDirectorHandle {
  takeScreenshot: () => void;
  record360: () => void;
}

const SceneDirector = forwardRef<SceneDirectorHandle, { onRecordingStatus: (status: boolean) => void }>(
  ({ onRecordingStatus }, ref) => {
    const { gl, camera } = useThree();
    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const chunksRef = useRef<Blob[]>([]);
    const recordingRef = useRef(false);
    const angleRef = useRef(0);
    
    // Animation constants for 360 video
    const RADIUS = 14;
    const HEIGHT = 6;
    const DURATION_SEC = 8; 
    const FPS = 60;
    const TOTAL_FRAMES = DURATION_SEC * FPS;
    const ANGLE_PER_FRAME = (2 * Math.PI) / TOTAL_FRAMES;

    useImperativeHandle(ref, () => ({
      takeScreenshot: () => {
        // Force a render before capture if needed, usually unnecessary in loop
        const link = document.createElement('a');
        link.setAttribute('download', 'drone-arena-snapshot.png');
        link.setAttribute('href', gl.domElement.toDataURL('image/png').replace('image/png', 'image/octet-stream'));
        link.click();
      },
      record360: () => {
        if (recordingRef.current) return;
        
        recordingRef.current = true;
        onRecordingStatus(true);
        angleRef.current = 0;
        chunksRef.current = [];

        const stream = gl.domElement.captureStream(FPS);
        // Try to use a good codec if available
        let options = { mimeType: 'video/webm; codecs=vp9' };
        if (!MediaRecorder.isTypeSupported(options.mimeType)) {
          options = { mimeType: 'video/webm' };
        }
        
        try {
          const recorder = new MediaRecorder(stream, options);
          
          recorder.ondataavailable = (e) => {
            if (e.data.size > 0) chunksRef.current.push(e.data);
          };

          recorder.onstop = () => {
            const blob = new Blob(chunksRef.current, { type: 'video/webm' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.style.display = 'none';
            a.href = url;
            a.download = 'drone-arena-360.webm';
            document.body.appendChild(a);
            a.click();
            setTimeout(() => {
              document.body.removeChild(a);
              window.URL.revokeObjectURL(url);
            }, 100);
            
            // Reset state
            recordingRef.current = false;
            onRecordingStatus(false);
          };

          recorder.start();
          mediaRecorderRef.current = recorder;
        } catch (e) {
          console.error("Recording failed", e);
          recordingRef.current = false;
          onRecordingStatus(false);
        }
      }
    }));

    useFrame(() => {
      if (recordingRef.current) {
        angleRef.current += ANGLE_PER_FRAME;
        
        // Move camera in a circle
        camera.position.x = RADIUS * Math.sin(angleRef.current);
        camera.position.z = RADIUS * Math.cos(angleRef.current);
        camera.position.y = HEIGHT;
        camera.lookAt(0, 1, 0); // Look slightly above ground center

        // Check if full circle completed
        if (angleRef.current >= 2 * Math.PI) {
          mediaRecorderRef.current?.stop();
        }
      }
    });

    return null;
  }
);

export default function App() {
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [obstacles, setObstacles] = useState<ObstacleData[]>(INITIAL_OBSTACLES);
  const [error, setError] = useState<string | null>(null);
  
  // Recording state
  const [isRecording, setIsRecording] = useState(false);
  const directorRef = useRef<SceneDirectorHandle>(null);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) return;

    setLoading(true);
    setError(null);
    try {
      const result = await generateCourseLayout(prompt);
      setObstacles(result.obstacles);
    } catch (err) {
      setError("Falha ao gerar o circuito. Tente novamente.");
    } finally {
      setLoading(false);
    }
  };

  const handleQuickPrompt = (text: string) => {
    setPrompt(text);
  };

  return (
    <div className="relative w-full h-screen bg-neutral-900 text-white overflow-hidden">
      
      {/* 3D Canvas */}
      <div className="absolute inset-0 z-0">
        <Canvas shadows gl={{ preserveDrawingBuffer: true }}>
          <SceneDirector ref={directorRef} onRecordingStatus={setIsRecording} />
          
          <PerspectiveCamera makeDefault position={[8, 6, 8]} fov={50} />
          <OrbitControls 
            enabled={!isRecording}
            minPolarAngle={0} 
            maxPolarAngle={Math.PI / 2 - 0.1} // Prevent going under the floor
            maxDistance={20}
          />
          
          {/* Lighting */}
          <ambientLight intensity={0.5} />
          <directionalLight 
            position={[10, 10, 5]} 
            intensity={1} 
            castShadow 
            shadow-mapSize={[1024, 1024]} 
          />
          <Environment preset="city" />

          {/* Scene Objects */}
          <ArenaStructure />
          
          {obstacles.map((obs) => (
            <ObstacleRenderer 
              key={obs.id}
              id={obs.id}
              type={obs.type}
              position={obs.position}
              rotation={obs.rotation}
            />
          ))}

          <ContactShadows position={[0, 0.01, 0]} opacity={0.4} scale={10} blur={2} far={4} />
        </Canvas>
      </div>

      {/* UI Overlay */}
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none flex flex-col justify-between p-6 z-10">
        
        {/* Header */}
        <header className="flex items-center justify-between pointer-events-auto">
          <div className="bg-black/60 backdrop-blur-md p-4 rounded-xl border border-white/10 shadow-xl">
            <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-emerald-400 bg-clip-text text-transparent">
              Drone Arena 3D
            </h1>
            <p className="text-xs text-neutral-400 mt-1">
              Visualizador de Arena 8x8m para Treinamento
            </p>
          </div>
          
          <div className="bg-black/60 backdrop-blur-md p-2 rounded-xl border border-white/10 flex gap-4 text-xs text-neutral-300">
             <div className="flex items-center gap-2">
               <span className="w-3 h-3 bg-blue-500/20 border border-blue-500 rounded-sm"></span> Rede 10x10cm (Simulada)
             </div>
             <div className="flex items-center gap-2">
               <span className="w-3 h-3 bg-green-500/20 border border-green-500 rounded-sm"></span> Área 8x8m
             </div>
          </div>
        </header>

        {/* Controls / Generator */}
        <div className="max-w-md w-full pointer-events-auto self-end sm:self-start mt-auto sm:mt-0 flex flex-col gap-4">
          
          {/* Export Controls */}
          <div className="bg-black/70 backdrop-blur-lg p-3 rounded-2xl border border-white/10 shadow-2xl flex gap-3">
             <button
               onClick={() => directorRef.current?.takeScreenshot()}
               disabled={isRecording}
               className="flex-1 flex items-center justify-center gap-2 bg-white/5 hover:bg-white/10 border border-white/10 py-2 rounded-lg text-sm transition-colors disabled:opacity-50"
             >
               <Camera size={16} /> Foto
             </button>
             <button
               onClick={() => directorRef.current?.record360()}
               disabled={isRecording}
               className={`flex-1 flex items-center justify-center gap-2 border border-white/10 py-2 rounded-lg text-sm transition-colors disabled:opacity-50 ${
                 isRecording ? 'bg-red-500/20 border-red-500 text-red-200' : 'bg-white/5 hover:bg-white/10'
               }`}
             >
               {isRecording ? <Loader2 size={16} className="animate-spin" /> : <Video size={16} />}
               {isRecording ? 'Gravando...' : 'Vídeo 360º'}
             </button>
          </div>

          <div className="bg-black/70 backdrop-blur-lg p-5 rounded-2xl border border-white/10 shadow-2xl transition-all">
            <div className="mb-4">
              <h2 className="text-sm font-semibold flex items-center gap-2 mb-2">
                <Wand2 size={16} className="text-emerald-400" />
                Gerador de Circuito (IA)
              </h2>
              <p className="text-xs text-neutral-400">
                Descreva como você quer treinar (ex: velocidade, precisão) e a IA montará a arena.
              </p>
            </div>

            <form onSubmit={handleGenerate} className="flex gap-2 mb-4">
              <input
                type="text"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Ex: Pista difícil com muitos anéis no alto..."
                className="flex-1 bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-emerald-500 transition-colors placeholder:text-neutral-600"
                disabled={loading || isRecording}
              />
              <button 
                type="submit"
                disabled={loading || !prompt.trim() || isRecording}
                className="bg-emerald-600 hover:bg-emerald-500 disabled:bg-neutral-700 disabled:cursor-not-allowed text-white p-2 rounded-lg transition-colors flex items-center justify-center min-w-[44px]"
              >
                {loading ? <Loader2 size={18} className="animate-spin" /> : <Wand2 size={18} />}
              </button>
            </form>

            {error && (
              <div className="mb-3 p-2 bg-red-500/20 border border-red-500/30 rounded text-xs text-red-200">
                {error}
              </div>
            )}

            <div className="space-y-2">
              <p className="text-[10px] uppercase tracking-wider text-neutral-500 font-bold">Sugestões Rápidas</p>
              <div className="flex flex-wrap gap-2">
                {[
                  "Circuito de alta velocidade com portais",
                  "Treino de precisão com anéis pequenos",
                  "Slalom vertical com pilares",
                  "Pista mista para iniciantes"
                ].map((s) => (
                  <button
                    key={s}
                    onClick={() => handleQuickPrompt(s)}
                    disabled={isRecording}
                    className="text-xs bg-white/5 hover:bg-white/10 border border-white/10 rounded-full px-3 py-1 transition-colors text-left disabled:opacity-50"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
            
            <div className="mt-4 pt-4 border-t border-white/5 flex justify-between items-center text-xs text-neutral-500">
               <span>Obstáculos: {obstacles.length}</span>
               <button 
                onClick={() => setObstacles(INITIAL_OBSTACLES)}
                disabled={isRecording}
                className="hover:text-white flex items-center gap-1 transition-colors disabled:opacity-50"
               >
                 <RefreshCw size={12} /> Resetar
               </button>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}