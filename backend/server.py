from flask import Flask, request, jsonify
from flask_cors import CORS
import pandas as pd
import io
import time

app = Flask(__name__)
CORS(app) # Isso permite que o React fale com o Python

@app.route('/api/processar-csv', methods=['POST'])
def processar_csv():
    # 1. Verifica se o arquivo foi enviado
    if 'csvFile' not in request.files:
        return jsonify({"error": "Nenhum arquivo enviado"}), 400
    
    file = request.files['csvFile']
    if file.filename == '':
        return jsonify({"error": "Nome de arquivo vazio"}), 400

    try:
        # 2. Lê o CSV (Simulação de processamento pesado)
        # df = pd.read_csv(file) # Descomente para ler de verdade
        time.sleep(2) # Fingindo que estamos calculando coisas difíceis...

        # 3. Aqui você faria a lógica real: calcular picos, gerar gráficos com Matplotlib, etc.
        # Por enquanto, retornamos a estrutura que o React espera
        
        resultado = {
            "metrics": {
                "picoCorrente": "18.2 A (Calculado)",
                "picoTensao": "219.5 V (Calculado)",
                "energiaMedia": "14.2 kWh",
                "duracaoAnalise": "Processado em Python"
            },
            "graphs": [
                # Aqui você geraria o SVG dinamicamente com base nos dados do CSV
                # Ex: graph1_svg = gerar_grafico_consumo(df)
                """
                <div class="w-full h-64 bg-white rounded-lg p-2 border border-slate-100 flex flex-col items-center justify-center text-blue-500">
                    <svg viewBox="0 0 100 100" class="w-20 h-20 animate-bounce"><circle cx="50" cy="50" r="40" stroke="currentColor" stroke-width="4" fill="none" /></svg>
                    <p class="mt-4 font-bold">Gráfico Gerado pelo Python!</p>
                </div>
                """,
                # ... (outros gráficos)
            ]
        }

        return jsonify(resultado)

    except Exception as e:
        return jsonify({"error": str(e)}), 500

if __name__ == '__main__':
    app.run(debug=True, port=5000)