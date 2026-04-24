import { Tool } from "./types";

export const TOOLS: Tool[] = [
  {
    id: "roteiro-reels",
    name: "Roteiro para Reels",
    icon: "🎬",
    color: "tc-blue",
    cat: "video",
    desc: "Roteiro viral em segundos",
    badge: "hot",
    fields: [
      { key: "tema", label: "Tema/Produto", type: "text", placeholder: "Ex: Curso de marketing digital" },
      { key: "nicho", label: "Nicho", type: "select", options: ["Negócios", "Saúde", "Educação", "Moda", "Fitness", "Alimentação", "Tecnologia", "Finanças"] },
      { key: "duracao", label: "Duração", type: "select", options: ["15s", "30s", "60s", "90s"] },
      { key: "tom", label: "Tom", type: "select", options: ["Educativo", "Persuasivo", "Humor", "Emocional", "Direto"] }
    ],
    prompt: f => `Crie um roteiro VIRAL para Reels de ${f.duracao} sobre "${f.tema}" no nicho de ${f.nicho}. Tom: ${f.tom}. Inclua: gancho de atenção nos primeiros 3 segundos, desenvolvimento com 3 pontos-chave, CTA poderoso no final. Formate com [CENA], [NARRAÇÃO] e [LEGENDA]. Escreva em português brasileiro.`
  },
  {
    id: "roteiro-youtube",
    name: "Roteiro YouTube",
    icon: "📺",
    color: "tc-red",
    cat: "video",
    desc: "Scripts longos para YouTube",
    fields: [
      { key: "titulo", label: "Título do Vídeo", type: "text", placeholder: "Ex: Como dobrar suas vendas" },
      { key: "duracao", label: "Duração estimada", type: "select", options: ["5 min", "10 min", "15 min", "20+ min"] },
      { key: "estilo", label: "Estilo", type: "select", options: ["Tutorial", "Storytelling", "Análise", "Motivacional"] }
    ],
    prompt: f => `Crie um roteiro completo para YouTube de ${f.duracao} com o tema "${f.titulo}". Estilo: ${f.estilo}. Inclua: introdução cativante, índice dos tópicos, desenvolvimento detalhado com timestamps sugeridos, e encerramento com CTA. Escreva em português brasileiro.`
  },
  {
    id: "script-ia-video",
    name: "Script para IA de Vídeo",
    icon: "🤖",
    color: "tc-cyan",
    cat: "video",
    desc: "Prompts para Runway, Sora, Pika",
    badge: "new",
    fields: [
      { key: "conceito", label: "Conceito do Vídeo", type: "text", placeholder: "Ex: Pessoa andando em cidade futurista" },
      { key: "estilo", label: "Estilo Visual", type: "select", options: ["Cinematográfico", "Animação 3D", "Anime", "Realista", "Abstrato", "Minimalista"] },
      { key: "duracao", label: "Duração", type: "select", options: ["3s", "5s", "10s", "15s"] }
    ],
    prompt: f => `Crie um prompt detalhado para IA de geração de vídeo (Runway/Sora/Pika) sobre: "${f.conceito}". Estilo: ${f.estilo}. Duração: ${f.duracao}. Inclua: descrição de câmera, iluminação, movimento, ambiente, cores, mood e palavras-chave técnicas.`
  },
  {
    id: "capa-reels",
    name: "Capa de Reels",
    icon: "🖼️",
    color: "tc-purple",
    cat: "social",
    desc: "Prompt de capa profissional",
    fields: [
      { key: "titulo", label: "Título da Capa", type: "text", placeholder: "Ex: 5 Dicas de Marketing" },
      { key: "estilo", label: "Estilo", type: "select", options: ["Minimalista", "Bold/Impactante", "Gradiente", "Neon", "Corporativo"] },
      { key: "nicho", label: "Nicho", type: "select", options: ["Negócios", "Saúde", "Educação", "Moda", "Fitness", "Tecnologia", "Finanças"] }
    ],
    prompt: f => `Crie um prompt detalhado para design de capa de Reels com o título "${f.titulo}" no nicho de ${f.nicho}. Estilo: ${f.estilo}. Descreva: paleta de cores, tipografia, layout, elementos gráficos, proporções 9:16, e dê sugestões de ferramentas (Canva/Photoshop). Inclua variações A/B.`
  },
  {
    id: "capa-youtube",
    name: "Thumbnail YouTube",
    icon: "🎯",
    color: "tc-orange",
    cat: "social",
    desc: "Thumbs que geram cliques",
    badge: "hot",
    fields: [
      { key: "titulo", label: "Tema do Vídeo", type: "text", placeholder: "Ex: Como ganhar R$10k por mês" },
      { key: "estilo", label: "Estilo", type: "select", options: ["Chocante/Clickbait", "Profissional", "Minimalista", "Colorido", "Dark/Premium"] },
      { key: "expressao", label: "Expressão", type: "select", options: ["Surpreso", "Sério", "Feliz", "Pensativo", "Apontando"] }
    ],
    prompt: f => `Crie um prompt completo de thumbnail para YouTube sobre "${f.titulo}". Estilo: ${f.estilo}. Expressão: ${f.expressao}. Descreva: texto de destaque (máx 4 palavras), posicionamento, cores de contraste alto, elementos que geram curiosidade, proporção 16:9, e técnicas de psicologia visual para maximizar CTR.`
  },
  {
    id: "carrossel",
    name: "Carrossel Instagram",
    icon: "📊",
    color: "tc-green",
    cat: "social",
    desc: "Sequência de slides virais",
    fields: [
      { key: "tema", label: "Tema", type: "text", placeholder: "Ex: 7 erros que matam seu negócio" },
      { key: "slides", label: "Nº de Slides", type: "select", options: ["5 slides", "7 slides", "10 slides", "12 slides"] },
      { key: "tom", label: "Tom", type: "select", options: ["Educativo", "Inspiracional", "Controverso", "Prático", "Storytelling"] }
    ],
    prompt: f => `Crie um carrossel completo para Instagram de ${f.slides} sobre "${f.tema}". Tom: ${f.tom}. Para cada slide: título impactante, texto do corpo (máx 3 linhas), elemento visual sugerido. Slide 1 = gancho irresistível. Último slide = CTA forte. Use formatação numerada.`
  },
  {
    id: "post-instagram",
    name: "Post Instagram",
    icon: "📸",
    color: "tc-pink",
    cat: "social",
    desc: "Legendas que engajam",
    fields: [
      { key: "produto", label: "Produto/Serviço", type: "text", placeholder: "Ex: Consultoria de marketing" },
      { key: "objetivo", label: "Objetivo", type: "select", options: ["Engajamento", "Vendas", "Alcance", "Seguidores", "Autoridade"] },
      { key: "tom", label: "Tom de Voz", type: "select", options: ["Profissional", "Casual/Amigável", "Inspiracional", "Urgência", "Storytelling"] }
    ],
    prompt: f => `Crie 3 variações de post para Instagram para "${f.produto}". Objetivo: ${f.objetivo}. Tom: ${f.tom}. Cada variação: legenda completa (200-300 palavras), 30 hashtags otimizadas, emojis estratégicos, gancho na primeira linha, CTA específico.`
  },
  {
    id: "titulo-viral",
    name: "Títulos Virais",
    icon: "🔥",
    color: "tc-red",
    cat: "copy",
    desc: "Títulos que param o scroll",
    badge: "hot",
    fields: [
      { key: "assunto", label: "Assunto/Produto", type: "text", placeholder: "Ex: Método de emagrecimento" },
      { key: "plataforma", label: "Plataforma", type: "select", options: ["Instagram", "YouTube", "TikTok", "LinkedIn", "Email", "Blog", "Anúncio"] },
      { key: "gatilho", label: "Gatilho Mental", type: "select", options: ["Curiosidade", "Urgência", "Prova Social", "Escassez", "Benefício Direto", "Medo/Dor", "Conquista"] }
    ],
    prompt: f => `Gere 15 títulos VIRAIS para "${f.assunto}" na plataforma ${f.plataforma} usando o gatilho de ${f.gatilho}. Para cada título: explique o porquê funciona, a fórmula usada. Organize em: Títulos de Alto Impacto, Títulos de Pergunta, Títulos de Lista, e Títulos de Promessa.`
  },
  {
    id: "copywriting",
    name: "Copywriting Persuasivo",
    icon: "✍️",
    color: "tc-teal",
    cat: "copy",
    desc: "Textos que convertem",
    fields: [
      { key: "produto", label: "Produto/Serviço", type: "text", placeholder: "Ex: Curso de finanças pessoais" },
      { key: "publico", label: "Público-Alvo", type: "text", placeholder: "Ex: Adultos 25-40 com dívidas" },
      { key: "framework", label: "Framework", type: "select", options: ["AIDA", "PAS (Problema-Agitação-Solução)", "FAB", "PASTOR", "4Ps"] }
    ],
    prompt: f => `Crie um copy persuasivo completo para "${f.produto}" usando o framework ${f.framework}. Público: ${f.publico}. Inclua: headline principal + 2 subheadlines, parágrafo da dor, apresentação da solução, lista de benefícios, prova social, oferta irresistível, garantia, CTA múltiplo. Tom conversacional, português BR.`
  },
  {
    id: "landing-page",
    name: "Landing Page Copy",
    icon: "🏆",
    color: "tc-purple",
    cat: "copy",
    desc: "Copy completo para LP",
    badge: "new",
    fields: [
      { key: "produto", label: "Produto/Serviço", type: "text", placeholder: "Ex: Mentoria de negócios" },
      { key: "preco", label: "Preço/Oferta", type: "text", placeholder: "Ex: R$997 ou 12x R$97" },
      { key: "garantia", label: "Garantia", type: "select", options: ["7 dias", "15 dias", "30 dias", "Sem garantia", "Satisfação garantida"] }
    ],
    prompt: f => `Crie o copy completo para landing page de "${f.produto}" ao preço de ${f.preco} com garantia de ${f.garantia}. Estrutura: Hero section, seção de dor/problema, apresentação da solução, módulos/conteúdo, quem é o criador, depoimentos sugeridos, FAQ (8 perguntas), seção de preço com urgência. Otimizado para conversão.`
  },
  {
    id: "email-marketing",
    name: "Email Marketing",
    icon: "📧",
    color: "tc-blue",
    cat: "copy",
    desc: "Sequências de email que vendem",
    fields: [
      { key: "produto", label: "Produto", type: "text", placeholder: "Ex: Software de gestão" },
      { key: "objetivo", label: "Objetivo", type: "select", options: ["Boas-vindas", "Venda", "Reengajamento", "Evento/Lançamento", "Nutrição"] },
      { key: "sequencia", label: "Sequência", type: "select", options: ["1 email", "3 emails", "5 emails", "7 emails"] }
    ],
    prompt: f => `Crie uma sequência de ${f.sequencia} de email marketing para "${f.produto}". Objetivo: ${f.objetivo}. Para cada email: assunto principal + 2 variações para A/B, preview text, corpo completo com CTAs, melhor horário de envio.`
  },
  {
    id: "estrategia-conteudo",
    name: "Estratégia de Conteúdo",
    icon: "📅",
    color: "tc-orange",
    cat: "strategy",
    desc: "Calendário editorial completo",
    fields: [
      { key: "negocio", label: "Tipo de Negócio", type: "text", placeholder: "Ex: Loja de roupas online" },
      { key: "periodo", label: "Período", type: "select", options: ["7 dias", "30 dias", "3 meses"] },
      { key: "plataformas", label: "Plataformas", type: "select", options: ["Instagram", "TikTok", "YouTube", "LinkedIn", "Multi-plataforma"] }
    ],
    prompt: f => `Crie uma estratégia de conteúdo para ${f.periodo} para "${f.negocio}" nas plataformas: ${f.plataformas}. Inclua: calendário editorial detalhado, tipos de conteúdo por pilar (educativo/entretenimento/vendas), horários ideais de postagem, formatos por plataforma, temas semanais, metas de KPIs.`
  },
  {
    id: "analise-concorrencia",
    name: "Análise de Concorrência",
    icon: "🔍",
    color: "tc-cyan",
    cat: "strategy",
    desc: "Inteligência competitiva com IA",
    fields: [
      { key: "nicho", label: "Seu Nicho", type: "text", placeholder: "Ex: Academia de ginástica" },
      { key: "diferencial", label: "Seu Diferencial", type: "text", placeholder: "Ex: Atendimento personalizado 24h" }
    ],
    prompt: f => `Crie uma análise competitiva completa para o nicho de "${f.nicho}" com diferencial "${f.diferencial}". Inclua: análise SWOT detalhada, mapeamento dos tipos de concorrentes, gaps de mercado identificados, estratégias de posicionamento, oportunidades de conteúdo não exploradas, e plano de ação para se destacar em 90 dias.`
  },
  {
    id: "titulos-seo",
    name: "Títulos SEO Otimizados",
    icon: "✨",
    color: "tc-yellow",
    cat: "copy",
    desc: "Títulos que ranqueiam no Google",
    fields: [
      { key: "keyword", label: "Palavra-chave Principal", type: "text", placeholder: "Ex: Como vender mais" },
      { key: "topic", label: "Tópico do Conteúdo", type: "text", placeholder: "Ex: Estratégias de vendas para 2024" },
      { key: "platform", label: "Plataforma Alvo", type: "select", options: ["Blog", "YouTube", "Página de Vendas"] }
    ],
    prompt: f => `Gere 5 títulos otimizados para SEO sobre "${f.topic}" focados na palavra-chave "${f.keyword}" para a plataforma "${f.platform}". Inclua a palavra-chave em todos os títulos e sugira variações usando gatilhos mentais (curiosidade, urgência, autoridade).`
  },
];
