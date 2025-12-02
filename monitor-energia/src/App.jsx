import { useState } from 'react';
import { Upload, FileText, Activity, Lock, Zap, BarChart3, AlertCircle, Download, CheckCircle, ToggleLeft, ToggleRight, Server } from 'lucide-react';

function App() {
  const [file, setFile] = useState(null);
  const [status, setStatus] = useState('idle'); // idle, uploading, success, error
  const [responseData, setResponseData] = useState(null);
  const [errorMessage, setErrorMessage] = useState('');
  
  // 👉 CONTROLE AQUI: true = Modo Simulação (Mock), false = Modo Servidor Real (API)
  const [useMock, setUseMock] = useState(true); 

  const API_URL = 'http://localhost:5000/api/processar-csv'; 

  // --- MOCK DATA (GRÁFICOS SVG REAIS PARA TESTE) ---
  const MOCK_DATA = {
    metrics: {
      picoCorrente: "18.5 A (MOCK)",
      picoTensao: "221.0 V (MOCK)",
      energiaMedia: "13.8 kWh (MOCK)",
      duracaoAnalise: "48h (MOCK)"
    },
    graphs: [
      `
        <div class="w-full h-64 bg-white rounded-lg p-2 flex flex-col items-center justify-center">
          <svg viewBox="0 0 400 100" class="w-full h-full text-blue-500">
            <defs><linearGradient id="gradMock1" x1="0%" y1="0%" x2="0%" y2="100%"><stop offset="0%" style="stop-color:rgb(59,130,246);stop-opacity:0.5" /><stop offset="100%" style="stop-color:rgb(59,130,246);stop-opacity:0" /></linearGradient></defs>
            <path d="M0,80 Q50,10 100,50 T200,50 T300,20 T400,60 V100 H0 Z" fill="url(#gradMock1)" />
            <path d="M0,80 Q50,10 100,50 T200,50 T300,20 T400,60" fill="none" stroke="#2563eb" stroke-width="2" />
            <text x="200" y="50" font-family="sans-serif" font-size="12" fill="#2563eb" text-anchor="middle">Consumo (Simulação)</text>
          </svg>
        </div>
      `,
      `
        <div class="w-full h-64 bg-white rounded-lg p-2 flex flex-col items-center justify-center">
          <h4 class="text-xs text-center text-red-400 mb-2 font-semibold">Tensão (Simulação)</h4>
          <svg viewBox="0 0 400 100" class="w-full h-full" preserveAspectRatio="none">
            <polyline fill="none" stroke="#ef4444" stroke-width="1.5"
              points="0,50 20,48 40,52 60,49 80,51 100,20 120,50 140,48 160,52 180,49 200,51 220,90 240,50 260,48 280,52 300,49 320,51 340,48 360,52 380,49 400,50" />
            <line x1="0" y1="50" x2="400" y2="50" stroke="#94a3b8" stroke-width="0.5" />
          </svg>
        </div>
      `,
      `
        <div class="w-full h-64 bg-white rounded-lg p-2 flex flex-col items-center justify-center">
          <h4 class="text-xs text-center text-yellow-500 mb-2 font-semibold">Corrente (Simulação)</h4>
          <svg viewBox="0 0 400 100" class="w-full h-full" preserveAspectRatio="none">
            <path d="M0,90 L40,90 L50,10 L60,90 L150,90 L160,30 L170,90 L300,90 L310,20 L320,90 L400,90" 
              fill="none" stroke="#eab308" stroke-width="2" />
          </svg>
        </div>
      `,
      `
        <div class="w-full h-64 bg-white rounded-lg p-2 flex flex-col items-center justify-center">
          <h4 class="text-xs text-center text-slate-400 w-full mb-auto font-semibold">Harmônicas (Simulação)</h4>
          <svg viewBox="0 0 400 100" class="w-full h-full" preserveAspectRatio="none">
            <rect x="20" y="10" width="40" height="90" fill="#3b82f6" />
            <rect x="80" y="60" width="40" height="40" fill="#93c5fd" />
            <rect x="140" y="80" width="40" height="20" fill="#93c5fd" />
          </svg>
        </div>
      `
    ]
  };
  // --- FIM DO MOCK DATA ---


  const handleFileUpload = async (e) => {
    e.preventDefault();
    if (!file) return;

    setStatus('uploading');
    setErrorMessage('');

    try {
      let data;
      
      if (!useMock) {
        // =============================
        //       MODO REAL (API)
        // =============================
        const formData = new FormData();
        formData.append('csvFile', file);

        const response = await fetch(API_URL, {
          method: 'POST',
          body: formData,
        });

        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}));
          throw new Error(errorData.error || `Erro no servidor: ${response.statusText}`);
        }

        data = await response.json();
      } else {
        // =============================
        //         MODO MOCK
        // =============================
        await new Promise(resolve => setTimeout(resolve, 2000)); // simula processamento
        data = MOCK_DATA;
      }

      setResponseData(data);
      setStatus('success');

    } catch (error) {
      console.error(error);
      setStatus('error');
      setErrorMessage(error.message || "Erro ao processar. Verifique o console para mais detalhes.");
    }
  };

  // Função para baixar o relatório HTML
  const handleDownloadReport = () => {
    if (!responseData) return;

    const htmlContent = `
      <html>
        <head>
            <title>Relatório Energético CDCC</title>
            <style>
                body { font-family: system-ui, sans-serif; padding: 40px; color: #333; }
                h1 { color: #2563eb; }
                .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
                ul { list-style: none; padding: 0; }
                ul li { margin-bottom: 5px; }
            </style>
        </head>
        <body>
          <h1>Relatório de Análise Energética</h1>
          <p>Gerado automaticamente pelo Monitor CDCC em ${new Date().toLocaleString()}</p>
          
          <h2>Métricas Principais</h2>
          <ul>
            <li><strong>Pico Corrente:</strong> ${responseData.metrics.picoCorrente}</li>
            <li><strong>Pico Tensão:</strong> ${responseData.metrics.picoTensao}</li>
            <li><strong>Energia Média:</strong> ${responseData.metrics.energiaMedia}</li>
            <li><strong>Duração:</strong> ${responseData.metrics.duracaoAnalise}</li>
          </ul>
          
          <h2>Visualização Gráfica</h2>
          <div class="grid">
            ${responseData.graphs.join('')}
          </div>
        </body>
      </html>
    `;

    const blob = new Blob([htmlContent], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `relatorio-energia-${Date.now()}.html`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 p-6 md:p-8 font-sans">
      <div className="max-w-6xl mx-auto space-y-8">
        
        {/* Cabeçalho */}
        <header className="border-b border-slate-200 pb-6 flex flex-col md:flex-row md:justify-between md:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 flex items-center gap-2">
              <Activity className="text-blue-600" />
              Monitor Energético CDCC
            </h1>
            <p className="text-slate-500 mt-2">Sistema de processamento de grandes volumes de dados.</p>
          </div>
          {/* Status do Sistema e Toggle */}
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 text-sm bg-white px-3 py-1 rounded-full border border-slate-200 shadow-sm">
                <Server className="w-4 h-4 text-slate-500"/>
                <span className="font-semibold text-slate-600">Modo:</span>
                <button onClick={() => setUseMock(!useMock)} className="flex items-center text-blue-600 font-bold transition-colors">
                    {useMock ? (
                        <>
                            <ToggleLeft className="w-6 h-6 text-slate-400" /> MOCK
                        </>
                    ) : (
                        <>
                            <ToggleRight className="w-6 h-6 text-green-600" /> REAL
                        </>
                    )}
                </button>
            </div>
          </div>
        </header>

        {/* Área de Upload */}
        <section className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <div className="flex flex-col md:flex-row gap-6 items-start">
            <div className="flex-1 w-full space-y-4">
               <div>
                <h2 className="text-xl font-semibold flex items-center gap-2">
                  <FileText className="w-5 h-5 text-slate-700" /> Submeter CSV
                </h2>
                <p className="text-slate-500 text-sm mt-1">O arquivo será processado para extração de picos de tensão e corrente.</p>
               </div>
              
              <div className="relative group">
                <input 
                  type="file" 
                  accept=".csv"
                  onChange={(e) => setFile(e.target.files[0])}
                  className="block w-full text-sm text-slate-500
                    file:mr-4 file:py-3 file:px-6
                    file:rounded-xl file:border-0
                    file:text-sm file:font-semibold
                    file:bg-blue-50 file:text-blue-700
                    hover:file:bg-blue-100 cursor-pointer 
                    border border-dashed border-slate-300 rounded-xl p-8 text-center hover:border-blue-400 transition-colors"
                />
              </div>
            </div>

            <div className="flex items-end h-full pt-8">
              <button 
                onClick={handleFileUpload}
                disabled={!file || status === 'uploading'}
                className={`h-12 px-8 rounded-lg font-medium text-white transition-all shadow-md flex items-center gap-2
                  ${(!file || status === 'uploading') 
                    ? 'bg-slate-400 cursor-not-allowed shadow-none' 
                    : 'bg-blue-600 hover:bg-blue-700 hover:shadow-lg hover:-translate-y-0.5 active:translate-y-0'}`}
              >
                {status === 'uploading' ? (
                  <>
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                    Processando...
                  </>
                ) : (
                  <><Upload className="w-4 h-4" /> Iniciar Análise</>
                )}
              </button>
            </div>
          </div>

          {status === 'error' && (
            <div className="mt-6 p-4 bg-red-50 text-red-700 rounded-xl flex items-center gap-3 border border-red-100 animate-in fade-in slide-in-from-top-2">
              <AlertCircle className="w-5 h-5 shrink-0" /> 
              <span>{errorMessage}</span>
            </div>
          )}
        </section>

        {/* Resultados */}
        {status === 'success' && responseData && (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            
            <div className="flex justify-between items-center">
              <h3 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                <CheckCircle className="w-6 h-6 text-green-500" /> Resultados da Análise ({useMock ? 'Simulação' : 'API'})
              </h3>
              
              {/* Botão de Download */}
              <button 
                onClick={handleDownloadReport}
                className="flex items-center gap-2 px-4 py-2 bg-slate-800 text-white rounded-lg hover:bg-slate-700 transition-colors text-sm font-medium"
              >
                <Download className="w-4 h-4" /> Baixar Relatório
              </button>
            </div>

            {/* Cards de Métricas */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <MetricCard label="Pico de Corrente" value={responseData.metrics.picoCorrente} icon={<Zap className="text-yellow-500"/>} />
              <MetricCard label="Pico de Tensão" value={responseData.metrics.picoTensao} icon={<Zap className="text-red-500"/>} />
              <MetricCard label="Energia Média" value={responseData.metrics.energiaMedia} icon={<Activity className="text-green-500"/>} />
              <MetricCard label="Duração" value={responseData.metrics.duracaoAnalise} icon={<BarChart3 className="text-blue-500"/>} />
            </div>

            {/* Renderização dos Gráficos HTML vindos da fonte (Mock ou Python) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {responseData.graphs.map((htmlString, index) => (
                <div key={index} className="bg-white p-1 rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                  <div className="bg-slate-50 px-4 py-2 border-b border-slate-100 flex justify-between items-center">
                    <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Visualização {index + 1}</span>
                  </div>
                  <div className="p-4">
                    <div dangerouslySetInnerHTML={{ __html: htmlString }} className="w-full" />
                  </div>
                </div>
              ))}
            </div>

            {/* Botões Futuros (Bloqueados) */}
            <section className="bg-slate-100 rounded-xl p-6 border border-slate-200 opacity-75">
              <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-4 flex items-center gap-2">
                Recursos Experimentais (Em Breve)
              </h3>
              <div className="flex flex-wrap gap-4">
                <LockedButton label="Pré-processamento de Ruído (v2.0)" />
                <LockedButton label="ML: Predição de Tendência" />
                <LockedButton label="ML: Detecção de Anomalias" />
              </div>
            </section>

          </div>
        )}
      </div>
    </div>
  );
}

// Componentes UI Auxiliares
function MetricCard({ label, value, icon }) {
  return (
    <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4 hover:shadow-md transition-shadow">
      <div className="p-3 bg-slate-50 rounded-lg shrink-0">{icon}</div>
      <div>
        <p className="text-sm text-slate-500 font-medium">{label}</p>
        <p className="text-2xl font-bold text-slate-900">{value}</p>
      </div>
    </div>
  );
}

function LockedButton({ label }) {
  return (
    <button disabled className="flex items-center gap-2 px-4 py-3 bg-white text-slate-400 rounded-lg border border-slate-200 cursor-not-allowed select-none text-sm font-medium">
      <Lock className="w-4 h-4" />
      {label}
    </button>
  );
}

export default App;