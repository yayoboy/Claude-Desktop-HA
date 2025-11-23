# 🎯 Home Assistant MCP Server - Istruzioni Complete

## 📦 Contenuto

Ho creato un server MCP completo per Home Assistant con:

✅ **6 Tools pronti all'uso**:
- `ha_get_state` - Stato corrente di un'entità
- `ha_list_entities` - Lista entità (con filtro dominio opzionale)
- `ha_search_entities` - Ricerca per pattern
- `ha_get_statistics` - Statistiche storiche aggregate
- `ha_get_history` - Cronologia completa cambi stato
- `ha_get_sensor_summary` - Riepilogo con trend e analisi

✅ **TypeScript + SDK ufficiale MCP**
✅ **Gestione errori completa**
✅ **Parsing tempi relativi** (es. "24h ago", "7d ago")
✅ **Formattazione output leggibile**
✅ **Script di test** per verificare la connessione
✅ **Documentazione completa** in italiano e inglese

---

## 🚀 Setup Rapido

### 1. Estrai l'archivio

```bash
tar xzf homeassistant-mcp.tar.gz
cd homeassistant-mcp
```

### 2. Installa dipendenze e compila

```bash
npm install
npm run build
```

### 3. Configura il tuo token

Crea il file `.env`:

```bash
cp .env.example .env
nano .env  # o usa il tuo editor preferito
```

Inserisci:
```
HA_URL=http://homeassistant.local:8123
HA_TOKEN=il_tuo_token_qui
```

### 4. Testa la connessione

```bash
node test-connection.js
```

Dovresti vedere qualcosa tipo:
```
✅ Success! Found 150 entities
📊 Sample entities:
  - sensor.temperature_bedroom: 22.5 (Temperatura Camera)
  ...
```

### 5. Configura Claude Desktop

**macOS**: Apri/crea il file:
```bash
nano ~/Library/Application\ Support/Claude/claude_desktop_config.json
```

**Windows**: Apri il file:
```
%APPDATA%\Claude\claude_desktop_config.json
```

Aggiungi (sostituisci il PERCORSO_COMPLETO!):

```json
{
  "mcpServers": {
    "homeassistant": {
      "command": "node",
      "args": [
        "/PERCORSO_COMPLETO/homeassistant-mcp/dist/index.js"
      ],
      "env": {
        "HA_URL": "http://homeassistant.local:8123",
        "HA_TOKEN": "IL_TUO_TOKEN"
      }
    }
  }
}
```

**IMPORTANTE**: Usa il percorso ASSOLUTO completo dove hai estratto il progetto!

**Esempio macOS**:
```json
"/Users/fra/progetti/homeassistant-mcp/dist/index.js"
```

**Esempio Windows**:
```json
"C:\\Users\\Fra\\progetti\\homeassistant-mcp\\dist\\index.js"
```

### 6. Riavvia Claude Desktop

Chiudi COMPLETAMENTE l'app (non solo la finestra) e riaprila.

---

## 🎮 Comandi Utili

### Durante lo sviluppo

```bash
# Ricompila automaticamente ad ogni modifica
npm run watch

# Test manuale con MCP Inspector
npx @modelcontextprotocol/inspector node dist/index.js

# Rebuild completo
npm run build
```

### Test connessione

```bash
# Con variabili d'ambiente
HA_TOKEN=xxx HA_URL=http://192.168.1.100:8123 node test-connection.js

# Con file .env (già configurato)
node test-connection.js
```

---

## 💬 Esempi di Conversazione con Claude

Una volta configurato, prova a chiedere:

**Base**:
- "Mostrami lo stato del sensor.temperature_bedroom"
- "Elenca tutti i sensori disponibili"
- "Cerca entità che contengono 'arnia'"

**Statistiche**:
- "Statistiche peso arnia ultime 24 ore"
- "Dammi media, minimo e massimo temperatura camera ultima settimana"
- "Analizza trend umidità ultime 48 ore"

**Avanzate**:
- "Fai un riepilogo completo del sensor.weight_hive_1 con statistiche ultime 48 ore"
- "Confronta temperature di tutte le camere nelle ultime 6 ore"
- "Mostra cronologia accensioni luci soggiorno oggi"
- "Quali sensori hanno batteria sotto 20%?"

---

## 🔧 Troubleshooting

### Claude non vede il server

1. Verifica che il percorso in `claude_desktop_config.json` sia ASSOLUTO e corretto
2. Controlla che `dist/index.js` esista (esegui `npm run build`)
3. Chiudi COMPLETAMENTE Claude Desktop e riaprilo
4. Su macOS/Linux verifica permessi: `chmod +x dist/index.js`

### Test connessione fallisce

1. Verifica che Home Assistant sia raggiungibile:
   ```bash
   curl http://homeassistant.local:8123/api/
   ```

2. Testa con il token:
   ```bash
   curl -H "Authorization: Bearer TUO_TOKEN" http://homeassistant.local:8123/api/states
   ```

3. Verifica il token in Home Assistant:
   - Profilo → Long-Lived Access Tokens
   - Se necessario, crea un nuovo token

### Dopo modifiche al codice

Ricompila SEMPRE:
```bash
npm run build
```

Poi riavvia Claude Desktop.

---

## 📁 Struttura Progetto

```
homeassistant-mcp/
├── src/
│   ├── index.ts           # Server MCP principale
│   └── ha-client.ts       # Client API Home Assistant
├── dist/                  # File compilati (dopo npm run build)
├── package.json           # Dipendenze
├── tsconfig.json          # Config TypeScript
├── .env.example           # Template configurazione
├── test-connection.js     # Script test connessione
├── README.md             # Documentazione completa (inglese)
├── GUIDA_RAPIDA.md       # Guida rapida (italiano)
└── claude_desktop_config.example.json  # Esempio config Claude
```

---

## 🎯 Features Implementate

### ✅ Sintassi Temporale Flessibile
Puoi usare:
- ISO 8601: `"2024-11-01T00:00:00Z"`
- Relativa: `"24h ago"`, `"7d ago"`, `"30d ago"`

### ✅ Periodi Aggregazione Statistiche
- `hour` - Dati orari
- `day` - Dati giornalieri
- `week` - Dati settimanali
- `month` - Dati mensili

### ✅ Analisi Trend Automatica
Il tool `ha_get_sensor_summary` calcola automaticamente:
- Media, min, max del periodo
- Trend (crescente/decrescente) con percentuale
- Comparazione prima/seconda metà periodo

### ✅ Ricerca Avanzata
- Cerca per entity_id con regex
- Cerca per friendly_name
- Filtra per dominio (sensor, switch, light, ecc.)

---

## 🔐 Sicurezza

- ✅ **Read-only**: Il server può SOLO leggere dati, non modificare stati
- ✅ **Token isolato**: Usa un token dedicato per questo MCP
- ✅ **Variabili d'ambiente**: Nessun token nel codice
- ✅ **File .env ignorato**: Non finirà mai in git

**Best Practice**:
1. Crea un token dedicato per questo MCP in Home Assistant
2. Se compromesso, revocalo facilmente dal profilo HA
3. Non condividere mai il file `.env`

---

## 🚀 Personalizzazioni Future

Vuoi aggiungere nuove funzionalità? Ecco come:

### Aggiungere un nuovo tool

1. **Aggiungi la definizione** in `src/index.ts` nell'array `tools[]`:

```typescript
{
  name: 'ha_my_new_tool',
  description: 'Descrizione del tool',
  inputSchema: {
    type: 'object',
    properties: {
      param1: {
        type: 'string',
        description: 'Parametro 1'
      }
    },
    required: ['param1']
  }
}
```

2. **Implementa il case** nello switch:

```typescript
case 'ha_my_new_tool': {
  const { param1 } = args as { param1: string };
  // La tua logica qui
  const result = await haClient.qualcosa(param1);
  
  return {
    content: [
      { type: 'text', text: `Risultato: ${result}` }
    ]
  };
}
```

3. **Ricompila**:
```bash
npm run build
```

4. **Riavvia Claude Desktop**

### Aggiungere metodi al client HA

Modifica `src/ha-client.ts` e aggiungi metodi alla classe `HomeAssistantClient`.

---

## 📚 Risorse

- **MCP Protocol**: https://modelcontextprotocol.io/
- **TypeScript SDK**: https://github.com/modelcontextprotocol/typescript-sdk
- **Home Assistant API**: https://developers.home-assistant.io/docs/api/rest/

---

## 🎉 Prossimi Passi

1. ✅ Setup completato? Testa con `node test-connection.js`
2. ✅ Configurato Claude Desktop? Riavvialo
3. ✅ Prova a chiedere a Claude di leggere i tuoi sensori!

Buon divertimento con il tuo nuovo MCP server! 🚀

---

## 📞 Support

Per problemi o domande:
1. Controlla la sezione Troubleshooting sopra
2. Verifica i log di Claude Desktop (Settings → Developer → View Logs)
3. Testa la connessione diretta con `test-connection.js`

---

*Creato con ❤️ per integrare Home Assistant con Claude*
