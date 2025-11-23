# Home Assistant MCP Server for Claude Desktop

Server MCP (Model Context Protocol) per integrare Home Assistant con Claude Desktop. Monitora sensori, statistiche e cronologia della tua smart home direttamente da Claude.

## Caratteristiche

- **6+ Tools di lettura** - Stato sensori, liste entità, ricerca, statistiche, cronologia
- **Installazione drag & drop** - Trascina il file `.mcpb` in Claude Desktop
- **Statistiche avanzate** - Trend, aggregazioni, analisi storiche
- **Versioni multiple** - Base (pronta), Pro (36+ tools), Ultimate (190+ tools pianificati)

## Requisiti

- Claude Desktop installato
- Home Assistant attivo e raggiungibile
- Long-Lived Access Token di Home Assistant
- Node.js 18+ (solo per installazione manuale)

## Installazione Rapida

### 1. Ottieni il Token Home Assistant

1. Apri Home Assistant
2. Vai su **Profilo** (icona in basso a sinistra)
3. Scorri a **Long-Lived Access Tokens**
4. Clicca **Create Token** e chiamalo "Claude MCP"
5. Copia il token (non lo vedrai più!)

### 2. Installa il Bundle

1. Apri Claude Desktop
2. Trascina `homeassistant-mcp-1.0.0.mcpb` nella finestra
3. Inserisci l'URL di Home Assistant: `http://homeassistant.local:8123`
4. Incolla il token
5. Fatto!

### 3. Verifica

Chiedi a Claude:
```
"Mostrami tutti i miei sensori Home Assistant"
```

## Versioni Disponibili

### Base v1.0 - Pronta all'uso

**File**: `homeassistant-mcp-1.0.0.mcpb`

- 6 tools di lettura
- Read-only (sicuro)
- Drag & drop installation
- Production ready

**Tools inclusi**:
| Tool | Descrizione |
|------|-------------|
| `ha_get_state` | Stato corrente entità |
| `ha_list_entities` | Lista entità con filtro |
| `ha_search_entities` | Ricerca per pattern |
| `ha_get_statistics` | Statistiche aggregate |
| `ha_get_history` | Cronologia completa |
| `ha_get_sensor_summary` | Riepilogo con trend |

### Pro v2.0 - Controllo completo

**File**: `homeassistant-mcp-pro-v2.0.tar.gz`

- 36+ tools (lettura + scrittura)
- Controllo dispositivi
- Analytics avanzate con ML
- Grafici e export CSV/PDF
- Monitoraggio arnie specializzato
- Richiede compilazione (`npm run build`)

### Ultimate v3.0 - Suite completa

**File**: `homeassistant-mcp-ultimate-v3.0.tar.gz`

- 190+ tools pianificati
- Scene management
- Alert system con ML
- Energy optimizer
- 10 categorie avanzate
- In sviluppo attivo

## Esempi d'Uso

```
"Qual è la temperatura in camera da letto?"
"Mostra statistiche peso arnia ultima settimana"
"Elenca tutti i sensori di temperatura"
"Cerca entità con 'humidity' nel nome"
"Dammi la cronologia delle ultime 24 ore per sensor.power"
```

### Sintassi Temporale

- `24h ago` - ultime 24 ore
- `7d ago` - ultima settimana
- `30d ago` - ultimo mese

### Filtri Dominio

```
"Elenca tutti gli switch"
"Mostra le luci accese"
"Trova i sensori binari"
```

## Installazione Manuale

Se il drag & drop non funziona:

```bash
# Estrai il bundle
unzip homeassistant-mcp-1.0.0.mcpb -d homeassistant-mcp
cd homeassistant-mcp
npm install
```

Configura `~/Library/Application Support/Claude/claude_desktop_config.json` (macOS):

```json
{
  "mcpServers": {
    "homeassistant": {
      "command": "node",
      "args": ["/percorso/homeassistant-mcp/dist/index.js"],
      "env": {
        "HA_URL": "http://homeassistant.local:8123",
        "HA_TOKEN": "il_tuo_token"
      }
    }
  }
}
```

Riavvia Claude Desktop.

## Documentazione

- `QUICK_START_1MIN.md` - Guida rapida in 1 minuto
- `INSTALLAZIONE_MCPB.md` - Guida installazione dettagliata
- `ISTRUZIONI_COMPLETE.md` - Documentazione completa
- `CHANGELOG.md` - Storia delle versioni
- `HomeAssistant-MCP-Docs.zip` - Documentazione completa

## Troubleshooting

### Claude non vede il server

1. Riavvia Claude Desktop completamente
2. Verifica in Settings > Developer > MCP Servers
3. Controlla URL e Token

### Errore di connessione

Verifica che Home Assistant sia raggiungibile:

```bash
curl -H "Authorization: Bearer IL_TUO_TOKEN" \
     http://homeassistant.local:8123/api/states
```

### Token non valido

1. Vai su Home Assistant > Profilo
2. Crea un nuovo token
3. Aggiorna la configurazione
4. Riavvia Claude Desktop

## Sicurezza

- **Read-Only** (Base v1.0): Il server può solo leggere dati
- **Token dedicato**: Usa un token separato per questo MCP
- **Revocabile**: Puoi revocare il token in qualsiasi momento
- **Locale**: Nessun dato inviato a server esterni

## Struttura Progetto

```
Claude-Desktop-HA/
├── homeassistant-mcp-1.0.0.mcpb     # Bundle Base (pronto)
├── homeassistant-mcp-pro-v2.0.tar.gz    # Sorgenti Pro
├── homeassistant-mcp-ultimate-v3.0.tar.gz   # Sorgenti Ultimate
├── HomeAssistant-MCP-Docs.zip       # Documentazione
├── QUICK_START_1MIN.md              # Quick start
├── INSTALLAZIONE_MCPB.md            # Guida installazione
├── ISTRUZIONI_COMPLETE.md           # Docs complete
├── CHANGELOG.md                     # Versioni
└── README.md                        # Questo file
```

## Compatibilità

- **Home Assistant**: 2024.x+
- **Claude Desktop**: Latest
- **Node.js**: 18+
- **MCP SDK**: 1.0.4+

## Roadmap

- [ ] WebSocket real-time updates
- [ ] Dashboard HTML embedded
- [ ] Voice commands
- [ ] TensorFlow.js ML predictions
- [ ] MQTT/Zigbee support

## Contributing

1. Testa la versione Base v1.0
2. Completa i tools mancanti in Pro v2.0
3. Implementa nuove categorie in Ultimate v3.0
4. Migliora la documentazione
5. Segnala bug e suggerisci features

## License

MIT License - Vedi LICENSE per dettagli.

---

Creato per l'integrazione di Home Assistant con Claude Desktop.
