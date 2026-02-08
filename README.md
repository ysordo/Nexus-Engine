# 🎮 Nexus Engine - Three.js + TypeScript

MVP funcional de una librería core para videojuegos construida con Three.js y TypeScript.

## ✨ Características

- ✅ **Sistema de Game Loop** optimizado con Three.js
- ✅ **Player controlable** con movimiento WASD y salto
- ✅ **Cámara en tercera persona** que sigue automáticamente al jugador
- ✅ **Terreno procedural** generado con algoritmo Midpoint Displacement (MAR)
- ✅ **Sistema de colisiones** AABB (Axis-Aligned Bounding Box)
- ✅ **Sistema de plugins** para pre/post procesamiento
- ✅ **Arquitectura modular** y extensible
- ✅ **TypeScript** con tipado fuerte

## 🚀 Inicio Rápido

### Instalación

```bash
npm install
```

### Desarrollo

```bash
npm run dev
```

Abre tu navegador en `http://localhost:3000`

### Build para Producción

```bash
npm run build
```

## 🎯 Controles

- **W A S D** - Mover jugador
- **Mouse** - Rotar cámara (click en la pantalla para activar)
- **Espacio** - Saltar
- **Shift** - Correr

## 🏗️ Arquitectura

```
src/
├── core/              # Sistemas principales
│   ├── Engine.ts      # Game loop principal
│   ├── GameCoreMVP.ts # Clase principal del juego
│   ├── PluginSystem.ts
│   ├── EntitySystem.ts
│   └── CollisionSystem.ts
├── entities/          # Entidades del juego
│   ├── GameEntity.ts
│   ├── PlayerEntity.ts
│   └── GameObject.ts
├── systems/           # Sistemas de juego
│   ├── InputSystem.ts
│   └── PlayerControls.ts
├── components/        # Componentes reutilizables
│   ├── Collider.ts
│   └── CameraFollowComponent.ts
├── terrain/           # Generación de terreno
│   └── TerrainGenerator.ts
├── plugins/           # Sistema de plugins
│   ├── IProcessingPlugin.ts
│   ├── BloomPlugin.ts
│   └── FogPlugin.ts
├── types/             # Tipos TypeScript
│   └── index.ts
└── main.ts           # Punto de entrada
```

## 📦 Uso de la API

### Crear una instancia del juego

```typescript
import { GameCoreMVP } from './core/GameCoreMVP';

const game = new GameCoreMVP({
  antialias: true,
  shadows: true,
  fog: true,
  debugMode: false
});
```

### Añadir objetos al juego

```typescript
import { GameObject } from './entities/GameObject';
import * as THREE from 'three';

// Crear un cubo
const box = GameObject.createBox(
  new THREE.Vector3(2, 2, 2),      // tamaño
  new THREE.Vector3(10, 2, 10),    // posición
  0xff0000                          // color
);

game.addObject(box);

// Crear una esfera
const sphere = GameObject.createSphere(
  1.5,                              // radio
  new THREE.Vector3(-10, 2, -10),  // posición
  0x0000ff                          // color
);

game.addObject(sphere);
```

### Añadir plugins personalizados

```typescript
import { IProcessingPlugin } from './plugins/IProcessingPlugin';

class CustomPlugin implements IProcessingPlugin {
  name = 'CustomPlugin';
  
  preProcess(scene, camera, deltaTime) {
    // Código antes del render
  }
  
  postProcess(renderer, scene, camera) {
    // Código después del render
  }
  
  update(deltaTime) {
    // Actualización en el game loop
  }
}

game.addPlugin(new CustomPlugin());
```

## 🧩 Sistemas Principales

### Engine
Motor del juego que gestiona el game loop y callbacks de actualización/render.

### PluginSystem
Permite añadir funcionalidad mediante plugins de pre/post procesamiento.

### EntitySystem
Gestiona todas las entidades del juego (player, objetos, etc.).

### CollisionSystem
Detecta y resuelve colisiones usando AABB.

### InputSystem
Maneja entrada de teclado y ratón.

## 🌍 Generación de Terreno

El terreno se genera proceduralmente usando el algoritmo **Midpoint Displacement**:

```typescript
import { TerrainGenerator } from './terrain/TerrainGenerator';

const generator = new TerrainGenerator(
  200,  // tamaño
  128,  // segmentos
  10,   // altura máxima
  0.7   // rugosidad
);

const terrain = generator.createMesh();
```

## 🔌 Sistema de Plugins

### Plugins Incluidos

#### FogPlugin
Añade niebla atmosférica a la escena.

```typescript
import { FogPlugin } from './plugins/FogPlugin';

const fogPlugin = new FogPlugin(0x87ceeb, 50, 250);
game.addPlugin(fogPlugin);
```

#### BloomPlugin
Añade efecto de bloom/glow (requiere más recursos).

```typescript
import { BloomPlugin } from './plugins/BloomPlugin';

const bloomPlugin = new BloomPlugin(0.5, 0.4, 0.85);
game.addPlugin(bloomPlugin);
```

## 🎨 Personalización

### Modificar la cámara

```typescript
const player = game.getPlayer();

// Cambiar offset de la cámara
player.cameraFollow.setOffset(new THREE.Vector3(0, 8, 15));

// Cambiar punto de mira
player.cameraFollow.setLookAtOffset(new THREE.Vector3(0, 3, 0));

// Cambiar suavidad del seguimiento
player.cameraFollow.setSmoothness(0.15);
```

### Configurar el jugador

```typescript
const player = game.getPlayer();

// Cambiar velocidad
player.speed = 15.0;
player.runSpeed = 25.0;

// Cambiar fuerza de salto
player.jumpForce = 10.0;
```

## 🐛 Debugging

El juego está disponible globalmente en la consola:

```javascript
// En la consola del navegador
game.getPlayer().setPosition(0, 10, 0);
game.getScene();
game.getRenderer();
```

## 📚 Tecnologías

- **Three.js** v0.162.0 - Motor de renderizado 3D
- **TypeScript** v5.3.3 - Lenguaje con tipado estático
- **Vite** v5.1.0 - Build tool y dev server

## 🔮 Próximas Características

- [ ] Sistema de eventos
- [ ] Gestión de recursos/assets
- [ ] Sistema de física mejorado
- [ ] Detección de colisión con terreno
- [ ] Sistema de partículas
- [ ] Audio system
- [ ] UI/HUD avanzado
- [ ] Sistema de saves
- [ ] Multiplayer básico

## 📄 Licencia

Este es un MVP educativo. Siéntete libre de usarlo y modificarlo como necesites.

## 🤝 Contribuciones

¡Las contribuciones son bienvenidas! Este es un proyecto en desarrollo activo.

---

**Desarrollado con ❤️ usando Three.js y TypeScript**
