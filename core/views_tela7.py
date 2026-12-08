"""Tela 7: resultado da decisão na Simulação 2 (bem, ruim e péssimo)."""
from django.shortcuts import render

from .views import _passos

# Cada item de "tempo": (hora, texto, cor do ponto)
INICIO = [
    ("10:00", "Monitoramento BZU ativo", "verde"),
    ("10:08", "Sensor detecta anomalia — Máquina 02", "vermelho"),
]

SITUACOES = {
    "bem": {
        "cor": "verde",
        "selo": "Monitoramento BZU: ATIVO",
        "titulo": "Com monitoramento BZU",
        "subtitulo": "Intervenção realizada. Linha estabilizando.",
        "conclusao": "Simulação concluída.",
        "estado": "Protegida",
        "marca": "",
        "maquina3": ("Operando", "roxo"),
        "maquina4": ("Operando", "roxo"),
        "temperatura": "70.0°C",
        "temp_barra": 82.6,
        "vibracao": "1.80 mm/s",
        "vib_barra": 81.1,
        "eficiencia": "92%",
        "tempo": INICIO + [
            ("10:10", "Equipe de manutenção acionada", "verde"),
            ("10:22", "Intervenção realizada — temperatura reduzida", "verde"),
            ("10:35", "Operação normalizada — cadeia protegida", "verde"),
        ],
        "icone": "check",
        "diag_titulo": "Intervenção preventiva realizada",
        "diag_selo": "",
        "diag_texto": "A anomalia foi identificada antes da parada completa. A equipe atuou no momento em que o sistema ainda estava em operação. Impacto estimado: reduzido.",
        "numeros": [("~35min", "Impacto"), ("~12h", "Atraso"), ("~R$9k", "Custo est.")],
    },
    "ruim": {
        "cor": "laranja",
        "selo": "Monitoramento BZU: ANÁLISE CONCLUÍDA",
        "titulo": "Verificar dados",
        "subtitulo": "Os dados dos sensores foram verificados. A alteração nos níveis de vibração foi confirmado",
        "conclusao": "Verificação concluída.",
        "estado": "Atenção",
        "marca": "!",
        "maquina3": ("Operando", "roxo"),
        "maquina4": ("Operando", "roxo"),
        "temperatura": "92.0°C",
        "temp_barra": 91.8,
        "vibracao": "2.90 mm/s",
        "vib_barra": 96.4,
        "eficiencia": "61%",
        "tempo": INICIO + [
            ("10:10", "Operador solicita verificação de dados", "laranja"),
            ("10:22", "BZU confirma alteração nos níveis de vibração", "laranja"),
            ("10:35", "Sistema identifica necessidade de manutenção preventiva", "laranja"),
        ],
        "icone": "eye",
        "diag_titulo": "Diagnóstico concluído - Anomalia confirmada",
        "diag_selo": "Manutenção recomendada",
        "diag_texto": "A análise confirmou o comportamento anormal de equipamento. A máquina continua operando, mas necessita de intervenção para evitar uma falha futura.",
        "numeros": [("Diagnóstico dos sensores", "Vibração acima do limite nominal de 2,0 mm/s. Recomenda-se manutenção preventiva.")],
    },
    "pessimo": {
        "cor": "vermelho",
        "selo": "Monitoramento BZU: ALERTA IGNORADO",
        "titulo": "Com monitoramento BZU",
        "subtitulo": "Intervenção ignorada. Linha desestabilizada.",
        "conclusao": "Simulação concluída.",
        "estado": "Erro",
        "marca": "!",
        "maquina3": ("Em espera", "rosa"),
        "maquina4": ("Afetada", "laranja"),
        "temperatura": "95.8°C",
        "temp_barra": 100,
        "vibracao": "3.20 mm/s",
        "vib_barra": 100,
        "eficiencia": "0%",
        "tempo": INICIO + [
            ("10:15", "Alerta ignorado pelo operador", "vermelho"),
            ("10:23", "Vibração ultrapassa o limite crítico", "vermelho"),
            ("10:37", "Linha de produção interrompida", "vermelho"),
        ],
        "icone": "alert",
        "diag_titulo": "Falha operacional - Produção interrompida",
        "diag_selo": "Manutenção recomendada",
        "diag_texto": "A ausência de intervenção permitiu que a anomalia evoluísse para uma falha. O problema impactou as etapas seguintes da produção",
        "numeros": [("+27min", "Tempo até a falha"), ("0%", "Eficiência"), ("Alto", "Impacto")],
    },
}


def tela7(request, situacao):
    dados = SITUACOES[situacao]
    maquinas = [
        {"nome": "Máquina 01", "estado": "Operando", "cor": "roxo"},
        {"nome": "Máquina 02", "estado": dados["estado"], "cor": dados["cor"],
         "setor": "Processamento", "destaque": True, "marca": dados["marca"]},
        {"nome": "Máquina 03", "estado": dados["maquina3"][0], "cor": dados["maquina3"][1]},
        {"nome": "Máquina 04", "estado": dados["maquina4"][0], "cor": dados["maquina4"][1]},
    ]
    contexto = {**dados, "situacao": situacao, "maquinas": maquinas, "passos": _passos(3)}
    return render(request, "core/tela7.html", contexto)
