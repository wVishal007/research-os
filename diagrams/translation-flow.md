# Translation Flow

```mermaid
flowchart LR
    %% Input
    subgraph Input["Input"]
        Query[Text to translate]
        Lang[Target Language<br/>hi/es/fr]
    end

    %% API
    subgraph API["API Layer"]
        Route[/api/translate]
        Validate[Validate input]
    end

    %% Translation Services
    subgraph Services["Translation Services"]
        Libre[LibreTranslate<br/>Self-hosted Docker]
        Google[Google Translate<br/>Fallback API]
    end

    %% Output
    subgraph Output["Output"]
        Translated[Translated Text]
        Error[Error Message]
    end

    %% Flow
    Query --> Route
    Lang --> Route
    Route --> Validate
    
    Validate -->|Configured| Libre
    Validate -->|Not Config| Google
    
    Libre -->|Success| Translated
    Libre -->|Error| Google
    Google -->|Success| Translated
    Google -->|Error| Error

    %% Styling
    classDef input fill:#cdf,stroke:#333
    classDef api fill:#cfc,stroke:#333
    classDef service fill:#fcf,stroke:#333
    classDef output fill:#cff,stroke:#333

    class Query,Lang input
    class Route,Validate api
    class Libre,Google service
    class Translated,Error output
```

---

## Supported Languages

| Code | Language |
|------|----------|
| en | English |
| hi | Hindi |
| es | Spanish |
| fr | French |

---

## Setup Options

### Option 1: Self-hosted (Recommended)
```bash
docker run -p 5000:5000 libretranslate/libretranslate
```

```env
LIBRE_TRANSLATE_URL=http://localhost:5000/translate
```

### Option 2: Public API
```env
LIBRE_TRANSLATE_URL=https://libretranslate.com/translate
LIBRE_TRANSLATE_API_KEY=your_api_key
```

### Option 3: No Config (Google Fallback)
Leave `LIBRE_TRANSLATE_URL` unset - uses Google Translate automatically.

---

## API Usage

```bash
curl -X POST http://localhost:3000/api/translate \
  -H "Content-Type: application/json" \
  -d '{"text": "Hello world", "targetLang": "hi"}'
```

**Response:**
```json
{
  "success": true,
  "translatedText": "हैलो वर्ल्ड"
}
```

---

## Translation in Dashboard

The Report tab includes a built-in translation button:

1. Click the language dropdown (Globe icon + "Hindi"/"Spanish"/"French")
2. Click "Translate" button
3. Report content updates with translation
4. Loading spinner shows during translation

---

## Integration Points

| Location | Component | Feature |
|----------|-----------|---------|
| Report Tab | ReportTab.tsx | Built-in translate |
| UI | TranslationButton.tsx | Reusable component |

```tsx
// Reusable component usage
import { TranslationButton } from "@/components/TranslationButton";

<TranslationButton 
  textToTranslate={text} 
  onTranslationComplete={(t) => setText(t)} 
/>
```