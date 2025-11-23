# 🎁 Installazione Home Assistant MCP Bundle (.mcpb) - VERSIONE CORRETTA

## 📦 File disponibile

**homeassistant-mcp-1.0.0.mcpb** - Bundle MCP ufficiale validato (8.8 MB)

✅ Manifest validato con `mcpb validate`
✅ Formato conforme a MCPB spec 0.2
✅ Configurazione utente integrata
✅ Pronto per installazione drag & drop

---

## 🚀 Installazione Rapida (3 minuti)

### Metodo 1: Drag & Drop (più semplice)

1. **Apri Claude Desktop**

2. **Trascina il file** `homeassistant-mcp.mcpb` nella finestra di Claude

3. **Segui la procedura guidata**:
   - Claude ti chiederà di confermare l'installazione
   - Ti verrà richiesto di inserire:
     - **HA_URL**: `http://homeassistant.local:8123` (o il tuo URL)
     - **HA_TOKEN**: Il tuo Long-Lived Access Token

4. **Fatto!** Claude riavvierà automaticamente il server MCP

---

### Metodo 2: Installazione Manuale

Se il drag & drop non funziona, puoi installare manualmente:

#### 1. Estrai il bundle

```bash
unzip homeassistant-mcp.mcpb -d homeassistant-mcp-extracted
cd homeassistant-mcp-extracted
```

#### 2. Installa le dipendenze

```bash
npm install
```

#### 3. Configura Claude Desktop

**macOS**: `~/Library/Application Support/Claude/claude_desktop_config.json`
**Windows**: `%APPDATA%\Claude\claude_desktop_config.json`

Aggiungi:

```json
{
  "mcpServers": {
    "homeassistant": {
      "command": "node",
      "args": [
        "/percorso/completo/homeassistant-mcp-extracted/dist/index.js"
      ],
      "env": {
        "HA_URL": "http://homeassistant.local:8123",
        "HA_TOKEN": "il_tuo_token"
      }
    }
  }
}
```

#### 4. Riavvia Claude Desktop

---

## 🔑 Come ottenere il Token di Home Assistant

1. Apri **Home Assistant**
2. Click sul tuo **profilo** (icona in basso a sinistra)
3. Scorri fino a **"Long-Lived Access Tokens"**
4. Click su **"Create Token"**
5. Dai un nome: `Claude MCP`
6. **Copia e salva** il token generato (non potrai vederlo di nuovo!)

---

## ✅ Verifica Installazione

Una volta installato, chiedi a Claude:

```
"Elenca tutti i sensori di Home Assistant"
```

o

```
"Mostrami lo stato di sensor.temperature_bedroom"
```

Se vedi i tuoi sensori, **funziona!** 🎉

---

## 🎯 Cosa puoi fare

### Comandi Base
- "Mostrami lo stato di sensor.xxx"
- "Elenca tutti i sensori"
- "Cerca entità con 'temperatura' nel nome"

### Statistiche Storiche
- "Statistiche delle ultime 24 ore per sensor.weight_hive_1"
- "Trend temperatura ultima settimana"
- "Media, minimo e massimo umidità di ieri"

### Analisi Avanzate
- "Fai un riepilogo completo di sensor.xxx"
- "Confronta temperature di tutte le camere"
- "Analizza consumo energia ultima settimana"

---

## 🔧 Tools Disponibili

Il bundle include 6 tools:

| Tool | Descrizione |
|------|-------------|
| `ha_get_state` | Stato corrente entità |
| `ha_list_entities` | Lista entità (filtro opzionale) |
| `ha_search_entities` | Ricerca per pattern |
| `ha_get_statistics` | Statistiche aggregate |
| `ha_get_history` | Cronologia completa |
| `ha_get_sensor_summary` | Riepilogo con trend |

---

## 💡 Tips & Tricks

### Sintassi Temporale
- `24h ago` = ultime 24 ore
- `7d ago` = ultima settimana
- `30d ago` = ultimo mese

### Filtri Dominio
Quando usi `ha_list_entities`, puoi filtrare:
- `sensor` - Sensori
- `switch` - Interruttori
- `light` - Luci
- `binary_sensor` - Sensori binari
- `climate` - Termostati

Esempio:
```
"Elenca tutti gli switch"
```

### Periodi Aggregazione
Le statistiche supportano:
- `hour` - Orario
- `day` - Giornaliero
- `week` - Settimanale
- `month` - Mensile

---

## ⚠️ Troubleshooting

### Claude non vede il server

**Verifica installazione**:
1. Apri Claude Desktop Settings
2. Vai su "Developer" → "MCP Servers"
3. Verifica che "homeassistant" sia presente e attivo

**Se non funziona**:
1. Riavvia Claude Desktop COMPLETAMENTE
2. Verifica che HA_URL e HA_TOKEN siano corretti
3. Prova installazione manuale (Metodo 2)

### Errore di connessione

1. **Verifica URL**: Assicurati che Home Assistant sia raggiungibile
   ```bash
   curl http://homeassistant.local:8123/api/
   ```

2. **Verifica Token**: Testa con curl
   ```bash
   curl -H "Authorization: Bearer IL_TUO_TOKEN" \
        http://homeassistant.local:8123/api/states
   ```

3. **Controlla firewall**: Assicurati che la porta 8123 sia aperta

### Token non valido

1. Vai su Home Assistant → Profilo
2. Controlla che il token esista in "Long-Lived Access Tokens"
3. Se necessario, crea un nuovo token
4. Aggiorna la configurazione in Claude Desktop
5. Riavvia Claude Desktop

---

## 🔐 Sicurezza

✅ **Read-Only**: Il server può SOLO leggere dati, mai modificare
✅ **Token dedicato**: Usa un token separato per questo MCP
✅ **Revocabile**: Puoi revocare il token dal profilo HA in qualsiasi momento
⚠️ **Non condividere**: Mai condividere il tuo token!

---

## 📊 Contenuto del Bundle

Il file `.mcpb` include:

```
homeassistant-mcp.mcpb
├── manifest.json          # Metadati e configurazione
├── package.json           # Dipendenze Node.js
├── src/
│   ├── index.ts          # Server MCP principale
│   └── ha-client.ts      # Client API Home Assistant
├── dist/
│   ├── index.js          # Codice compilato
│   └── ha-client.js
└── README_BUNDLE.md      # Documentazione
```

---

## 🆚 MCPB vs TAR.GZ

**Usa `.mcpb` se**:
- ✅ Vuoi installazione rapida (drag & drop)
- ✅ Claude Desktop gestisce tutto automaticamente
- ✅ Non vuoi configurare manualmente

**Usa `.tar.gz` se**:
- ✅ Preferisci installazione manuale
- ✅ Vuoi vedere tutto il codice sorgente
- ✅ Vuoi personalizzare/modificare il server

---

## 🎉 Pronto!

Ora puoi chiedere a Claude di:
- Leggere i tuoi sensori Home Assistant
- Analizzare statistiche storiche
- Monitorare trend
- Confrontare dati

Buon divertimento! 🚀

---

## 📞 Bisogno di aiuto?

1. Verifica la sezione Troubleshooting sopra
2. Controlla che Home Assistant sia configurato correttamente
3. Testa la connessione con curl (comandi sopra)
4. Verifica i log di Claude Desktop: Settings → Developer → View Logs

---

*Created with ❤️ for seamless Home Assistant integration with Claude*
