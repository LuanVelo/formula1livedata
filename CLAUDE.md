# F1 Live Track Visualizer — CLAUDE.md

Guia completo do projeto. Este arquivo é a fonte da verdade para todas as sessões de desenvolvimento.

---

## Visão Geral

Visualizador web de corridas de F1 usando a API pública OpenF1.
Mostra todos os carros se movendo em tempo real (ou replay) sobre o traçado do circuito, com dados de telemetria de cada piloto.

**API Base URL:** `https://api.openf1.org/v1`
**Docs:** https://openf1.org/docs/#api-endpoints
**Auth:** Nenhuma (dados históricos 2023+ são gratuitos)

---

## Tech Stack

| Camada       | Tecnologia              | Motivo                          |
|-------------|-------------------------|---------------------------------|
| Framework   | React + Vite            | Fast setup, estado reativo      |
| Rendering   | SVG                     | Coordenadas x/y diretas da API  |
| Estilos     | Tailwind CSS            | Velocidade de prototipação      |
| HTTP        | fetch nativo            | Sem dependência extra           |
| Animação    | requestAnimationFrame   | Suave e performático            |

---

## Estratégia de Dados ("Replay ao Vivo")

A API gratuita cobre dados históricos (2023+). A v1 usa replay controlado:

1. Usuário seleciona uma sessão (ex: GP Monaco 2024 — Race)
2. App carrega TODO o `location` data daquela sessão de uma vez
3. Dados são agrupados por timestamp em "frames"
4. Um loop reproduz frame a frame com velocidade controlável (1x / 2x / 5x)
5. O painel lateral sincroniza telemetria com o frame atual

---

## Arquitetura de Componentes

```
<App>
 ├── <SessionPicker>          → Escolher ano + GP + tipo de sessão
 ├── <TrackMap>               → Container SVG principal
 │    ├── <TrackOutline>      → Caminho do circuito (derivado dos dados de location)
 │    └── <CarDot> x20        → Ponto colorido por equipe, animado
 ├── <DriverList>             → Painel lateral direito
 │    └── <DriverCard> x20   → Posição, velocidade, marcha, pneu, gap
 └── <PlaybackControls>       → Play / Pause / Reset / Velocidade
```

---

## Endpoints Utilizados

### Sessões e Contexto
```
GET /sessions?year=2024&session_name=Race
  → Lista de GPs disponíveis
  → Retorna: session_key, meeting_key, country_name, date_start, session_name

GET /meetings?year=2024
  → Info dos GPs (nome oficial, circuito, país)
  → Retorna: meeting_key, meeting_name, circuit_short_name, country_name, year
```

### Pilotos
```
GET /drivers?session_key={X}
  → Todos os pilotos da sessão
  → Retorna: driver_number, full_name, name_acronym, team_name, team_colour, headshot_url
```

### Posição no Circuito (CORE)
```
GET /location?session_key={X}&driver_number={N}
  → Coordenadas 3D do carro (~3.7 Hz)
  → Retorna: date, driver_number, x, y, z
  → Usado para: traçado do circuito + animação dos carros
```

### Telemetria
```
GET /car_data?session_key={X}&driver_number={N}
  → Dados do carro (~3.7 Hz)
  → Retorna: date, driver_number, speed, n_gear, throttle, brake, drs, rpm
```

### Corrida
```
GET /intervals?session_key={X}
  → Gap entre pilotos em tempo real
  → Retorna: date, driver_number, interval, gap_to_leader

GET /laps?session_key={X}
  → Dados de cada volta
  → Retorna: date_start, driver_number, lap_number, lap_duration, sector times

GET /stints?session_key={X}
  → Pneus em uso
  → Retorna: driver_number, stint_number, lap_start, lap_end, compound, tyre_age_at_start

GET /position?session_key={X}
  → Posição na corrida ao longo do tempo
  → Retorna: date, driver_number, position
```

---

## Como Derivar o Traçado do Circuito

A API não entrega um SVG do circuito — o traçado é derivado dos dados de location:

```javascript
// 1. Buscar location data de 1 piloto de referência (ex: driver_number=1)
// 2. Ordenar por timestamp (date)
// 3. Extrair array de pontos {x, y}
// 4. Normalizar para o viewport SVG (ex: 1200x800px):

const normalize = (points, viewportW, viewportH, padding = 60) => {
  const minX = Math.min(...points.map(p => p.x))
  const maxX = Math.max(...points.map(p => p.x))
  const minY = Math.min(...points.map(p => p.y))
  const maxY = Math.max(...points.map(p => p.y))
  const scaleX = (viewportW - padding * 2) / (maxX - minX)
  const scaleY = (viewportH - padding * 2) / (maxY - minY)
  const scale = Math.min(scaleX, scaleY)
  return points.map(p => ({
    x: (p.x - minX) * scale + padding,
    y: (p.y - minY) * scale + padding,
  }))
}

// 5. Renderizar como <polyline> ou <path> no SVG
```

---

## Estrutura de Arquivos (Target)

```
formula1livedata/
├── CLAUDE.md                  ← Este arquivo
├── index.html
├── package.json
├── vite.config.js
├── tailwind.config.js
└── src/
    ├── main.jsx
    ├── App.jsx
    ├── api/
    │   └── openf1.js          ← Todas as chamadas à API
    ├── components/
    │   ├── SessionPicker.jsx
    │   ├── TrackMap.jsx
    │   ├── TrackOutline.jsx
    │   ├── CarDot.jsx
    │   ├── DriverList.jsx
    │   ├── DriverCard.jsx
    │   └── PlaybackControls.jsx
    ├── hooks/
    │   ├── useSession.js       ← Lógica de sessão e carregamento
    │   └── useReplay.js        ← Loop de replay, frames, velocidade
    └── utils/
        ├── normalize.js        ← Normalização de coordenadas SVG
        ├── groupFrames.js      ← Agrupamento de location data por timestamp
        └── teamColors.js       ← Fallback de cores por equipe
```

---

## Sessões de Desenvolvimento

### ✅ Sessão 0 — Planejamento (concluída)
- [x] Análise da API OpenF1
- [x] Definição do escopo da v1
- [x] Criação deste CLAUDE.md

---

### 🔲 Sessão 1 — Esqueleto (dados → tela)

**Objetivo:** App rodando com dados reais da API, sem visual finalizado.

**Tarefas:**
- [ ] Setup: `npm create vite@latest . -- --template react` + Tailwind
- [ ] Criar `src/api/openf1.js` com funções para todos os endpoints
- [ ] Criar `<SessionPicker>` funcional: busca anos → GPs → sessões
- [ ] Criar `<DriverList>` estática: busca e lista pilotos da sessão selecionada
- [ ] Validar que os dados chegam corretamente no console

**Critério de conclusão:** Usuário consegue selecionar um GP e ver a lista de pilotos na tela com nome e cor da equipe.

---

### 🔲 Sessão 2 — Pista (circuito + carros estáticos)

**Objetivo:** Circuito desenhado no SVG com os carros posicionados.

**Tarefas:**
- [ ] Criar `src/utils/normalize.js` (normalização de coordenadas)
- [ ] Buscar `location` data de 1 piloto de referência para traçar a pista
- [ ] Renderizar `<TrackOutline>` (polyline do circuito)
- [ ] Buscar posição inicial de todos os carros
- [ ] Renderizar `<CarDot>` estático para cada piloto (cor da equipe)
- [ ] Ajustar viewport SVG e aspect ratio

**Critério de conclusão:** Circuito visível no SVG com os 20 carros posicionados no ponto de largada (posição estática).

---

### 🔲 Sessão 3 — Animação (replay)

**Objetivo:** Carros se movendo pelo circuito em replay.

**Tarefas:**
- [ ] Criar `src/utils/groupFrames.js` — agrupar location data por timestamp
- [ ] Criar `src/hooks/useReplay.js` — loop com requestAnimationFrame ou setInterval
  - Estado: `currentFrame`, `isPlaying`, `speed`
  - Ações: `play()`, `pause()`, `reset()`, `setSpeed(n)`
- [ ] Criar `<PlaybackControls>` — botões Play/Pause/Reset + seletor 1x/2x/5x
- [ ] Conectar posições dos `<CarDot>` ao `currentFrame`
- [ ] Adicionar transição CSS suave nos dots (`transition: cx 0.1s, cy 0.1s`)

**Critério de conclusão:** Carros se movem pelo circuito, replay funciona, controles de play/pause/velocidade operacionais.

---

### 🔲 Sessão 4 — Dados e Polish

**Objetivo:** Dados reais no painel + visual finalizado.

**Tarefas:**
- [ ] Sincronizar `<DriverCard>` com o frame atual:
  - Posição na corrida
  - Velocidade (km/h)
  - Marcha atual
  - Composto de pneu (Soft/Med/Hard/Inter/Wet)
  - Gap para o líder
- [ ] Ordenar `<DriverList>` por posição na corrida
- [ ] Aplicar tema visual dark futurista:
  - Fundo preto profundo
  - Pista em cinza/branco neon
  - Carros com cores reais das equipes
  - Tipografia monoespaçada para telemetria
- [ ] Indicadores de DRS ativo, pit stop, safety car
- [ ] Hover nos `<CarDot>` mostra tooltip com dados do piloto

**Critério de conclusão:** Produto visualmente finalizado e funcionalmente completo para demo.

---

## Escopo da v1 (limites claros)

### ✅ Incluído
- Seletor de sessão (ano → GP → tipo)
- Traçado do circuito desenhado automaticamente
- 20 carros como pontos coloridos por equipe
- Replay com velocidade controlável
- Painel com posição, velocidade, marcha, pneu, gap
- Visual dark/futurista com cores reais de equipe

### ❌ Fora do escopo (v2+)
- Dados ao vivo reais (requer plano pago OpenF1)
- DRS zones overlay no circuito
- Bandeiras e Safety Car no mapa
- Comparador de telemetria entre pilotos
- Áudio de rádio
- Mobile responsivo
- Histórico de voltas / gráficos

---

## Decisões Técnicas Importantes

### Coordenadas da API
- A API retorna `x`, `y`, `z` em metros (sistema cartesiano da FIA)
- `z` representa altitude — ignorar na v1 (usar apenas x, y)
- O eixo Y pode estar invertido em relação ao SVG — testar e ajustar com `viewBox`

### Performance
- Location data de uma corrida completa tem ~500k pontos por piloto
- Para o replay, fazer **downsampling** (ex: 1 frame a cada 10) para fluidez
- Buscar dados em chunks se necessário (a API tem limite de resposta)

### Sessão de Teste Recomendada
- **GP do Brasil 2024 — Race** (session_key a confirmar)
- Ou **GP de Monaco 2024 — Race** (circuito icônico, boa visualização)

---

## Comandos Úteis

```bash
# Setup inicial
npm create vite@latest . -- --template react
npm install
npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init -p

# Dev
npm run dev

# Testar API manualmente
curl "https://api.openf1.org/v1/sessions?year=2024&session_name=Race" | jq '.[0]'
curl "https://api.openf1.org/v1/drivers?session_key=9158" | jq '.[] | {number: .driver_number, name: .full_name, color: .team_colour}'
```

---

## Notas e Aprendizados

> Adicionar anotações durante o desenvolvimento aqui.

- A API não requer CORS headers adicionais para chamadas diretas do browser
- `session_key=latest` retorna a sessão mais recente disponível
- Cores de equipe vêm sem `#` na API (ex: `"FF1801"`) — adicionar na hora de usar
- location data pode ter gaps (carros no pit, bandeira vermelha, etc.) — tratar com interpolação ou simplesmente pular
