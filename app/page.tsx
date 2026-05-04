'use client';

import { useState, useEffect } from 'react';

type Emplacement = {
  id: string;
  nom: string;
  type: string;
  categorie: string;
  ville: string;
  surface: string;
  format: string;
  photo_jour: string;
};

export default function Home() {
  const [authenticated, setAuthenticated] = useState(false);
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');

  const [emplacements, setEmplacements] = useState<Emplacement[]>([]);
  const [step, setStep] = useState(1);
  const [selectedEmp, setSelectedEmp] = useState<Emplacement | null>(null);
  const [visualFile, setVisualFile] = useState<File | null>(null);
  const [visualPreview, setVisualPreview] = useState<string>('');
  const [userNote, setUserNote] = useState('');
  const [loading, setLoading] = useState(false);
  const [resultUrl, setResultUrl] = useState('');
  const [error, setError] = useState('');

  // Charger les emplacements au démarrage
  useEffect(() => {
    if (authenticated) {
      fetch('/api/emplacements')
        .then((r) => r.json())
        .then(setEmplacements)
        .catch(console.error);
    }
  }, [authenticated]);

  // Authentification simple
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const r = await fetch('/api/auth', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password }),
    });
    if (r.ok) {
      setAuthenticated(true);
      setAuthError('');
    } else {
      setAuthError('Mot de passe incorrect');
    }
  };

  // Sélection emplacement
  const selectEmplacement = (emp: Emplacement) => {
    setSelectedEmp(emp);
  };

  // Upload visuel
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setVisualFile(file);
    const reader = new FileReader();
    reader.onload = (ev) => setVisualPreview(ev.target?.result as string);
    reader.readAsDataURL(file);
  };

  // Lancer le rendu
  const handleRender = async () => {
    if (!selectedEmp || !visualFile) return;
    setLoading(true);
    setError('');
    setResultUrl('');

    const formData = new FormData();
    formData.append('emplacementId', selectedEmp.id);
    formData.append('visual', visualFile);
    formData.append('userNote', userNote);

    try {
      const r = await fetch('/api/render', { method: 'POST', body: formData });
      const data = await r.json();
      if (!r.ok) {
        throw new Error(data.error || 'Erreur lors du rendu');
      }
      setResultUrl(data.resultUrl);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Reset
  const reset = () => {
    setStep(1);
    setSelectedEmp(null);
    setVisualFile(null);
    setVisualPreview('');
    setUserNote('');
    setResultUrl('');
    setError('');
  };

  // ==================== LOGIN ====================
  if (!authenticated) {
    return (
      <div className="login-wrap">
        <form className="login-box" onSubmit={handleLogin}>
          <div className="eyebrow">Atelier de Visualisation</div>
          <h1 style={{ fontSize: 26, marginTop: 12, marginBottom: 6 }}>Stratus</h1>
          <div className="subtitle" style={{ marginBottom: 20 }}>Accès réservé aux commerciaux</div>
          <input
            type="password"
            placeholder="Mot de passe"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoFocus
          />
          {authError && <div style={{ color: '#a04030', fontSize: 12, marginBottom: 12 }}>{authError}</div>}
          <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
            Entrer
          </button>
        </form>
      </div>
    );
  }

  // ==================== APP ====================
  return (
    <div className="container">
      <div className="header">
        <div className="eyebrow">Stratus · Outil interne</div>
        <h1>Simulateur d'insertion</h1>
        <div className="subtitle">Pré-visualisation photoréaliste</div>
      </div>

      <div className="stepper">
        <div className={`step ${step === 1 ? 'active' : step > 1 ? 'done' : ''}`}>
          <div className="step-num">1</div>
          <span>Emplacement</span>
        </div>
        <div className="step-divider"></div>
        <div className={`step ${step === 2 ? 'active' : step > 2 ? 'done' : ''}`}>
          <div className="step-num">2</div>
          <span>Visuel</span>
        </div>
        <div className="step-divider"></div>
        <div className={`step ${step === 3 ? 'active' : ''}`}>
          <div className="step-num">3</div>
          <span>Rendu</span>
        </div>
      </div>

      {/* STEP 1 */}
      {step === 1 && (
        <div className="panel">
          <div className="panel-title">Choisir un emplacement</div>
          <div className="panel-desc">
            Bibliothèque des emplacements calibrés. {emplacements.length} disponible
            {emplacements.length > 1 ? 's' : ''}.
          </div>

          <div className="location-grid">
            {emplacements.map((emp) => (
              <div
                key={emp.id}
                className={`location-card ${selectedEmp?.id === emp.id ? 'selected' : ''}`}
                onClick={() => selectEmplacement(emp)}
              >
                <div className="location-img">
                  <img src={emp.photo_jour} alt={emp.nom} />
                </div>
                <div className="location-meta">
                  <div className="location-name">{emp.nom}</div>
                  <div className="location-tags">
                    <span className={`tag tag-${emp.type}`}>{emp.type}</span>
                    <span className="tag">{emp.categorie}</span>
                  </div>
                  <div className="location-info">
                    <span>{emp.ville}</span>
                    <span>{emp.surface}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="actions">
            <span></span>
            <button
              className="btn btn-primary"
              disabled={!selectedEmp}
              onClick={() => setStep(2)}
            >
              Continuer →
            </button>
          </div>
        </div>
      )}

      {/* STEP 2 */}
      {step === 2 && selectedEmp && (
        <div className="panel">
          <div className="panel-title">Définir le visuel</div>
          <div className="panel-desc">Uploadez le visuel client à intégrer.</div>

          <div className="selected-summary">
            <div
              className="selected-thumb"
              style={{ backgroundImage: `url(${selectedEmp.photo_jour})` }}
            />
            <div className="selected-info">
              <strong>{selectedEmp.nom}</strong>
              <span>
                {selectedEmp.ville} · {selectedEmp.surface} · {selectedEmp.format}
              </span>
            </div>
          </div>

          <label className={`upload-zone ${visualFile ? 'has-file' : ''}`}>
            <input
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              style={{ display: 'none' }}
            />
            {!visualFile ? (
              <>
                <div className="upload-icon">⤴</div>
                <div className="upload-text">Glissez votre visuel ici</div>
                <div className="upload-hint">JPG · PNG · 50 MB max</div>
              </>
            ) : (
              <>
                <div className="upload-text">Visuel sélectionné : {visualFile.name}</div>
                {visualPreview && <img src={visualPreview} alt="preview" className="upload-preview" />}
                <div className="upload-hint" style={{ marginTop: 10 }}>
                  Cliquez pour changer
                </div>
              </>
            )}
          </label>

          <div className="form-group">
            <label className="form-label">Note pour l'IA (optionnel)</label>
            <textarea
              className="form-textarea"
              placeholder="Ex : conserver le logo intact, intégrer avec éclairage chaud du soir…"
              value={userNote}
              onChange={(e) => setUserNote(e.target.value)}
            />
          </div>

          <div className="actions">
            <button className="btn" onClick={() => setStep(1)}>
              ← Retour
            </button>
            <button
              className="btn btn-primary"
              disabled={!visualFile}
              onClick={() => {
                setStep(3);
                handleRender();
              }}
            >
              Générer le rendu →
            </button>
          </div>
        </div>
      )}

      {/* STEP 3 */}
      {step === 3 && (
        <div className="panel">
          <div className="panel-title">Rendu photoréaliste</div>
          <div className="panel-desc">
            Le visuel a été intégré dans la zone calibrée de {selectedEmp?.nom}.
          </div>

          {error && <div className="error-box">{error}</div>}

          <div className="render-stage">
            {loading ? (
              <div className="render-placeholder">
                <div className="spinner"></div>
                <div style={{ fontStyle: 'italic', fontSize: 16, marginBottom: 6 }}>
                  Génération en cours…
                </div>
                <div
                  style={{
                    fontFamily: 'Helvetica Neue, Arial, sans-serif',
                    fontSize: 10,
                    letterSpacing: 2,
                    textTransform: 'uppercase',
                    color: '#8a7548',
                  }}
                >
                  ~30-60 secondes · Flux Fill Pro via fal.ai
                </div>
              </div>
            ) : resultUrl ? (
              <img src={resultUrl} alt="rendu" />
            ) : (
              <div className="render-placeholder">
                <div className="render-icon">◇</div>
                <div style={{ fontStyle: 'italic', fontSize: 18 }}>En attente</div>
              </div>
            )}
          </div>

          <div className="actions">
            <button className="btn" onClick={reset}>
              ← Nouveau rendu
            </button>
            {resultUrl && (
              <a
                href={resultUrl}
                download="rendu-stratus.jpg"
                target="_blank"
                rel="noreferrer"
                className="btn btn-primary"
                style={{ textDecoration: 'none' }}
              >
                Télécharger HD
              </a>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
