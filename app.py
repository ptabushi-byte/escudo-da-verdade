import streamlit as st
import sqlite3
from datetime import datetime
import os

# ==========================================
# CONFIGURAÇÃO DA PÁGINA STREAMLIT
# ==========================================
st.set_page_config(
    page_title="Escudo da Verdade - Devocional & Estudo Bíblico",
    page_icon="🛡️",
    layout="wide",
    initial_sidebar_state="expanded"
)

# Estilização CSS Personalizada (Tema Warm Neutral / Escudo da Verdade)
st.markdown("""
    <style>
    .stApp {
        background-color: #FAF8F5;
        color: #2D2A26;
        font-family: 'Georgia', serif;
    }
    
    .main-header {
        background-color: #FFFFFF;
        padding: 20px;
        border-radius: 12px;
        border-bottom: 2px solid #E6E1D5;
        box-shadow: 0 2px 8px rgba(0,0,0,0.03);
        margin-bottom: 24px;
        text-align: center;
    }
    .main-title {
        font-family: 'Georgia', serif;
        font-size: 2.2rem;
        font-weight: bold;
        color: #2D2A26;
        margin: 0;
    }
    .main-subtitle {
        font-size: 0.85rem;
        text-transform: uppercase;
        letter-spacing: 2px;
        color: #5A5A40;
        margin-top: 4px;
        font-weight: 600;
    }
    
    .verse-highlight-box {
        background-color: #F4F1EA;
        border-left: 4px solid #8C857B;
        padding: 16px 20px;
        border-radius: 0 8px 8px 0;
        margin: 16px 0;
        font-style: italic;
        color: #383430;
    }
    
    .verse-highlighted {
        background-color: #DBEAFE;
        color: #1E3A8A;
        padding: 2px 6px;
        border-radius: 4px;
        font-weight: 500;
    }
    </style>
""", unsafe_allow_html=True)

# ==========================================
# BANCO DE DADOS SQLITE
# ==========================================
DB_FILE = "escudo_da_verdade.db"

def get_db_connection():
    conn = sqlite3.connect(DB_FILE)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    conn = get_db_connection()
    cursor = conn.cursor()
    
    # Tabela de Anotações Pessoais
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS notes (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT NOT NULL,
            passage TEXT,
            content TEXT NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    ''')
    
    # Tabela de Versículos Grifados em Azul
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS highlights (
            book_id TEXT NOT NULL,
            chapter INTEGER NOT NULL,
            verse_num INTEGER NOT NULL,
            color TEXT DEFAULT 'blue',
            PRIMARY KEY (book_id, chapter, verse_num)
        )
    ''')
    
    # Tabela de Progresso nos Planos de Leitura
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS plan_progress (
            plan_id TEXT NOT NULL,
            day_number INTEGER NOT NULL,
            completed INTEGER DEFAULT 0,
            completed_at TIMESTAMP,
            PRIMARY KEY (plan_id, day_number)
        )
    ''')
    
    # Tabela de Notas dos Devocionais
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS devotional_notes (
            devotional_id TEXT PRIMARY KEY,
            content TEXT,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    ''')
    
    conn.commit()
    conn.close()

init_db()

# ==========================================
# DADOS BÁSICOS (DEVOCIONAIS, BÍBLIA & PLANOS)
# ==========================================
DEVOTIONALS = {
    "today": {
        "id": "dev-today",
        "title": "A Firmeza Varonil e a Renovação do Caráter",
        "theme": "Liderança Espiritual & Integridade",
        "passage": "1 Coríntios 16:13-14",
        "verse_text": "Vigiai, estai firmes na fé; portai-vos varonilmente, e fortalecei-vos. Todas as vossas coisas sejam feitas com amor.",
        "teaching": """No epicentro de uma sociedade marcada pelo relativismo, o apóstolo Paulo dirige uma ordem direta e ressonante: "Vigiai, estai firmes na fé; portai-vos varonilmente, e fortalecei-vos."

A verdadeira firmeza e maturidade espiritual é marcada pelo domínio próprio, pela responsabilidade de proteger a família e pela disposição de servir em sacrifício.

Estar "vigilante" exige uma guarda constante sobre pensamentos e atitudes diárias, sem sucumbir ao comodismo passivo.""",
        "reflection": [
            "Em quais áreas da sua vida você tem sido tentado a baixar a guarda e ceder ao comodismo?",
            "Como você pode exercer uma liderança servidora em seu lar?",
            "Sua firmeza tem sido temperada com o amor de Cristo?"
        ],
        "application": "Assuma hoje a responsabilidade por uma decisão que vinha adiando e faça uma oração de entrega.",
        "prayer": "Senhor Deus, forja em mim um caráter íntegro e inabalável. Dá-me vigilância espiritual e sabedoria. Amém."
    },
    "ansiedade": {
        "id": "dev-ansiedade",
        "title": "Domínio Próprio e Paz sob Pressão",
        "theme": "Coragem & Saúde Mental",
        "passage": "Filipenses 4:6-7",
        "verse_text": "Não estejais inquietos por coisa alguma; antes as vossas petições sejam em tudo conhecidas diante de Deus pela oração e súplica, com ação de graças.",
        "teaching": "Trocar a inquietação pela oração é a demonstração mais alta de sabedoria cristã. A paz de Deus guarda nossa mente.",
        "reflection": ["Que preocupação você precisa entregar a Deus hoje?"],
        "application": "Escreva sua maior preocupação atual em um papel e ore declarando confiança na providência divina.",
        "prayer": "Pai celestial, entrego minhas ansiedades diante de Ti e recebo a tua paz inabalável. Amém."
    },
    "coragem": {
        "id": "dev-coragem",
        "title": "A Ordem de Ser Forte e Corajoso",
        "theme": "Liderança & Propósito",
        "passage": "Josué 1:9",
        "verse_text": "Não te mandei eu? Sê forte e corajoso; não temas, nem te espantes; porque o Senhor teu Deus é contigo, por onde quer que footprints.",
        "teaching": "A coragem não é a ausência de medo, mas a decisão de avançar em obediência à voz de Deus.",
        "reflection": ["Qual desafio de fé você precisa enfrentar hoje?"],
        "application": "Tome uma atitude em relação a um desafio que vinha evitando.",
        "prayer": "Senhor meu Deus, capacita-me com coragem para avançar. Que a tua presença me guie. Amém."
    }
}

BIBLE_BOOKS = [
    {"id": "pv", "name": "Provérbios", "abbrev": "Pv", "testament": "VT", "chapters": 31},
    {"id": "sl", "name": "Salmos", "abbrev": "Sl", "testament": "VT", "chapters": 150},
    {"id": "1co", "name": "1 Coríntios", "abbrev": "1Co", "testament": "NT", "chapters": 16},
    {"id": "fp", "name": "Filipenses", "abbrev": "Fp", "testament": "NT", "chapters": 4},
]

SAMPLE_CHAPTERS = {
    ("pv", 1): [
        (1, "Proverbiagem de Salomão, filho de Davi, rei de Israel;"),
        (2, "Para se conhecer a sabedoria e a instrução; para se entenderem as palavras da prudência."),
        (7, "O temor do Senhor é o princípio do conhecimento; os loucos desprezam a sabedoria e a instrução.")
    ],
    ("1co", 16): [
        (13, "Vigiai, estai firmes na fé; portai-vos varonilmente, e fortalecei-vos."),
        (14, "Todas as vossas coisas sejam feitas com amor.")
    ],
    ("sl", 23): [
        (1, "O Senhor é o meu pastor, nada me faltará."),
        (2, "Deitar-me faz em verdes pastos, guia-me mansamente a águas tranqüilas."),
        (3, "Refrigera a minha alma; guia-me pelas veredas da justiça, por amor do seu nome.")
    ]
}

PLANS = [
    {"id": "prov-31", "title": "Provérbios & Sabedoria em 31 Dias", "days": 31},
    {"id": "nt-90", "title": "Novo Testamento em 90 Dias", "days": 90},
    {"id": "salmos-30", "title": "Salmos & Vida de Oração em 30 Dias", "days": 30}
]

# ==========================================
# NAVEGAÇÃO LATERAL
# ==========================================
with st.sidebar:
    st.markdown("### 🛡️ **Escudo da Verdade**")
    st.caption("Devocional & Estudo Bíblico")
    st.divider()
    
    selected_tab = st.radio(
        "Navegação:",
        ["📖 Devocional Diário", "📜 Leitura Bíblica", "📅 Planos de Leitura", "📝 Minhas Anotações", "🤖 Assistente IA (Gemini)"]
    )
    st.divider()
    st.info("💡 **Banco de Dados**: Tudo é salvo automaticamente no SQLite (`escudo_da_verdade.db`).")

# Cabeçalho Principal
st.markdown("""
    <div class="main-header">
        <div class="main-title">🛡️ Escudo da Verdade</div>
        <div class="main-subtitle">Devocional & Estudo Bíblico</div>
    </div>
""", unsafe_allow_html=True)

# ==========================================
# 📖 DEVOCIONAL DIÁRIO
# ==========================================
if selected_tab == "📖 Devocional Diário":
    st.subheader("📖 Devocional e Estudo de Princípios")
    
    dev_key = st.selectbox(
        "Selecione um Estudo:",
        options=list(DEVOTIONALS.keys()),
        format_func=lambda k: DEVOTIONALS[k]['title']
    )
    dev_data = DEVOTIONALS[dev_key]
    
    st.markdown(f"### {dev_data['title']}")
    st.caption(f"**Tema**: {dev_data['theme']} | **Passagem**: {dev_data['passage']}")
    
    st.markdown(f"""
        <div class="verse-highlight-box">
            "{dev_data['verse_text']}"
            <br><small><b>— {dev_data['passage']}</b></small>
        </div>
    """, unsafe_allow_html=True)
    
    st.write(dev_data['teaching'])
    st.markdown("#### 🤔 Reflexão")
    for r in dev_data['reflection']:
        st.write(f"- {r}")
        
    st.info(f"**Aplicação**: {dev_data['application']}")
    st.success(f"**Oração**: {dev_data['prayer']}")
    
    # Salvar anotação da reflexão no SQLite
    st.divider()
    st.markdown("#### ✍️ Anotação da Reflexão")
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT content FROM devotional_notes WHERE devotional_id = ?", (dev_data['id'],))
    row = cursor.fetchone()
    current_note = row['content'] if row else ""
    
    user_note = st.text_area("Anotações pessoais:", value=current_note, height=100)
    if st.button("💾 Salvar Reflexão"):
        cursor.execute("INSERT OR REPLACE INTO devotional_notes (devotional_id, content) VALUES (?, ?)", (dev_data['id'], user_note))
        conn.commit()
        st.success("Anotação salva no SQLite!")
    conn.close()

# ==========================================
# 📜 LEITURA BÍBLICA (GRIFOS EM AZUL)
# ==========================================
elif selected_tab == "📜 Leitura Bíblica":
    st.subheader("📜 Leitura Bíblica & Grifos")
    col1, col2 = st.columns([2, 1])
    
    with col1:
        book = st.selectbox("Livro:", BIBLE_BOOKS, format_func=lambda b: b['name'])
    with col2:
        chapter = st.number_input("Capítulo:", min_value=1, max_value=book['chapters'], value=1)
        
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT verse_num FROM highlights WHERE book_id = ? AND chapter = ?", (book['id'], chapter))
    highlighted = set(r['verse_num'] for r in cursor.fetchall())
    
    verses = SAMPLE_CHAPTERS.get((book['id'], chapter), [(1, "Lâmpada para os meus pés é tua palavra, e luz para o meu caminho.")])
    
    st.divider()
    st.markdown(f"### {book['name']} {chapter}")
    
    for v_num, text in verses:
        is_hl = v_num in highlighted
        c_text, c_btn = st.columns([5, 1])
        
        with c_text:
            if is_hl:
                st.markdown(f"<span class='verse-highlighted'><b>{v_num}.</b> {text}</span> 🟦", unsafe_allow_html=True)
            else:
                st.write(f"**{v_num}.** {text}")
                
        with c_btn:
            label = "Desgrifar" if is_hl else "Grifar (Azul)"
            if st.button(label, key=f"hl_{book['id']}_{chapter}_{v_num}"):
                if is_hl:
                    cursor.execute("DELETE FROM highlights WHERE book_id = ? AND chapter = ? AND verse_num = ?", (book['id'], chapter, v_num))
                else:
                    cursor.execute("INSERT OR REPLACE INTO highlights (book_id, chapter, verse_num, color) VALUES (?, ?, ?, 'blue')", (book['id'], chapter, v_num))
                conn.commit()
                st.rerun()
    conn.close()

# ==========================================
# 📅 PLANOS DE LEITURA
# ==========================================
elif selected_tab == "📅 Planos de Leitura":
    st.subheader("📅 Planos de Leitura")
    conn = get_db_connection()
    cursor = conn.cursor()
    
    for plan in PLANS:
        with st.expander(f"📌 {plan['title']} ({plan['days']} dias)"):
            cursor.execute("SELECT COUNT(*) as cnt FROM plan_progress WHERE plan_id = ? AND completed = 1", (plan['id'],))
            done = cursor.fetchone()['cnt']
            pct = done / plan['days']
            st.progress(pct)
            st.caption(f"Concluído: {done} / {plan['days']} dias")
            
            for day in range(1, 6):
                cursor.execute("SELECT completed FROM plan_progress WHERE plan_id = ? AND day_number = ?", (plan['id'], day))
                r = cursor.fetchone()
                is_done = r['completed'] == 1 if r else False
                
                chk = st.checkbox(f"Dia {day}: Leitura Diária", value=is_done, key=f"p_{plan['id']}_{day}")
                if chk != is_done:
                    cursor.execute("INSERT OR REPLACE INTO plan_progress (plan_id, day_number, completed) VALUES (?, ?, ?)", (plan['id'], day, 1 if chk else 0))
                    conn.commit()
                    st.rerun()
    conn.close()

# ==========================================
# 📝 MINHAS ANOTAÇÕES
# ==========================================
elif selected_tab == "📝 Minhas Anotações":
    st.subheader("📝 Caderno Pessoal de Anotações")
    conn = get_db_connection()
    cursor = conn.cursor()
    
    with st.form("new_note"):
        t = st.text_input("Título:")
        p = st.text_input("Passagem Bíblica:")
        c = st.text_area("Conteúdo:")
        if st.form_submit_button("💾 Salvar no SQLite") and t and c:
            cursor.execute("INSERT INTO notes (title, passage, content) VALUES (?, ?, ?)", (t, p, c))
            conn.commit()
            st.success("Anotação salva!")
            st.rerun()
            
    st.divider()
    cursor.execute("SELECT * FROM notes ORDER BY created_at DESC")
    for n in cursor.fetchall():
        st.markdown(f"### {n['title']}")
        st.caption(f"📖 {n['passage'] or 'Geral'} | 🕒 {n['created_at']}")
        st.write(n['content'])
        if st.button("🗑️ Excluir", key=f"del_{n['id']}"):
            cursor.execute("DELETE FROM notes WHERE id = ?", (n['id'],))
            conn.commit()
            st.rerun()
        st.divider()
    conn.close()

# ==========================================
# 🤖 ASSISTENTE IA (GEMINI)
# ==========================================
elif selected_tab == "🤖 Assistente IA (Gemini)":
    st.subheader("🤖 Assistente Teológico IA")
    api_key = os.environ.get("GEMINI_API_KEY", "") or st.text_input("Sua GEMINI_API_KEY:", type="password")
    
    q = st.text_area("Sua dúvida teológica ou sobre a Bíblia:")
    if st.button("✨ Pergunta ao Assistente"):
        if q:
            with st.spinner("Consultando fundamentos teológicos..."):
                try:
                    from google import genai
                    client = genai.Client(api_key=api_key) if api_key else genai.Client()
                    res = client.models.generate_content(
                        model='gemini-2.5-flash',
                        contents=f"Você é um assistente bíblico sábio. Responda: {q}"
                    )
                    st.write(res.text)
                except Exception as e:
                    st.info(f"Pergunta: {q}")
                    st.warning("Insira sua chave GEMINI_API_KEY para habilitar a resposta por IA.")